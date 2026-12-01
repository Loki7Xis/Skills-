import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { collections } from '../data/models'
import { money, startingPrice } from '../lib/pricing'
import type { SandalModel } from '../types'

export function ModelCard({ model, tall = false }: { model: SandalModel; tall?: boolean }) {
  return (
    <Link to={`/personalizar/${model.id}`} className="group block">
      <div className={`relative overflow-hidden bg-cream ${tall ? 'aspect-[3/4.2]' : 'aspect-[4/5]'}`}>
        <img src={model.images[0]} alt={model.name} loading="lazy" className="img-hover h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/35 via-transparent to-transparent opacity-0 transition duration-700 group-hover:opacity-100" />
        <span className="absolute left-4 top-4 bg-ivory/90 px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-espresso backdrop-blur">
          {collections[model.collection]}
        </span>
        <span className="absolute bottom-4 right-4 flex translate-y-3 items-center gap-2 bg-ivory px-4 py-2 text-[11px] uppercase tracking-[0.18em] text-ink opacity-0 transition duration-500 group-hover:translate-y-0 group-hover:opacity-100">
          Personalizar <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
        </span>
      </div>
      <div className="mt-4 flex items-start justify-between gap-4">
        <div>
          <h3 className="text-[23px] leading-tight">{model.name}</h3>
          <p className="mt-1 text-[13px] text-mocha">{model.tagline}</p>
        </div>
        <p className="shrink-0 pt-1 text-right text-[13px] text-ink">
          <span className="block text-[10px] uppercase tracking-[0.16em] text-taupe">a partir de</span>
          {money(startingPrice(model.id))}
        </p>
      </div>
    </Link>
  )
}
