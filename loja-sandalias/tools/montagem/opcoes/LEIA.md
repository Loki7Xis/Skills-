# Fotos das opções do personalizador

As fotos em `public/img/opcoes/` (formato, sola, acabamento, pedras e corrente) são feitas com o motor da montagem (`src/montage/engine.ts`) e as peças do ateliê.

1. Copie `thumbs.html` para a raiz de `loja-sandalias/` e rode `npx vite --port 5179`.
2. `node renderizar.cjs '<json com as variantes>'` grava os PNG em `th/` (ao lado do script; não vai para o git).
3. `python3 recortar.py` tira a marca da base, recorta e salva os JPG em `public/img/opcoes/`.
4. Apague o `thumbs.html` da raiz.

As sola foram feitas com a base escura (`_col: { base: '#3A3330' }`) para as estrelas aparecerem, e as correntes com um recorte mais fechado (`110,330,410,630`).
As fotos dos cabedais (`public/img/cabedais/`) são fotos reais da Franci, só reduzidas para 760 px.
