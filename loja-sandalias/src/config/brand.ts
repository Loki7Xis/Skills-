// Identidade da marca — nome, logo, contatos e textos institucionais.
export const brand = {
  name: 'Ande Firme',
  monogram: 'AF',
  logo: 'img/marca/logo-ande-firme.png',
  logoSmall: 'img/marca/logo-ande-firme-sm.png',
  tagline: 'Ateliê de sandálias bordadas à mão',
  instagram: '@andefirme1',
  instagramUrl: 'https://www.instagram.com/andefirme1/',
  whatsapp: '5575998005872',
  whatsappDisplay: '(75) 99800-5872',
  email: 'contato@andefirme.com.br',
  city: 'Feito à mão no Brasil',
  /** estilo do topo da página inicial: 'escuro' (preto e dourado, com foto) ou 'claro' (arco com vídeo) */
  heroStyle: 'escuro' as 'escuro' | 'claro',
}

/** Pix direto (sem taxa). Não é segredo: aparece para a cliente na hora de pagar.
 *  Usado no servidor (Edge Function pix-pedido). Os secrets PIX_KEY, PIX_NAME e PIX_CITY no Supabase, se existirem, têm prioridade. */
export const pix = {
  key: '+5575998005872',
  name: 'Franciele Souza dos Reis',
  city: 'Cardeal da Silva',
}

/** Link do WhatsApp da loja, com mensagem pronta opcional. */
export function whatsappLink(text = 'Olá! Vim pelo site da Ande Firme e queria mais informações.') {
  return `https://wa.me/${brand.whatsapp}?text=${encodeURIComponent(text)}`
}

// Regras de operação editáveis pela proprietária.
export const operation = {
  productionDays: 5,
  freeShippingFrom: 299,
  currency: 'BRL',
  demoNotice: 'Protótipo de demonstração — nenhum pagamento real é processado.',
}
