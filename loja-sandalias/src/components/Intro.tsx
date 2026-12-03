import { useCallback, useEffect, useRef, useState } from 'react'

// Abertura do site: o vídeo dourado termina no selo A|F e se abre para a loja.
// Aparece uma vez por visita (sessão), nunca no painel e nunca para quem pediu menos movimento.
const KEY = 'andefirme:intro-vista'

function shouldShow() {
  if (typeof window === 'undefined') return false
  if (location.hash.startsWith('#/admin')) return false
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false
  try {
    if (sessionStorage.getItem(KEY)) return false
  } catch {
    /* modo privado: mostra mesmo assim */
  }
  return true
}

// decidido uma vez, ao carregar a página: outras partes (o hero) esperam a abertura terminar
let pending = shouldShow()
/** A abertura ainda vai rodar ou está rodando? */
export const introPending = () => pending
/** Chama `fn` quando a abertura terminar (na hora, se ela não vai rodar). */
export function afterIntro(fn: () => void) {
  if (!pending) {
    fn()
    return () => {}
  }
  const h = () => fn()
  window.addEventListener('andefirme:intro-fim', h, { once: true })
  return () => window.removeEventListener('andefirme:intro-fim', h)
}

export function Intro() {
  const [show] = useState(() => pending)
  const [leaving, setLeaving] = useState(false)
  const [gone, setGone] = useState(!show)
  const video = useRef<HTMLVideoElement>(null)
  const done = useRef(false)

  const finish = useCallback(() => {
    if (done.current) return
    done.current = true
    pending = false
    window.dispatchEvent(new Event('andefirme:intro-fim'))
    setLeaving(true)
    try {
      sessionStorage.setItem(KEY, '1')
    } catch {
      /* sem armazenamento: tudo bem */
    }
    document.documentElement.classList.remove('intro-on')
    document.body.style.overflow = ''
    window.setTimeout(() => setGone(true), 950)
  }, [])

  useEffect(() => {
    if (!show) return
    document.documentElement.classList.add('intro-on')
    document.body.style.overflow = 'hidden'
    // nunca prende a cliente: se o vídeo travar ou não tocar, a loja abre sozinha
    const limit = window.setTimeout(finish, 9000)
    video.current?.play().catch(() => window.setTimeout(finish, 600))
    // se o vídeo não andar em 2,5 s (formato não suportado, conexão lenta), não faz a cliente esperar
    const stall = window.setTimeout(() => {
      if (!video.current || video.current.currentTime < 0.1) finish()
    }, 2500)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && finish()
    window.addEventListener('keydown', onKey)
    return () => {
      window.clearTimeout(limit)
      window.clearTimeout(stall)
      window.removeEventListener('keydown', onKey)
    }
  }, [show, finish])

  if (gone) return null
  return (
    <div className={`intro ${leaving ? 'is-leaving' : ''}`} role="dialog" aria-modal="true" aria-label="Abertura Ande Firme">
      <video
        ref={video}
        className="intro-video"
        src="video/intro.mp4"
        disablePictureInPicture
        muted
        playsInline
        autoPlay
        preload="auto"
        onEnded={() => window.setTimeout(finish, 350)}
        onError={finish}
        aria-hidden
      />
      <button type="button" onClick={finish} className="intro-skip">
        Pular
      </button>
    </div>
  )
}
