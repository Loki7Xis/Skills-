# A ESSÊNCIA DO "O GIRO" (regra fixa para todos os vídeos)

> Leia antes de escrever qualquer roteiro novo. Vale para **todos** os episódios daqui em diante.
> Origem: o episódio 1 teve 35 mil visualizações; os seguintes caíram (6 mil, 1 mil, 200, 32) à medida que a série se afastou desta fórmula.

---

## A fórmula em uma frase

**Um poder de anime, testado na vida real, para resolver um problema humano.**

O vídeo existe para explicar a ciência por trás de um poder que o público já conhece. A história serve à ciência, não o contrário.

---

## Os 6 pilares (todos obrigatórios)

1. **Problema humano real no gancho.** Uma situação que qualquer pessoa entende e sente (medo, perda, limitação, desejo do dia a dia). Ex. do episódio 1: *"E se tu perdesse o controle das mãos…"*
2. **Poder de anime conhecido, nos primeiros segundos.** Citar o anime e o poder cedo, no gancho e na legenda/título (ex.: *"Que nem o Gyro, de JoJo"*). Quem é fã precisa reconhecer em até ~5 s.
3. **A promessa dita em voz alta:** *"No anime é quase magia. Na real, é física."* Todo episódio cumpre essa promessa.
4. **Ciência do dia a dia que ajuda o herói.** Cada "Na real" e cada "Isso existe" explica o poder **e** resolve (ou avança) o problema do Davi. Exemplos com objetos conhecidos: pião, bola com efeito, luva com giroscópio, metrônomo.
5. **Arco emocional pequeno e completo.** Problema → tentativa → falha (piada) → treino → pequena vitória → virada. O vídeo **fecha sozinho**; o gancho para o próximo é bônus.
6. **Pouca coisa em cena.** Um herói, no máximo um mentor, um objeto, um poder. Antagonistas, se houver, são simples e humanos (como os ladrões cômicos do episódio 1).

---

## Regras de ouro

- **TUDO EXTREMAMENTE DETALHADO (regra do usuário).** Independente do tamanho do objeto, da relevância na história ou de ser só cenário: textura, desgaste, etiqueta, parafuso, costura, sujeira, planta, placa. Nada liso ou genérico em cena.
- **Ciência EXCEPCIONALMENTE detalhada (regra do usuário).** Todo "Na real" e "Isso existe" tem infográfico rico: anatomia/mecanismo em corte com rótulos, números reais e unidades, gráfico ao vivo, cada etapa de causa → efeito mostrada, objeto/equipamento real desenhado nos detalhes. A fala pode ser curta; o detalhe vai na imagem.
- **Ninguém atravessa nada (regra do usuário).** Antes de todo render: `PART=N node scripts/collide_check.mjs` tem que responder SEM COLISÕES (pisada de cada personagem × caixa de todo objeto sólido, quadro a quadro).
- **Interação real com objetos (regra do usuário).** O personagem segura de verdade (mão fechada na alça/borda, cotovelo e corpo reagindo ao peso), apoia de verdade (mão na mesa) e nada flutua.

- **Física possível.** Nada de voltar no tempo, apagar metade do mundo ou poderes sem explicação real. Exagero de anime pode, mas a base tem que ser física verdadeira e explicada.
- **Cada episódio funciona sozinho.** Quem nunca viu a série entende tudo. Continuidade fica no fundo, **nunca** como pré-requisito. Evitar "Na parte 3…" como abertura; se precisar retomar, uma frase no meio basta.
- **Mitologia leve.** Não acumular vilões, ordens secretas, mapas e lugares mágicos. Se algo de continuidade entrar, é tempero, não prato principal.
- **Duração: até 2:00** (o ideal é 1:30 a 2:00). Ação sem fala é curta e só quando mostra algo que a narração prometeu.
- **Luta só se servir à ciência.** Se houver confronto, ele demonstra o "Na real" do episódio (ex.: a pedra que curva demonstra o efeito Magnus).
- **Exceção decidida pelo usuário (série "A Onda" em diante): as lutas seguem o padrão da Parte 8 do Davi.** Combos encadeados, coreografia em arco, câmera na mão, peso no corpo, impacto em mangá, sem limite de "luta curta". A fala continua cabendo em cerca de 1:50; a luta (sem fala) pode somar tempo além disso.
- **JoJo e anime como isca de descoberta:** citação falada do anime/poder no início + palavras-chave na legenda do post (nome do anime, do personagem, do poder). Sem visual, nome de técnica, objeto ou personagem da obra na tela (originalidade).

---

## Estrutura padrão do episódio (≈ 1:45)

