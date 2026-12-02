# Prompt para continuar o projeto Ande Firme em outra sessão

> Cole tudo abaixo da linha numa sessão nova do Claude Code, com o repositório `loki7xis/skills-` aberto.

---

Você vai continuar o desenvolvimento da loja **Ande Firme**: sandálias artesanais bordadas à mão, personalizadas pela cliente com visualização 3D. A proprietária se chama Franci e a loja fica na Bahia. Responda sempre em **português do Brasil**.

## Onde está o código

- Repositório `loki7xis/skills-`, pasta **`loja-sandalias/`**, branch **`claude/keen-gauss-otqff6`**. Continue nessa branch, a não ser que eu peça outra.
- Stack: **Vite 5 + React 18 + TypeScript + Tailwind 3 + React Three Fiber (three 0.170, drei 9) + Supabase (supabase-js 2.45.4)**. Ícones: lucide-react. Rotas: HashRouter (`/#/admin`).
- Leia primeiro o `loja-sandalias/README.md`. Ele tem o roteiro de demonstração e a estrutura de pastas.

## Comandos

```bash
cd loja-sandalias
npm install
npm run dev               # http://localhost:5173 (modo demonstração, sem banco)
npm run build             # dist/ (site estático)
npm run build:single      # Ande-Firme-Demonstracao.html: arquivo único para mandar à cliente (sempre modo demonstração)
npm run build:functions   # gera as Edge Functions e confere que o preço do servidor bate com o da loja
```

**Zip do site conectado ao banco:**

```bash
npm run build && cp supabase/config.producao.js dist/config.js && (cd dist && zip -qr ../ande-firme-site.zip .)
```

O `public/config.js` do repositório fica vazio de propósito, assim `npm run dev` e o HTML de demonstração rodam sem banco.

## O que já está pronto

**Loja**
- Home com hero, parallax e revelação das fotos como cortina.
- Catálogo com 20 modelos, pronta-entrega com estoque por numeração, inspirações e novidades.
- Sacola persistente, checkout, confirmação do pedido.
- Menu de três barrinhas que vira X, com menu em tela cheia no celular.
- Marca: logo em `public/img/marca/`, nome e contatos em `src/config/brand.ts`. Paleta preto, dourado e marfim. Fontes Cormorant Garamond + Jost.

**Personalizador 3D** (`src/pages/Customizer.tsx` e `src/three/`)
- Sandálias geradas por código, sem arquivos 3D:
  - sola extrudada;
  - tiras em tubo com textura de cordão;
  - cristais lapidados, com ambiente de joalheria em `textures.ts`;
  - ouro, pérolas, drusa e esmalte.
- Peças em `ornaments.tsx`: gota, navete, rivoli, strass, flor de cristal e esmaltada, borboleta, âncora, leme, girassol, estrela-do-mar, tartaruga, concha, coração de pérolas, espiga opalina, laço de contas, nautilus, estrela e concha esmaltadas, conta de cristal, correntes (coração, pontos de luz, cauda de sereia) e placa de miçangas dos modelos étnicos.
- `layout.ts` transforma a configuração em composição. Cada modelo tem uma `signature` em `src/data/models.ts` com:
  - `pattern`: sequência na tira;
  - `centerpiece` e `applique`;
  - `chain`, `strassWrap` e `wrapStyle`;
  - `pieceScale` e `cluster`.
- 8 etapas: modelo, numeração, cor da base, cor das tiras, materiais e tom das pedras, decoração, posição, revisão. O preço é recalculado em `src/lib/pricing.ts`.
- Ferramenta de desenvolvimento: `npm run dev` e abrir `/compare.html?m=<id>&v=foto` mostra a foto ao lado do render.

**Painel** (`/#/admin`, `src/pages/admin/`)
- Visão geral.
- Pedidos: busca, filtros, ficha de produção com o 3D da cliente, status em 6 etapas, impressão e exclusão.
- Quadro Kanban de produção.
- **Produtos**:
  - Adicionar, editar ou remover modelos e peças de pronta-entrega, com foto e estoque.
  - **Montador de 3D com prévia ao vivo**: peça central, aplique, sequência da tira, revestimento, corrente, tamanho, cachos, cores e materiais. O painel mostra o preço final que a cliente verá.
  - Ligar e desligar materiais.

