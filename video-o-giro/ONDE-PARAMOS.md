# O GIRO: estado do projeto e onde paramos

> Documento de passagem de bastão. **Leia isto primeiro numa sessão nova.**
> Repositório: `loki7xis/skills-`, branch **`claude/laughing-goodall-fdt7k8`** (continua a antiga `claude/brave-davinci-5inxjf`), pasta **`video-o-giro/`**.
> Última atualização: 07/12/2026 (fim da sessão da branch `claude/new-session-h2q3l4`).

---

## 1. Resumo em 30 segundos

- Série de vídeos verticais (TikTok/Reels) **"O Giro"**, no formato "explicador animado": gancho "E se tu…", ação, "Na real…" com ciência verdadeira, "Isso existe", legendas de 1 a 3 palavras com palavra-chave em amarelo, e cliffhanger + CTA para a próxima parte.
- História original do usuário: **Davi**, relojoeiro que perde a coordenação das mãos num acidente, encontra um **monge** que ensina o **Giro** (inspirado no conceito de spin de JoJo / Steel Ball Run). JoJo aparece **só como citação falada** ("Que nem o Gyro, de JoJo", "Que nem o Wekapipo, de JoJo"), nunca em visual, nome de técnica, objeto ou personagem.
- **Partes 1, 2, 3 e 4 estão PRONTAS** (ver seção 2). A próxima é a **Parte 5**.

---

## 2. Situação de cada parte

| Parte | Arquivo final | Duração | Resumo |
|---|---|---|---|
| 1 | `o-giro-parte1-final.mp4` | 1:54 | Acidente, monge, a pedra que gira na palma segura o tremor; "a pedra era só a rodinha". |
| 2 | `o-giro-parte2-final.mp4` | 2:01 | "O Giro nasceu pra curar"; giro passa pro que toca (água em espiral); bumerangue; girassol 137,5°; cadeia cinética; tontura; o chefe gira até a parede só com o toque; pergaminho com espiral e o nome **Kael**. |
| 3 | `o-giro-parte3-final.mp4` | 2:19 | **Refeita sem órbitas.** Kael desce do muro; regra "o giro nasce na mão de quem gira"; frisbee; pedra grande solta 3 pedrinhas (inspirado no Wekapipo) e o monge perde a metade esquerda do mundo (heminegligência); Davi vira o "olho esquerdo"; luta estendida; as pedras se anulam paradas no ar; a onda volta pra mão do Kael; **Kael rouba o pergaminho do Giro que cura e foge**; CTA "o Davi vai atrás dele?". |
| 4 | `o-giro-parte4-final.mp4` | 2:48 | **"Seis Segundos".** O sino vira duas esferas de bronze; Davi grava sulcos; cavalo **Spirit**; 5 km de serra; cabana de relógios; vilão **Ramiro Toledo, o Relojoeiro Reverso** (volta 6 s; fraqueza: quem volta junto lembra, parece déjà vu); luta legível em 4 atos; golpe final cinematográfico; relógios param; Kael amarrado; "o mestre dele para o tempo inteiro"; Olho do Redemoinho no horizonte. |

Prévias e versões intermediárias (`*-previa.mp4`, `*-luta-previa.mp4`) estão no `.gitignore`.

---

## 3. Preferências e regras do usuário (IMPORTANTE)

**Comunicação e narração**
- Comunicação em **português**. Narração com "tu" gaúcho ("bah", "guri"), no estilo do canal de referência.
- O usuário pergunta **"cadê?"** com frequência: mande prévias assim que ficarem prontas e informe o tempo estimado de render.
- **Sempre aprovar o roteiro antes de produzir.** Para lutas, mandar **storyboard** (quadros por batida) antes do render (proposta pendente, ver seção 9).

**Revisão obrigatória (pedido do usuário)**
- Antes de todo render final: revisar o vídeo inteiro com quadros a cada 1,5 a 3 s e procurar bugs: poderes fora do lugar (efeito longe da mão/unha/esfera), câmera dentro de parede/casa/cerca, personagem atravessando o chão ou objetos, personagem deitado flutuando ou escondido, objetos fora do lugar (montes de neve na rua, cerca no caminho), textos em cima de rostos ou legendas.
- Usar o boneco de verdade dos personagens nas cenas de destaque; desenhar por cima só a mão, a unha e o poder (nunca redesenhar o rosto do personagem).

