# O GIRO: estado do projeto e onde paramos

> Documento de passagem de bastão. Leia isto primeiro numa sessão nova.
> Repositório: `loki7xis/skills-`, branch **`claude/laughing-goodall-fdt7k8`** (continua de `claude/brave-davinci-5inxjf`), pasta **`video-o-giro/`**.
> Última atualização: 06/12/2026.

---

## 1. Resumo em 30 segundos
- Série de vídeos verticais (TikTok/Reels) **"O Giro"**, no formato "explicador animado": gancho "E se tu…", ação, "Na real…" com ciência verdadeira, legendas de 1 a 3 palavras com palavra-chave em amarelo, e cliffhanger para a próxima parte.
- História original do usuário: **Davi**, relojoeiro que perde a coordenação das mãos num acidente, vaga 3 anos e encontra um **monge** que ensina o "Giro", inspirado no conceito de spin de JoJo (Steel Ball Run). JoJo aparece só como **citação falada**, sem visual nem elementos da obra.
- **Parte 1: PRONTA.** Arquivo `o-giro-parte1-final.mp4` (1080×1920, 30 fps, 1:54).
- **Parte 2: PRONTA.** Arquivo `o-giro-parte2-final.mp4` (1080×1920, 30 fps, 2:01). Planos em `parts/parte2.js`, áudio em `audio_parte2.py`, roteiro em `narration-parte2.json` (ElevenLabs, 2.054 créditos, MP3 em `assets/`).

---

## 2. Onde paramos (próximo passo)
1. **O usuário precisa aprovar o roteiro da Parte 2** (`roteiro-o-giro-parte2.md`). A versão atual já incorpora o guia de Spin que ele enviou: "o Giro nasceu pra curar", o giro passa para o que toca (ondas em espiral), a pedra volta para a mão (bumerangue) e a espiral áurea (girassol). Mitologia própria: "Giro que cura" × "Giro que machuca"; vilão **Kael**.
2. Depois da aprovação, produzir a Parte 2 (ver seção 8).

---

## 3. Preferências e decisões do usuário (importante)
- Comunicação em **português**. Narração em português com "tu" gaúcho ("bah", "guri"), no estilo do canal de referência.
- **Visual: personagens 2D detalhados dentro de cenários 3D** (hipótese 2.5D). O usuário pediu explicitamente para **não mudar o aspecto 2D**.
- **Estilo de referência** (2º vídeo de referência, do mesmo canal): sem contorno escuro, fio creme no lado da luz, sombreamento suave, rosto mínimo, cabelo como massa sólida com um arco de brilho, árvores de discos em 3 verdes, chão de lajotas poligonais, tom dourado levemente dessaturado, vinheta e vazamento de luz laranja. Detalhes em `ANALISE-ESTILO.md`.
- **Ação com cara de anime**: linhas de foco e de velocidade, quadros de impacto (invertido e posterizado), tremor, soco de zoom, retícula de mangá, onomatopeias ("CRASH!", "TÓC!", "PLOFT!", "VRRRM!").
- **Narração no ElevenLabs** (autorizada pelo usuário): voz **Wesley Bessa** (`voice_id WFSxKvz27RguNRD3Phoq`), modelo **eleven_v4**, uma tomada só para o texto inteiro, `generations_count=1`. A Parte 1 custou 1.905 créditos.
- Efeitos sonoros **abaixo** da narração (com ducking). Som do giro original, inspirado no clima do anime.
- O usuário pergunta "cadê o vídeo?" com frequência: **mande prévias e o vídeo final assim que ficarem prontos**, e informe o tempo estimado de render.
- Não use nomes, personagens, objetos ou visuais de JoJo nem do canal de referência (@rmhkaiser). Mantenha a mitologia própria.

---

