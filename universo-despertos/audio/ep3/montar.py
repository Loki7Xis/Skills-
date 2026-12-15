# EP3: monta a trilha de voz (narração com pausas encurtadas e 8% mais rápida + falas inseridas) e o tempos.json
# entrada: narracao.mp3 + narracao_palavras.json, ademir.mp3/ademir_palavras.json, jessica.mp3/jessica_palavras.json (se houver), taina.mp3/taina_palavras.json
import json, re, subprocess, os, wave, numpy as np
SR = 44100; VEL = 1.08; PAUSA = .22
def ler(mp3):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', mp3, '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768
def silencios(x, lim=.012, dmin=.25):
    env = np.convolve(np.abs(x), np.ones(441) / 441, 'same'); q = env < lim; out = []; i = 0; n = len(q)
    while i < n:
        if q[i]:
            j = i
            while j < n and q[j]: j += 1
            if (j - i) / SR >= dmin: out.append((i / SR, j / SR))
            i = j
        else: i += 1
    return out
nar = ler('narracao.mp3'); pal = json.load(open('narracao_palavras.json'))
# 1) encurta as pausas: cada silêncio vira PAUSA s (corta o meio), mapa de tempo linear por trechos
sil = [s for s in silencios(nar) if s[0] > .1 and s[1] < len(nar) / SR - .1]
pedacos, mapa, t_out, t_in = [], [], 0, 0
for a, b in sil:
    meio = (a + b) / 2; c0, c1 = meio - PAUSA / 2, meio + PAUSA / 2
    pedacos.append(nar[int(t_in * SR):int(c0 * SR)]); mapa.append((t_in, c0, t_out)); t_out += c0 - t_in; t_in = c1
pedacos.append(nar[int(t_in * SR):]); mapa.append((t_in, len(nar) / SR, t_out))
curta = np.concatenate(pedacos)
def m(t):
    for a, b, o in mapa:
        if t <= b: return o + max(0, t - a)
    return mapa[-1][2] + t - mapa[-1][0]
# 2) acelera 8% sem mudar o tom (atempo)
open('/tmp/claude-0/s/007873828143/scratchpad/curta.raw', 'wb').write((curta * 32767).astype(np.int16).tobytes())
rapida = subprocess.run(['ffmpeg', '-v', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '/tmp/claude-0/s/007873828143/scratchpad/curta.raw', '-af', f'atempo={VEL}', '-f', 's16le', '-'], capture_output=True).stdout
nar2 = np.frombuffer(rapida, np.int16).astype(np.float32) / 32768
pal = [[w, m(a) / VEL, m(b) / VEL] for w, a, b in pal]
# 3) insere as falas depois das palavras-gatilho
FALAS = [('tempo.', 'ademir', 3.4), ('ali.', 'jessica', 2.6), ('voz.', 'taina', 3.9)]
SLOT = {'jessica': 2.6}   # espaço fixo (o vídeo já foi feito com ele); a fala pode invadir a folga de .3 s
pecas, t_cursor, ins, desloc = [], 0, {}, 0
saida = []; pal2 = [[w, a, b] for w, a, b in pal]
for gat, nome, durEst in FALAS:
    iv = [i for i, w in enumerate(pal) if w[0] == gat][0]
    corte = pal[iv][2] + .12
    fala = ler(f'{nome}.mp3') if os.path.exists(f'{nome}.mp3') else np.zeros(int(durEst * SR))
    fp = json.load(open(f'{nome}_palavras.json')) if os.path.exists(f'{nome}_palavras.json') else [[w, durEst * k / 4, durEst * (k + 1) / 4] for k, w in enumerate(['Rafael.', 'Ninguém', 'vai', 'te', 'machucar.'][:4])]
    ini = int(fp[0][1] * SR * 0) ; fala = fala[:int((fp[-1][2] + .15) * SR)]
    ds = SLOT.get(nome, len(fala) / SR); ins[nome] = (corte + desloc + .28, fp, ds)
    for p in pal2[iv + 1:]: p[1] += .28 + ds + .3; p[2] += .28 + ds + .3
    desloc += .28 + ds + .3
# monta o áudio final
total = pal2[-1][2] + 2.6
voz = np.zeros(int(total * SR) + SR)
t0 = 0; acum = 0
cortes = sorted([(pal[[i for i, w in enumerate(pal) if w[0] == g][0]][2] + .12, n) for g, n, _ in FALAS])
pos_in = 0; pos_out = 0
for c, nome in cortes:
    seg = nar2[int(pos_in * SR):int(c * SR)]; voz[int(pos_out * SR):int(pos_out * SR) + len(seg)] += seg; pos_out += len(seg) / SR; pos_in = c
    st, fp, d = ins[nome]; fala = ler(f'{nome}.mp3')[:int((fp[-1][2] + .15) * SR)] if os.path.exists(f'{nome}.mp3') else np.zeros(int(d * SR))
    k = int((pos_out + .28) * SR); voz[k:k + len(fala)] += fala * 1.0; pos_out += .28 + d + .3
seg = nar2[int(pos_in * SR):]; voz[int(pos_out * SR):int(pos_out * SR) + len(seg)] += seg
w = wave.open('voz.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(voz, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
# 4) legendas em blocos (texto da narração em ordem; as falas entram nos seus lugares)
BLOCOS = open('blocos.txt').read().strip().split('\n')
leg, blocos, k = [], {}, 0
falas_t = {n: [[w, a + ins[n][0], b + ins[n][0]] for w, a, b in ins[n][1]] for n in ins}
for bl in BLOCOS:
    if bl.startswith('@'):                      # @nome|bloco1|bloco2...
        nome, *bs = bl[1:].split('|'); j = 0
        for b in bs: n = len([x for x in re.sub('<[^>]+>', '', b).split() if x != '—']); leg.append([falas_t[nome][min(j, len(falas_t[nome]) - 1)][1], b]); j += n
        continue
    n = len(re.sub('<[^>]+>', '', bl).split()); blocos[re.sub('<[^>]+>', '', bl)] = round(pal2[k][1], 3); leg.append([pal2[k][1], bl]); k += n
assert k == len(pal2), (k, len(pal2))
json.dump({'palavras': pal2, 'falas': {n: [round(falas_t[n][0][1], 3), round(falas_t[n][-1][2], 3), falas_t[n]] for n in falas_t}, 'blocos': blocos,
  'legenda': [[round(a, 3), s] for a, s in sorted(leg)], 'duracao': round(total, 2)}, open('tempos.json', 'w'), ensure_ascii=False)
print('duração', round(total, 2), {n: round(ins[n][0], 2) for n in ins})
