import { useCatalog } from '../lib/catalog'
import { ArrowRight, Minus, Pencil, Plus, ShoppingBag, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ConfigSummary, itemImage, itemTitle, ReadySummary } from '../components/ConfigSummary'
import { ProductionNote } from '../components/ui'
import { operation } from '../config/brand'
import { getReady } from '../data/catalog'
import { cartSubtotal, money, shippingFor } from '../lib/pricing'
import { cart, useCart } from '../store/cart'

export default function Cart() {
  useCatalog() // redesenha quando o catálogo chega do banco
  const items = useCart()
  const subtotal = cartSubtotal(items)
  const shipping = shippingFor(subtotal)
  const missing = Math.max(0, operation.freeShippingFrom - subtotal)

  if (!items.length)
    return (
      <section className="container-lux grid min-h-[60vh] place-items-center py-20 text-center">
        <div className="animate-fade-up">
          <ShoppingBag className="mx-auto h-10 w-10 text-linen" strokeWidth={1} />
          <h1 className="mt-6 text-[40px]">Sua sacola está vazia</h1>
          <p className="mt-3 text-mocha">Que tal criar uma sandália só sua?</p>
          <div className="mt-8 flex justify-center gap-3">
            <Link to="/personalizar" className="btn-primary">Personalizar</Link>
            <Link to="/pronta-entrega" className="btn-ghost">Pronta-entrega</Link>
          </div>
        </div>
      </section>
    )

  return (
    <section className="container-lux py-12 lg:py-16">
      <p className="eyebrow">Sacola</p>
      <h1 className="mt-3 text-[42px] leading-tight sm:text-[54px]">Suas escolhas</h1>
      <div className="mt-10 grid gap-12 lg:grid-cols-[1fr_380px]">
        <ul className="divide-y divide-sand border-y border-sand">
          {items.map((item) => {
            const maxStock =
              item.type === 'pronta-entrega' ? getReady(item.productId)?.stock.find((s) => s.size === item.size)?.qty ?? 1 : 10
            return (
              <li key={item.id} className="animate-fade-in grid grid-cols-[96px_1fr] gap-5 py-6 sm:grid-cols-[150px_1fr]">
                <div className="aspect-square overflow-hidden bg-cream">
                  <img src={itemImage(item)} alt="" className="h-full w-full object-cover" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.18em] text-gold-deep">{item.type === 'personalizada' ? 'Personalizada · sob encomenda' : 'Pronta-entrega'}</p>
                      <h3 className="mt-1 text-[25px] leading-tight">{itemTitle(item)}</h3>
                    </div>
                    <p className="shrink-0 text-[15px] text-ink">{money(item.unitPrice * item.qty)}</p>
                  </div>
                  <div className="mt-4">{item.type === 'personalizada' ? <ConfigSummary config={item.config} dense /> : <ReadySummary item={item} />}</div>
                  <div className="mt-5 flex flex-wrap items-center gap-4">
                    <div className="flex items-center border border-linen">
                      <button className="grid h-9 w-9 place-items-center hover:bg-cream disabled:opacity-30" disabled={item.qty <= 1} onClick={() => cart.setQty(item.id, item.qty - 1)} aria-label="Diminuir">
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-8 text-center text-[14px] tabular-nums">{item.qty}</span>
                      <button
                        className="grid h-9 w-9 place-items-center hover:bg-cream disabled:opacity-30"
                        disabled={item.qty >= maxStock}
                        onClick={() => cart.setQty(item.id, item.qty + 1)}
                        aria-label="Aumentar"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    {item.type === 'personalizada' && (
                      <Link to={`/personalizar/${item.config.modelId}`} className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] text-mocha hover:text-ink">
                        <Pencil className="h-3.5 w-3.5" strokeWidth={1.4} /> Criar outra
                      </Link>
                    )}
                    <button onClick={() => cart.remove(item.id)} className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] text-mocha hover:text-red-800">
                      <Trash2 className="h-3.5 w-3.5" strokeWidth={1.4} /> Remover
                    </button>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>

        <aside className="h-fit lg:sticky lg:top-28">
          <div className="border border-sand bg-white/60 p-6">
            <p className="eyebrow">Resumo</p>
            <div className="mt-5 space-y-2 text-[14px]">
              <div className="flex justify-between"><span className="text-mocha">Subtotal</span><span>{money(subtotal)}</span></div>
              <div className="flex justify-between">
                <span className="text-mocha">Frete (estimado)</span>
                <span>{shipping === 0 ? 'Grátis' : money(shipping)}</span>
              </div>
              {missing > 0 && <p className="text-[12px] text-gold-deep">Faltam {money(missing)} para frete grátis.</p>}
            </div>
            <div className="mt-5 flex items-baseline justify-between border-t border-sand pt-5">
              <span className="text-[13px] uppercase tracking-[0.16em] text-mocha">Total</span>
              <span className="font-serif text-[32px] text-ink">{money(subtotal + shipping)}</span>
            </div>
            <Link to="/checkout" className="btn-primary mt-6 w-full">
              Finalizar pedido <ArrowRight className="h-4 w-4" strokeWidth={1.4} />
            </Link>
            <Link to="/modelos" className="mt-3 block text-center text-[11px] uppercase tracking-[0.16em] text-mocha hover:text-ink">
              Continuar comprando
            </Link>
          </div>
          {items.some((i) => i.type === 'personalizada') && (
            <div className="mt-5">
              <ProductionNote />
            </div>
          )}
        </aside>
      </div>
    </section>
  )
}
