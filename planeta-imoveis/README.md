# Planeta Imóveis: demonstração de novo site

Este é um site estático para a **Planeta Imóveis**, imobiliária da Pituba, em Salvador/BA (CRECI PJ 2221). Ele foi feito como demonstração comercial de uma presença digital nova. As informações institucionais, os contatos e os **80 imóveis reais** (fotos, preços e descrições) foram reproduzidos do site atual, planetaimoveis.net, em 29/11/2026.

## Estrutura

```
index.html                    página principal (gerada)
imoveis/<slug>/index.html     página de cada imóvel, com URL amigável e SEO (gerada)
assets/css/site.css           sistema visual completo
assets/js/site.js             interações: hero, busca, filtros, galeria, formulários → WhatsApp
assets/js/imoveis-data.js     base de imóveis usada pela busca (gerada)
assets/img/imoveis/<id>/      fotos otimizadas em WebP (as 6 primeiras de cada anúncio)
data/imoveis.raw.json         dados normalizados extraídos do site atual
tools/scrape.py, build.py     coleta e normalização dos dados e das imagens
tools/generate.py             gera as páginas, o sitemap.xml e o robots.txt
```

## Como gerar e visualizar

```bash
cd planeta-imoveis
python3 tools/generate.py        # gera index.html, páginas dos imóveis, sitemap e dados JS
python3 -m http.server 8000      # abra http://localhost:8000
```

Para mudar textos, contatos, a seleção da home ou as fotos do hero, edite as constantes no início de `tools/generate.py` (`EMPRESA`, `HERO`, `CURATED`, `REGIOES`, `COVER`) e gere o site de novo.

## O que está implementado

- Hero em composição dividida, com a manchete aparecendo de baixo para cima (máscara), a imagem entrando por clip-path e um slideshow de três imóveis reais em destaque.
- Busca rápida no hero, por finalidade, região e tipo, ou pelo código do imóvel. Um código exato leva direto ao imóvel.
- Catálogo filtrável por finalidade, região ou bairro, tipo, faixa de valor, quartos e código. Também é possível ordenar os resultados. Os filtros ficam na URL, então uma busca pode ser compartilhada.
- Página de cada imóvel com:
  - galeria em mosaico e lightbox (teclado, toque e miniaturas);
  - descrição organizada;
  - características, valores e mapa carregado sob demanda;
  - formulário de visita e WhatsApp com mensagem que já cita o código do imóvel;
  - imóveis parecidos.
- Formulários de anúncio, contato e visita, todos com validação. Eles abrem o WhatsApp comercial, (71) 99188-0740, com a mensagem pronta. Não há backend fingindo um envio.
- SEO:
  - meta tags e Open Graph;
  - JSON-LD `RealEstateAgent`, `RealEstateListing` e `BreadcrumbList`;
  - sitemap e URLs amigáveis;
  - lazy loading e imagens WebP.
- Responsivo: o menu mobile ocupa a tela inteira, os filtros ficam recolhidos e há uma barra fixa com Ligar e WhatsApp. O site também respeita `prefers-reduced-motion`.

## Observações honestas

- A marca (o monograma "PI" sob o telhado vermelho) foi redesenhada em SVG a partir do ícone atual, porque o arquivo original do logo está atrás de proteção anti-bot.
- O site não tem depoimentos porque não encontramos nenhum verificável.
- Os números exibidos vêm do site atual: o ano de 2013, o CRECI e a contagem de imóveis por bairro.
- No imóvel AR 1941 (Terrazza Balena), as imagens são perspectivas da incorporadora, e a página informa isso.
- O `SITE_URL` (usado no canonical e no sitemap) aponta para `https://www.planetaimoveis.net/`, supondo que este site substitua o atual.
