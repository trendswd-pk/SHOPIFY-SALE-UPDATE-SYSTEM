import type { ParsedCsvSheet } from '@/lib/pos/parseCsv'
import {
  SALE_LIST_FIELDS,
  type SaleListColumnMapping,
  type SaleListFieldKey,
  type SaleListRow,
} from './fields'

function num(value: string | undefined): number | null {
  if (value == null || value.trim() === '') return null
  const n = Number(String(value).replace(/,/g, ''))
  return Number.isFinite(n) ? n : null
}

function str(value: string | undefined): string {
  return (value ?? '').trim()
}

export function mapSheetToSaleListRows(
  sheet: ParsedCsvSheet,
  mapping: SaleListColumnMapping
): { rows: SaleListRow[]; skippedSheetColumns: string[] } {
  for (const field of SALE_LIST_FIELDS.filter((f) => f.required)) {
    const header = mapping[field.key]?.trim()
    if (!header) {
      throw new Error(`Map a sheet column to required field “${field.label}”.`)
    }
    if (!sheet.headers.includes(header)) {
      throw new Error(`Mapped column “${header}” was not found in the sheet headers.`)
    }
  }

  const headerIndex = Object.fromEntries(sheet.headers.map((h, i) => [h, i])) as Record<
    string,
    number
  >
  const used = new Set(
    SALE_LIST_FIELDS.map((f) => mapping[f.key]).filter((h): h is string => Boolean(h && h.trim()))
  )
  const skippedSheetColumns = sheet.headers.filter((h) => h && !used.has(h))

  const rows: SaleListRow[] = []
  for (const cells of sheet.dataLines) {
    const get = (key: SaleListFieldKey) => {
      const header = mapping[key]
      if (!header) return undefined
      const idx = headerIndex[header]
      if (idx == null) return undefined
      return cells[idx]
    }

    const sku = str(get('sku'))
    if (!sku) continue

    const baseRaw = num(get('basePrice'))
    const pctRaw = num(get('newPercent'))
    const saleRaw = num(get('newSalePrice'))

    rows.push({
      sku,
      basePrice: baseRaw ?? 0,
      newPercent: pctRaw,
      newSalePrice: saleRaw,
    })
  }

  if (rows.length === 0) {
    throw new Error('No rows found after mapping (SKU was empty on every row).')
  }

  return { rows, skippedSheetColumns }
}
