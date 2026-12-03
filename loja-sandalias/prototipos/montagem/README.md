# Montagem com fotos (protótipo)

Página que monta a sandália em camadas de foto, no lugar do 3D: cor da base e das
tiras, estampa da sola, acabamento (cetim, strass), 11 modelos de pedras nas tiras,
corrente com pingente e até 4 enfeites laterais + 1 no centro.

- `index.html`: a página; `dados.json` (chinelo) e `dados-sandalia.json` (sandália com tira no calcanhar): eixo de cada tira, pinos e largura.
- `p-*.png`, `cristal.png`: peças recortadas das fotos de estúdio da Ande Firme
  (recorte com SAM/rembg e ampliação 4× com Real-ESRGAN; ver `tools/montagem/`).
- `base*.png` e `tiras*.png` **não** estão no repositório: as bases de teste são fotos
  de catálogo da marca. Para rodar, coloque ao lado a foto de base (vista de cima,
  fundo removido) e a máscara das tiras, gerados com `tools/montagem/`.
- O zip `ande-firme-montagem.zip` (fora do git) traz a versão completa e um arquivo
  único que abre com dois cliques.
