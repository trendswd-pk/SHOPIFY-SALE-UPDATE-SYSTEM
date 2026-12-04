import type { PosStockRow } from './types'

function splitCsvLine(line: string): string[] {
  const cells: string[] = []
  let current = ''
  let inQuotes = false
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"'
        i++
      } else {
        inQuotes = !inQuotes
      }
      continue
    }
    if (ch === ',' && !inQuotes) {
      cells.push(current)
      current = ''
      continue
    }
    current += ch
  }
  cells.push(current)
  return cells.map((c) => c.trim())
}

function num(value: string | undefined): number {
  if (value == null || value === '') return 0
  const n = Number(String(value).replace(/,/g, ''))
  return Number.isFinite(n) ? n : 0
}

function str(value: string | undefined): string {
  return (value ?? '').trim()
}

const EXPECTED_HEADERS = [
  'Name',
  'Sku',
  'Barcode',
  'Unit',
  'Supplier',
  'Category',
  'Type',
  'Brand',
  'Season',
  'Size',
  'Color',
  'Stuff',
  'Quantity Reserved',
  'Quantity on Hand',
  'Quantity Available',
  'Pending Quantity',
  'Base Price',
  'Discount Type',
  'Discount %',
  'Discount Value',
  'Sale Price',
  'Total In',
  'Total Out',
  'Ws Price',
] as const

export type ParsePosCsvResult = {
  rows: PosStockRow[]
  headers: string[]
}

export function parsePosStockCsv(text: string): ParsePosCsvResult {
  const normalized = text.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').replace(/\r/g, '\n')
  const lines = normalized.split('\n').filter((line) => line.trim().length > 0)
  if (lines.length < 2) {
    throw new Error('CSV is empty or missing data rows.')
  }

  const headers = splitCsvLine(lines[0])
  const missing = EXPECTED_HEADERS.filter((h) => !headers.includes(h))
  if (missing.length > 0) {
    throw new Error(
      `CSV headers do not match the POS stock summary format. Missing: ${missing.join(', ')}`
    )
  }

  const index = Object.fromEntries(headers.map((h, i) => [h, i])) as Record<string, number>
  const col = (row: string[], name: string) => row[index[name]]

  const rows: PosStockRow[] = []
  for (let i = 1; i < lines.length; i++) {
    const cells = splitCsvLine(lines[i])
    if (cells.every((c) => c === '')) continue
    rows.push({
      name: str(col(cells, 'Name')),
      sku: str(col(cells, 'Sku')),
      barcode: str(col(cells, 'Barcode')),
      unit: str(col(cells, 'Unit')),
      supplier: str(col(cells, 'Supplier')),
      category: str(col(cells, 'Category')),
      type: str(col(cells, 'Type')),
      brand: str(col(cells, 'Brand')),
      season: str(col(cells, 'Season')),
      size: str(col(cells, 'Size')),
      color: str(col(cells, 'Color')),
      stuff: str(col(cells, 'Stuff')),
      quantityReserved: num(col(cells, 'Quantity Reserved')),
      quantityOnHand: num(col(cells, 'Quantity on Hand')),
      quantityAvailable: num(col(cells, 'Quantity Available')),
      pendingQuantity: num(col(cells, 'Pending Quantity')),
      basePrice: num(col(cells, 'Base Price')),
      discountType: str(col(cells, 'Discount Type')),
      discountPercent: num(col(cells, 'Discount %')),
      discountValue: num(col(cells, 'Discount Value')),
      salePrice: num(col(cells, 'Sale Price')),
      totalIn: num(col(cells, 'Total In')),
      totalOut: num(col(cells, 'Total Out')),
      wsPrice: num(col(cells, 'Ws Price')),
    })
  }

  if (rows.length === 0) {
    throw new Error('No product rows found in the CSV.')
  }

  return { rows, headers }
}
