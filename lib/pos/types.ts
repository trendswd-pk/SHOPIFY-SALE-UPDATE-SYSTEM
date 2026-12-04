/** Stock summary row — matches POS / Web Store export CSV headers. */
export type PosStockRow = {
  name: string
  sku: string
  barcode: string
  unit: string
  supplier: string
  category: string
  type: string
  brand: string
  season: string
  size: string
  color: string
  stuff: string
  quantityReserved: number
  quantityOnHand: number
  quantityAvailable: number
  pendingQuantity: number
  basePrice: number
  discountType: string
  discountPercent: number
  discountValue: number
  salePrice: number
  totalIn: number
  totalOut: number
  wsPrice: number
}

export type PosDataMeta = {
  fileName: string
  importedAt: string
  rowCount: number
  sourceLabel: string
}

export const POS_META_STORAGE_KEY = 'shopify-sale-update:pos:meta'
export const POS_DB_NAME = 'shopify-sale-update-pos'
export const POS_DB_VERSION = 1
export const POS_STORE_ROWS = 'stockRows'
export const POS_STORE_META = 'meta'
