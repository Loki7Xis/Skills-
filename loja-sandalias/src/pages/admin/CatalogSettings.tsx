import { Link } from 'react-router-dom'
import { collections, models } from '../../data/models'
import { materials } from '../../data/options'
import { operation } from '../../config/brand'
import { money, startingPrice } from '../../lib/pricing'
import { isMaterialOn, isModelOn, settingsRepo, useSettings } from '../../lib/settings'
import { AdminTitle } from './shared'

function Toggle({ on, onClick, label }: { on: boolean; onClick: () => void; label: string }) {
  return (
    <button role="switch" aria-checked={on} aria-label={label} onClick={onClick} className={`relative h-6 w-11 shrink-0 rounded-full transition ${on ? 'bg-espresso' : 'bg-linen'}`}>
      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${on ? 'left-[22px]' : 'left-0.5'}`} />
    </button>
  )
}

export default function CatalogSettings() {
  const s = useSettings()
  return (
    <div className="animate-fade-in">
      <AdminTitle eyebrow="Catálogo" title="Modelos e materiais">
        <p className="max-w-sm text-[12.5px] text-mocha">Desative um material que acabou ou pause um modelo — a loja atualiza na hora.</p>
      </AdminTitle>

      <section className="border border-sand bg-white">
        <h2 className="border-b border-sand px-5 py-4 text-[22px]">Materiais disponíveis</h2>
        <ul className="grid divide-y divide-sand sm:grid-cols-2 sm:divide-y-0">
          {materials.map((m) => (
            <li key={m.id} className="flex items-center gap-4 border-sand px-5 py-3.5 sm:border-b">
              <img src={m.image} alt="" className="h-12 w-12 object-cover" />
              <div className="flex-1">
                <p className="text-[14px] text-ink">{m.name}</p>
                <p className="text-[12px] text-mocha">+{money(m.price)} por par</p>
              </div>
              <Toggle on={isMaterialOn(s, m.id)} onClick={() => settingsRepo.toggleMaterial(m.id)} label={`Disponibilidade de ${m.name}`} />
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-8 border border-sand bg-white">
        <h2 className="border-b border-sand px-5 py-4 text-[22px]">Modelos sob encomenda</h2>
        <ul className="divide-y divide-sand">
          {models.map((m) => (
            <li key={m.id} className="flex items-center gap-4 px-5 py-3">
              <img src={m.images[0]} alt="" className="h-14 w-11 object-cover" />
              <div className="min-w-0 flex-1">
                <p className="text-[14px] text-ink">{m.name}</p>
                <p className="truncate text-[12px] text-mocha">
                  {collections[m.collection]} · base {money(m.basePrice)} · a partir de {money(startingPrice(m.id))} · nº {m.sizes.filter((x) => x.available).map((x) => x.size).join(', ')}
                </p>
              </div>
              <Link to={`/personalizar/${m.id}`} className="hidden text-[11px] uppercase tracking-[0.14em] text-mocha hover:text-ink sm:block">Ver</Link>
              <Toggle on={isModelOn(s, m.id)} onClick={() => settingsRepo.toggleModel(m.id)} label={`Modelo ${m.name} ativo`} />
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-8 border border-dashed border-gold/50 bg-cream/40 p-5 text-[13px] leading-relaxed text-mocha">
        <p className="text-ink">Prazos e regras</p>
        Prazo de produção atual: <strong className="font-normal text-ink">{operation.productionDays} dias</strong> · Frete grátis acima de {money(operation.freeShippingFrom)}. Preços, cores, numerações e prazos ficam em arquivos de configuração
        (<code className="text-[12px]">src/data</code> e <code className="text-[12px]">src/config</code>) e, na versão final, serão editáveis aqui pelo painel.
      </section>
    </div>
  )
}
