# Prompt para continuar o projeto Ande Firme em outra sessão

> Cole tudo abaixo da linha numa sessão nova do Claude Code, com o repositório `loki7xis/skills-` aberto. Atualizado em 05/12/2026.

---

Você vai continuar o desenvolvimento da loja **Ande Firme**: sandálias e chinelos bordados à mão, personalizados pela cliente. A proprietária é **Franciele Souza dos Reis (Franci)**, de Cardeal da Silva, na Bahia. Responda sempre em **português do Brasil**, em linguagem simples, porque o usuário não é programador.

## Onde está o código

- Repositório `loki7xis/skills-`, pasta **`loja-sandalias/`**.
- A branch mais recente é **`claude/charming-archimedes-5mgz59`**, com todo o trabalho até agora. Se a sessão nova tiver outra branch de trabalho, comece com `git fetch origin claude/charming-archimedes-5mgz59` e traga esse histórico para a branch nova (`git merge --ff-only FETCH_HEAD`).
- Stack:
  - Vite 5, React 18, TypeScript e Tailwind 3.
  - react-router-dom 7, com HashRouter (`/#/admin`).
  - supabase-js 2.119.
  - lucide-react e qrcode.
  - O 3D antigo (three e React Three Fiber) só sobra em pedidos antigos.
- Leia também o `loja-sandalias/README.md`.

## Comandos

```bash
cd loja-sandalias && npm install
npm run dev               # http://localhost:5173 (modo demonstração, sem banco)
npm run build             # dist/
npm run build:single      # Ande-Firme-Demonstracao.html (arquivo único, demonstração, ~13 MB com vídeos)
npm run build:functions   # gera as Edge Functions e confere preços (servidor = loja) e o CRC do Pix
# zip do site LIGADO ao banco (o que vai para o Netlify):
npm run build && cp supabase/config.producao.js dist/config.js && (cd dist && zip -qr ../ande-firme-site.zip .)
```

- O `public/config.js` fica vazio de propósito, para o dev e o HTML único rodarem sem banco.
- Depois de mudar preços ou modelos **no código**, rode `build:functions` e publique de novo as funções que mudarem, com o conector do Supabase (`deploy_edge_function`, entrypoint `index.js`).
- Quando só muda o nome das variáveis no arquivo gerado, o comportamento é o mesmo e não precisa publicar.

## Testes

- O Playwright usa o Chromium pré-instalado; lance com `--use-angle=swiftshader`.
- **Esse Chromium não toca `.mp4`.** Para testar vídeo, sirva uma cópia `.webm` interceptando a rota.
- Para pular a abertura nos testes, injete `sessionStorage.setItem('andefirme:intro-vista','1')`.
- Use `npx vite preview --port 4173`.

## Estado atual (tudo commitado e enviado)

### Loja
- **Abertura** (`src/components/Intro.tsx`):
  - vídeo dourado de 5 s que termina no selo A|F;
  - aparece uma vez por visita e nunca no painel;
  - tem o botão "Pular" e fecha com Esc;
  - fecha sozinha se o vídeo travar;
  - não aparece com `prefers-reduced-motion`.
- **Hero**: `brand.heroStyle` em `src/config/brand.ts`.
  - `'escuro'` (atual): preto e dourado, "Sua essência. Seu caminho.", foto `public/img/hero/jardim.jpg` (chinelos de pérolas no jardim), botões dourados e três selos de confiança. O cabeçalho fica com texto claro sobre ele.
  - `'claro'`: arco com vídeo de flores que vira o selo A|F.
- **Vitrine da página inicial** (`CabedalShowcase` em `Home.tsx`): passa sozinha pelas fotos dos 16 cabedais; cada uma abre o personalizador com aquele cabedal (`?cabedal=<id>`).
- **Celular**:
  - o parallax só funciona a partir de 1024 px e fica limitado à folga da moldura;
  - a revelação das fotos começa antes e dura menos.
