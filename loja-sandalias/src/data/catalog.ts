import type { ReadyProduct, SandalConfig } from '../types'

// Peças já confeccionadas (pronta-entrega). Estoque por numeração.
export const BASE_READY: ReadyProduct[] = [
  { id: 'pe-noite-36', name: 'Noite de Gala', modelId: 'noite-de-gala', image: 'img/modelos/noite-gala.jpg', description: 'Drusas ônix em moldura dourada, pingente de coração.', color: 'Preto', decoration: 'Pedrarias + strass', price: 109.9, stock: [{ size: 35, qty: 1 }, { size: 36, qty: 2 }] },
  { id: 'pe-gota-39', name: 'Gota de Cristal', modelId: 'gota-cristal', image: 'img/modelos/gota-cristal.jpg', description: 'Gotas lapidadas e corrente de pontos de luz.', color: 'Rosa chá', decoration: 'Cristais + strass', price: 89.9, stock: [{ size: 37, qty: 1 }, { size: 39, qty: 1 }] },
  { id: 'pe-girassol-35', name: 'Girassol', modelId: 'girassol', image: 'img/modelos/girassol.jpg', description: 'Broche girassol âmbar e três fileiras de strass.', color: 'Rosa chá', decoration: 'Aplique + strass', price: 99.9, stock: [{ size: 35, qty: 1 }, { size: 36, qty: 1 }] },
  { id: 'pe-cerejeira-36', name: 'Flor de Cerejeira', modelId: 'flor-de-cerejeira', image: 'img/modelos/flor-cerejeira.jpg', description: 'Flor esmaltada rosa com gotas de cristal.', color: 'Rosa terracota', decoration: 'Flores + cristais', price: 92.9, stock: [{ size: 36, qty: 1 }] },
  { id: 'pe-coracao-39', name: 'Coração de Pérolas', modelId: 'coracao-perolas', image: 'img/modelos/coracao-perolas.jpg', description: 'Coração tecido em pérolas, flor champagne.', color: 'Nude rosé', decoration: 'Pérolas', price: 79.9, stock: [{ size: 39, qty: 1 }] },
  { id: 'pe-borboleta-37', name: 'Borboleta Dourada', modelId: 'borboleta-dourada', image: 'img/modelos/borboleta-dourada.jpg', description: 'Fita trançada branca e broche de borboleta.', color: 'Off-white', decoration: 'Aplique + strass', price: 94.9, stock: [{ size: 37, qty: 0 }, { size: 38, qty: 1 }] },
]

/** Lista viva de pronta-entrega (editável pelo painel, ver lib/catalog.ts). */
export const readyProducts: ReadyProduct[] = [...BASE_READY]
export const archivedReady: ReadyProduct[] = []

export interface Inspiration {
  id: string
  title: string
  image: string
  modelId: string
  style: string
  materials: string
  preset?: Partial<SandalConfig>
}

export const inspirations: Inspiration[] = [
  { id: 'insp-jardim', title: 'Buquê de verão', image: 'img/modelos/jardim-encantado.jpg', modelId: 'jardim-encantado', style: 'Floral', materials: 'Flores de cristal, navetes, strass' },
  { id: 'insp-perolas', title: 'Noiva romântica', image: 'img/modelos/coracao-perolas.jpg', modelId: 'coracao-perolas', style: 'Clássica', materials: 'Pérolas marfim e champagne' },
  { id: 'insp-noir', title: 'Jantar à luz de velas', image: 'img/modelos/flor-noir.jpg', modelId: 'flor-noir', style: 'Noir', materials: 'Flores esmaltadas, gotas ônix' },
  { id: 'insp-mar', title: 'Fim de tarde na praia', image: 'img/modelos/riviera-mar.jpg', modelId: 'riviera-do-mar', style: 'Marinho', materials: 'Estrelas-do-mar, tartarugas, opalinas' },
  { id: 'insp-rivoli', title: 'Brilho de festa', image: 'img/modelos/rivoli-rose.jpg', modelId: 'rivoli-rose', style: 'Brilhante', materials: 'Rivolis, strass, pingente' },
  { id: 'insp-etnica', title: 'Feira de artesanato', image: 'img/modelos/etnica-coral.jpg', modelId: 'etnica-coral', style: 'Étnica', materials: 'Miçangas de madeira, gotas facetadas' },
  { id: 'insp-azul', title: 'Céu de primavera', image: 'img/modelos/borboleta-azul.jpg', modelId: 'borboleta-azul', style: 'Delicada', materials: 'Gotas celeste, borboleta cravejada' },
  { id: 'insp-concha', title: 'Areia dourada', image: 'img/modelos/concha-perola.jpg', modelId: 'concha-perola', style: 'Clássica', materials: 'Conchas, navetes perladas' },
  { id: 'insp-marinha', title: 'Veleiro', image: 'img/modelos/marinheira.jpg', modelId: 'marinheira', style: 'Marinho', materials: 'Âncoras, leme, rubi e safira' },
  { id: 'insp-girassol', title: 'Campo de girassóis', image: 'img/modelos/girassol.jpg', modelId: 'girassol', style: 'Floral', materials: 'Aplique girassol, strass' },
  { id: 'insp-gala', title: 'Gala em preto e ouro', image: 'img/modelos/noite-gala.jpg', modelId: 'noite-de-gala', style: 'Brilhante', materials: 'Drusas, strass, coração' },
  { id: 'insp-terra', title: 'Terra e madeira', image: 'img/modelos/etnica-terra.jpg', modelId: 'etnica-terra', style: 'Étnica', materials: 'Miçangas terrosas, âmbar' },
  { id: 'insp-cerejeira', title: 'Jardim japonês', image: 'img/modelos/flor-cerejeira.jpg', modelId: 'flor-de-cerejeira', style: 'Floral', materials: 'Flor esmaltada, gotas rosa' },
  { id: 'insp-borboleta', title: 'Batizado', image: 'img/modelos/borboleta-dourada.jpg', modelId: 'borboleta-dourada', style: 'Delicada', materials: 'Fita trançada, borboleta dourada' },
  { id: 'insp-gota', title: 'Madrinha', image: 'img/modelos/gota-cristal.jpg', modelId: 'gota-cristal', style: 'Brilhante', materials: 'Gotas de cristal, corrente' },
  { id: 'insp-variacao-perolas', title: 'Jardim em pérolas (variação)', image: 'img/modelos/jardim-encantado.jpg', modelId: 'jardim-encantado', style: 'Delicada', materials: 'Pérolas e flores rosa', preset: { materials: ['perolas', 'flores'], stoneColor: 'rosa', style: 'delicada', baseColor: 'nude', strapColor: 'cetim-rose' } },
]

export const comingSoon = [
  { title: 'Vestidos leves', text: 'Linho e algodão em tons de areia para acompanhar suas sandálias.', tag: 'Roupas' },
  { title: 'Coleção Noivas', text: 'Pérolas, cristais e cetim para o grande dia — e para as madrinhas.', tag: 'Coleção' },
  { title: 'Bolsas bordadas', text: 'Clutches com o mesmo bordado artesanal das sandálias.', tag: 'Acessórios' },
]

/** Resolve também peças removidas (pedidos antigos). */
export const getReady = (id: string) => readyProducts.find((p) => p.id === id) ?? archivedReady.find((p) => p.id === id) ?? BASE_READY.find((p) => p.id === id)
