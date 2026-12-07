import type { ColorOption, DecorationStyle, MaterialOption, PositionOption } from '../types'

// ——— Cores (base, tiras e pedras). Todas editáveis. ———
export const baseColors: ColorOption[] = [
  { id: 'off-white', name: 'Off-white', hex: '#EFEBE3', shade: '#DCD6CB' },
  { id: 'areia', name: 'Areia', hex: '#CDBFA6', shade: '#B9AB91' },
  { id: 'nude', name: 'Nude rosé', hex: '#D9AFA2', shade: '#C69B8E' },
  { id: 'rosa-cha', name: 'Rosa chá', hex: '#C99AA3', shade: '#B4848D' },
  { id: 'terracota', name: 'Rosa terracota', hex: '#B9706E', shade: '#A25E5C' },
  { id: 'caramelo', name: 'Caramelo', hex: '#B78466', shade: '#A07055' },
  { id: 'rosa-bebe', name: 'Rosa bebê', hex: '#E9C8C6', shade: '#D8B4B2' },
  { id: 'grafite', name: 'Grafite', hex: '#5D5E62', shade: '#4C4D51' },
  { id: 'preto', name: 'Preto', hex: '#2A2726', shade: '#1D1B1A' },
]

export const strapColors: ColorOption[] = [
  { id: 'cetim-branco', name: 'Cetim branco', hex: '#F1EEE8' },
  { id: 'cetim-champagne', name: 'Champagne', hex: '#D9C3A0' },
  { id: 'cetim-ouro', name: 'Ouro velho', hex: '#C49E64' },
  { id: 'cetim-rose', name: 'Rosé', hex: '#E2AFA6' },
  { id: 'cetim-malva', name: 'Malva', hex: '#A86A7E' },
  { id: 'cetim-bronze', name: 'Bronze', hex: '#A7714F' },
  { id: 'cetim-rose-gold', name: 'Rose gold', hex: '#C99A86' },
  { id: 'cetim-prata', name: 'Prata', hex: '#B8BBC1' },
  { id: 'cetim-preto', name: 'Preto', hex: '#232021' },
]

export const stoneColors: ColorOption[] = [
  { id: 'cristal', name: 'Cristal', hex: '#F4F6F8' },
  { id: 'champagne', name: 'Champagne', hex: '#E7C995' },
  { id: 'rosa', name: 'Rosa', hex: '#F2A8BE' },
  { id: 'fucsia', name: 'Fúcsia', hex: '#C2185B' },
  { id: 'verde-agua', name: 'Verde-água', hex: '#A9DCC4' },
  { id: 'esmeralda', name: 'Esmeralda', hex: '#11865A' },
  { id: 'azul-celeste', name: 'Azul celeste', hex: '#6FB7E8' },
  { id: 'safira', name: 'Safira', hex: '#1F4FC4' },
  { id: 'rubi', name: 'Rubi', hex: '#C8172C' },
  { id: 'ambar', name: 'Âmbar', hex: '#D79A2B' },
  { id: 'onix', name: 'Ônix', hex: '#151315' },
]

export const findColor = (list: ColorOption[], id: string) => list.find((c) => c.id === id) ?? list[0]

// ——— Materiais (com fotos reais recortadas das peças do ateliê). Valores DEMONSTRATIVOS. ———
export const materials: MaterialOption[] = [
  { id: 'perolas', name: 'Pérolas', description: 'Pérolas perladas em tons marfim e champagne, aplicadas uma a uma.', image: 'img/materiais/perolas.jpg', price: 10, available: true },
  { id: 'strass', name: 'Strass', description: 'Correntes de strass que revestem a tira e capturam a luz.', image: 'img/materiais/strass.jpg', price: 15, available: true },
  { id: 'cristais', name: 'Cristais lapidados', description: 'Gotas e navetes em cristal com garras douradas.', image: 'img/materiais/cristais.jpg', price: 12, available: true },
  { id: 'pedrarias', name: 'Pedrarias especiais', description: 'Rivolis grandes com moldura cravejada — efeito joia.', image: 'img/materiais/pedrarias.jpg', price: 20, available: true },
  { id: 'micangas', name: 'Miçangas', description: 'Miçangas de madeira e vidro, bordadas em fileiras coloridas.', image: 'img/materiais/micangas.jpg', price: 8, available: true },
  { id: 'flores', name: 'Flores decorativas', description: 'Flores esmaltadas ou de cristal, delicadas e românticas.', image: 'img/materiais/flores.jpg', price: 12, available: true },
  { id: 'apliques', name: 'Apliques metálicos', description: 'Borboletas, âncoras e broches dourados cravejados.', image: 'img/materiais/apliques.jpg', price: 18, available: true },
  { id: 'conchas', name: 'Apliques marinhos', description: 'Conchas, estrelas-do-mar e tartarugas em banho dourado.', image: 'img/materiais/conchas.jpg', price: 14, available: true },
]

export const decorationStyles: DecorationStyle[] = [
  { id: 'assinatura', name: 'Assinatura do modelo', description: 'Composição original, como na foto do ateliê.', price: 0 },
  { id: 'minimalista', name: 'Minimalista', description: 'Poucos pontos de brilho, leve e discreta.', price: -10 },
  { id: 'delicada', name: 'Delicada', description: 'Peças pequenas, ritmo suave e espaçado.', price: 0 },
  { id: 'brilhante', name: 'Brilhante', description: 'Mais pedras e strass enrolado na tira.', price: 15 },
  { id: 'floral', name: 'Floral', description: 'Flores em destaque intercaladas com cristais.', price: 8 },
  { id: 'classica', name: 'Clássica', description: 'Composição simétrica e alternada.', price: 5 },
]

export const positions: PositionOption[] = [
  { id: 'frente', name: 'Frente (sobre o dedo)', description: 'Concentrada no encontro das tiras.', price: 0 },
  { id: 'centro', name: 'Centro das tiras', description: 'No meio de cada tira, em destaque.', price: 0 },
  { id: 'laterais', name: 'Laterais', description: 'Próximo às laterais do pé.', price: 0 },
  { id: 'tira-inteira', name: 'Tira inteira', description: 'Do dedo até a lateral, sem intervalos.', price: 10 },
  { id: 'placa', name: 'Placa frontal', description: 'Bordado completo sobre a placa da sandália.', price: 0 },
]

/** Numeração em pares (como as rasteiras de borracha): cada número representa o par que começa nele. */
export const SIZES = [33, 35, 37, 39]
/** Par da numeração: 36 → 35 (35-36). Pedidos e estoques antigos com número avulso caem no par certo. */
export const pairOf = (n: number) => (n % 2 ? n : n - 1)
/** Texto da numeração: 35 → "35-36". */
export const sizeLabel = (n: number | null | undefined) => (n ? `${pairOf(n)}-${pairOf(n) + 1}` : '—')
