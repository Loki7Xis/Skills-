# Análise visual dos vídeos de referência (quadro a quadro)

Fonte: os 2 vídeos enviados (85 s cada, 1080x1920; o vídeo 1 a 60 fps e o vídeo 2 a 30 fps).
Método: detecção automática de cortes, 1 quadro do meio de cada plano, recortes em resolução cheia, cores amostradas em pixel e medição da faixa de legenda quadro a quadro.

Arquivos de apoio: `producao/prancha_proporcoes.png` e `producao/referencia_rosto.png`.

---

## 1. Técnica geral (o mais importante)

**Personagens = recortes 2D vetoriais. Cenários = 3D.**

- Os bonecos **não são modelos 3D**. São desenhos vetoriais chapados (formas simples com preenchimento liso), montados como marionete de recorte: cabeça, tronco, braços e pernas são peças separadas que giram nas juntas.
- Eles ficam **posicionados dentro de um cenário 3D de verdade**: o piso xadrez em perspectiva, os armários, o corredor e o telhado do vídeo 1, e a cozinha e a academia do vídeo 2.
- Cada personagem tem **variações de vista**: frente, 3/4 e perfil (correndo, andando de lado). A troca de vista acontece de acordo com a ação.
- Por cima de tudo vem um **pós-processamento pesado**: profundidade de campo, brilho (bloom), raios de luz, poeira, granulação e vinheta. É isso que faz o 2D chapado parecer "integrado" no 3D.

## 2. Personagem: construção e proporções

Medido no plano "se espreguiçou" (vídeo 2, 4,85 s), personagem de pé e de frente:

| Parte | % da altura total | Observação |
|---|---|---|
| Cabeça + cabelo | **21%** | ≈ 5,4 cabeças de altura total. A cabeça é grande, mas o corpo é alto e magro. |
| Tronco (camiseta) | **32%** | Retângulo levemente afunilado, a largura ≈ a largura da cabeça |
| Short / quadril | **18%** | Retângulo, com uma divisão no meio para as pernas |
| Pernas (abaixo do short) | **29%** | Tubos retos e longos, sem joelho desenhado |

- **Braços:** tubos retos e finos (~0,2 da largura da cabeça), compridos (a mão chega no meio da coxa). Manga curta = um semicírculo da cor da camiseta no ombro, com contorno.
- **Mãos:** formato de luva (palma oval + polegar separado), com 2 ou 3 traços curtos marcando os dedos. Nos closes, a mão é desenhada grande, com dedos separados.
- **Pés:** descalço = oval com traços de dedos. Tênis = forma arredondada branca ou cinza, com sola.
- **Pescoço:** retângulo curto da cor da pele, com sombra embaixo do queixo.

### Cabeça e rosto (ver `producao/referencia_rosto.png`)
- **Cabeça:** círculo levemente achatado. **Orelhas:** semicírculos nas laterais, na altura dos olhos.
- **Olhos, expressão normal:** 2 pontos pretos pequenos e bem próximos, no centro do rosto. **Fechados:** arcos (∪).
- **Olhos de susto:** círculos brancos com contorno cinza e pupila preta pequena (olhos "arregalados").
- **Sobrancelhas:** barras grossas, escuras e arredondadas, sempre presentes. A inclinação define a emoção (raiva = inclinadas pra dentro; tristeza = pra fora).
- **Boca:** traço curto (neutra), arco (sorriso) ou **"O" aberto roxo-escuro com língua rosa** (susto, bocejo).
- **Nariz:** quase nunca aparece; às vezes é só uma sombra sutil.
- **Cabelo:** mancha marrom única com borda ondulada (cachos) e **um arco de brilho** claro no topo. Barba = mancha escura com a mesma lógica.

### Sombreamento e contorno
- **Preenchimento chapado** + **uma sombra lateral grande** (meia-lua mais escura no lado oposto à luz), com borda suave.
- **Luz de recorte (rim light):** um filete claro, amarelado, na borda do lado iluminado. Aparece em quase todo plano, porque a luz principal vem de trás (janela/sol).
- **Contorno fino** em tom mais escuro que o próprio preenchimento (não é preto), e às vezes some no lado iluminado.
- **Textura:** trama fina diagonal nos tecidos (a camiseta tem textura de malha) + granulação geral de filme.

### Paleta medida (pixels do quadro)
| Elemento | Cor |
|---|---|
| Pele clara (lado iluminado) | `#F5B46A` / `#FDC075` |
| Pele (perna, sombra) | `#D18664` |
| Cabelo castanho | `#936348` |
| Camiseta cinza | `#AEA5A3` |
| Short azul | `#414E78` |
| Amarelo da legenda | `#F3B734` |