**Banco de dados (Supabase, projeto real)**
- Projeto **`ande-firme`**, id `tgvvsaxffzftvhtzqtoz`, região sa-east-1, organização "cejaap-demo". URL `https://tgvvsaxffzftvhtzqtoz.supabase.co`. A chave pública *anon* está em `supabase/config.producao.js`.
- Esquema e regras de segurança em `supabase/schema.sql` (idempotente):
  - `orders` (só administradoras leem ou alteram);
  - `store_state` (catálogo e ajustes; leitura pública, escrita só de admin);
  - `admins` mais `is_admin()`;
  - RPCs `create_order`, `ready_sold` e `order_payment`;
  - bucket público `produtos` para fotos, com envio só de admin.
- A camada do site fica em `src/lib/remote.ts`. Catálogo e ajustes sincronizam em `catalog.ts` e `settings.ts`; pedidos em `orders.ts`. Sem `config.js`, tudo cai no localStorage (modo demonstração).
- Administradoras cadastradas: `franci.abnen@gmail.com` (proprietária) e `joaquim.digitalweb@gmail.com`. As senhas **não** ficam no repositório; peça ao usuário se precisar.

**Pagamentos (Mercado Pago, Checkout Pro)**
- Edge Functions já publicadas no projeto real:
  - **`criar-pagamento`** (verify_jwt ligado): recalcula o preço no servidor e cria a preferência no Mercado Pago, com Pix ou cartão até 3x.
  - **`pix-pedido`** (verify_jwt ligado): Pix direto na chave da loja (Nubank). Recalcula o preço, grava o total no pedido e devolve o BR Code com identificador `AF<número>`. Precisa dos secrets `PIX_KEY`, `PIX_NAME` e `PIX_CITY`; a equipe confirma o Pix no painel. O cartão continua no Mercado Pago.
  - **`webhook-mercadopago`** (verify_jwt desligado): consulta o pagamento na API do Mercado Pago e só então marca o pedido como `pago`. Pagamento com valor menor fica `valor_divergente`.
- O código-fonte das funções está em `supabase/functions-src/`. O deploy é a versão gerada em `supabase/functions/*/index.js`, publicada com o conector do Supabase (`deploy_edge_function`, entrypoint `index.js`).
- **Pendente:** o secret `MP_ACCESS_TOKEN` ainda **não foi configurado**. Sem ele, a função responde `pagamento_nao_configurado` e a cliente vê "vamos te chamar no WhatsApp". O passo a passo está em `supabase/PAGAMENTOS.md`. O token é secreto: o usuário coloca direto no Supabase, nunca no chat.

## Cuidados importantes

- Depois de mudar preços ou modelos **no código**, rode `npm run build:functions` e publique as duas funções de novo. Mudanças feitas **pelo painel** já valem sozinhas.
- Mudanças no esquema: edite `supabase/schema.sql` e aplique no projeto com `apply_migration`. Rode `get_advisors` depois. Os avisos sobre `create_order`, `ready_sold` e `order_payment` serem públicas são intencionais.
- Testes já usados: Playwright (Chromium pré-instalado, use `--use-angle=swiftshader`) e Supabase local via CLI com Docker. Nesse ambiente, o realtime e o edge-runtime do CLI não sobem; as funções foram testadas com Deno local mais um Mercado Pago simulado.
- O tempo real do painel nunca foi confirmado em produção. Existe uma reserva: o painel recarrega a cada troca de página, ao voltar para a aba e a cada minuto.
- O 3D é procedural e aproximado. Escanear as fotos com TripoSR ou profundidade monocular foi testado e não ficou bom (`tools/scan/README.md`). Para fidelidade total, o caminho é fotogrametria com várias fotos de cada peça.
- Entregáveis gerados para o usuário: `ande-firme-site.zip` (para publicar, por exemplo no Netlify Drop) e `Ande-Firme-Demonstracao.html`. Ambos são ignorados pelo git, exceto o HTML. Existe também uma página de demonstração privada no claude.ai.

## Próximos passos sugeridos

1. Acompanhar o primeiro pagamento real, depois que o usuário configurar o `MP_ACCESS_TOKEN`.
2. Aviso de pedido novo para a proprietária, por e-mail ou WhatsApp.
3. "Esqueci a senha" no login do painel.
4. Desligar cadastros novos e ativar a proteção contra senhas vazadas no Supabase. São opções da tela de Authentication, que o usuário precisa fazer manualmente.
5. Frete real (Correios ou Melhor Envio) no lugar da tabela fixa de `shippingFor`.
6. Baixa de estoque da pronta-entrega no servidor quando o pagamento é aprovado.
7. Trocar a foto do Sereia Rosé por uma sem a moldura do Instagram.

Antes de qualquer mudança grande, confira o estado atual com `git log --oneline -15` e `git status`.
