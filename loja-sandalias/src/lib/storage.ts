// Persistência local com tratamento de erro (modo privado, cota cheia etc.).
// A camada de repositórios (orders.ts, settings.ts) usa só estas funções,
// então trocar por Supabase significa reimplementar os repositórios — não a UI.

const PREFIX = 'andefirme:v1:'

export function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

export function writeJSON<T>(key: string, value: T): boolean {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

/** Store reativo mínimo (compatível com useSyncExternalStore). */
export function createStore<T>(key: string, initial: () => T) {
  let state = readJSON<T | null>(key, null) ?? initial()
  const listeners = new Set<() => void>()
  const emit = () => listeners.forEach((l) => l())
  // sincroniza entre abas (loja numa aba, painel em outra)
  if (typeof window !== 'undefined') {
    window.addEventListener('storage', (e) => {
      if (e.key === PREFIX + key) {
        state = readJSON<T>(key, state)
        emit()
      }
    })
  }
  return {
    get: () => state,
    set: (next: T | ((prev: T) => T)) => {
      state = typeof next === 'function' ? (next as (p: T) => T)(state) : next
      const ok = writeJSON(key, state)
      emit()
      return ok
    },
    subscribe: (l: () => void) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
  }
}

export const uid = (p = '') => p + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4)
