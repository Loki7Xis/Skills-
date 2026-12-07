import { CreditCard, Loader2, Lock, QrCode, ShieldCheck } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { itemImage, itemTitle } from '../components/ConfigSummary'
import { DemoBadge, ProductionNote } from '../components/ui'
import { ordersRepo } from '../lib/orders'
import { cardAvailable, isRemote, pixOrder, startPayment } from '../lib/remote'
import { cartSubtotal, money, shippingFor } from '../lib/pricing'
import { cart, useCart } from '../store/cart'
import type { Address, Customer } from '../types'
import { sizeLabel } from '../data/options'

const UFS = 'AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO'.split(' ')

const maskPhone = (v: string) => {
  const d = v.replace(/\D/g, '').slice(0, 11)
  if (d.length <= 2) return d
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`
}
const maskCep = (v: string) => {
  const d = v.replace(/\D/g, '').slice(0, 8)
  return d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d
}

export default function Checkout() {
  const items = useCart()
  const navigate = useNavigate()
  const [customer, setCustomer] = useState<Customer>({ name: '', email: '', phone: '' })
  const [address, setAddress] = useState<Address>({ cep: '', state: '', city: '', district: '', street: '', number: '', complement: '' })
  const [method, setMethod] = useState<'pix' | 'cartao'>('pix')
  const [installments, setInstallments] = useState(1)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [cepLoading, setCepLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  // no site real, o cartão só aparece quando o Mercado Pago está ativo
  const [card, setCard] = useState(!isRemote)
  useEffect(() => {
    if (isRemote) cardAvailable().then(setCard)
  }, [])

  if (!items.length && !submitting) return <Navigate to="/carrinho" replace />

  const subtotal = cartSubtotal(items)
  const shipping = shippingFor(subtotal, address.cep)
  const total = subtotal + shipping

  const lookupCep = async (cep: string) => {
    const d = cep.replace(/\D/g, '')
    if (d.length !== 8) return
    setCepLoading(true)
    try {
      const ctrl = new AbortController()
      const t = setTimeout(() => ctrl.abort(), 4000)
      const r = await fetch(`https://viacep.com.br/ws/${d}/json/`, { signal: ctrl.signal })
      clearTimeout(t)
      const j = await r.json()
      if (!j.erro) setAddress((a) => ({ ...a, state: j.uf || a.state, city: j.localidade || a.city, district: j.bairro || a.district, street: j.logradouro || a.street }))
    } catch {
      /* sem internet: preenchimento manual */
    } finally {
      setCepLoading(false)
    }
  }

  const validate = () => {
    const e: Record<string, string> = {}
    if (customer.name.trim().split(/\s+/).length < 2) e.name = 'Informe nome e sobrenome.'
    if (!/^\S+@\S+\.\S+$/.test(customer.email)) e.email = 'E-mail inválido.'
    if (customer.phone.replace(/\D/g, '').length < 10) e.phone = 'Telefone com DDD.'
    if (address.cep.replace(/\D/g, '').length !== 8) e.cep = 'CEP com 8 dígitos.'
    if (!address.state) e.state = 'Selecione.'
    if (!address.city.trim()) e.city = 'Obrigatório.'
    if (!address.district.trim()) e.district = 'Obrigatório.'
    if (!address.street.trim()) e.street = 'Obrigatório.'
    if (!address.number.trim()) e.number = 'Obrigatório.'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const submit = (ev: React.FormEvent) => {
    ev.preventDefault()
    if (!validate()) {
      document.querySelector('[data-error="true"]')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return
    }
    setSubmitting(true)
    setSubmitError('')
    const started = Date.now()
    ordersRepo
      .create({ customer, address, items, payment: { method, installments: method === 'cartao' ? installments : undefined, demo: !isRemote } })
      .then(async (order) => {
        cart.clear()
        if (isRemote) {
          // Pix: direto na conta da loja, o QR Code aparece na página do pedido
          if (method === 'pix') {
            const p = await pixOrder(order.id)
            if (!('error' in p) || p.error !== 'nao_configurado') {
              navigate(`/pedido/${order.id}`, { replace: true })
              return
            }
          }
          // cartão (ou Pix sem chave cadastrada) → Mercado Pago, valor recalculado no servidor
          const r = await startPayment(order.id, method, method === 'cartao' ? installments : 1)
          if ('url' in r) {
            window.location.href = r.url
            return
          }
          navigate(`/pedido/${order.id}?pagamento=${r.error}`, { replace: true })
          return
        }
        // pequena pausa para a animação de "processando" não piscar
        await new Promise((r) => setTimeout(r, Math.max(0, 900 - (Date.now() - started))))
        navigate(`/pedido/${order.id}`, { replace: true })
      })
      .catch(() => {
        setSubmitting(false)
        setSubmitError('Não conseguimos registrar o pedido agora. Verifique a internet e toque em “Finalizar pedido” de novo. Nada foi cobrado.')
      })
  }

  return (
    <section className="container-lux py-12 lg:py-16">
      <div className="flex flex-wrap items-center gap-3">
        <p className="eyebrow">Checkout</p>
        {!isRemote && <DemoBadge />}
      </div>
      <h1 className="mt-3 text-[42px] leading-tight sm:text-[54px]">Finalizar pedido</h1>

      <form onSubmit={submit} noValidate className="mt-10 grid gap-12 lg:grid-cols-[1fr_400px]">
        <div className="space-y-12">
          <fieldset>
            <legend className="font-serif text-[26px] text-ink">1. Seus dados</legend>
            <div className="mt-6 grid gap-6 sm:grid-cols-2">
              <Field error={errors.name} id="name" label="Nome completo" className="sm:col-span-2">
                <input id="name" autoComplete="name" className="field" value={customer.name} onChange={(e) => setCustomer({ ...customer, name: e.target.value })} />
              </Field>
              <Field error={errors.email} id="email" label="E-mail">
                <input id="email" type="email" autoComplete="email" className="field" value={customer.email} onChange={(e) => setCustomer({ ...customer, email: e.target.value })} />
              </Field>
              <Field error={errors.phone} id="phone" label="Telefone / WhatsApp">
                <input id="phone" inputMode="tel" autoComplete="tel" className="field" value={customer.phone} onChange={(e) => setCustomer({ ...customer, phone: maskPhone(e.target.value) })} placeholder="(11) 99999-9999" />
              </Field>
            </div>
          </fieldset>

          <fieldset>
            <legend className="font-serif text-[26px] text-ink">2. Endereço de entrega</legend>
            <div className="mt-6 grid grid-cols-6 gap-6">
              <Field error={errors.cep} id="cep" label="CEP" className="col-span-3 sm:col-span-2">
                <div className="relative">
                  <input
                    id="cep"
                    inputMode="numeric"
                    autoComplete="postal-code"
                    className="field"
                    value={address.cep}
                    onChange={(e) => {
                      const v = maskCep(e.target.value)
                      setAddress({ ...address, cep: v })
                      if (v.length === 9) lookupCep(v)
                    }}
                    placeholder="00000-000"
                  />
                  {cepLoading && <Loader2 className="absolute right-0 top-3 h-4 w-4 animate-spin text-mocha" />}
                </div>
              </Field>
              <Field error={errors.state} id="state" label="Estado" className="col-span-3 sm:col-span-1">
                <select id="state" className="field" value={address.state} onChange={(e) => setAddress({ ...address, state: e.target.value })}>
                  <option value="">UF</option>
                  {UFS.map((u) => (
                    <option key={u}>{u}</option>
                  ))}
                </select>
              </Field>
              <Field error={errors.city} id="city" label="Cidade" className="col-span-6 sm:col-span-3">
                <input id="city" className="field" value={address.city} onChange={(e) => setAddress({ ...address, city: e.target.value })} />
              </Field>
              <Field error={errors.district} id="district" label="Bairro" className="col-span-6 sm:col-span-2">
                <input id="district" className="field" value={address.district} onChange={(e) => setAddress({ ...address, district: e.target.value })} />
              </Field>
              <Field error={errors.street} id="street" label="Rua" className="col-span-6 sm:col-span-4">
                <input id="street" autoComplete="address-line1" className="field" value={address.street} onChange={(e) => setAddress({ ...address, street: e.target.value })} />
              </Field>
              <Field error={errors.number} id="number" label="Número" className="col-span-2">
                <input id="number" className="field" value={address.number} onChange={(e) => setAddress({ ...address, number: e.target.value })} />
              </Field>
              <Field error={errors.complement} id="complement" label="Complemento" className="col-span-4">
                <input id="complement" className="field" value={address.complement} onChange={(e) => setAddress({ ...address, complement: e.target.value })} placeholder="Opcional" />
              </Field>
            </div>
          </fieldset>

          <fieldset>
            <legend className="font-serif text-[26px] text-ink">3. Pagamento</legend>
            <div className={`mt-6 grid gap-3 ${card ? 'sm:grid-cols-2' : ''}`}>
              {[
                { id: 'pix' as const, icon: QrCode, t: 'Pix', d: 'Direto para o ateliê' },
                { id: 'cartao' as const, icon: CreditCard, t: 'Cartão de crédito', d: 'Em até 3x sem juros' },
              ].filter((p) => card || p.id === 'pix').map((p) => (
                <button
                  type="button"
                  key={p.id}
                  onClick={() => setMethod(p.id)}
                  className={`flex items-center gap-4 border p-4 text-left transition ${method === p.id ? 'border-espresso bg-white' : 'border-sand hover:border-taupe'}`}
                >
                  <p.icon className="h-6 w-6 text-espresso" strokeWidth={1.2} />
                  <span>
                    <span className="block font-serif text-[19px] text-ink">{p.t}</span>
                    <span className="text-[12px] text-mocha">{p.d}</span>
                  </span>
                </button>
              ))}
            </div>
            <div key={method} className="animate-fade-in mt-5 border border-dashed border-gold/50 bg-cream/50 p-5">
              {isRemote ? (
                <>
                {method === 'cartao' && (
                  <div className="mb-4">
                    <label className="label" htmlFor="inst">Parcelamento máximo</label>
                    <select id="inst" className="field max-w-xs" value={installments} onChange={(e) => setInstallments(Number(e.target.value))}>
                      {[1, 2, 3].map((n) => (
                        <option key={n} value={n}>até {n}x de {money(total / n)}</option>
                      ))}
                    </select>
                  </div>
                )}
                <p className="flex items-start gap-2 text-[13px] leading-relaxed text-mocha">
                  <Lock className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.4} />
                  {method === 'pix'
                    ? 'Ao finalizar, aparecem o QR Code e o Pix copia e cola com o valor do pedido. O pagamento vai direto para a conta do ateliê, e a confirmação chega em seguida.'
                    : 'Ao finalizar, você vai para o Mercado Pago e digita os dados do cartão no ambiente seguro deles. A loja não vê nem guarda os dados do cartão.'}
                </p>
                </>
              ) : method === 'pix' ? (
                <div className="flex items-center gap-5">
                  <FakeQr />
                  <p className="text-[13px] leading-relaxed text-mocha">
                    Após finalizar, aparecem o QR Code e o Pix copia e cola com o valor do pedido. <strong className="font-normal text-ink">O Pix é real: o valor cai na conta da loja.</strong>
                  </p>
                </div>
              ) : (
                <div>
                  <label className="label" htmlFor="inst">Parcelamento</label>
                  <select id="inst" className="field max-w-xs" value={installments} onChange={(e) => setInstallments(Number(e.target.value))}>
                    {[1, 2, 3].map((n) => (
                      <option key={n} value={n}>
                        {n}x de {money(total / n)}{isRemote ? '' : ' sem juros'}
                      </option>
                    ))}
                  </select>
                  <p className="mt-4 flex items-start gap-2 text-[13px] leading-relaxed text-mocha">
                    <Lock className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.4} />
                    Na versão final, os dados do cartão são digitados no ambiente seguro do gateway (ex.: Mercado Pago, Stripe). Esta demonstração não solicita nem armazena dados de cartão.
                  </p>
                </div>
              )}
            </div>
          </fieldset>
        </div>

        <aside className="h-fit lg:sticky lg:top-28">
          <div className="border border-sand bg-white/60 p-6">
            <p className="eyebrow">Seu pedido</p>
            <ul className="mt-5 space-y-4">
              {items.map((it) => (
                <li key={it.id} className="flex gap-3">
                  <img src={itemImage(it)} alt="" className="h-16 w-16 bg-cream object-cover" />
                  <div className="flex-1 text-[13px]">
                    <p className="font-serif text-[17px] leading-tight text-ink">{itemTitle(it)}</p>
                    <p className="text-mocha">
                      Tam. {sizeLabel(it.type === 'personalizada' ? it.config.size : it.size)} · {it.qty}x
                    </p>
                  </div>
                  <p className="text-[13px]">{money(it.unitPrice * it.qty)}</p>
                </li>
              ))}
            </ul>
            <div className="mt-5 space-y-2 border-t border-sand pt-4 text-[14px]">
              <div className="flex justify-between"><span className="text-mocha">Subtotal</span><span>{money(subtotal)}</span></div>
              <div className="flex justify-between"><span className="text-mocha">Frete {address.cep.length === 9 ? '' : '(estimado)'}</span><span>{shipping ? money(shipping) : 'Grátis'}</span></div>
            </div>
            <div className="mt-4 flex items-baseline justify-between border-t border-sand pt-4">
              <span className="text-[13px] uppercase tracking-[0.16em] text-mocha">Total</span>
              <span className="font-serif text-[32px] text-ink">{money(total)}</span>
            </div>
            <button type="submit" disabled={submitting} className="btn-primary mt-6 w-full">
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Processando…
                </>
              ) : (
                <>
                  <ShieldCheck className="h-4 w-4" strokeWidth={1.4} /> {isRemote ? 'Ir para o pagamento' : 'Finalizar pedido'}
                </>
              )}
            </button>
            {submitError && <p role="alert" className="mt-3 border-l-2 border-red-700/60 bg-red-50 px-3 py-2 text-[12.5px] text-red-800">{submitError}</p>}
            <p className="mt-3 text-center text-[12px] text-taupe">{!isRemote ? (method === 'pix' ? 'Pix real, direto para a conta da loja' : 'Cartão simulado, ambiente de demonstração') : method === 'pix' ? 'Pix direto para a conta do ateliê' : 'Cartão pelo ambiente seguro do Mercado Pago'}</p>
          </div>
          {items.some((i) => i.type === 'personalizada') && (
            <div className="mt-5">
              <ProductionNote />
            </div>
          )}
          <Link to="/carrinho" className="mt-4 block text-center text-[11px] uppercase tracking-[0.16em] text-mocha hover:text-ink">Voltar à sacola</Link>
        </aside>
      </form>
    </section>
  )
}

