import { Clock, Sparkles } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'
import { brand, operation } from '../config/brand'

export function Logo({ light = false, compact = false }: { light?: boolean; compact?: boolean }) {
  const c = light ? 'text-ivory' : 'text-ink'
  return (
    <span className={`flex items-center gap-3 ${c}`}>
      <img src={brand.logoSmall} alt={`Logo ${brand.name}`} width={44} height={44} className="h-11 w-11 shrink-0 rounded-full shadow-[0_2px_10px_-4px_rgba(0,0,0,0.5)]" />
      {!compact && (
        <span className="leading-none">
          <span className="block font-serif text-[23px] tracking-[0.03em]">{brand.name}</span>
          <span className="mt-1 block text-[9px] uppercase tracking-[0.3em] opacity-70">sandálias artesanais</span>
        </span>
      )}
    </span>
  )
}

/** Selo grande da marca (rodapé, login, confirmação). */
export function BrandSeal({ size = 160, className = '' }: { size?: number; className?: string }) {
  return <img src={brand.logo} alt={`${brand.name} — logo`} width={size} height={size} className={`rounded-full shadow-lift ${className}`} style={{ width: size, height: size }} />
}

export function Reveal({ children, className = '', delay = 0, as: Tag = 'div' }: { children: ReactNode; className?: string; delay?: number; as?: 'div' | 'section' | 'li' }) {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (!('IntersectionObserver' in window)) {
      el.classList.add('is-visible')
      return
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.classList.add('is-visible')
          io.disconnect()
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    <Tag ref={ref as any} className={`reveal ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </Tag>
  )
}

export function ProductionNote({ compact = false }: { compact?: boolean }) {
  if (compact)
    return (
      <p className="flex items-center gap-2 text-[12px] text-mocha">
        <Clock className="h-3.5 w-3.5 text-gold" strokeWidth={1.5} />
        Produzida especialmente para você · até {operation.productionDays} dias de produção
      </p>
    )
  return (
    <div className="flex gap-3 border-l border-gold/60 bg-cream/60 px-4 py-3">
      <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-gold" strokeWidth={1.5} />
      <div className="text-[13px] leading-relaxed text-espresso">
        <p className="font-normal">Produzida especialmente para você.</p>
        <p className="text-mocha">
          Produção: até {operation.productionDays} dias. Entrega: depende do endereço e da modalidade de envio — o prazo do transporte é somado ao de produção.
        </p>
      </div>
    </div>
  )
}

export function SectionTitle({ eyebrow, title, text, center = false }: { eyebrow?: string; title: ReactNode; text?: ReactNode; center?: boolean }) {
  return (
    <div className={center ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'}>
      {eyebrow && <p className="eyebrow mb-4">{eyebrow}</p>}
      <h2 className="text-[34px] leading-[1.08] sm:text-[44px]">{title}</h2>
      {text && <p className="mt-4 text-[15px] leading-relaxed text-mocha">{text}</p>}
    </div>
  )
}

export function Swatch({ hex, active, label, onClick, disabled }: { hex: string; active?: boolean; label: string; onClick?: () => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={label}
      aria-label={label}
      aria-pressed={active}
      className={`group flex flex-col items-center gap-2 disabled:opacity-30`}
    >
      <span
        className={`relative grid h-11 w-11 place-items-center rounded-full transition duration-300 ${active ? 'ring-1 ring-espresso ring-offset-[3px] ring-offset-ivory' : 'ring-1 ring-linen hover:ring-taupe'}`}
      >
        <span className="h-9 w-9 rounded-full shadow-[inset_0_-6px_10px_rgba(0,0,0,0.12),inset_0_4px_6px_rgba(255,255,255,0.45)]" style={{ background: hex }} />
      </span>
      <span className={`max-w-[64px] text-center text-[10.5px] leading-tight ${active ? 'text-ink' : 'text-mocha'}`}>{label}</span>
    </button>
  )
}

export function DemoBadge({ className = '' }: { className?: string }) {
  return <span className={`inline-flex items-center rounded-full border border-gold/40 bg-gold/10 px-2.5 py-0.5 text-[10px] uppercase tracking-[0.16em] text-gold-deep ${className}`}>Demonstração</span>
}
