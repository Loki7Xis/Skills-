# Estudo da qualidade dos cenários da referência

Material: 17 cenários dos 6 vídeos (quarto, cozinha, academia, corredor, refeitório, arena, telhado, cidade aérea, rua de dia e de noite, rio, repartição, cofre, mata, lagoa, floresta, masmorra), medidos em pixel e vistos de perto. Comparação com a nossa cena do quarto.

Arquivos de apoio: `producao/estudo/cenarios.jpg` (os 17 lado a lado + a nossa) e `producao/estudo/texturas.jpg` (detalhes em zoom).

---

## 1. Medidas (imagem inteira, média dos 17 cenários)

| Medida | Referência | Faixa | Nossa cena | Diagnóstico |
|---|---|---|---|---|
| Brilho médio | **0,46** | 0,18 (masmorra) – 0,63 (cozinha) | 0,59 | clara demais |
| Contraste | 0,18 | 0,10 – 0,22 | 0,19 | ok |
| Saturação | 0,31 | 0,11 (cofre) – 0,49 (telhado, noite) | 0,27 | um pouco baixa |
| Tom quente (R−B) | **+0,064** | −0,10 (masmorra) – +0,25 (telhado) | +0,159 | **quente demais em tudo** |
| Áreas estouradas | **1,6%** | até 6,8% (janela da cozinha) | 0,1% | **a luz não estoura** |
| Preto profundo | 0,9% | até 6,1% | 0,7% | ok |
| Nitidez do fundo | 5,4 | 1,1 (lagoa) – 13,2 (cidade) | 5,3 | ok |
| Densidade de detalhe | **9,5%** | 2,8 – 24,4% | 7,3% | **pouco objeto e textura** |

**Paleta das sombras**: na referência as sombras e cantos são **azul-arroxeados** (`#4c424f`, `#463b61`, `#2f3459`, `#2d3969`, `#342a44`). Na nossa cena as sombras são **marrons** (`#654b41`). É a diferença de cor mais visível.

## 2. Luz

- **Uma fonte principal forte e estourada**, quase sempre visível no quadro: a janela, o sol ou a porta. Ela chega a branco puro (1–7% do quadro estourado) e espalha brilho em volta (bloom).
- **Contraluz**: a luz vem de trás ou do lado do personagem, nunca de frente. As sombras dos personagens e objetos vêm na direção da câmera.
- **Poças de luz e cantos escuros**: o chão iluminado pela janela contrasta com cantos e teto mais escuros, que fazem uma vinheta dentro da própria cena.
- **Luz quente, sombra fria**: o realce é amarelo-alaranjado e a sombra puxa pro azul-arroxeado. A cena só parece "quente" no geral quando o sol ocupa o quadro (telhado, cozinha). Ambientes internos neutros (academia, cofre) são quase cinza-azulados.
- **Noite**: céu e paredes azul-roxo bem escuros, com janelas amarelas acesas como únicas fontes (saturação alta, brilho 0,24).

## 3. Materiais e texturas (vistos de perto)

As texturas são **pintadas à mão, ilustradas**, não fotográficas nem lisas:
- **Madeira**: tacos com **veios curvos desenhados** em cada peça, variação de tom entre peças e frestas escuras.
- **Tijolo e pedra**: cada tijolo com tom levemente diferente, argamassa clara e manchas.
- **Azulejo**: rejunte nítido e pouca variação de cor. **Granito**: pontilhado.
- **Metal (cofre)**: cinza-azulado com reflexo suave e rebites.
- **Cortiça**: granulado marrom, com papéis presos por tachinhas.
- **Tecido** (cortina, coberta): dobras verticais e listras, sempre com textura.
- **Parede**: nunca lisa. Tem grão de papel, manchas sutis e degradê de luz.
- Tudo por cima com **granulação de filme** e leve suavização.

## 4. Objetos e decoração (o que dá "vida")

- **Muitos objetos pequenos e específicos**: cabide pendurado, argolas da cortina, bilhetes no quadro, porta-lápis, fios, extintor, quadro "TREINO DO DIA", relógio de parede, bandeiras com ícones, luminárias penduradas.
- **Placas e textos em português**: "ACADEMIA", "RELOJOARIA", "TREINO DO DIA", e o @ do canal em placas, quadros e camisetas.
- **Camadas de profundidade**: frente (objeto desfocado), meio (personagem nítido), fundo (cenário desfocado) e muito fundo (janela, céu ou cidade estourada).
- **Multidões e elenco de fundo** em cenas públicas: refeitório, arena, repartição.

## 5. Geometria, câmera e lente

- **Ambientes 3D completos**: parede, chão e muitas vezes **teto visível** (corredor em arco, refeitório, academia), com rodapé, molduras e batentes, ou seja, tudo tem espessura.
- **Lente grande-angular** em interiores (perspectiva forte, linhas convergindo, como no corredor) e **teleobjetiva** em closes (fundo achatado e muito desfocado).
- **Câmera na altura do peito**, levemente de baixo pra cima nas cenas de ação. Plongée (de cima) pra cidade e telhado.
- **Desfoque de fundo** variável: forte em closes (lagoa: nitidez 1,1), quase nenhum em vistas aéreas (cidade: 13,2).

## 6. Exteriores

- **Perspectiva atmosférica**: o que está longe fica mais claro, mais azul e menos saturado (morros em camadas na mata, prédios do outro lado do rio).
- **Árvores** feitas de cachos arredondados com textura de folha pintada, em tons variados de verde.
- **Cidade aérea**: maquete densa de quarteirões com telhados variados (detalhe 24%), vista de cima.
- **Água**: verde-acinzentada, com ondulações desenhadas e reflexo suave.
- **Céu** em degradê, com prédios ou morros recortados no horizonte e às vezes estourado pelo sol.

## 7. Diagnóstico da nossa cena do quarto

| Problema | Correção |
|---|---|
| Clara e quente demais no geral | baixar a exposição (brilho alvo ~0,46) e tirar o tom quente das sombras e paredes |
| Sombras marrons | puxar sombras e cantos pro azul-arroxeado (luz ambiente fria e roxa, correção de cor nas sombras) |
| Janela não estoura | deixar o vidro e a cortina passarem do branco (1–3% do quadro), com bloom em volta |
| Paredes e chão lisos | textura pintada: veios nos tacos, grão de papel e manchas na parede |
| Poucos objetos | cabide, argolas da cortina, fios, porta-lápis, chinelo, roupa na cadeira, tomada, calendário, placa com texto em português |
| Lente fechada demais (38°) | grande-angular (~55°) pra perspectiva do quarto, com o teto aparecendo |
| Sem teto | modelar o teto com luminária e deixar o canto superior escuro |
| Tapete e coberta sem textura | listras com textura de tecido e dobras |
| Profundidade rasa | um objeto desfocado em primeiro plano (pé da cama ou cadeira) |

## 8. Regras de produção pra todos os nossos cenários

1. Uma fonte de luz principal visível e estourada, em contraluz.
2. Realce quente e sombra azul-arroxeada. O "quente" geral só aparece quando o sol estiver no quadro.
3. Brilho médio ~0,45; noite ~0,25.
4. Toda superfície com textura pintada, nunca lisa.
5. No mínimo 8 objetos específicos por ambiente, incluindo 1 placa ou texto em português de SP.
6. Quatro camadas de profundidade (frente desfocada, personagem, fundo, muito fundo estourado).
7. Teto visível em interiores; grande-angular no plano geral, tele no close.
8. Exteriores com perspectiva atmosférica (longe = claro, azul e lavado).
9. Granulação, vinheta e bloom por cima de tudo.