function FakeQr() {
  // padrão determinístico apenas ilustrativo
  const cells = Array.from({ length: 21 * 21 }, (_, i) => {
    const x = i % 21
    const y = Math.floor(i / 21)
    const finder = (x < 7 && y < 7) || (x > 13 && y < 7) || (x < 7 && y > 13)
    if (finder) {
      const fx = x > 13 ? x - 14 : x
      const fy = y > 13 ? y - 14 : y
      return fx === 0 || fx === 6 || fy === 0 || fy === 6 || (fx > 1 && fx < 5 && fy > 1 && fy < 5)
    }
    return ((x * 7 + y * 13 + x * y) % 5) < 2
  })
  return (
    <svg viewBox="0 0 21 21" className="h-24 w-24 shrink-0 bg-white p-1.5" shapeRendering="crispEdges" aria-label="QR Code demonstrativo">
      {cells.map((on, i) => (on ? <rect key={i} x={i % 21} y={Math.floor(i / 21)} width="1" height="1" fill="#2A211B" /> : null))}
    </svg>
  )
}

function Field({ id, label, error, children, className = '' }: { id: string; label: string; error?: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={className} data-error={!!error}>
      <label className="label" htmlFor={id}>{label}</label>
      {children}
      {error && <p className="mt-1 text-[11.5px] text-red-800">{error}</p>}
    </div>
  )
}