Pele bem alaranjada e saturada; roupas em tons dessaturados; azul-marinho e cinza dominam.

## 3. Cenários

- **Modelados em 3D simples** (caixas, cilindros), com **texturas pintadas/ilustradas**: tijolo, parquet, azulejo, cortiça com bilhetes, pôsteres.
- **Luz:** quase sempre **contraluz quente** vindo de uma janela ou do sol, com raios de luz visíveis, poeira brilhando no ar e áreas estouradas de brilho.
- **Profundidade de campo forte:** o fundo bem desfocado, com bokeh (bolinhas de luz verdes das árvores na janela da academia).
- **Ambientes do dia a dia** reconhecíveis: quarto, cozinha, academia, escola, refeitório e telhado.
- **Marca d'água orgânica:** o @ do canal aparece na camiseta, em placas, quadros ("TREINO DO DIA ... @rmhkaiser") e bandeiras.

## 4. Telas de ciência (explicações)

- **Fundo escuro desfocado**, roxo/azul ou marrom/dourado, com bokeh e partículas.
- **Objetos 3D estilizados e repetidos em grade:** esferas com setas vermelho/azul (ímãs atômicos), neurônios laranja com núcleo roxo brilhante, glóbulos vermelhos.
- **Rótulos em minúsculo**, fonte condensada em negrito, amarelo com contorno escuro ("átomo", "ferro", "água", "madeira") ou valores ("4 g", "20 kg", "3 T", "200 km/h").
- **"Raio-X" do personagem:** a silhueta vira azul translúcida, brilhante, com partículas dentro.

## 5. Câmera e montagem

| Métrica | Vídeo 1 | Vídeo 2 |
|---|---|---|
| Cortes detectados | 43 | 37 |
| Duração média do plano | ≈ 2,0 s | ≈ 2,3 s |
| Planos de ciência | ≈ 6 | ≈ 7 |

- **Câmera sempre em movimento lento:** aproximação lenta (push-in) ou pan suave. Quase nunca fica parada.
- **Planos variados:** close no rosto (reação), plano médio (cintura pra cima), plano geral (ambiente inteiro), detalhe da mão/objeto e plongée (de cima).
- **Ângulos levemente baixos ou inclinados** nas cenas de ação.
- **Cortes secos**, sem transição elaborada. Ocasionalmente um flash/brilho no portal.
- **Ação física exagerada e cômica:** a frigideira na testa, o haltere voando, a rasteira com a barra.

## 6. Legenda (medida quadro a quadro)

| Propriedade | Valor |
|---|---|
| Fonte | Roboto Condensed, negrito (~800), CAIXA ALTA |
| Tamanho | altura das maiúsculas ≈ **59 px** num quadro de 1080x1920 (fonte ≈ 83 px) |
| Posição | centro horizontal; centro vertical em **≈ 73% da altura** |
| Cores | branco `#FFFFFF`; palavra-chave em **amarelo `#F3B734`** |
| Contorno | preto, fino (~5 px) + sombra suave preta |
| Palavras por vez | **1 a 3** |
| Troca | **média 0,71 s**, mediana 0,72 s (mín. 0,13 s, máx. 1,8 s); 119 trocas em 85 s |
| Animação de entrada | **nenhuma**: aparece seca, no corte da palavra |

## 7. Pós-processamento (aplicado no quadro inteiro)

1. Profundidade de campo (fundo desfocado).
2. Bloom nas áreas claras (janelas, portais, raios).
3. Raios de luz (god rays) + partículas de poeira.
4. Correção de cor quente (realces amarelados, sombras azuladas/roxas).
5. Vinheta escura nas bordas.
6. Granulação/textura de papel por cima de tudo.

## 8. O que mudar na produção do @menteoculta

O meu protótipo anterior errou no ponto principal: fiz os personagens em 3D. O caminho certo para ficar com essa cara é:

1. **Desenhar os personagens em 2D vetorial (SVG gerado por código)**, como marionete de recorte, seguindo as proporções e o rosto da seção 2, com as vistas de frente, 3/4 e perfil.
2. **Colocar essas marionetes como planos dentro do cenário 3D (Three.js)**, sempre virados pra câmera, com sombra no chão.
3. **Cenários 3D com texturas ilustradas** e contraluz quente.
4. **Pós-processamento da seção 7.**
5. **Legenda exatamente com as medidas da seção 6**, trocando a cada ~0,7 s, sincronizada com a narração.
6. **Planos de ~2 s**, câmera sempre em movimento lento.