- **Contatos**: WhatsApp (75) 99800-5872 e Instagram @andefirme1, no rodapé, no menu e no botão flutuante "Mais informações".
- **Catálogo**: 20 modelos, pronta-entrega, sacola e checkout.
- As páginas se redesenham quando o catálogo chega do banco (`useCatalog()` em cada página).

### Personalizador: foto fixa do modelo e opções com foto (05/12/2026)
- **No alto fica a foto do modelo**, sem mudar. A montagem ao vivo saiu do personalizador, da vitrine e do painel; o motor continua só na ficha de produção de pedidos sem cabedal.
- **Cada opção tem foto** (`src/components/PhotoChoices.tsx`, `OPT_IMG`): formato, sola, acabamento, pedras e corrente usam `public/img/opcoes/`, geradas com o motor e as peças do ateliê (`tools/montagem/opcoes/LEIA.md`); os enfeites já tinham foto.
- **Etapa "Cabedal"** (`src/montage/cabedais.ts`, fotos em `public/img/cabedais/`): 12 cabedais para as duas tiras e 4 peças frontais, com fotos reais da Franci. Os nomes e materiais foram escolhidos por nós e podem mudar.
  - Com cabedal (`MontageChoice.cabedal`), as etapas de pedras e enfeites somem, e o preço sai dos materiais do cabedal (`montageMaterials`). Posição: `tira-inteira` para as tiras e `centro` para as frontais. O servidor não muda.
- **Painel → Editar modelo**: foto do modelo ao lado e escolhas com foto, incluindo o cabedal.
- **Ficha de produção**: com cabedal, mostra a foto do cabedal e a do modelo.

### Painel: cabedais, fotos das opções, estoque e avisos (05/12/2026)
- **Cabedais pelo painel** (Produtos → Cabedais): criar, editar (foto, nome, descrição, onde vai, valor, materiais) e remover. Ficam em `store_state.catalog.cabedais` (null = lista de fábrica `BASE_CABEDAIS`) e `cabedaisTrash`.
  - **Preço:** cada cabedal tem `price`, somado à base do modelo; com cabedal, materiais e posição são ignorados (`priceBreakdown` e `pricing-server.ts`). O servidor lê os cabedais editados do `store_state`.
- **Fotos das opções** (Produtos → Fotos das opções): a Franci troca a foto de formato, sola, acabamento, pedras, enfeites e corrente. Ficam em `store_state.catalog.photos`; `optImg()` e `optionPhoto()` escolhem a foto dela ou a original.
- **Estoque da pronta-entrega:** o gatilho `orders_stock_on_paid` baixa o estoque (no `store_state.catalog.ready`) uma única vez quando o pedido sai de "recebido" (`orders.stock_applied`). `ready_sold()` agora conta só reservas sem pagamento dos últimos 2 dias.
- **Aviso de pedido novo:** no painel (sininho, faixa, título da aba e aviso do navegador) e por e-mail pela função `aviso-pedido` (`orders.notified_at`, RPC `admin_emails` só para o servidor). O e-mail só liga com o secret `RESEND_API_KEY`: passo a passo em `supabase/AVISOS.md`.

### Tamanhos em pares (07/12/2026)
- A cliente escolhe **33-34, 35-36, 37-38 ou 39-40 BR**. Cada par é guardado pelo primeiro número (`SIZES = [33, 35, 37, 39]` em `src/data/options.ts`); `sizeLabel()` mostra "35-36" e `pairOf()` leva números avulsos antigos (36, 38…) para o par.
- `lib/catalog.ts` converte na hora tamanhos e estoques antigos; o estoque da pronta-entrega no banco já foi convertido para pares (o gatilho de baixa compara o número exato).
- O servidor escreve "tam. 35-36" no e-mail de aviso e no Mercado Pago.

