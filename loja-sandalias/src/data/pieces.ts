import type { MaterialId, OrnamentKind } from '../types'

// Peças que o 3D sabe desenhar, com o nome que a proprietária usa no ateliê.
export interface PieceInfo {
  id: OrnamentKind
  name: string
  material: MaterialId
}

/** Peças que vão em sequência ao longo da tira. */
export const STRAP_PIECES: PieceInfo[] = [
  { id: 'gota', name: 'Gota de cristal', material: 'cristais' },
  { id: 'navete', name: 'Navete de cristal', material: 'cristais' },
  { id: 'strass', name: 'Par de strass', material: 'strass' },
  { id: 'rivoli', name: 'Rivoli cravejado', material: 'pedrarias' },
  { id: 'flor-cristal', name: 'Flor de cristal', material: 'flores' },
  { id: 'flor-esmalte', name: 'Flor esmaltada', material: 'flores' },
  { id: 'espiga', name: 'Espiga opalina', material: 'cristais' },
  { id: 'perola', name: 'Pérola', material: 'perolas' },
  { id: 'perola-dourada', name: 'Pérola dourada', material: 'perolas' },
  { id: 'navete-perola', name: 'Ramo de navetes perladas', material: 'perolas' },
  { id: 'conta-cristal', name: 'Conta de cristal', material: 'micangas' },
  { id: 'micanga', name: 'Miçangas', material: 'micangas' },
  { id: 'estrela-mar', name: 'Estrela-do-mar cravejada', material: 'conchas' },
  { id: 'estrela-esmalte', name: 'Estrela-do-mar esmaltada', material: 'conchas' },
  { id: 'tartaruga', name: 'Tartaruga cravejada', material: 'conchas' },
  { id: 'concha', name: 'Concha dourada', material: 'conchas' },
  { id: 'concha-esmalte', name: 'Concha esmaltada', material: 'conchas' },
  { id: 'nautilo', name: 'Concha nautilus', material: 'conchas' },
  { id: 'ancora', name: 'Âncora', material: 'apliques' },
]

/** Peça central, sobre o dedo. */
export const CENTER_PIECES: PieceInfo[] = [
  { id: 'gota', name: 'Gota grande', material: 'cristais' },
  { id: 'rivoli', name: 'Rivoli cravejado', material: 'pedrarias' },
  { id: 'flor-cristal', name: 'Flor de cristal', material: 'flores' },
  { id: 'perola', name: 'Pérola', material: 'perolas' },
  { id: 'leme', name: 'Leme', material: 'apliques' },
  { id: 'concha-esmalte', name: 'Concha esmaltada', material: 'conchas' },
]

/** Aplique grande, na lateral externa. */
export const APPLIQUES: PieceInfo[] = [
  { id: 'borboleta', name: 'Borboleta cravejada', material: 'apliques' },
  { id: 'laco', name: 'Laço de contas', material: 'apliques' },
  { id: 'girassol', name: 'Girassol', material: 'apliques' },
  { id: 'flor-esmalte', name: 'Flor esmaltada grande', material: 'flores' },
  { id: 'coracao-perolas', name: 'Coração de pérolas', material: 'perolas' },
]

export const CHAINS: { id: OrnamentKind; name: string }[] = [
  { id: 'corrente-coracao', name: 'Corrente com coração' },
  { id: 'corrente-pontos', name: 'Corrente com pontos de luz' },
  { id: 'corrente-sereia', name: 'Corrente com cauda de sereia' },
]

const ALL = [...STRAP_PIECES, ...CENTER_PIECES, ...APPLIQUES]
export const pieceName = (id: OrnamentKind) => ALL.find((p) => p.id === id)?.name ?? id
export const pieceMaterial = (id: OrnamentKind): MaterialId | undefined => ALL.find((p) => p.id === id)?.material
