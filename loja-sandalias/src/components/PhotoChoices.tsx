import { Check } from 'lucide-react'
import { optionPhoto } from '../lib/catalog'

// foto de cada opção, feitas com as peças do ateliê (tools/montagem/opcoes); caminhos por extenso para o HTML único
export const OPT_IMG: Record<string, string> = {
  'formato-chinelo': 'img/opcoes/formato-chinelo.jpg',
  'formato-sandalia': 'img/opcoes/formato-sandalia.jpg',
  'sola-lisa': 'img/opcoes/sola-lisa.jpg',
  'sola-estrelas': 'img/opcoes/sola-estrelas.jpg',
  'acab-liso': 'img/opcoes/acab-liso.jpg',
  'acab-cetim': 'img/opcoes/acab-cetim.jpg',
  'acab-strass': 'img/opcoes/acab-strass.jpg',
  'pedras-liso': 'img/opcoes/pedras-liso.jpg',
  'pedras-cristais': 'img/opcoes/pedras-cristais.jpg',
  'pedras-gota-cristal': 'img/opcoes/pedras-gota-cristal.jpg',
  'pedras-jardim': 'img/opcoes/pedras-jardim.jpg',
  'pedras-gota-rosa': 'img/opcoes/pedras-gota-rosa.jpg',
  'pedras-gotas-mix': 'img/opcoes/pedras-gotas-mix.jpg',
  'pedras-pedras': 'img/opcoes/pedras-pedras.jpg',
  'pedras-espiga-rosa': 'img/opcoes/pedras-espiga-rosa.jpg',
  'pedras-espiga-branca': 'img/opcoes/pedras-espiga-branca.jpg',
  'pedras-perolas': 'img/opcoes/pedras-perolas.jpg',
  'pedras-cacho': 'img/opcoes/pedras-cacho.jpg',
  'pedras-opalinas': 'img/opcoes/pedras-opalinas.jpg',
  'corrente-nenhuma': 'img/opcoes/corrente-nenhuma.jpg',
  'corrente-coracao': 'img/opcoes/corrente-coracao.jpg',
  'corrente-sereia': 'img/opcoes/corrente-sereia.jpg',
  'corrente-gotinhas': 'img/opcoes/corrente-gotinhas.jpg',
}

/** Foto de uma opção: a enviada pela proprietária no painel ou a original. */
export const optImg = (key: string) => optionPhoto(key, OPT_IMG[key])

/** Opções com foto: cada cartão mostra como a escolha fica. */
export function PhotoChoices<T extends string>({ options, value, onChange, tall, compact }: { options: readonly { id: T; name: string; hint?: string; img?: string }[]; value: T | ''; onChange: (v: T) => void; tall?: boolean; compact?: boolean }) {
  return (
    <div className={`grid ${compact ? 'grid-cols-3 gap-2 sm:grid-cols-4' : `gap-2.5 ${options.length === 2 ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-3'}`}`}>
      {options.map((o) => {
        const active = value === o.id
        return (
          <button
            key={o.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(o.id)}
            className={`relative flex flex-col overflow-hidden border text-left transition ${active ? 'border-espresso bg-white ring-1 ring-espresso' : 'border-sand bg-white/60 hover:border-taupe'}`}
          >
            <span className={`block overflow-hidden bg-cream ${tall ? 'aspect-[4/5]' : 'aspect-square'}`}>
              {o.img && <img src={o.img} alt="" loading="lazy" className="img-hover h-full w-full object-cover" />}
            </span>
            {active && (
              <span className="absolute right-1.5 top-1.5 grid h-5 w-5 place-items-center rounded-full bg-espresso text-ivory shadow">
                <Check className="h-3 w-3" />
              </span>
            )}
            <span className={`block ${compact ? 'px-1.5 pb-1.5 pt-1' : 'px-2.5 pb-2.5 pt-2'}`}>
              <span className={`block font-serif leading-tight text-ink ${compact ? 'text-[13px]' : 'text-[16px]'}`}>{o.name}</span>
              {o.hint && !compact && <span className="mt-0.5 block text-[11px] leading-snug text-mocha">{o.hint}</span>}
            </span>
          </button>
        )
      })}
    </div>
  )
}
