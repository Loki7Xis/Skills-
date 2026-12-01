import { useSyncExternalStore } from 'react'
import { models } from '../data/models'
import { materials } from '../data/options'
import type { MaterialId, ProductStatus } from '../types'
import { createStore } from './storage'

// Ajustes que a proprietária controla pelo painel (disponibilidade de materiais e modelos).
interface Settings {
  materialAvailable: Record<MaterialId, boolean>
  modelStatus: Record<string, ProductStatus>
}

const store = createStore<Settings>('settings', () => ({
  materialAvailable: Object.fromEntries(materials.map((m) => [m.id, m.available])) as Record<MaterialId, boolean>,
  modelStatus: Object.fromEntries(models.map((m) => [m.id, m.status])),
}))

export const settingsRepo = {
  get: store.get,
  toggleMaterial: (id: MaterialId) =>
    store.set((s) => ({ ...s, materialAvailable: { ...s.materialAvailable, [id]: !(s.materialAvailable[id] ?? true) } })),
  toggleModel: (id: string) =>
    store.set((s) => ({ ...s, modelStatus: { ...s.modelStatus, [id]: s.modelStatus[id] === 'pausado' ? 'ativo' : 'pausado' } })),
}

export const useSettings = () => useSyncExternalStore(store.subscribe, store.get, store.get)
export const isMaterialOn = (s: Settings, id: MaterialId) => s.materialAvailable[id] ?? true
export const isModelOn = (s: Settings, id: string) => (s.modelStatus[id] ?? 'ativo') === 'ativo'