## 4. Arquivos do projeto (`video-o-giro/`)
| Arquivo | Função |
|---|---|
| `narration.json` | Roteiro da Parte 1: texto de cada plano (29), palavras-chave e posição da legenda. |
| `tts.py` | Narração antiga (Piper TTS) e funções de alinhamento (`align`, `norm`) usadas pelo `tts_eleven.py`. |
| `tts_eleven.py` | **Narração atual:** alinha o áudio do ElevenLabs palavra a palavra (faster-whisper + difflib) e gera `build/timeline.json` e `build/narration.wav`. |
| `assets/narracao-parte1-elevenlabs.mp3` | MP3 original do ElevenLabs da Parte 1 (guardado para não precisar pagar de novo). |
| `main.js` | Cenas, 29 planos (`SH[n]`), câmera, cenários 3D, pós-produção, legendas, camada de anime (`ANIME[n]`) e `renderAt(t)`. |
| `lib.js` | Materiais toon, contorno, partículas, árvores, utilitários, personagem 3D antigo (não usado). |
| `puppet2d.js` | **Personagens 2D:** recortes vetoriais articulados, folha de viradas (frente, 3/4, perfil, costas), rosto pintado, poses adaptadas a cada vista, mão 2D dos closes. |
| `props2d.js` | Cenas 2D pintadas com paralaxe (montanha dia e noite, fachada, estrada, chuva) e objetos 2D detalhados (pergaminho, plantas de engrenagem, quadro de ferramentas, relógios, painel médico, prancheta, bonsai, boneco de treino). |
| `audio.py` | Trilha e efeitos sintetizados: `spin()` (som do giro), `boom()`, `zing()`, mixagem com ducking. Gera `build/mix.wav`. |
| `render.mjs` | Renderiza com Playwright e Chromium: `preview t1 t2…` (JPEGs) ou `video fps início fim saída.mp4`. `RS=0.5` gera meia resolução. `PREV=pasta` define a saída das prévias. |
| `scripts/prepare_narration.sh` | Do MP3 da narração para a timeline e o mix. |
| `scripts/render_all.sh` | Render completo em 3 partes paralelas, montagem com áudio (-14 LUFS) e compressão final em duas passadas. |
| `index.html` | Página que o renderizador abre (canvas 3D e canvas de sobreposição). |
| `ANALISE-ESTILO.md` | Análise do estilo de referência e o que foi aplicado. |
| `roteiro-o-giro-parte2.md` | **Roteiro da Parte 2** (aguardando aprovação). |
| `../roteiro-o-giro-parte1.md` | Roteiro original da Parte 1 (na raiz do repositório). |
| `o-giro-parte1-final.mp4` | **Vídeo final da Parte 1.** |

Fora do git (pasta `build/`, `node_modules/`, `voices/`): tudo é regenerável pelos passos abaixo.

---

## 5. Como rodar do zero (sessão nova)
```bash
cd video-o-giro
npm i                                    # three + fonte Roboto Condensed
pip install faster-whisper scipy numpy   # alinhamento e áudio
# (opcional, só para a narração antiga) pip install piper-tts + modelo pt_BR-faber-medium em voices/
scripts/prepare_narration.sh             # narração → build/timeline.json + build/mix.wav
RS=0.5 PREV=build/prev node render.mjs preview 10 40 80   # prévias rápidas
scripts/render_all.sh                    # render final (~1h30 com 4 CPUs)
```
- O Chromium do Playwright já vem no ambiente; use `createRequire` (como em `render.mjs`).
- Render: cerca de 3 s por quadro em resolução cheia, por processo. Uma prévia em meia resolução e 15 fps leva cerca de 10 min.
- **Não rode duas renderizações ao mesmo tempo:** elas dividem a CPU.

---

