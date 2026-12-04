import {
  SALE_LIST_DB_NAME,
  SALE_LIST_DB_VERSION,
  SALE_LIST_META_KEY,
  SALE_LIST_STORE_META,
  SALE_LIST_STORE_ROWS,
  type SaleListMeta,
  type SaleListRow,
} from './fields'

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(SALE_LIST_DB_NAME, SALE_LIST_DB_VERSION)
    req.onupgradeneeded = () => {
      const db = req.result
      if (!db.objectStoreNames.contains(SALE_LIST_STORE_ROWS)) {
        db.createObjectStore(SALE_LIST_STORE_ROWS, { keyPath: 'id' })
      }
      if (!db.objectStoreNames.contains(SALE_LIST_STORE_META)) {
        db.createObjectStore(SALE_LIST_STORE_META)
      }
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error ?? new Error('Failed to open sale-list IndexedDB'))
  })
}

function readMetaLocal(): SaleListMeta | null {
  try {
    const raw = localStorage.getItem(SALE_LIST_META_KEY)
    if (!raw) return null
    return JSON.parse(raw) as SaleListMeta
  } catch {
    return null
  }
}

function writeMetaLocal(meta: SaleListMeta | null): void {
  try {
    if (!meta) localStorage.removeItem(SALE_LIST_META_KEY)
    else localStorage.setItem(SALE_LIST_META_KEY, JSON.stringify(meta))
  } catch {
    // ignore
  }
}

export async function loadSaleListData(): Promise<{
  meta: SaleListMeta | null
  rows: SaleListRow[]
}> {
  if (typeof window === 'undefined') return { meta: null, rows: [] }
  const meta = readMetaLocal()
  const db = await openDb()
  try {
    const rows = await new Promise<SaleListRow[]>((resolve, reject) => {
      const tx = db.transaction(SALE_LIST_STORE_ROWS, 'readonly')
      const req = tx.objectStore(SALE_LIST_STORE_ROWS).get('current')
      req.onsuccess = () => {
        const value = req.result as { id: string; rows: SaleListRow[] } | undefined
        resolve(value?.rows ?? [])
      }
      req.onerror = () => reject(req.error ?? new Error('Failed to read sale list'))
    })
    return { meta, rows }
  } finally {
    db.close()
  }
}

export async function saveSaleListData(meta: SaleListMeta, rows: SaleListRow[]): Promise<void> {
  if (typeof window === 'undefined') return
  const db = await openDb()
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction([SALE_LIST_STORE_ROWS, SALE_LIST_STORE_META], 'readwrite')
      tx.objectStore(SALE_LIST_STORE_ROWS).put({ id: 'current', rows })
      tx.objectStore(SALE_LIST_STORE_META).put(meta, 'current')
      tx.oncomplete = () => resolve()
      tx.onerror = () => reject(tx.error ?? new Error('Failed to save sale list'))
    })
    writeMetaLocal(meta)
  } finally {
    db.close()
  }
}

export async function clearSaleListData(): Promise<void> {
  if (typeof window === 'undefined') return
  writeMetaLocal(null)
  const db = await openDb()
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction([SALE_LIST_STORE_ROWS, SALE_LIST_STORE_META], 'readwrite')
      tx.objectStore(SALE_LIST_STORE_ROWS).clear()
      tx.objectStore(SALE_LIST_STORE_META).clear()
      tx.oncomplete = () => resolve()
      tx.onerror = () => reject(tx.error ?? new Error('Failed to clear sale list'))
    })
  } finally {
    db.close()
  }
}
