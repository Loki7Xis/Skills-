import { useSyncExternalStore } from 'react'
import { archivedReady, BASE_READY, readyProducts } from '../data/catalog'
import { archivedModels, BASE_MODELS, models } from '../data/models'
import type { ReadyProduct, SandalModel } from '../types'
import { isRemote, loadState, saveState, uploadPhoto, watchState } from './remote'
import { createStore, uid } from './storage'

// Catálogo editável pelo painel. Guarda apenas as diferenças em relação aos
// modelos de fábrica; na versão final vira tabelas `models` e `ready_products`.

export type ModelEdit = Partial<Pick<SandalModel, 'name' | 'tagline' | 'description' | 'basePrice' | 'sizes' | 'images' | 'collection' | 'signature' | 'defaults' | 'geometry' | 'materials' | 'montage'>>

interface CatalogState {
  edits: Record<string, ModelEdit>
  removed: string[]
  custom: SandalModel[]
  trash: SandalModel[]
  /** null = lista de fábrica */
  ready: ReadyProduct[] | null
  readyTrash: ReadyProduct[]
}

const store = createStore<CatalogState>('catalog', () => ({ edits: {}, removed: [], custom: [], trash: [], ready: null, readyTrash: [] }))

/** Recalcula as listas vivas (mutadas no lugar para que getModel e afins enxerguem). */
function apply() {
  const s = store.get()
  const live = [
    ...BASE_MODELS.filter((m) => !s.removed.includes(m.id)).map((m) => ({ ...m, ...(s.edits[m.id] ?? {}) })),
    ...s.custom.map((m) => ({ ...m, ...(s.edits[m.id] ?? {}) })),
  ]
  models.splice(0, models.length, ...live)
  archivedModels.splice(0, archivedModels.length, ...s.trash, ...BASE_MODELS.filter((m) => s.removed.includes(m.id)))
  readyProducts.splice(0, readyProducts.length, ...(s.ready ?? BASE_READY))
  archivedReady.splice(0, archivedReady.length, ...s.readyTrash)
}
apply()
store.subscribe(apply)

/** Grava localmente e, com banco configurado, no Supabase. */
const commit = (fn: (s: CatalogState) => CatalogState) => {
  const ok = store.set(fn)
  saveState('catalog', store.get())
  return isRemote || ok
}
if (isRemote) {
  loadState<CatalogState>('catalog').then((v) => v && store.set({ ...store.get(), ...v }))
  watchState('catalog', (v) => store.set({ ...store.get(), ...(v as CatalogState) }))
}
export { uploadPhoto }

const isBase = (id: string) => BASE_MODELS.some((m) => m.id === id)
const slug = (t: string) =>
  t
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40) || 'modelo'

/** Retorna false quando o navegador não tem espaço para salvar (fotos grandes). */
export const catalogRepo = {
  isBase,
  saveModel(id: string, edit: ModelEdit): boolean {
    return commit((s) => ({ ...s, edits: { ...s.edits, [id]: { ...(s.edits[id] ?? {}), ...edit } } }))
  },
  /** Cria um modelo a partir da estrutura 3D de um modelo existente. */
  createModel(templateId: string, data: Required<Pick<ModelEdit, 'name' | 'tagline' | 'description' | 'basePrice' | 'sizes' | 'images' | 'collection'>> & ModelEdit): string | null {
    const tpl = models.find((m) => m.id === templateId) ?? BASE_MODELS[0]
    let id = slug(data.name)
    if (models.some((m) => m.id === id) || archivedModels.some((m) => m.id === id)) id = `${id}-${uid().slice(0, 4)}`
    const model: SandalModel = { ...tpl, ...data, id, status: 'ativo', kind: 'sob-encomenda' }
    return commit((s) => ({ ...s, custom: [...s.custom, model] })) ? id : null
  },
  removeModel(id: string) {
    commit((s) => {
      if (isBase(id)) return { ...s, removed: [...new Set([...s.removed, id])] }
      const m = s.custom.find((x) => x.id === id)
      return { ...s, custom: s.custom.filter((x) => x.id !== id), trash: m ? [...s.trash, { ...m, ...(s.edits[id] ?? {}) }] : s.trash }
    })
  },
  restoreBase() {
    commit((s) => ({ ...s, removed: [], edits: Object.fromEntries(Object.entries(s.edits).filter(([k]) => !isBase(k))) }))
  },
  saveReady(p: ReadyProduct): boolean {
    return commit((s) => {
      const list = s.ready ?? BASE_READY
      const exists = list.some((x) => x.id === p.id)
      return { ...s, ready: exists ? list.map((x) => (x.id === p.id ? p : x)) : [...list, p] }
    })
  },
  removeReady(id: string) {
    commit((s) => {
      const list = s.ready ?? BASE_READY
      const p = list.find((x) => x.id === id)
      return { ...s, ready: list.filter((x) => x.id !== id), readyTrash: p ? [...s.readyTrash, p] : s.readyTrash }
    })
  },
  newReadyId: () => uid('pe-'),
}

/** Re-renderiza quem lê o catálogo quando ele muda. */
export const useCatalog = () => useSyncExternalStore(store.subscribe, store.get, store.get)

/** Lê uma foto escolhida pelo usuário, reduz e devolve como data URL (JPEG). */
export function readPhoto(file: File, max = 900): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) return reject(new Error('Escolha um arquivo de imagem (JPG, PNG ou WEBP).'))
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height))
      const c = document.createElement('canvas')
      c.width = Math.round(img.width * k)
      c.height = Math.round(img.height * k)
      c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
      URL.revokeObjectURL(url)
      resolve(c.toDataURL('image/jpeg', 0.8))
    }
    img.onerror = () => reject(new Error('Não foi possível abrir essa imagem.'))
    img.src = url
  })
}
