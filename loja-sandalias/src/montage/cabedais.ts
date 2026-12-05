// Cabedais prontos: peças inteiras do ateliê, costuradas sobre as tiras.
// Cada foto é a peça de verdade. Os materiais definem o preço (mesma regra do servidor).
// Caminhos de imagem por extenso: o gerador do HTML único só embute o que aparece assim.
import type { MaterialId } from '../types'

export interface Cabedal {
  id: string
  name: string
  hint: string
  img: string
  /** 'tiras' cobre as duas tiras em V; 'centro' é uma peça frontal, sobre o encontro das tiras */
  tipo: 'tiras' | 'centro'
  materials: MaterialId[]
  /** valor do cabedal (somado à base do modelo; substitui pedras, enfeites e posição) */
  price: number
}

/** Cabedais de fábrica (a proprietária pode editar, criar e remover pelo painel). */
export const BASE_CABEDAIS: Cabedal[] = [
  {
    id: 'borboleta-opalina',
    name: 'Borboleta Opalina',
    hint: 'Gotas opalinas, cristais e borboleta esmaltada',
    img: 'img/cabedais/borboleta-opalina.jpg',
    tipo: 'tiras',
    materials: ['cristais', 'apliques'],
    price: 40,
  },
  {
    id: 'rose-imperial',
    name: 'Rosé Imperial',
    hint: 'Rivolis rosé com moldura de strass',
    img: 'img/cabedais/rose-imperial.jpg',
    tipo: 'tiras',
    materials: ['pedrarias', 'strass'],
    price: 45,
  },
  {
    id: 'fundo-do-mar',
    name: 'Fundo do Mar',
    hint: 'Caracol, estrelas pink, tartarugas e concha',
    img: 'img/cabedais/fundo-do-mar.jpg',
    tipo: 'tiras',
    materials: ['conchas', 'cristais'],
    price: 36,
  },
  {
    id: 'lotus-rubi',
    name: 'Lótus Rubi',
    hint: 'Gotas rubi, navetes de cristal e flor de lótus pink',
    img: 'img/cabedais/lotus-rubi.jpg',
    tipo: 'tiras',
    materials: ['cristais', 'apliques'],
    price: 40,
  },
  {
    id: 'perolas-classicas',
    name: 'Pérolas Clássicas',
    hint: 'Fileira de pérolas com flores de strass',
    img: 'img/cabedais/perolas-classicas.jpg',
    tipo: 'tiras',
    materials: ['perolas', 'strass'],
    price: 35,
  },
  {
    id: 'coracao-marfim',
    name: 'Coração Marfim',
    hint: 'Gotas marfim, coração dourado e ramo de navetes',
    img: 'img/cabedais/coracao-marfim.jpg',
    tipo: 'tiras',
    materials: ['cristais', 'apliques'],
    price: 40,
  },
  {
    id: 'jardim-colorido',
    name: 'Jardim Colorido',
    hint: 'Florzinhas pink e lilás com navetes verde-água',
    img: 'img/cabedais/jardim-colorido.jpg',
    tipo: 'tiras',
    materials: ['flores', 'cristais'],
    price: 34,
  },
  {
    id: 'tulipa-azul',
    name: 'Tulipa Azul',
    hint: 'Gotas azul royal e tulipas esmaltadas',
    img: 'img/cabedais/tulipa-azul.jpg',
    tipo: 'tiras',
    materials: ['cristais', 'apliques'],
    price: 40,
  },
  {
    id: 'trevo-noir',
    name: 'Trevo Noir',
    hint: 'Gotas pretas, navetes fumê e trevos',
    img: 'img/cabedais/trevo-noir.jpg',
    tipo: 'tiras',
    materials: ['cristais', 'apliques'],
    price: 40,
  },
  {
    id: 'elos-dourados',
    name: 'Elos Dourados',
    hint: 'Pedras âmbar e argolas cravejadas',
    img: 'img/cabedais/elos-dourados.jpg',
    tipo: 'tiras',
    materials: ['pedrarias', 'strass'],
    price: 45,
  },
  {
    id: 'lotus-marfim',
    name: 'Lótus Marfim',
    hint: 'Lótus branca, gotas marfim e navetes de cristal',
    img: 'img/cabedais/lotus-marfim.jpg',
    tipo: 'tiras',
    materials: ['cristais', 'apliques'],
    price: 40,
  },
  {
    id: 'gotas-furta-cor',
    name: 'Gotas Furta-cor',
    hint: 'Gotas furta-cor com pares de cristais',
    img: 'img/cabedais/gotas-furta-cor.jpg',
    tipo: 'tiras',
    materials: ['cristais'],
    price: 22,
  },
  {
    id: 'rosa-furta-cor',
    name: 'Rosa Furta-cor',
    hint: 'Peça frontal: rosa cravejada, folhas douradas e gotas',
    img: 'img/cabedais/rosa-furta-cor.jpg',
    tipo: 'centro',
    materials: ['apliques', 'cristais'],
    price: 30,
  },
  {
    id: 'rosa-esmeralda',
    name: 'Rosa Esmeralda',
    hint: 'Peça frontal: rosa cravejada e gotas esmeralda',
    img: 'img/cabedais/rosa-esmeralda.jpg',
    tipo: 'centro',
    materials: ['apliques', 'cristais'],
    price: 30,
  },
  {
    id: 'lotus-ambar',
    name: 'Lótus Âmbar',
    hint: 'Peça frontal: lótus acobreada e gotas lilás',
    img: 'img/cabedais/lotus-ambar.jpg',
    tipo: 'centro',
    materials: ['apliques', 'cristais'],
    price: 30,
  },
  {
    id: 'concha-noir',
    name: 'Concha Noir',
    hint: 'Peça frontal: concha, estrelas pretas e pérolas',
    img: 'img/cabedais/concha-noir.jpg',
    tipo: 'centro',
    materials: ['conchas', 'perolas'],
    price: 24,
  },
]

/** Lista viva: atualizada por lib/catalog com o que a proprietária salvou no painel. */
export const CABEDAIS: Cabedal[] = [...BASE_CABEDAIS]
/** Cabedais removidos: pedidos antigos ainda mostram o nome e a foto. */
export const archivedCabedais: Cabedal[] = []

export const getCabedal = (id?: string) => (id ? CABEDAIS.find((c) => c.id === id) ?? archivedCabedais.find((c) => c.id === id) : undefined)