## 6. Como o pipeline funciona
1. **Narração:** tomada única no ElevenLabs → `silenceremove` (pausas acima de 0,3 s viram 0,2 s) → `atempo 1.12` → `tts_eleven.py` alinha as palavras do roteiro com o áudio → `timeline.json` (início e fim de cada plano e de cada palavra).
2. **Cenas:** `renderAt(t)` acha o plano, roda `SH[id]` duas vezes (a primeira posiciona a câmera e vira os bonecos 2D para ela; a segunda recalcula), aplica `ANIME[id]`, tremor, pós-produção (desfoque de fundo, GTAO, bloom, grade de cor com inversão e posterização) e desenha a sobreposição (infográficos, efeitos de anime, legendas).
3. **Momentos presos a palavras:** vários planos têm tempos fixos (por exemplo, o plano 1 vira a mão firme em `u = 2.45`, em "e um monge"; o plano 20 quebra o bule em `hit = 2.6`). **Se a narração mudar, reajuste esses tempos** e os eventos de som em `audio.py` (`at(id, u)`).
4. **Áudio:** `audio.py` sintetiza a trilha por seções, os efeitos e o giro, faz ducking de música e efeitos sob a voz e gera `mix.wav`. A normalização a -14 LUFS acontece na montagem.

---

## 7. Sistema de personagens 2D (resumo técnico)
- `makeHuman(opções)`, com as opções: `skin, shirt, sleeve, pants, shoes, hair, hairStyle('curly'|'bald'), longSleeve, vest, apron, belt, loupe, placket, laces, monk, age, sideHair, longBrows, brow, skirt, scarf, hood, strap, print, beard, scale`.
- Vistas: `billboard(H, camera)` escolhe frente, 3/4, perfil ou costas pelo ângulo e espelha conforme o lado. As poses (`pose`) usam a convenção 3D antiga e são convertidas por vista (no perfil, braços e pernas balançam para frente e para trás).
- `face(H, {eyes:'dot'|'big'|'squint'|'closed', brows:'neutral'|'angry'|'sad'|'up'|'oneup', mouth:'line'|'o'|'smile'|'sad'})`.
- Teste de viradas: `window.turn('davi', ângulo, walk)` no `main.js`.
- Personagens: `CH.davi` (viajante com colete), `CH.daviShop` (avental), `CH.daviGown` (hospital), `CH.monk`, `CH.th1/th2/th3` (ladrões).

---

## 8. Para produzir a Parte 2 (depois da aprovação)
1. Criar `narration-parte2.json` com os 29 planos do roteiro. Gerar a narração no ElevenLabs (mesma voz e modelo, tomada única, cerca de 2.300 créditos), baixar para `assets/narracao-parte2-elevenlabs.mp3` e adaptar `tts_eleven.py` e `scripts/prepare_narration.sh` para receber o roteiro e o MP3 por parâmetro.
2. **Organização sugerida:** generalizar `main.js` para carregar os planos por parte (por exemplo, `parts/parte1.js` e `parts/parte2.js` com `SH`, `ANIME` e eventos de som), mantendo cenários, personagens e efeitos compartilhados.
3. **Novos elementos:**
   - personagens: **chefe** (grande) e **Kael** (silhueta e versão completa);
   - objetos e cenas: tigela d'água com ondas em espiral, toco de treino, bumerangue, girassol formando sementes (137,5°), concha espiral, ouvido interno, cérebro com trilhas, colher estabilizadora, pergaminho com espiral e nome "Kael";
   - pedra que volta para a mão;
   - plano final noturno com "3.".
4. **Sons novos:** "plim" (pedra voltando), "tchibum", tontura (rotação desacelerando), mais o giro, os impactos e a trilha que já existem.
5. Fazer uma prévia em meia resolução, revisar quadro a quadro (atravessamentos, enquadramento, sincronia) e depois rodar o render final.

---

- **Parte 3: PRONTA.** `o-giro-parte3-final.mp4` (1080×1920, 30 fps, 2:01). Planos em `parts/parte3.js`, base comum em `parts/comum.js`, áudio em `audio_parte3.py`, narração `narration-parte3.json` (1.942 créditos). Luta estendida com `extend-parte3.json` (momentos de ação sem fala).

