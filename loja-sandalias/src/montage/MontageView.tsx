import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react'
import { baseColors, findColor, stoneColors, strapColors } from '../data/options'
import type { SandalConfig } from '../types'
import { prepare, render, sizeOf } from './engine'
import { METALLIC, presetFor } from './options'

export interface MontageHandle {
  /** imagem JPEG da composição (para a sacola e o pedido) */
  snapshot: (width?: number) => string | null
}

/** Sandália montada com fotos, desenhada na hora a partir da configuração. */
export const MontageView = forwardRef<MontageHandle, { config: SandalConfig; className?: string; onReady?: () => void }>(function MontageView(
  { config, className = '', onReady },
  ref,
) {
  const cv = useRef<HTMLCanvasElement>(null)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  const m = config.montage ?? presetFor(config.modelId)
  const key = JSON.stringify([m, config.baseColor, config.strapColor, config.stoneColor])
  const { w, h } = sizeOf(m.formato)

  useEffect(() => {
    let off = false
    prepare(m)
      .then((prep) => {
        if (off || !cv.current) return
        render(cv.current, m, { base: findColor(baseColors, config.baseColor).hex, tira: findColor(strapColors, config.strapColor).hex, metal: METALLIC.has(config.strapColor), pedra: config.stoneColor === 'cristal' ? '' : findColor(stoneColors, config.stoneColor).hex }, prep)
        setReady(true)
        setFailed(false)
        onReady?.()
      })
      .catch(() => !off && setFailed(true))
    return () => {
      off = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  useImperativeHandle(ref, () => ({
    snapshot: (width = 420) => {
      const c = cv.current
      if (!c || !ready) return null
      const out = document.createElement('canvas')
      out.width = width
      out.height = Math.round((width * c.height) / c.width)
      const g = out.getContext('2d')!
      g.fillStyle = '#F6F1EA'
      g.fillRect(0, 0, out.width, out.height)
      g.drawImage(c, 0, 0, out.width, out.height)
      return out.toDataURL('image/jpeg', 0.86)
    },
  }))

  return (
    <div className={`relative grid place-items-center ${className}`}>
      <div className="relative h-full w-full">
        <canvas
          ref={cv}
          width={w}
          height={h}
          role="img"
          aria-label="Prévia da sandália montada com as suas escolhas"
          className={`absolute inset-0 h-full w-full object-contain transition-opacity duration-300 ${ready ? 'opacity-100' : 'opacity-0'}`}
        />
      </div>
      {!ready && !failed && <span className="absolute text-[11px] uppercase tracking-[0.2em] text-mocha">Montando sua sandália…</span>}
      {failed && <span className="absolute px-6 text-center text-[13px] text-mocha">Não foi possível carregar a prévia. Verifique a internet e recarregue a página.</span>}
    </div>
  )
})
