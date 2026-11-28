# Hefrain Home · Site institucional

Site one-page responsivo para a floricultura **Hefrain Home Decoflor**. Feito só com HTML, CSS e JavaScript, sem dependências e sem build.

## Como abrir
Abra `index.html` no navegador ou publique a pasta inteira em qualquer hospedagem estática (Netlify, Vercel, GitHub Pages, Hostinger…).

## O que personalizar (`assets/js/main.js`, no topo)
- `CONFIG.whatsapp`: número com DDI + DDD, só dígitos (ex.: `5511999998888`). Todos os botões "Encomendar" usam esse número.
- `CONFIG.whatsappDisplay`, `CONFIG.address`, `CONFIG.mapsQuery` (endereço usado no link do Google Maps)
- `PRODUCTS`: nome, descrição, preço, foto, categoria e selo de cada item da coleção.

No `index.html`, substitua também os **depoimentos** (seção Depoimentos) e os **números** do hero (`data-count`) pelos dados reais da loja.

## Estrutura
```
index.html
assets/css/style.css
assets/js/main.js
assets/img/        fotos dos produtos e ambientes
```

## Animações
Preloader com o logo desenhado, título do hero letra a letra, pétalas caindo (canvas), tilt 3D, parallax nas imagens, revelação ao rolar (texto palavra por palavra e imagens em cortina), marquee, cursor personalizado, botões magnéticos, filtro animado da coleção, favoritos com explosão de partículas, depoimentos automáticos, lightbox e formulário que monta a mensagem no WhatsApp. Respeita `prefers-reduced-motion`.