### Motor da montagem de fotos (base das fotos das opções)
- **Código**: `src/montage/`.
  - `engine.ts`: motor em canvas. Pinta a foto da base mantendo a textura e posiciona acabamento, pedras, corrente e enfeites pelo eixo medido de cada tira.
  - `options.ts`: enfeites, pedras, acabamentos, correntes, presets por modelo e regras.
  - `MontageView.tsx`: componente com `snapshot()` (JPEG para a sacola).
  - `dados-chinelo.json` e `dados-sandalia.json`: eixos das tiras, pinos e largura.
- **Imagens**: `public/img/montagem/`.
  - Bases: chinelo e sandália com tira no calcanhar, com as máscaras das tiras.
  - Peças `p-*.png`, recortadas das fotos de estúdio da Franci com SAM/rembg e ampliadas 4 vezes com Real-ESRGAN.
  - Os scripts estão em `tools/montagem/`.
- **Etapas**: modelo, numeração, base (formato, cor e estampa da sola), tiras (cor e acabamento liso, cetim ou cetim com strass), pedras, enfeites e corrente, revisão.
  - **Pedras**: 12 padrões, mais a cor das pedras e os ajustes uma/duas tiras, trios de cristais, degradê e pedra de destaque.
  - **Enfeites**: até 4 laterais e 1 no centro (coração ou placa). Tocar de novo tira o enfeite.
- **Extras**: desfazer, "Surpreenda-me", ver de perto e foto original.
- **Preço**:
  - `applyMontage()` deduz `materials`, `position` e `style` da montagem, e `priceOf` continua igual. Assim **o servidor recalcula o mesmo preço**.
  - O tipo é `SandalConfig.montage?: MontageChoice`.
- **Presets por modelo**: `PRESETS` em `options.ts`, revisados contra as fotos.
  - Incluem `layout` com a posição exata de cada enfeite: `'f'` tira de fora, `'d'` tira de dentro, `'v'` ponta do V.
  - Usam a cor das pedras do modelo (`defaults.stoneColor`). Nos rivolis só o miolo muda de cor.
  - **A composição salva pela Franci no painel (`SandalModel.montage`) tem prioridade sobre o preset.**
- **Ficha de produção do pedido**: mostra a mesma montagem. Pedidos antigos sem montagem ainda abrem no 3D.
- **Protótipo isolado**: `prototipos/montagem/`. O `ande-firme-montagem.zip` fica fora do git.

### Banco (Supabase)
- Projeto **`ande-firme`**, id `tgvvsaxffzftvhtzqtoz`, região sa-east-1. A chave pública está em `supabase/config.producao.js`.
- O esquema e as regras de segurança estão em `supabase/schema.sql`:
  - `orders` só é lida e alterada por administradoras;
  - `store_state` guarda catálogo e ajustes;
  - há também `admins` e `is_admin()`, as RPCs `create_order`, `ready_sold` e `order_payment`, e o bucket `produtos`.
- Administradoras: `franci.abnen@gmail.com` e `joaquim.digitalweb@gmail.com`. As senhas não ficam no repositório.
- O catálogo no banco tem os 6 produtos de pronta-entrega mais o **"Teste de pagamento" (id `teste-pix`, R$ 0,01)**. Remova depois do teste.
- Pedidos de **menos de R$ 1 não pagam frete**; a regra existe só para o teste de centavos.
- No último exame, **não havia nenhum pedido** no banco. O pedido de teste nº 1045 foi apagado por alguém.

### Pagamentos
- **Pix direto na chave da Franci**, função `pix-pedido`:
  - celular +55 75 99800-5872, Franciele Souza dos Reis, Cardeal da Silva;
  - a chave fica em `brand.pix` (`src/config/brand.ts`), e os secrets `PIX_KEY`, `PIX_NAME` e `PIX_CITY` do Supabase, se existirem, têm prioridade;
  - a função recalcula o preço e gera o BR Code com o identificador `AF<número>`;
  - a página do pedido mostra o QR Code, o copia e cola e o botão "Enviar comprovante" pelo WhatsApp;
  - **a confirmação é manual**: a Franci confere o Pix no Nubank e toca em "Pagamento confirmado" no painel;
  - o QR Code com a chave do usuário foi lido certo por um banco de verdade.
