import { useCatalog } from '../lib/catalog'
import { useState } from 'react'
import { ModelCard } from '../components/ProductCard'
import { ProductionNote, Reveal } from '../components/ui'
import { collections, models } from '../data/models'
import { isModelOn, useSettings } from '../lib/settings'
import type { SandalModel } from '../types'

export default function Catalog() {
  useCatalog() // redesenha quando o catálogo chega do banco
  const settings = useSettings()
  const [filter, setFilter] = useState<SandalModel['collection'] | 'todas'>('todas')
  const list = models.filter((m) => isModelOn(settings, m.id) && (filter === 'todas' || m.collection === filter))
  return (
    <section className="container-lux py-14 lg:py-20">
      <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
        <div>
          <p className="eyebrow animate-fade-up">Sob encomenda</p>
          <h1 className="animate-fade-up delay-1 mt-4 text-[44px] leading-tight sm:text-[60px]">Modelos para personalizar</h1>
          <p className="animate-fade-up delay-2 mt-4 max-w-xl text-[15px] leading-relaxed text-mocha">
            Cada modelo é uma base com identidade própria. Escolha a numeração, as cores, um cabedal pronto ou as pedras e enfeites, vendo a foto de cada opção.
          </p>
        </div>
        <div className="animate-fade-up delay-3 max-w-sm">
          <ProductionNote />
        </div>
      </div>

      <div className="no-scrollbar -mx-4 mt-12 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
        {(['todas', ...Object.keys(collections)] as const).map((c) => (
          <button key={c} onClick={() => setFilter(c as typeof filter)} className={`chip shrink-0 ${filter === c ? 'chip-active' : ''}`}>
            {c === 'todas' ? 'Todas' : collections[c as SandalModel['collection']]}
          </button>
        ))}
      </div>

      <div className="mt-12 grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-8">
        {list.map((m, i) => (
          <Reveal key={m.id} delay={(i % 3) * 100}>
            <ModelCard model={m} />
          </Reveal>
        ))}
      </div>
      {!list.length && <p className="py-20 text-center text-mocha">Nenhum modelo nesta coleção no momento.</p>}
    </section>
  )
}
