import { useSyncExternalStore } from 'react'
import { createStore, uid } from '../lib/storage'
import type { CartItem } from '../types'

type DistributiveOmit<T, K extends keyof never> = T extends unknown ? Omit<T, K> : never

const store = createStore<CartItem[]>('cart', () => [])

// evento para abrir o "adicionado à sacola"
const addedListeners = new Set<(item: CartItem) => void>()

export const cart = {
  add(item: DistributiveOmit<CartItem, 'id'>) {
    const full = { ...item, id: uid('it_') } as CartItem
    // pronta-entrega mesmo tamanho → soma quantidade
    if (full.type === 'pronta-entrega') {
      const existing = store.get().find((i) => i.type === 'pronta-entrega' && i.productId === full.productId && i.size === full.size)
      if (existing) {
        store.set((p) => p.map((i) => (i.id === existing.id ? { ...i, qty: i.qty + full.qty } : i)))
        addedListeners.forEach((l) => l(existing))
        return
      }
    }
    store.set((p) => [...p, full])
    addedListeners.forEach((l) => l(full))
  },
  setQty: (id: string, qty: number) => store.set((p) => p.map((i) => (i.id === id ? { ...i, qty: Math.max(1, Math.min(10, qty)) } : i))),
  remove: (id: string) => store.set((p) => p.filter((i) => i.id !== id)),
  clear: () => store.set([]),
  onAdded(l: (item: CartItem) => void) {
    addedListeners.add(l)
    return () => {
      addedListeners.delete(l)
    }
  },
}

export const useCart = () => useSyncExternalStore(store.subscribe, store.get, store.get)
