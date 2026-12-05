# Aviso de pedido novo

## No painel (já funciona)
- Com o painel aberto (mesmo em outra aba), quando chega um pedido toca um sininho, aparece uma faixa no alto com o número e o nome da cliente, e o título da aba mostra quantos pedidos novos chegaram.
- No menu do painel, toque em **"Avisar pedido novo neste aparelho"** e aceite: o navegador passa a mostrar um aviso na tela do computador ou do celular enquanto o painel estiver aberto.

## Por e-mail (falta só a chave)
A função `aviso-pedido` já está publicada no Supabase. Ela manda um e-mail para as administradoras a cada pedido novo, mas fica desligada até receber a chave do Resend (serviço de e-mail; o plano gratuito manda 3.000 e-mails por mês).

1. Crie uma conta em resend.com **com o e-mail da Franci** (sem domínio próprio, o Resend só entrega para o e-mail da conta).
2. No Resend: API Keys → Create API Key (permissão "Sending access") e copie a chave (começa com `re_`).
3. No Supabase: projeto ande-firme → Edge Functions → Secrets → Add new secret:
   - nome `RESEND_API_KEY`, valor: a chave copiada.
4. Pronto. O próximo pedido já chega por e-mail.

Opcionais (secrets):
- `NOTIFY_EMAIL`: e-mails que recebem o aviso, separados por vírgula (sem ele, vai para as administradoras do painel).
- `RESEND_FROM`: remetente, depois de verificar um domínio no Resend (ex.: `Ande Firme <pedidos@andefirme.com.br>`). Com domínio verificado, dá para mandar para qualquer e-mail.

A chave é secreta: cole só no Supabase, nunca no chat nem no código.
