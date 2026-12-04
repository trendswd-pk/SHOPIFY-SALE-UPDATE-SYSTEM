import type { PosStockRow } from './types'

export type PosFieldKey = keyof PosStockRow

export type PosFieldDef = {
  key: PosFieldKey
  label: string
  kind: 'string' | 'number'
  /** Must be mapped for import to proceed. */
  required?: boolean
}

/** App fields — map sheet headers onto these at import time. */
export const POS_FIELDS: PosFieldDef[] = [
  { key: 'name', label: 'Name', kind: 'string' },
  { key: 'sku', label: 'Sku', kind: 'string', required: true },
  { key: 'barcode', label: 'Barcode', kind: 'string' },
  { key: 'unit', label: 'Unit', kind: 'string' },
  { key: 'supplier', label: 'Supplier', kind: 'string' },
  { key: 'category', label: 'Category', kind: 'string' },
  { key: 'type', label: 'Type', kind: 'string' },
  { key: 'brand', label: 'Brand', kind: 'string' },
  { key: 'season', label: 'Season', kind: 'string' },
  { key: 'size', label: 'Size', kind: 'string' },
  { key: 'color', label: 'Color', kind: 'string' },
  { key: 'stuff', label: 'Stuff', kind: 'string' },
  { key: 'quantityReserved', label: 'Quantity Reserved', kind: 'number' },
  { key: 'quantityOnHand', label: 'Quantity on Hand', kind: 'number' },
  { key: 'quantityAvailable', label: 'Quantity Available', kind: 'number' },
  { key: 'pendingQuantity', label: 'Pending Quantity', kind: 'number' },
  { key: 'basePrice', label: 'Base Price', kind: 'number' },
  { key: 'discountType', label: 'Discount Type', kind: 'string' },
  { key: 'discountPercent', label: 'Discount %', kind: 'number' },
  { key: 'discountValue', label: 'Discount Value', kind: 'number' },
  { key: 'salePrice', label: 'Sale Price', kind: 'number' },
  { key: 'totalIn', label: 'Total In', kind: 'number' },
  { key: 'totalOut', label: 'Total Out', kind: 'number' },
  { key: 'wsPrice', label: 'Ws Price', kind: 'number' },
]

/** Sheet header → app field key. Empty / missing = skip that field. */
export type PosColumnMapping = Partial<Record<PosFieldKey, string>>

export const POS_COLUMN_MAP_STORAGE_KEY = 'shopify-sale-update:pos:column-mapping'

export function emptyPosRow(): PosStockRow {
  return {
    name: '',
    sku: '',
    barcode: '',
    unit: '',
    supplier: '',
    category: '',
    type: '',
    brand: '',
    season: '',
    size: '',
    color: '',
    stuff: '',
    quantityReserved: 0,
    quantityOnHand: 0,
    quantityAvailable: 0,
    pendingQuantity: 0,
    basePrice: 0,
    discountType: '',
    discountPercent: 0,
    discountValue: 0,
    salePrice: 0,
    totalIn: 0,
    totalOut: 0,
    wsPrice: 0,
  }
}

function normalizeHeader(h: string): string {
  return h.trim().toLowerCase().replace(/\s+/g, ' ')
}

/** Auto-match sheet headers to known labels (exact / case-insensitive). */
export function suggestPosColumnMapping(sheetHeaders: string[]): PosColumnMapping {
  const byNorm = new Map(sheetHeaders.map((h) => [normalizeHeader(h), h]))
  const mapping: PosColumnMapping = {}
  for (const field of POS_FIELDS) {
    const exact = byNorm.get(normalizeHeader(field.label))
    if (exact) mapping[field.key] = exact
  }
  return mapping
}

export function loadSavedPosColumnMapping(): PosColumnMapping | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = localStorage.getItem(POS_COLUMN_MAP_STORAGE_KEY)
    if (!raw) return null
    return JSON.parse(raw) as PosColumnMapping
  } catch {
    return null
  }
}

export function savePosColumnMapping(mapping: PosColumnMapping): void {
  try {
    localStorage.setItem(POS_COLUMN_MAP_STORAGE_KEY, JSON.stringify(mapping))
  } catch {
    // ignore
  }
}

/**
 * Prefer saved mapping when those sheet headers still exist;
 * fill gaps with auto-suggest from current sheet headers.
 */
export function buildInitialPosColumnMapping(sheetHeaders: string[]): PosColumnMapping {
  const headerSet = new Set(sheetHeaders)
  const suggested = suggestPosColumnMapping(sheetHeaders)
  const saved = loadSavedPosColumnMapping()
  if (!saved) return suggested

  const merged: PosColumnMapping = { ...suggested }
  for (const field of POS_FIELDS) {
    const savedHeader = saved[field.key]
    if (savedHeader && headerSet.has(savedHeader)) {
      merged[field.key] = savedHeader
    }
  }
  return merged
}
