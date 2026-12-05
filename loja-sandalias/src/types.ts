// Tipos centrais do domínio. Pensados para migrar 1:1 para tabelas no Supabase.

export type ProductKind = 'sob-encomenda' | 'pronta-entrega'
export type ProductStatus = 'ativo' | 'pausado'

export type SoleShape = 'quadrada' | 'arredondada'
export type StrapStyle = 'tira-v' | 'slingback-placa'

/** Elementos 3D que o gerador sabe desenhar. */
export type OrnamentKind =
  | 'perola'
  | 'perola-dourada'
  | 'navete-perola'
  | 'strass'
  | 'gota'
  | 'navete'
  | 'rivoli'
  | 'micanga'
  | 'flor-cristal'
  | 'flor-esmalte'
  | 'borboleta'
  | 'ancora'
  | 'leme'
  | 'girassol'
  | 'estrela-mar'
  | 'tartaruga'
  | 'concha'
  | 'coracao-perolas'
  | 'corrente-coracao'
  | 'corrente-pontos'
  | 'corrente-sereia'
  | 'espiga'
  | 'laco'
  | 'nautilo'
  | 'estrela-esmalte'
  | 'concha-esmalte'
  | 'conta-cristal'

export interface ColorOption {
  id: string
  name: string
  hex: string
  /** cor ligeiramente mais escura para laterais/realce */
  shade?: string
}

export interface MaterialOption {
  id: MaterialId
  name: string
  description: string
  image: string
  price: number
  available: boolean
}

export type MaterialId =
  | 'perolas'
  | 'strass'
  | 'cristais'
  | 'pedrarias'
  | 'micangas'
  | 'flores'
  | 'apliques'
  | 'conchas'

export type DecorationStyleId = 'assinatura' | 'minimalista' | 'delicada' | 'brilhante' | 'floral' | 'classica'
export type PositionId = 'frente' | 'centro' | 'laterais' | 'tira-inteira' | 'placa'

export interface DecorationStyle {
  id: DecorationStyleId
  name: string
  description: string
  price: number
}

export interface PositionOption {
  id: PositionId
  name: string
  description: string
  price: number
}

/** Pistas de geometria/ornamentação que preservam a identidade de cada modelo real. */
export interface ModelSignature {
  /** peça central sobre o dedo (ponto de encontro das tiras) */
  centerpiece?: OrnamentKind
  /** aplique principal, posicionado numa das tiras */
  applique?: OrnamentKind
  /** aplique secundário repetido ao longo da tira */
  accent?: OrnamentKind
  /** pingente em corrente entre as tiras */
  chain?: OrnamentKind
  /** tiras revestidas com fileira(s) de strass enrolado */
  strassWrap?: 0 | 1 | 2 | 3
  /** revestimento da tira: fileiras de strass (padrão) ou contas de cristal facetadas */
  wrapStyle?: 'strass' | 'contas'
  /** tira trançada em X (fita cruzada) */
  braided?: boolean
  /** paleta de miçangas (placas étnicas) */
  beadPalette?: string[]
  /** cor secundária (navetes/folhas ou pedras alternadas) */
  accentStone?: string
  /** cor fixa da gota central */
  centerStone?: string
  /** alterna a cor escolhida com accentStone ao longo da tira */
  alternateStones?: boolean
  /** sequência original de peças ao longo da tira (estilo "assinatura") */
  pattern?: OrnamentKind[]
  /** peças encostadas umas nas outras */
  dense?: boolean
  /** cor do esmalte do aplique */
  appliqueColor?: string
  /** pedras-ponto opalinas (leitosas) */
  opal?: boolean
  /** tamanho das peças da tira em relação ao padrão (fotos: peças menores e mais numerosas) */
  pieceScale?: number
  /** peças em cacho: duas fileiras lado a lado, levemente sobrepostas */
  cluster?: boolean
}

