import {
  emptyPosRow,
  POS_FIELDS,
  type PosColumnMapping,
  type PosFieldKey,
} from './fields'
import type { PosStockRow } from './types'

export function splitCsvLine(line: string): string[] {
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

export type ParsedCsvSheet = {
  headers: string[]
  /** Raw data rows (cells aligned to headers). */
  dataLines: string[][]
  fileName?: string
}

export type ParsePosCsvResult = {
  rows: PosStockRow[]
  headers: string[]
  skippedSheetColumns: string[]
}

/** Read CSV text into headers + data cells (no field mapping yet). */
export function parseCsvSheet(text: string): ParsedCsvSheet {
  const normalized = text.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').replace(/\r/g, '\n')
  const lines = normalized.split('\n').filter((line) => line.trim().length > 0)
  if (lines.length < 2) {
    throw new Error('CSV is empty or missing data rows.')
  }

  const headers = splitCsvLine(lines[0])
  if (headers.length === 0 || headers.every((h) => h === '')) {
    throw new Error('CSV has no column headers.')
  }

  const dataLines: string[][] = []
  for (let i = 1; i < lines.length; i++) {
    const cells = splitCsvLine(lines[i])
    if (cells.every((c) => c === '')) continue
    dataLines.push(cells)
  }

  if (dataLines.length === 0) {
    throw new Error('No data rows found in the CSV.')
  }

  return { headers, dataLines }
}

/** Apply column mapping: unmapped app fields stay empty; unmapped sheet columns are skipped. */
export function mapSheetToPosRows(
  sheet: ParsedCsvSheet,
  mapping: PosColumnMapping
): ParsePosCsvResult {
  const required = POS_FIELDS.filter((f) => f.required)
  for (const field of required) {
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

  const usedHeaders = new Set(
    POS_FIELDS.map((f) => mapping[f.key]).filter((h): h is string => Boolean(h && h.trim()))
  )
  const skippedSheetColumns = sheet.headers.filter((h) => h && !usedHeaders.has(h))

  const fieldByKey = Object.fromEntries(POS_FIELDS.map((f) => [f.key, f])) as Record<
    PosFieldKey,
    (typeof POS_FIELDS)[number]
  >

  const rows: PosStockRow[] = []
  for (const cells of sheet.dataLines) {
    const row = emptyPosRow()
    for (const field of POS_FIELDS) {
      const sheetHeader = mapping[field.key]
      if (!sheetHeader) continue
      const idx = headerIndex[sheetHeader]
      if (idx == null) continue
      const raw = cells[idx]
      if (fieldByKey[field.key].kind === 'number') {
        ;(row as Record<string, string | number>)[field.key] = num(raw)
      } else {
        ;(row as Record<string, string | number>)[field.key] = str(raw)
      }
    }
    if (!row.sku) continue
    rows.push(row)
  }

  if (rows.length === 0) {
    throw new Error('No product rows found after mapping (SKU was empty on every row).')
  }

  return { rows, headers: sheet.headers, skippedSheetColumns }
}
