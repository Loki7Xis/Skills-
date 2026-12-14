# uso: python3 mapa_tempo.py palavras_novas.json saida.json
# palavras_novas.json = lista "words" do ElevenLabs. Cria âncoras (tempo novo -> tempo do roteiro original) e a legenda nova.
import json, sys
nw = [w for w in json.load(open(sys.argv[1])) if not w['text'].startswith('[')]
old = json.load(open('ep1-tempos.json')); ow = old['palavras']
assert len(nw) == len(ow), (len(nw), len(ow))
anc = [[0.0, 0.0]] + [[w['start'], o[1]] for w, o in zip(nw, ow)]
fim_n, fim_o = nw[-1]['end'], ow[-1][2]
anc += [[fim_n, fim_o], [fim_n + 10, fim_o + 10]]
starts = [o[1] for o in ow]
leg = []
for t0, html in old['legenda']:
    i = min(range(len(starts)), key=lambda k: abs(starts[k] - t0))
    leg.append([nw[i]['start'] if i > 0 else 0.0, html])
dur = round(fim_n + 1.5, 2)
json.dump({'palavras': ow, 'legenda': leg, 'ancoras': anc, 'duracao': dur}, open(sys.argv[2], 'w'), ensure_ascii=False)
print('duração', dur)
