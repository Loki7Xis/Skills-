// Pix "copia e cola" (BR Code estático, padrão EMV do Banco Central) com valor e identificador.
// O dinheiro vai direto para a chave Pix da loja; a confirmação é feita pela equipe no app do banco.

const field = (id: string, value: string) => `${id}${String(value.length).padStart(2, '0')}${value}`

/** CRC16-CCITT (polinômio 0x1021, valor inicial 0xFFFF), exigido no campo 63. */
export function crc16(s: string) {
  let crc = 0xffff
  for (const ch of new TextEncoder().encode(s)) {
    crc ^= ch << 8
    for (let i = 0; i < 8; i++) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff
  }
  return crc.toString(16).toUpperCase().padStart(4, '0')
}

/** Sem acento, só caracteres aceitos por todos os bancos, no tamanho máximo do campo. */
const plain = (s: string, max: number) =>
  s.normalize('NFD').replace(/\p{M}/gu, '').replace(/[^A-Za-z0-9 .\-]/g, '').trim().toUpperCase().slice(0, max)

/** Chave como o Banco Central espera: celular +55..., e-mail minúsculo, CPF/CNPJ só números, aleatória como está. */
export function normalizeKey(raw: string) {
  const k = raw.trim()
  if (k.includes('@')) return k.toLowerCase()
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(k)) return k.toLowerCase()
  if (k.startsWith('+')) return `+${k.replace(/\D/g, '')}`
  return k.replace(/\D/g, '')
}

export function pixPayload(o: { key: string; name: string; city: string; amount: number; txid?: string; description?: string }) {
  const account = field('00', 'br.gov.bcb.pix') + field('01', normalizeKey(o.key)) + (o.description ? field('02', plain(o.description, 40)) : '')
  const txid = (o.txid ?? '***').replace(/[^A-Za-z0-9]/g, '').slice(0, 25) || '***'
  const body =
    field('00', '01') +
    field('26', account) +
    field('52', '0000') +
    field('53', '986') +
    (o.amount > 0 ? field('54', o.amount.toFixed(2)) : '') +
    field('58', 'BR') +
    field('59', plain(o.name, 25)) +
    field('60', plain(o.city, 15)) +
    field('62', field('05', txid)) +
    '6304'
  return body + crc16(body)
}
