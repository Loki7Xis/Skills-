import { CalendarClock, Check, Copy, MapPin, MessageCircle } from 'lucide-react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { isRemote, orderPayment, pixOrder, startPayment, type PaymentInfo, type PixCharge } from '../lib/remote'
import type { OrderStatus } from '../types'
import { ConfigSummary, itemImage, itemTitle, ReadySummary } from '../components/ConfigSummary'
import { brand, operation, pix as pixConfig, whatsappLink } from '../config/brand'
import { pixPayload } from '../lib/pix'
import { ordersRepo, statusLabel, useOrders } from '../lib/orders'
import { money } from '../lib/pricing'

export const fmtDate = (iso: string, withTime = false) =>
  new Date(iso).toLocaleDateString('pt-BR', withTime ? { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' } : { day: '2-digit', month: 'long', year: 'numeric' })

export default function OrderConfirmation() {
  const { id = '' } = useParams()
  useOrders()
  const order = ordersRepo.get(id)
  if (!order)
    return (
      <section className="container-lux py-24 text-center">
        <h1 className="text-[40px]">Pedido não encontrado</h1>
        <Link to="/" className="btn-primary mt-8">Voltar à loja</Link>
      </section>
    )
  const first = order.customer.name.split(' ')[0]
  const wa = `https://wa.me/${brand.whatsapp}?text=${encodeURIComponent(`Olá! Acabei de fazer o pedido #${order.number}.`)}`
  return (
    <section className="container-lux py-14 lg:py-20">
      <div className="mx-auto max-w-2xl text-center">
        <svg viewBox="0 0 52 52" className="animate-fade-in mx-auto h-16 w-16">
          <circle cx="26" cy="26" r="24" fill="none" stroke="#B8955A" strokeWidth="1" />
          <path className="check-path" d="M15 27 l7 7 l15 -16" fill="none" stroke="#3B2E26" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <p className="eyebrow animate-fade-up delay-1 mt-8">Pedido nº {order.number}</p>
        <h1 className="animate-fade-up delay-2 mt-4 text-[40px] leading-tight sm:text-[56px]">
          Obrigada, {first}! <br />
          <em className="text-gold-deep">Seu pedido foi recebido.</em>
        </h1>
        <p className="animate-fade-up delay-3 mx-auto mt-6 max-w-lg text-[15px] leading-relaxed text-mocha">
          Agora nossa equipe irá preparar sua sandália especialmente para você. O prazo de produção é de até {operation.productionDays} dias — depois, ela segue para o envio.
        </p>
      </div>

      {!isRemote && order.payment.method === 'pix' && <DemoPixPanel number={order.number} total={order.total} />}
      {isRemote && <PaymentPanel orderId={order.id} number={order.number} method={order.payment.method} installments={order.payment.installments} />}

      <div className="animate-fade-up delay-4 mx-auto mt-14 grid max-w-4xl gap-px overflow-hidden border border-sand bg-sand sm:grid-cols-3">
        {[
          { icon: CalendarClock, t: 'Produção prevista até', v: fmtDate(order.productionDueAt) },
          { icon: MapPin, t: 'Entrega em', v: `${order.address.city} — ${order.address.state}` },
          { icon: MessageCircle, t: 'Status', v: statusLabel(order.status) },
        ].map((b) => (
          <div key={b.t} className="bg-ivory p-6">
            <b.icon className="h-5 w-5 text-gold" strokeWidth={1.3} />
            <p className="mt-3 text-[11px] uppercase tracking-[0.16em] text-mocha">{b.t}</p>
            <p className="mt-1 font-serif text-[21px] text-ink">{b.v}</p>
          </div>
        ))}
      </div>

      <div className="mx-auto mt-14 max-w-4xl">
        <p className="eyebrow">Itens do pedido</p>
        <ul className="mt-4 divide-y divide-sand border-y border-sand">
          {order.items.map((it) => (
            <li key={it.id} className="grid grid-cols-[90px_1fr] gap-5 py-6 sm:grid-cols-[140px_1fr_auto]">
              <img src={itemImage(it)} alt="" className="aspect-square w-full bg-cream object-cover" />
              <div>
                <h3 className="text-[24px] leading-tight">{itemTitle(it)}</h3>
                <p className="mb-3 text-[12px] text-mocha">Quantidade: {it.qty}</p>
                {it.type === 'personalizada' ? <ConfigSummary config={it.config} dense /> : <ReadySummary item={it} />}
              </div>
              <p className="col-start-2 text-[15px] sm:col-start-3">{money(it.unitPrice * it.qty)}</p>
            </li>
          ))}
        </ul>
        <div className="mt-8 grid gap-8 sm:grid-cols-2">
          <div className="text-[14px] leading-relaxed">
            <p className="eyebrow mb-3">Entrega</p>
            <p className="text-ink">{order.customer.name}</p>
            <p className="text-mocha">
              {order.address.street}, {order.address.number} {order.address.complement && `— ${order.address.complement}`}
              <br />
              {order.address.district} · {order.address.city}/{order.address.state} · {order.address.cep}
            </p>
            <p className="mt-2 text-mocha">{order.customer.email} · {order.customer.phone}</p>
          </div>
          <div className="text-[14px]">
            <p className="eyebrow mb-3">Valores</p>
            <div className="flex justify-between"><span className="text-mocha">Subtotal</span><span>{money(order.subtotal)}</span></div>
            <div className="flex justify-between"><span className="text-mocha">Frete</span><span>{order.shipping ? money(order.shipping) : 'Grátis'}</span></div>
            <div className="flex justify-between"><span className="text-mocha">Pagamento</span><span>{order.payment.method === 'pix' ? 'Pix' : `Cartão${order.payment.installments ? ` até ${order.payment.installments}x` : ''}`}{order.payment.demo ? ' (demo)' : ''}</span></div>
            <div className="mt-3 flex items-baseline justify-between border-t border-sand pt-3">
              <span className="uppercase tracking-[0.16em] text-mocha">Total</span>
              <span className="font-serif text-[28px] text-ink">{money(order.total)}</span>
            </div>
          </div>
        </div>
        <div className="mt-12 flex flex-wrap justify-center gap-3">
          <Link to="/" className="btn-primary">Voltar à loja</Link>
          <a href={wa} target="_blank" rel="noreferrer" className="btn-ghost">
            <MessageCircle className="h-4 w-4" strokeWidth={1.4} /> Falar com o ateliê
          </a>
          {!isRemote && <Link to={`/admin/pedidos/${order.id}`} className="btn-ghost">Ver no painel (demo)</Link>}
        </div>
      </div>
    </section>
  )
}

/** Status do pagamento (atualiza sozinho enquanto estiver pendente). Pix vai direto para a conta da loja; cartão, pelo Mercado Pago. */
function PaymentPanel({ orderId, number, method, installments }: { orderId: string; number: number; method: 'pix' | 'cartao'; installments?: number }) {
  const [params] = useSearchParams()
  const [info, setInfo] = useState<PaymentInfo | null>(null)
  const [busy, setBusy] = useState(false)
  // Pix direto: undefined = carregando, null = indisponível (usa o Mercado Pago)
  const [pix, setPix] = useState<PixCharge | null | undefined>(method === 'pix' ? undefined : null)
  const [err, setErr] = useState(params.get('pagamento') === 'falhou' ? 'Não conseguimos abrir o pagamento. Tente de novo.' : '')
  const notConfigured = params.get('pagamento') === 'nao_configurado'
  const paid = info?.payment_status === 'approved' || (info && ['pago', 'producao', 'finalizado', 'enviado', 'entregue'].includes(info.status))
  const failed = info?.payment_status === 'rejected' || info?.payment_status === 'cancelled'

  useEffect(() => {
    if (method !== 'pix') return
    let stop = false
    pixOrder(orderId).then((r) => !stop && setPix('error' in r ? null : r))
    return () => {
      stop = true
    }
  }, [orderId, method])

  useEffect(() => {
    let stop = false
    let n = 0
    const tick = async () => {
      const r = await orderPayment(orderId)
      if (stop) return
      setInfo(r)
      if (r && r.status !== 'recebido') ordersRepo.markLocal(orderId, r.status as OrderStatus)
      const done = r && (r.payment_status === 'approved' || r.status !== 'recebido')
      // Pix direto é conferido pela equipe: consulta por mais tempo, com calma
      if (!done && n++ < 120) window.setTimeout(tick, n < 60 ? 5000 : 15000)
    }
    tick()
    return () => {
      stop = true
    }
  }, [orderId])

  const pay = async () => {
    setBusy(true)
    setErr('')
    const r = await startPayment(orderId, method, installments)
    if ('url' in r) return void (window.location.href = r.url)
    setBusy(false)
    setErr(r.error === 'nao_configurado' ? 'O pagamento online ainda não está ativo.' : 'Não conseguimos abrir o pagamento. Tente de novo em instantes.')
  }

  const showPix = !!pix && !paid
  let tone = 'border-gold/50 bg-cream/60'
  let title = 'Aguardando pagamento'
  let text = method === 'pix' ? 'Assim que o Pix for pago, esta página confirma sozinha. Pode levar alguns segundos.' : 'Assim que o cartão for aprovado, esta página confirma sozinha.'
  if (paid) {
    tone = 'border-green-700/40 bg-green-50'
    title = 'Pagamento confirmado'
    text = 'Recebemos o seu pagamento. Sua sandália já entrou na fila de produção.'
  } else if (failed) {
    tone = 'border-red-700/40 bg-red-50'
    title = 'Pagamento não aprovado'
    text = 'O pagamento foi recusado ou cancelado. Você pode tentar de novo, com outro cartão ou com Pix.'
  } else if (showPix) {
    title = 'Pague com Pix'
    text = 'Use o QR Code ou o código copia e cola abaixo. Depois de pagar, mande o comprovante no WhatsApp: assim que o ateliê confirmar, esta página mostra “Pagamento confirmado”.'
  } else if (method === 'pix' && pix === undefined) {
    title = 'Gerando o seu Pix'
    text = 'Só um instante.'
  } else if (notConfigured) {
    title = 'Pagamento será combinado com você'
    text = 'Seu pedido foi registrado. Nossa equipe vai te chamar no WhatsApp para combinar o pagamento.'
  }
  return (
    <div role="status" className={`animate-fade-up delay-3 mx-auto mt-10 max-w-2xl border p-5 ${tone}`}>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="flex-1">
          <p className="flex items-center gap-2 font-serif text-[22px] text-ink">
            {!paid && !failed && !notConfigured && !showPix && <Loader2 className="h-4 w-4 animate-spin text-gold" />}
            {title}
          </p>
          <p className="mt-1 text-[13.5px] leading-relaxed text-mocha">{text}</p>
          {err && <p className="mt-2 text-[13px] text-red-800">{err}</p>}
        </div>
        {!paid && !notConfigured && pix === null && (
          <button onClick={pay} disabled={busy} className="btn-primary shrink-0">
            {busy ? 'Abrindo…' : failed ? 'Tentar pagar de novo' : 'Pagar agora'}
          </button>
        )}
      </div>
      {showPix && <PixBox pix={pix} number={number} />}
    </div>
  )
}

/** Sem banco (demonstração/teste): o Pix é gerado aqui mesmo, com a chave real da loja. */
function DemoPixPanel({ number, total }: { number: number; total: number }) {
  const txid = `AF${number}`
  const charge: PixCharge = { payload: pixPayload({ ...pixConfig, amount: total, txid }), total, txid, key: pixConfig.key, name: pixConfig.name }
  return (
    <div className="animate-fade-up delay-3 mx-auto mt-10 max-w-2xl border border-gold/50 bg-cream/60 p-5">
      <p className="font-serif text-[22px] text-ink">Pague com Pix</p>
      <p className="mt-1 text-[13.5px] leading-relaxed text-mocha">
        Use o QR Code ou o código copia e cola abaixo. Depois de pagar, mande o comprovante no WhatsApp.
      </p>
      <p className="mt-2 border-l-2 border-gold pl-3 text-[12.5px] leading-relaxed text-ink">
        Página de teste: o pedido não vai para o painel real, mas este Pix é de verdade e o valor cai na conta da loja.
      </p>
      <PixBox pix={charge} number={number} />
    </div>
  )
}

function PixBox({ pix, number }: { pix: PixCharge; number: number }) {
  const [qr, setQr] = useState('')
  const [copied, setCopied] = useState(false)
  useEffect(() => {
    QRCode.toDataURL(pix.payload, { margin: 1, width: 440, errorCorrectionLevel: 'M', color: { dark: '#1A1816', light: '#FFFFFF' } }).then(setQr)
  }, [pix.payload])
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(pix.payload)
    } catch {
      const el = document.getElementById('pix-code') as HTMLTextAreaElement | null
      el?.select()
      document.execCommand('copy')
    }
    setCopied(true)
    window.setTimeout(() => setCopied(false), 2500)
  }
  const receipt = whatsappLink(`Olá! Paguei o Pix do pedido #${number} (${money(pix.total)}). Segue o comprovante.`)
  return (
    <div className="mt-5 grid gap-5 border-t border-gold/30 pt-5 sm:grid-cols-[200px_1fr]">
      <div className="mx-auto w-[200px] bg-white p-2 ring-1 ring-sand">
        {qr ? <img src={qr} alt={`QR Code Pix de ${money(pix.total)}`} className="block h-auto w-full" /> : <div className="aspect-square animate-pulse bg-cream" />}
      </div>
      <div className="min-w-0 text-[13.5px]">
        <p className="text-[11px] uppercase tracking-[0.16em] text-mocha">Valor</p>
        <p className="font-serif text-[30px] leading-tight text-ink">{money(pix.total)}</p>
        <p className="mt-2 text-mocha">
          Para: <span className="text-ink">{pix.name}</span>
          <br />
          Chave Pix: <span className="break-all text-ink">{pix.key}</span>
        </p>
        <label htmlFor="pix-code" className="mt-4 block text-[11px] uppercase tracking-[0.16em] text-mocha">Pix copia e cola</label>
        <textarea id="pix-code" readOnly value={pix.payload} rows={3} onFocus={(e) => e.currentTarget.select()} className="mt-1 w-full resize-none break-all border border-sand bg-white p-2 font-mono text-[11px] text-ink" />
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" onClick={copy} className="btn-primary px-4 py-2.5">
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" strokeWidth={1.4} />} {copied ? 'Copiado!' : 'Copiar código'}
          </button>
          <a href={receipt} target="_blank" rel="noopener noreferrer" className="btn-ghost px-4 py-2.5">
            <MessageCircle className="h-4 w-4" strokeWidth={1.4} /> Enviar comprovante
          </a>
        </div>
      </div>
    </div>
  )
}
