export type SaleListFieldKey = 'sku' | 'basePrice' | 'newPercent' | 'newSalePrice'

export type SaleListRow = {
  sku: string
  basePrice: number
  newPercent: number | null
  newSalePrice: number | null
}

export type SaleListFieldDef = {
  key: SaleListFieldKey
  label: string
  kind: 'string' | 'number'
  required?: boolean
}

export const SALE_LIST_FIELDS: SaleListFieldDef[] = [
  { key: 'sku', label: 'SKU', kind: 'string', required: true },
  { key: 'basePrice', label: 'Base Price', kind: 'number' },
  { key: 'newPercent', label: 'New %', kind: 'number' },
  { key: 'newSalePrice', label: 'New Sale Price', kind: 'number' },
]

/** Sheet header → sale-list field. Unmapped sheet columns are skipped. */
export type SaleListColumnMapping = Partial<Record<SaleListFieldKey, string>>

export const SALE_LIST_COLUMN_MAP_KEY = 'shopify-sale-update:new-sale-list:column-mapping'
export const SALE_LIST_META_KEY = 'shopify-sale-update:new-sale-list:meta'
export const SALE_LIST_DB_NAME = 'shopify-sale-update-sale-list'
export const SALE_LIST_DB_VERSION = 1
export const SALE_LIST_STORE_ROWS = 'saleRows'
export const SALE_LIST_STORE_META = 'meta'

export type SaleListMeta = {
  fileName: string
  importedAt: string
  rowCount: number
}

function normalizeHeader(h: string): string {
  return h.trim().toLowerCase().replace(/\s+/g, ' ')
}

const ALIASES: Record<SaleListFieldKey, string[]> = {
  sku: ['sku', 'skus', 'item sku'],
  basePrice: ['base price', 'baseprice', 'price'],
  newPercent: ['new %', 'new%', 'new percent', 'new percentage', 'discount %', 'discount%'],
  newSalePrice: ['new sale price', 'sale price', 'new price'],
}

export function suggestSaleListColumnMapping(sheetHeaders: string[]): SaleListColumnMapping {
  const byNorm = new Map(sheetHeaders.map((h) => [normalizeHeader(h), h]))
  const mapping: SaleListColumnMapping = {}
  for (const field of SALE_LIST_FIELDS) {
    const candidates = [normalizeHeader(field.label), ...ALIASES[field.key]]
    for (const cand of candidates) {
      const hit = byNorm.get(cand)
      if (hit) {
        mapping[field.key] = hit
        break
      }
    }
  }
  return mapping
}

export function loadSavedSaleListColumnMapping(): SaleListColumnMapping | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = localStorage.getItem(SALE_LIST_COLUMN_MAP_KEY)
    if (!raw) return null
    return JSON.parse(raw) as SaleListColumnMapping
  } catch {
    return null
  }
}

export function saveSaleListColumnMapping(mapping: SaleListColumnMapping): void {
  try {
    localStorage.setItem(SALE_LIST_COLUMN_MAP_KEY, JSON.stringify(mapping))
  } catch {
    // ignore
  }
}

export function buildInitialSaleListColumnMapping(sheetHeaders: string[]): SaleListColumnMapping {
  const headerSet = new Set(sheetHeaders)
  const suggested = suggestSaleListColumnMapping(sheetHeaders)
  const saved = loadSavedSaleListColumnMapping()
  if (!saved) return suggested
  const merged: SaleListColumnMapping = { ...suggested }
  for (const field of SALE_LIST_FIELDS) {
    const savedHeader = saved[field.key]
    if (savedHeader && headerSet.has(savedHeader)) merged[field.key] = savedHeader
  }
  return merged
}