- **Parte 4 "Seis Segundos": PRONTA.** `o-giro-parte4-final.mp4` (1080×1920, 30 fps, 2:48). Planos em `parts/parte4.js`, cavalo em `parts/horse.js`, efeitos em `parts/fx.js`, áudio em `audio_parte4.py`, ação sem fala em `extend-parte4.json`. Luta refeita para ser legível (lado a lado, batidas claras, golpe final em sequência: herói, arremesso, close da esfera girando, coroa, impacto).
- **Parte 3 refeita sem órbitas** (pedras na palma e arremessos; "Na real" do frisbee).
- **Regras do usuário:** esferas/pedras são ARREMESSADAS (nunca flutuam orbitando o corpo); Ramiro é careca; Davi a cavalo sempre de três-quartos para a câmera, uma perna no estribo; lutas legíveis, com batidas claras e cenas de impacto.

## 8b. Como a Parte 2 foi montada
- `main.js?p=2` carrega `build/p2/timeline.json` e `parts/parte2.js` (que recebe tudo por `window.G`). A Parte 1 continua igual (`?p=1`).
- `scripts/prepare_narration.sh 2`, `scripts/preview_part.sh 2` (prévia 15 fps) e `scripts/render_all.sh 2` (final).
- Novidades reaproveitáveis em `parts/parte2.js`: pátio mais rico (toco, tigela com água animada, portão, lua, vaga-lumes, raios de sol) e efeitos de poder (`spiralFX`, `spiralWave`, `trailFX`, `auraFX`, dourado = cura, vermelho = machuca). Personagens novos: `CH.chefe`, `CH.kael` (silhueta via `tintFix`).

## 8c. Novidades da Parte 3 (reaproveitar nas próximas)
- `extend-parteN.json` abre segundos de ação sem fala antes/depois da fala de um plano (o tts_eleven.py insere silêncio e ajusta a timeline).
- Rastros 3D (`Ribbon`), efeito "metade esquerda em papel" (`neglectFX`), vertigo, flashback sépia (`filmFX`), transições em chicote (`WHIPS`), barras de cinema (`FR.bars`), respiração e piscadas automáticas (`LIVE` no POSTFX).
- `render.mjs` recarrega a página a cada 400 quadros: sem isso o Chromium caía depois de ~1.000 quadros.

## 9. Pendências conhecidas e limitações
- Os personagens 2D giram só no plano da imagem dentro de cada vista; as transições entre vistas são trocas secas de desenho.
- O vídeo final tem cerca de 51 MB, um pouco acima do limite de aviso do GitHub (50 MB). Para próximas versões, convém comprimir mais ou usar Git LFS.
- Os sons sintetizados (giro, impactos) foram validados por medição de volume, não ouvidos.
- Arquivos antigos e intermediários (`o-giro-parte1-v*.mp4`, `o-giro-previa.mp4`, `o-giro-parte1.mp4`) estão no `.gitignore` e só existem localmente.

---

## 10. Histórico resumido das iterações da Parte 1
1. Análise dos 4 vídeos de referência → roteiro → 1ª versão 3D (TTS Piper).
2. Ajustes de luz e cor → personagem 3D redesenhado → hipótese 2.5D (personagens 2D no 3D).
3. 2D detalhado e cenas 2D com paralaxe → correção de olhos e bandeirinhas flutuando.
4. Estilo do 2º vídeo de referência (sem contorno escuro, árvores de discos, lajotas).
5. Folha de viradas 2D (frente, 3/4, perfil, costas).
6. Narração ElevenLabs e juntas mais lisas.
7. Efeitos mais baixos, som do giro, correção de atravessamentos e enquadramentos.
8. Linguagem de ação de anime → **versão final** (`o-giro-parte1-final.mp4`).