**Visual**
- Personagens **2D detalhados** dentro de cenários 3D (2.5D). **Não mudar o aspecto 2D** (o usuário perguntou sobre cavalo 3D: decidimos manter 2D por coerência).
- Estilo do 2º vídeo de referência: sem contorno escuro, fio creme no lado da luz, degradê suave, rosto mínimo, cabelo como massa sólida, árvores de discos, lajotas, tom dourado dessaturado, vinheta. Detalhes em `ANALISE-ESTILO.md`.
- **Detalhes em tudo:** cenários ricos (o usuário pediu explicitamente), melhorar a cada vídeo.
- Linguagem de anime: linhas de foco e velocidade, quadros de impacto, tremor, soco de zoom, retícula, onomatopeias.

**Regras de mitologia e encenação (definidas pelo usuário)**
1. **O giro nasce na mão de quem gira.** O portador precisa tocar e girar o objeto com a própria mão (como o Gyro com as esferas). Vale para todos.
2. **Esferas e pedras são ARREMESSADAS.** Nunca ficam flutuando ou orbitando em volta do corpo (Davi e Kael). No máximo giram **na palma**.
3. **Choque de giros:** sem feixe de energia. As pedras param no ar, cada uma girando num sentido, soltando ondas, até a rotação parar porque se anulam.
4. **Ramiro é careca** em todas as cenas.
5. **Davi a cavalo:** sempre de três-quartos para a câmera (rosto visível), uma perna até o estribo, a outra escondida atrás do cavalo.
6. **Lutas épicas, mas legíveis:** batidas claras (começo, meio, resultado), pausa no impacto, os dois lado a lado na tela, e cenas de impacto (ex.: arremesso → close da esfera girando → quadro de impacto).
7. Poderes dos vilões **inspirados** em vilões de JoJo, mas com nome, visual e mitologia próprios, e sempre dentro das regras do Giro.

**Originalidade:** sem nomes, visuais, roupas, técnicas ou objetos da obra (nada de esferas de aço; as do Davi são de **bronze do sino**). O cavalo Spirit **não copia** o personagem do filme da imagem que o usuário enviou: só a pelagem baia (cor real de cavalo), com marcas próprias (estrela branca na testa, conta de bronze na crina, manta vermelha do mosteiro).

---

## 4. Mitologia acumulada

