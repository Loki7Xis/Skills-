# Ande Firme — protótipo de e-commerce com personalizador 3D

Protótipo navegável de uma loja de sandálias artesanais personalizadas: catálogo baseado nas peças reais do ateliê, personalizador 3D em etapas, sacola, checkout demonstrativo, confirmação e painel da proprietária com quadro de produção.

> **Marca:** Ande Firme — logo em `public/img/marca/`, nome e contatos em `src/config/brand.ts`. Valores e prazos são demonstrativos.

## Rodar

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # gera dist/ (site estático, abre em qualquer hospedagem)
npm run preview
```

As rotas usam hash (`/#/admin`), então o `dist/` funciona em qualquer hospedagem estática sem configurar redirecionamentos.

## Roteiro de demonstração

1. **Loja** (`/`) → *Personalizar agora* ou *Conhecer modelos*.
2. **Personalizador** (`/#/personalizar/<modelo>`): gire/aproxime a sandália, troque a vista (3/4, superior, lateral, detalhe), veja o par ou a foto original. Etapas: numeração → cor da base → cor das tiras → materiais + tom das pedras → decoração → posição → revisão. O preço é recalculado a cada escolha.
3. **Sacola** → **Checkout** (Pix ou cartão simulados; nenhum dado de cartão é pedido) → **Confirmação** com número do pedido e prazo de produção.
4. **Painel** (`/#/admin`, login já preenchido): visão geral, lista de pedidos, **ficha de produção** com o 3D exato da cliente (imprimível), mudança de status e **quadro Kanban** (arrastar ou usar as setas).
5. **Produtos** (no painel): adicione, edite ou remova modelos sob encomenda e peças de pronta-entrega (com foto e estoque por numeração), pause modelos e desligue materiais. A loja atualiza na hora.

*Restaurar exemplos* (no painel) recria os pedidos de exemplo.

## Estrutura

```
src/
  config/brand.ts        identidade provisória, prazo de produção, frete grátis
  data/models.ts         20 modelos (geometria, cores, materiais, tamanhos, "assinatura" 3D)
  data/options.ts        cores, materiais (com fotos), estilos, posições e preços adicionais
  data/catalog.ts        pronta-entrega (estoque por numeração), inspirações, novidades
  lib/pricing.ts         todas as regras de preço e frete
  lib/orders.ts          repositório de pedidos (localStorage) + pedidos de exemplo
  lib/settings.ts        disponibilidade de materiais/modelos controlada pelo painel
  lib/storage.ts         persistência local segura + store reativo
  store/cart.ts          sacola persistente
  three/                 modelagem 3D procedural (sola, tiras, ornamentos, layout, visualizador)
  pages/                 loja, personalizador, sacola, checkout, confirmação
  pages/admin/           painel, pedidos, ficha, produção (Kanban), catálogo
public/img/              fotos reais dos modelos e recortes dos materiais
```

### Como o 3D funciona

Nada é baixado: sola, tiras e ornamentos são gerados em código (Three.js / React Three Fiber).

- **Sola** extrudada a partir do contorno real (bico quadrado ou arredondado), com relevo de borracha em textura procedural.
- **Tiras** são tubos ao longo de curvas, com textura de cordão de cetim enrolado ou fita trançada.
- **Ornamentos** modelados com volume: pérolas, strass com taça, gotas e navetes lapidadas, rivolis com halo, flores de cristal e esmaltadas, borboleta, âncora, leme, girassol, estrela-do-mar, tartaruga, concha, coração de pérolas, corrente com pingente e a placa de miçangas dos modelos étnicos.
- `three/layout.ts` transforma a configuração (materiais + estilo + posição) em uma composição. O estilo **Assinatura** reproduz a sequência da foto de cada modelo.
- Se o dispositivo não tiver WebGL, aparece a foto do modelo no lugar.

## Banco de dados (Supabase)

A loja funciona em dois modos:

- **Demonstração** (padrão): os dados ficam no navegador de quem usou.
- **Banco de dados**: preencha `public/config.js` (ou `config.js` no site publicado) com a URL e a chave *anon* do Supabase. O passo a passo está em [`supabase/COMO-CONECTAR.md`](supabase/COMO-CONECTAR.md) e o esquema com as regras de segurança em [`supabase/schema.sql`](supabase/schema.sql).

No modo banco:
- as clientes criam pedidos pela função `create_order` e não conseguem ler pedidos alheios;
- a proprietária entra com e-mail e senha (Supabase Auth mais a tabela `admins`);
- catálogo e ajustes ficam em `store_state`, e as fotos no bucket `produtos`.

### Projeto em produção

O banco já está criado: projeto Supabase `ande-firme` (região São Paulo). O arquivo [`supabase/config.producao.js`](supabase/config.producao.js) traz a URL e a chave pública. Para publicar o site conectado:

```bash
npm run build
cp supabase/config.producao.js dist/config.js   # o public/config.js do repositório fica vazio (modo demonstração)
```

### Pagamentos (Mercado Pago)

Pix e cartão pelo Checkout Pro do Mercado Pago. O preço é recalculado no servidor, e o pedido vira "pago" quando o Mercado Pago confirma. Para ativar, basta colocar o secret `MP_ACCESS_TOKEN` no Supabase: veja [`supabase/PAGAMENTOS.md`](supabase/PAGAMENTOS.md).

## Próximos passos para produção

- **Frete** real (Correios / Melhor Envio) no lugar de `shippingFor`.
- Edição de preços, cores e prazos pelo próprio painel.
- Notificação de novo pedido (e-mail / WhatsApp) para a proprietária.