| Tempo | Bloco | O que acontece |
|---|---|---|
| 0–5 s | **Gancho** | "E se tu…" + problema humano + o poder de anime citado. |
| 5–20 s | **Situação** | Quem é o Davi agora e o que ele precisa resolver neste episódio (sem depender dos anteriores). |
| 20–30 s | **O poder** | "Que nem o [personagem], de [anime]." / "No anime é quase magia. Na real, é física." |
| 30–60 s | **Na real 1** | A física principal, com objeto do dia a dia e infográfico claro. |
| 60–75 s | **Tentativa e piada** | O Davi tenta, falha de um jeito engraçado. |
| 75–90 s | **Isso existe** | Uma aplicação real (tecnologia, esporte, medicina) da mesma física. |
| 90–105 s | **Treino e vitória** | O Davi aplica a física e resolve o problema; momento visual forte (impacto, close do giro). |
| 105–115 s | **Virada + CTA** | Pequena revelação e pergunta para comentar ("O que tu faria com o giro?"). |

---

## Checklist antes de aprovar o roteiro

- [ ] O gancho tem um **problema humano** que qualquer pessoa entende?
- [ ] O **anime e o poder** são citados nos primeiros ~5 s (e cabem na legenda do post)?
- [ ] A frase-promessa ("Na real, é física") ou equivalente está lá?
- [ ] Todo "Na real" e "Isso existe" é **ciência verdadeira**, com objeto do dia a dia, e **ajuda o Davi**?
- [ ] Algum poder é impossível pela física? (se sim, cortar ou explicar)
- [ ] Quem nunca viu a série **entende tudo**?
- [ ] O episódio **fecha sozinho** (arco completo)?
- [ ] No máximo herói + mentor + 1 objeto + 1 poder em destaque?
- [ ] Duração prevista **≤ 2:00**?
- [ ] Ação/luta serve para **demonstrar a ciência**?

## Checklist antes do render

- [ ] Os primeiros 3 s têm imagem forte e o texto do gancho legível.
- [ ] Cada explicação tem um **infográfico simples** (uma ideia por tela).
- [ ] O momento de vitória tem uma **cena de impacto** (arremesso → close do giro → quadro de impacto).
- [ ] Legendas com 1–3 palavras e a palavra-chave em amarelo.

---

## Gancho: modelos que seguem a essência

- "E se tu perdesse **[algo humano]**… e um **[poder de anime]** resolvesse?"
- "E se o **[poder do anime X]** existisse de verdade? Na real, existe, e é física."
- "O **[personagem]** faz **[poder]** no anime. Dá pra fazer na vida real?"

## O que evitar (aprendido com as partes 2 a 4)

- Abrir com retomada ("Na parte 3…").
- Poderes sem física (voltar no tempo, apagar a percepção, etc.).
- Mitologia crescente que exige ter visto os episódios anteriores.
- Lutas sem relação com o "Na real" (lutas longas no padrão da Parte 8 são permitidas, desde que demonstrem a ciência).
- Vídeos acima de 2:00.
- Sumir com a referência ao anime.

---

## Métricas para acompanhar (TikTok)

Anotar por episódio: visualizações, **retenção média**, **% que assistiu até o fim**, **onde as pessoas saem** (gráfico de retenção) e origem do tráfego (Para Você, busca, perfil). Se a saída for nos primeiros 3 s → o problema é o gancho; se for no meio → ritmo/ciência; se for no fim → o arco não fechou.

---

## Ideias de episódios na essência (exemplos)

- **A pedra que curva** (efeito Magnus): o Davi precisa acertar algo atrás de um obstáculo; "que nem o giro do Gyro"; Na real: chute com efeito no futebol; Isso existe: navio com rotor (Flettner).
- **Girar para não cair** (giroscópio): o Davi atravessa uma ponte estreita; Na real: bicicleta em movimento não cai; Isso existe: estabilizador de câmera/celular.
- **Girar para curar** (ritmo e cérebro): ajudar alguém com tremor; Na real: metrônomo e fisioterapia; Isso existe: luva com giroscópio.
- **O giro que guarda força** (volante de inércia): mover algo pesado; Na real: pião que gira muito tempo; Isso existe: ônibus movido a volante de inércia.

## Regras novas (A Onda, a partir do Ep. 2)
- **Som do Hamon (mp3 do usuário, `assets/sfx/hamon_momento.mp3`)**: toca UMA vez por episódio, só no momento mais importante do poder. No resto, os sons próprios da Onda.
- **Golpes visíveis**: antecipação maior, rastro do golpe (arco desenhado), congelamento de 3–4 quadros no contato com clarão e anel de impacto no ponto exato, close de mangá de ~0,4 s nos golpes importantes, reação com peso, câmera vendo os dois e o golpe inteiro, sem nada na frente.
- **Poses humanas**: toda pose caída/sentada tem que ser possível pra um humano (joelho só dobra pra trás: lkn/rkn positivo). Revisar quadro a quadro em tamanho cheio antes de entregar.