- **Cartão pelo Mercado Pago**, funções `criar-pagamento` e `webhook-mercadopago`:
  - **inativo**, porque falta o secret `MP_ACCESS_TOKEN`;
  - o checkout pergunta ao servidor (`{probe:true}`) e esconde a opção de cartão enquanto ele não existir;
  - o passo a passo está em `supabase/PAGAMENTOS.md`;
  - o token é secreto: o usuário cola direto no Supabase, nunca no chat.
- Se precisar cadastrar secrets: o formulário do conector (`create_edge_function_secret`) falhou nesta sessão por tempo esgotado e por recusa. Peça ao usuário para cadastrar pelo painel do Supabase.

### Entregáveis
- **`ande-firme-site.zip`**: site ligado ao banco, para publicar no Netlify Drop. Fica fora do git.
- **`Ande-Firme-Demonstracao.html`**: demonstração, sempre sem banco. Gera Pix real se alguém pagar.
- **Páginas privadas no claude.ai**:
  - Ande Firme Demo: https://claude.ai/artifact/CHoEKLTRCmPiVv8fHH8zj9 (site em modo demonstração; ao republicar, troque os nomes dos arquivos `assets/index-*.js` e `.css` no HTML do artefato e mande os arquivos novos de `dist/`);
  - Montagem Ande Firme: https://claude.ai/artifact/Nu4mtq8ekCGC2a35BHrmGi (protótipo antigo da montagem).

## Pendências e próximos passos

1. **Publicar o zip mais recente no Netlify.** Não sabemos qual versão está no ar.
2. **Teste de ponta a ponta do Pix:** comprar o "Teste de pagamento" pelo site publicado, pagar de outra conta, a Franci confirmar no painel e conferir no banco. Depois remover o produto de teste.
3. **No Supabase → Authentication:** desligar "Allow new users to sign up" e ligar a proteção contra senhas vazadas. Só o usuário pode fazer isso.
4. **Token do Mercado Pago** para ativar o cartão.
5. **Fotos de base próprias:** as bases da montagem, chinelo e sandália, são **fotos de catálogo da Havaianas**, com a marca visível. Trocar por fotos da Franci, sem enfeite, de cima e com fundo branco, e regerar com `tools/montagem/`. Também falta um chinelo de **bico quadrado**.
6. **Peças que faltam na biblioteca:** flores esmaltadas pretas (Flor Noir), laço de contas (Laço Noir), estrela-do-mar (Riviera do Mar e Maré Branca), mais a sola azul-clara da Maré Branca. Precisam de fotos de perto, de cada peça sozinha.
7. **"Esqueci a senha"** no login do painel.
8. **Aviso de pedido novo por e-mail:** pronto, falta a Franci criar a conta no Resend e cadastrar o secret `RESEND_API_KEY` (`supabase/AVISOS.md`).
9. **Frete real**, pelos Correios ou Melhor Envio, no lugar da tabela fixa (`shippingFor`).
10. ~~Baixa de estoque~~ feita (gatilho no banco).
11. **Ideia já oferecida:** trocar as fotos dos modelos do catálogo pelas fotos de estúdio que o usuário mandou, que são melhores que as do Instagram.

## Cuidados

- Antes de mudar algo grande, confira `git log --oneline -15` e `git status`.
- **Não mude a regra de preço só no navegador.** O servidor recalcula com `src/lib/pricing.ts` e `supabase/functions-src/`, e o `build:functions` confere os dois.
- **Mudanças no esquema:** edite `supabase/schema.sql`, aplique com `apply_migration` e rode `get_advisors` depois. Os avisos sobre as RPCs públicas e o `is_admin` são intencionais.
- **O gerador do HTML único só embute arquivos citados por extenso** (`'img/...'` ou `'video/...'`). Por isso o `engine.ts` lista cada caminho de imagem por extenso.
- **Commits:** em inglês e sem nome de modelo de IA. Envie para a branch de trabalho da sessão.
