# Ativar os pagamentos: Pix direto na conta e cartão pelo Mercado Pago

- **Pix:** vai direto para a chave Pix da loja (Nubank), sem taxa. O site mostra o QR Code e o Pix copia e cola com o valor certo e o identificador do pedido (`AF` + número). A equipe confere o Pix no app do banco e marca o pedido como **Pagamento confirmado** no painel; a página do pedido da cliente atualiza sozinha.
- **Cartão:** pelo Mercado Pago (Checkout Pro), com confirmação automática.

Enquanto um dos dois não estiver configurado, os pedidos continuam chegando ao painel:
- sem a chave Pix, o Pix cai no Mercado Pago (se ele estiver ativo);
- sem nenhum dos dois, a cliente vê "Nossa equipe vai te chamar no WhatsApp para combinar o pagamento".

## Pix direto (Nubank)

No Supabase, projeto **ande-firme**, **Edge Functions → Secrets**, cadastre:

| Name | Value |
|---|---|
| `PIX_KEY` | a chave Pix. Celular no formato `+5575999999999`; CPF/CNPJ só números; e-mail; ou a chave aleatória |
| `PIX_NAME` | nome do titular da conta, como aparece no banco (até 25 letras) |
| `PIX_CITY` | cidade do titular (até 15 letras) |

Vale na hora. Esses dados não são secretos (aparecem para a cliente na hora de pagar).

**Como conferir um Pix no painel:** o pedido mostra "Pix direto: confira no app do banco", com o valor e o identificador. Achou o Pix no Nubank com esse valor? Toque em **Pagamento confirmado**. O valor do QR Code é sempre recalculado no servidor pela função `pix-pedido`, então o total do painel é confiável. Um pedido sem a etiqueta "Pix direto" não teve o valor conferido: não aceite.

## Cartão (Mercado Pago)

### 1. Pegar a chave no Mercado Pago

1. Entre em **mercadopago.com.br/developers** com a conta Mercado Pago da loja (pode ser a conta pessoal ou uma de vendedor).
2. Vá em **Suas integrações** e clique em **Criar aplicação**.
   - Nome: `Ande Firme`
   - Tipo de pagamento: **Pagamentos on-line**
   - Produto: **Checkout Pro**
3. Abra a aplicação e entre em **Credenciais de produção**. Copie o **Access Token**, que começa com `APP_USR-`.
   - Para testar sem dinheiro de verdade, use as **Credenciais de teste** (o token começa com `TEST-`) e as contas de teste do Mercado Pago.

> O Access Token é **secreto**: não mande por WhatsApp nem cole no site. Ele vai só no Supabase.

### 2. Colocar a chave no Supabase

1. Abra o projeto **ande-firme** em supabase.com.
2. No menu lateral, abra **Edge Functions**, depois **Secrets** (ou **Manage secrets**).
3. Adicione um secret:
   - **Name:** `MP_ACCESS_TOKEN`
   - **Value:** o Access Token copiado no passo 1
4. Salve. Vale na hora, sem publicar o site de novo.

### 3. Conferir

1. No site publicado, faça um pedido pequeno com Pix.
2. Você deve ir para a página do Mercado Pago com o QR Code.
3. Depois de pagar, a página do pedido mostra **"Pagamento confirmado"** e o pedido aparece como **Pago** no painel.

## Como funciona (resumo técnico)

| Parte | O que faz |
|---|---|
| `create_order` (banco) | Registra o pedido. Guarda só o método escolhido; status de pagamento vindo do navegador é descartado. |
| `criar-pagamento` (Edge Function) | Recalcula o preço de cada item no servidor, a partir do catálogo, e cria o pagamento no Mercado Pago (Checkout Pro). Devolve o link de pagamento. |
| `pix-pedido` (Edge Function) | Recalcula o preço no servidor, grava o total conferido no pedido e devolve o Pix copia e cola (BR Code estático com valor e identificador `AF<número>`). |
| `webhook-mercadopago` (Edge Function) | Recebe o aviso do Mercado Pago, **consulta o pagamento na API** com a chave secreta e só então marca o pedido como pago. Pagamento com valor menor que o pedido fica como "valor divergente". |
| `order_payment` (banco) | A página do pedido consulta só o status do pagamento, sem dados pessoais. |

- O código das funções fica em `supabase/functions-src/`. Para gerar a versão de deploy, rode `npm run build:functions`; o comando também confere que o preço do servidor bate com o da loja.
- Taxas: as tarifas do Mercado Pago (Pix e cartão, à vista ou parcelado) são descontadas do valor recebido, conforme o plano da conta.
- **Parcelamento:** a cliente escolhe até 3x. Se a conta do Mercado Pago repassar juros à compradora, o valor da parcela aparece na página do Mercado Pago.
