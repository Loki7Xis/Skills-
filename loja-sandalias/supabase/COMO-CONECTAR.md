# Ligar a loja ao banco de dados (Supabase)

São uns 10 minutos, sem programar. O plano gratuito do Supabase basta para começar.

Sem este passo, a loja funciona em **modo demonstração**: pedidos e produtos ficam salvos só no navegador de quem usou.

## 1. Criar o projeto

1. Acesse supabase.com e crie uma conta.
2. Clique em **New project**.
   - Nome: `ande-firme`
   - Região: **South America (São Paulo)**
   - Anote a senha do banco num lugar seguro.
3. Espere o projeto ficar pronto (1 a 2 minutos).

## 2. Criar as tabelas e regras de segurança

1. No menu lateral, abra **SQL Editor** e depois **New query**.
2. Cole o conteúdo inteiro de `supabase/schema.sql` e clique em **Run**.
   Pode rodar de novo no futuro sem perder dados.

## 3. Criar o login da proprietária

1. Abra **Authentication**, depois **Users**, depois **Add user** e **Create new user**.
   Informe o e-mail e a senha dela e marque **Auto Confirm User**.
2. Volte ao **SQL Editor** e rode a linha abaixo, trocando o e-mail:
   ```sql
   insert into public.admins (user_id) select id from auth.users where email = 'email-da-proprietaria@exemplo.com';
   ```
3. Abra **Authentication**, depois **Sign In / Providers**, e desative **Allow new users to sign up**.
   Mesmo deixando ativado, quem se cadastrar não acessa o painel, porque só quem está na tabela `admins` entra.

## 4. Conectar o site

1. Abra **Project Settings**, depois **API** (ou **Data API**), e copie:
   - **Project URL**, algo como `https://abcd1234.supabase.co`
   - a chave **anon public**, um texto longo que começa com `eyJ`
2. No site publicado (o conteúdo do zip), abra o arquivo **`config.js`** e preencha:
   ```js
   window.ANDE_CONFIG = {
     supabaseUrl: 'https://abcd1234.supabase.co',
     supabaseAnonKey: 'eyJ...',
   }
   ```
3. Publique de novo, por exemplo arrastando a pasta no Netlify Drop.

A chave **anon** é feita para ficar no site. Quem protege os dados são as regras do banco do passo 2:

- uma visitante consegue criar o pedido dela;
- ela não consegue ver nem alterar os pedidos de outras pessoas;
- ela não consegue mexer no catálogo.

**Nunca** coloque a chave `service_role` no site.

## O que passa a funcionar

| | Sem banco (demonstração) | Com banco |
|---|---|---|
| Pedidos | ficam no aparelho de quem comprou | chegam ao painel da proprietária, em qualquer aparelho |
| Painel | login simulado | e-mail e senha reais |
| Produtos e fotos | só no navegador de quem cadastrou | aparecem para todas as clientes; fotos no Storage |
| Estoque da pronta-entrega | por aparelho | descontado de verdade a cada venda |
| Atualização | — | o painel recebe pedidos novos na hora |

## Ainda não incluído

- **Pagamento real (Pix ou cartão):** o próximo passo é integrar um gateway, como Mercado Pago ou Stripe.
- **Validação dos preços no servidor:** hoje o banco confere apenas se o carrinho e os valores são razoáveis. Junto com o pagamento real, o preço de cada item deve ser recalculado no servidor.
- **Aviso de pedido novo:** e-mail ou WhatsApp para a proprietária.