- **Giro que cura** (dourado) × **Giro que machuca** (vermelho).
- **Monge**: mestre do Davi e do Kael (Kael foi o primeiro aluno).
- **Kael**: aprendeu o Giro que cura e inventou o que machuca; a mão dele treme por causa do próprio poder ("o Giro que machuca, machuca quem usa"); roubou o **pergaminho do Giro que cura** (Parte 3) e foi capturado pelo Ramiro (Parte 4).
- **O pergaminho**: na frente, diagramas do corpo (cura); **no verso, o mapa de como os Olhos do Redemoinho se movem** (seguem a espiral áurea, 137,5°) até o **Olho Grande**.
- **Olho do Redemoinho** (inspirado nas Devil's Palms, **sem partes de cadáver nem relíquias**: o usuário vetou "pedras/partes"): o último giro do Primeiro Mestre entrou na terra e nunca parou; abre "olhos" na serra onde vento, areia e folhas giram e o tempo se embaralha. Quem se perde e **sobrevive** sai com um poder moldado pela maior ferida e uma **cicatriz em espiral**.
- **Ordem da Quinta Espiral** (selo: espiral com cinco pedras): os vilões que ensinaram o Giro que machuca ao Kael. Propostos (habilidades inspiradas em vilões de JoJo, tudo adaptado ao Giro):
  1. **Ômega**, o líder: gira no ritmo do "piscar" do cérebro de quem olha e o mundo congela para a vítima (efeito estroboscópico). Fraqueza: quem fecha os olhos não congela. (O Kael avisou: "o mestre dele para o tempo inteiro".)
  2. **Sirene**: deixa um giro escondido no que toca; explode quando outro encosta (volantes de inércia). Fraqueza: precisa ter tocado antes.
  3. **Ramiro Toledo, o Relojoeiro Reverso** (JÁ USADO na Parte 4): poder "Seis Segundos".
  4. **Profeta**: lê o bamboleio do que gira e vê 10 s do futuro (precessão). Fraqueza: giro perfeito, sem bamboleio, é invisível.
  5. **Chuva**: trava gotas de chuva girando e anda sobre elas (gota tem forma de pão de hambúrguer). Fraqueza: só funciona com chuva.
- **Spirit**: cavalo dado pelo monge (Parte 4).
- **Esferas do Sino**: o sino do mosteiro (o que os ladrões tentaram roubar na Parte 1 e que marcou o ritmo do treino) derretido em duas esferas de bronze, com sulcos em espiral gravados pelo Davi.

---

## 5. Narração (ElevenLabs)

- Voz **Wesley Bessa** (`voice_id` `WFSxKvz27RguNRD3Phoq`), modelo **eleven_v4**, **uma tomada só** para o texto inteiro, `generations_count=1`. Use o mesmo flow (`a3XZGulf9Ao6zmu0g7j5`) se quiser manter tudo junto.
- Créditos gastos: Parte 1 ≈ 1.905; Parte 2 = 2.054; Parte 3 = 1.942 + 301 (final novo) + 306 (falas sem órbita); Parte 4 = 2.303.
- MP3s em `assets/` (`narracao-parteN-elevenlabs.mp3` é sempre a versão em uso; `-v1`, `-v2`, `-final-novo`, `-palma-novo` são versões/tomadas anteriores guardadas).
- **Trocar só algumas falas** (sem pagar o texto todo): gerar só as falas novas numa tomada, achar os cortes com faster-whisper (converter antes para WAV 16 kHz, o `av` local não abre MP3 direto), emendar com ffmpeg `atrim`/`concat` (ver como foi feito nas Partes 3 e 4 no histórico do git).
- Números por extenso no campo `say` do JSON (ex.: "mil oitocentos e setenta e oito"); "déjà vu" → `say` "dejavú"; JoJo → "Jôjô".

---

## 6. Arquivos do projeto (`video-o-giro/`)

| Arquivo | Função |
|---|---|
| `narration.json`, `narration-parte2.json`, `-parte3.json`, `-parte4.json` | Roteiro por plano (texto, palavras-chave, `capY`, `say`). |
| `extend-parteN.json` | **Momentos de ação sem fala**: `{"id": {"pre": s, "post": s}}` abre silêncio antes/depois da fala de um plano (o `tts_eleven.py` insere silêncio e ajusta a timeline). Usado nas Partes 3 e 4. |
| `tts_eleven.py` | Alinha o áudio do ElevenLabs palavra a palavra e gera `build/[pN/]timeline.json` + `narration.wav`. Lê `PART`. |
| `audio.py` | Funções de som sintetizado (giro, impactos, sino, chuva…) + mixagem com ducking. Com `PART>1` executa `audio_parteN.py`. |
| `audio_parte2.py`, `audio_parte3.py`, `audio_parte4.py` | Trilha e efeitos de cada parte (`at(plano, u)` = segundos dentro do plano). |
| `main.js` | Motor: renderer, pós-produção, cenários base (pátio, oficina, hospital, ciência, estrada, montanha, pintura), personagens base, legendas, camada de anime, `renderAt(t)`. Parte 1 vive aqui; `?p=N` carrega `parts/parteN.js` via `window.G`. |
| `parts/comum.js` | Base das Partes 2+: pátio rico, chefe, Kael (silhueta), laboratório `lab2`, efeitos de poder (`spiralFX`, `spiralWave`, `trailFX`, `auraFX`, `godRays`, `dizzyEyes`, cores `GOLD`/`RED`). |
| `parts/fx.js` | Efeitos da Parte 4+: `Ribbon` (rastro 3D), `filmFX` (sépia), `whipSmear`, **`rewindFX`** (fita VHS), `rainFX`, `lightning`, `sakuga`, `countFX`, `liveCast` (respiração e piscadas), `bars` (barras de cinema), `makeVortex`. |
| `parts/horse.js` | **Spirit**, cavalo 2D articulado com anatomia (`makeHorse`, `horsePose` stand/walk/gallop/rear, `horseBillboard`). |
| `parts/parte2.js`, `parte3.js`, `parte4.js` | Planos (`SH[n]`) e cenas próprias de cada parte. A Parte 3 tem cópias locais dos efeitos que depois foram para `fx.js`. |
| `puppet2d.js`, `props2d.js`, `lib.js` | Personagens 2D (`makeHuman` com opções skin, shirt, hair, `hairStyle:'bald'`, beard, loupe, apron, hood, scarf…), objetos pintados, utilitários. |
| `render.mjs` | Render com Playwright/Chromium. `preview t1 t2…` (JPEGs em `PREV`) ou `video fps início fim saída.mp4`. `RS=0.5` = meia resolução; `PART=N`. **Recarrega a página a cada 250 quadros** (sem isso o Chromium caía depois de ~1.000 quadros). |
| `scripts/prepare_narration.sh N` | MP3 → timeline → mix. |
| `scripts/preview_part.sh N` | Prévia meia resolução 15 fps com som (`o-giro-parteN-previa.mp4`). |
| `scripts/render_all.sh N` | Render final em 3 processos paralelos + montagem (-14 LUFS) + 2 passadas → `o-giro-parteN-final.mp4`. |
| `roteiro-o-giro-parte2.md`, `-parte3.md`, `-parte4.md` | Roteiros com checagem científica e notas de originalidade. |
| `ANALISE-ESTILO.md` | Análise do estilo de referência. |

Fora do git (`build/`, `node_modules/`, `voices/`): tudo é regenerável.

---

## 7. Como rodar do zero (sessão nova)

```bash
cd video-o-giro
npm i                                     # three + fonte Roboto Condensed
pip install faster-whisper scipy numpy    # alinhamento e áudio
scripts/prepare_narration.sh 4            # (ou 1, 2, 3) narração → timeline + mix
PART=4 RS=0.5 PREV=build/p4/prev node render.mjs preview 80 95 140   # quadros de teste
scripts/preview_part.sh 4                 # prévia em vídeo (~25 min)
scripts/render_all.sh 4                   # render final (~1h30 a 1h45 com 4 CPUs)
```

- Uma prévia de um quadro em meia resolução leva ~0,6 s; render final ~2,3 s por quadro por processo.
- **Não rode dois renders ao mesmo tempo.**
- **Se um trecho travar** ("Target crashed" no `build/pN/parts/log_x.txt`): conte os quadros salvos (`ffprobe -count_frames`), renderize só o que falta (`node render.mjs video 30 início fim parte_x2.mp4`, com início = quadro/30) e monte a lista do concat na ordem certa. Foi assim que as Partes 3 e 4 foram salvas antes do recarregamento automático.
- Arquivos finais passam de 50 MB (aviso do GitHub; limite 100 MB). **Pendente: passar a usar Git LFS ou comprimir mais.**

---

## 8. Como o pipeline funciona

1. **Narração:** tomada única → `silenceremove` → `atempo 1.12` → `tts_eleven.py` alinha palavras → aplica `extend-parteN.json` → `timeline.json`.
2. **Cenas:** `renderAt(t)` acha o plano, roda `SH[id]` duas vezes (a 1ª posiciona a câmera e vira os bonecos 2D), aplica `ANIME[id]`, `window.POSTFX` (respiração/piscadas, rebobinada, chuva, barras), tremor, pós-produção e sobreposição (legendas por último).
3. **Momentos presos a palavras:** os planos usam tempos fixos (`u` em segundos dentro do plano). **Se a narração ou o `extend` mudar, reajuste esses tempos e os eventos em `audio_parteN.py`.**
4. **Áudio:** `audio.py` + `audio_parteN.py` → `mix.wav`; normalização na montagem.

**Lições de enquadramento (recorrentes!):** câmeras ficam perto demais com facilidade (personagens 2D são grandes); paredes/colunas/árvores/morros tapam a câmera; sempre gerar folha de contato com 1 quadro por plano (meia resolução) e revisar antes da prévia em vídeo. Coordenadas de objetos filhos de um cenário (`C.add`) são **locais** (usar `C.worldToLocal`).

---

## 9. Próximos passos / pendências (atualizado em 07/12/2026, sessão da branch `claude/new-session-h2q3l4`)

**Branch atual:** `claude/new-session-h2q3l4` (contém tudo da `claude/laughing-goodall-fdt7k8` mais o trabalho abaixo).

### Parte 4: PRONTA (versão nova)
- Luta refeita seguindo `storyboard-luta-parte4-v2.md` (aprovado): congelar no contato, painéis de mangá, fundo de linhas de velocidade, ricochetes, contador de rebobinadas, pêndulo cortado, chão rachando, chuva parada no ar, poças.
- Gráficos melhorados (valem para todas as partes): nitidez no shader, faíscas em todo `sakuga`, feixes de luz e halo da lamparina na cabana, neblina e relâmpago iluminando o 3D na tempestade.
- Final: `o-giro-parte4-final.mp4` (2:51).

### Parte 5 "O Pião Dormindo": PRÉVIA PRONTA, falta render final
- Roteiro aprovado: `roteiro-o-giro-parte5.md` (v3). Abre no flashback do Profeta (sépia), explica como o Olho dá os poderes, encontro e luta no **Bolicho do Profeta** (bar), o Davi acerta uma vez, o Profeta lê o próprio Davi e dá **uma surra** nele; o episódio termina com o Davi **à beira da morte** (gancho para a Parte 6). O homem de capuz só aparece nas lembranças.
- Código: `parts/parte5.js` (37 planos do flashback/encontro + 34–45 da surra e do final). Personagens novos no boneco 2D (`puppet2d.js`): venda, chapéu, poncho, boleadeiras, cicatriz na testa (`blindfold`, `hat`, `poncho`, `bolas`, `fscar`), machucados no rosto `face(H, { hurt: 0..3 })` e roupa de quem apanhou (`beat: true`).
- Narração atual: **Kokoro** (código aberto, local), voz `pm_alex` com tom ajustado para perto do ElevenLabs (`tts_kokoro.py`; modelos em `voices/`, baixar de github.com/thewh1teagle/kokoro-onnx releases `model-files-v1.0`). Arquivo: `assets/narracao-parte5-kokoro.mp3`. Para usar o ElevenLabs de novo: gerar o texto de `narration-parte5.json` (campo `say`), salvar em `assets/narracao-parte5-elevenlabs.mp3` e rodar `scripts/prepare_narration.sh 5` (sem `SRC`).
- O usuário quer voltar para a voz do ElevenLabs usando **outra conta** dele (a conta atual ficou sem créditos até 05/01/2027).
- Prévia: `o-giro-parte5-previa.mp4` (3:57). Falta: ajustes que o usuário pedir e `scripts/render_all.sh 5` (cerca de 2h15).
- Linha do tempo sem narração (para montar cenas antes da voz): `PART=5 python3 temp_timeline.py`.

### Parte 6 (roteiro v3: `roteiro-o-giro-parte6.md`; abre com 1:30 de luta; "Golden Spin: Breaker Ball", sem Stand; o Profeta morre; pergaminho sumiu; rastros até vila nevada a 15 km)
- O Davi, à beira da morte no chão do bolicho, reflete sobre o giro ("a vida dele é o cosmos": galáxia, furacão, girassol 137,5°, o vórtice do sangue no coração, que é real) e desperta o giro final, inspirado no Golden Spin do Gyro, **com nome próprio** (sugestões: "Giro do Girassol", "Espiral Viva", "Giro Sem Fim"; o usuário ainda não escolheu). Com ele, vence o Profeta.

### Outras pendências
- Git LFS para os vídeos (os finais passam de 50 MB).
- No fim da Parte 2, as pedras do Kael ainda giram em volta da mão (corrigir só se o usuário pedir).

## 10. Histórico resumido

- **Parte 1:** ver iterações no git (3D → 2.5D → estilo da referência → narração ElevenLabs → anime).
- **Parte 2:** roteiro revisado (gancho, "girar sem pedra" cumprido no clímax); pátio rico; efeitos de poder dourado/vermelho.
- **Parte 3:** poderes do Kael inspirados no Wekapipo; regra do toque; luta estendida (+10 s); final reescrito (Kael rouba o pergaminho); choque sem feixe (pedras paradas girando); **refeita sem órbitas** (pedras na palma, frisbee).
- **Parte 4:** cavalo redesenhado com anatomia, crina presa no pescoço, Davi de frente montado; cabana de troncos detalhada; Ramiro careca; esferas sempre arremessadas (bumerangue); **luta refeita para ser legível** e golpe final cinematográfico.