export interface SandalModel {
  id: string
  name: string
  tagline: string
  description: string
  images: string[]
  basePrice: number
  kind: ProductKind
  status: ProductStatus
  collection: 'floral' | 'brilho' | 'perolas' | 'marinho' | 'etnica' | 'noir'
  geometry: { sole: SoleShape; strap: StrapStyle }
  sizes: { size: number; available: boolean }[]
  baseColors: string[]
  strapColors: string[]
  stoneColors: string[]
  materials: MaterialId[]
  styles: DecorationStyleId[]
  positions: PositionId[]
  signature: ModelSignature
  defaults: Omit<SandalConfig, 'modelId'>
  /** composição da montagem com fotos (ponto de partida no personalizador) */
  montage?: MontageChoice
}

/** Escolhas da montagem com fotos (personalizador). As cores ficam em baseColor/strapColor. */
export interface MontageChoice {
  formato: 'chinelo' | 'sandalia'
  sola: 'lisa' | 'estrelas'
  acab: 'liso' | 'cetim' | 'strass'
  /** id em montage/options STONES */
  pedras: string
  mix: boolean
  lado: 'duas' | 'uma'
  grad: boolean
  ponta: boolean
  corrente: 'nenhuma' | 'coracao' | 'sereia' | 'gotinhas'
  /** ids em montage/options ORNAMENTS (até 4 laterais + 1 central) */
  enfeites: string[]
  /**
   * posição exata de enfeites (composição da foto do ateliê): para cada enfeite, onde ele vai em cada sandália.
   * 'f' = tira de fora, 'd' = tira de dentro, 'v' = ponta do V; t = 0 (dedo) … 1 (ponta do V).
   */
  layout?: Record<string, ['f' | 'd' | 'v', number][]>
  /** cabedal pronto (montage/cabedais); quando existe, substitui pedras, enfeites e corrente */
  cabedal?: string
}

export interface SandalConfig {
  /** composição feita na montagem com fotos (pedidos antigos não têm) */
  montage?: MontageChoice
  modelId: string
  size: number | null
  baseColor: string
  strapColor: string
  stoneColor: string
  materials: MaterialId[]
  style: DecorationStyleId
  position: PositionId
  notes?: string
}

export interface ReadyProduct {
  id: string
  name: string
  modelId: string
  image: string
  description: string
  color: string
  decoration: string
  price: number
  stock: { size: number; qty: number }[]
}

export type CartItem =
  | {
      id: string
      type: 'personalizada'
      config: SandalConfig
      unitPrice: number
      qty: number
      snapshot?: string
    }
  | {
      id: string
      type: 'pronta-entrega'
      productId: string
      size: number
      unitPrice: number
      qty: number
    }

export type OrderStatus = 'recebido' | 'pago' | 'producao' | 'finalizado' | 'enviado' | 'entregue'

export interface Customer {
  name: string
  email: string
  phone: string
}

export interface Address {
  cep: string
  state: string
  city: string
  district: string
  street: string
  number: string
  complement?: string
}

export interface Order {
  id: string
  number: number
  createdAt: string
  customer: Customer
  address: Address
  items: CartItem[]
  subtotal: number
  shipping: number
  total: number
  payment: {
    method: 'pix' | 'cartao'
    installments?: number
    /** true = simulação (modo demonstração) */
    demo: boolean
    /** mercadopago = Checkout Pro; pix-direto = Pix na chave da loja, conferido pela equipe */
    provider?: 'mercadopago' | 'pix-direto'
    /** identificador do Pix direto (aparece no extrato do banco) */
    txid?: string
    /** status no Mercado Pago: pending, approved, rejected, cancelled, in_process… */
    status?: string
    paymentId?: string
    preferenceId?: string
    paidWith?: string
    paymentType?: string
    paidAt?: string
    amount?: number
  }
  status: OrderStatus
  history: { status: OrderStatus; at: string }[]
  productionDueAt: string
  demoSeed?: boolean
}
