/**
 * POS stock data stays on this PC in the browser.
 * - Meta (file name, counts) → localStorage
 * - Full rows (~tens of thousands) → IndexedDB (localStorage is too small for a 4MB+ export)
 */

import {
  POS_DB_NAME,
  POS_DB_VERSION,
  POS_META_STORAGE_KEY,
  POS_STORE_META,
  POS_STORE_ROWS,
  type PosDataMeta,
  type PosStockRow,
} from './types'

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(POS_DB_NAME, POS_DB_VERSION)
    req.onupgradeneeded = () => {
      const db = req.result
      if (!db.objectStoreNames.contains(POS_STORE_ROWS)) {
        db.createObjectStore(POS_STORE_ROWS, { keyPath: 'id' })
      }
      if (!db.objectStoreNames.contains(POS_STORE_META)) {
        db.createObjectStore(POS_STORE_META)
      }
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error ?? new Error('Failed to open POS IndexedDB'))
  })
}

function readMetaFromLocalStorage(): PosDataMeta | null {
  try {
    const raw = localStorage.getItem(POS_META_STORAGE_KEY)
    if (!raw) return null
    return JSON.parse(raw) as PosDataMeta
  } catch {
    return null
  }
}

function writeMetaToLocalStorage(meta: PosDataMeta | null): void {
  try {
    if (!meta) localStorage.removeItem(POS_META_STORAGE_KEY)
    else localStorage.setItem(POS_META_STORAGE_KEY, JSON.stringify(meta))
  } catch {
    // ignore quota on meta (tiny)
  }
}

export function getPosMetaSync(): PosDataMeta | null {
  if (typeof window === 'undefined') return null
  return readMetaFromLocalStorage()
}

export async function loadPosData(): Promise<{ meta: PosDataMeta | null; rows: PosStockRow[] }> {
  if (typeof window === 'undefined') return { meta: null, rows: [] }

  const meta = readMetaFromLocalStorage()
  const db = await openDb()
  try {
    const rows = await new Promise<PosStockRow[]>((resolve, reject) => {
      const tx = db.transaction(POS_STORE_ROWS, 'readonly')
      const store = tx.objectStore(POS_STORE_ROWS)
      const req = store.get('current')
      req.onsuccess = () => {
        const value = req.result as { id: string; rows: PosStockRow[] } | undefined
        resolve(value?.rows ?? [])
      }
      req.onerror = () => reject(req.error ?? new Error('Failed to read POS rows'))
    })
    return { meta, rows }
  } finally {
    db.close()
  }
}

export async function savePosData(meta: PosDataMeta, rows: PosStockRow[]): Promise<void> {
  if (typeof window === 'undefined') return

  const db = await openDb()
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction([POS_STORE_ROWS, POS_STORE_META], 'readwrite')
      tx.objectStore(POS_STORE_ROWS).put({ id: 'current', rows })
      tx.objectStore(POS_STORE_META).put(meta, 'current')
      tx.oncomplete = () => resolve()
      tx.onerror = () => reject(tx.error ?? new Error('Failed to save POS data'))
    })
    writeMetaToLocalStorage(meta)
  } finally {
    db.close()
  }
}

export async function clearPosData(): Promise<void> {
  if (typeof window === 'undefined') return

  writeMetaToLocalStorage(null)
  const db = await openDb()
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction([POS_STORE_ROWS, POS_STORE_META], 'readwrite')
      tx.objectStore(POS_STORE_ROWS).clear()
      tx.objectStore(POS_STORE_META).clear()
      tx.oncomplete = () => resolve()
      tx.onerror = () => reject(tx.error ?? new Error('Failed to clear POS data'))
    })
  } finally {
    db.close()
  }
}
