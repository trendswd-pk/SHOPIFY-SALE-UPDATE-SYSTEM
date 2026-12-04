'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { Columns3, FileUp, Loader2, Trash2 } from 'lucide-react'
import { usePosData } from '@/context/PosDataContext'
import PosImportMapModal from '@/components/PosImportMapModal'
import { TablePaginationNav } from '@/components/TablePaginationNav'
import type { PosColumnMapping } from '@/lib/pos/fields'
import { parseCsvSheet, type ParsedCsvSheet } from '@/lib/pos/parseCsv'
import type { PosStockRow } from '@/lib/pos/types'

const PAGE_SIZE_OPTIONS = [25, 50, 100, 200] as const
const DEFAULT_PAGE_SIZE = 50
const COL_VIS_KEY = 'shopify-sale-update:pos:visible-columns'

/** Exact Excel / CSV sheet column titles (Stock-summary-Web_Store). */
const POS_COLUMNS: {
  title: string
  key: keyof PosStockRow
  align?: 'left' | 'right'
  alwaysVisible?: boolean
}[] = [
  { title: 'Name', key: 'name', alwaysVisible: true },
  { title: 'Sku', key: 'sku', alwaysVisible: true },
  { title: 'Barcode', key: 'barcode', alwaysVisible: true },
  { title: 'Unit', key: 'unit' },
  { title: 'Supplier', key: 'supplier' },
  { title: 'Category', key: 'category' },
  { title: 'Type', key: 'type' },
  { title: 'Brand', key: 'brand' },
  { title: 'Season', key: 'season' },
  { title: 'Size', key: 'size' },
  { title: 'Color', key: 'color' },
  { title: 'Stuff', key: 'stuff' },
  { title: 'Quantity Reserved', key: 'quantityReserved', align: 'right' },
  { title: 'Quantity on Hand', key: 'quantityOnHand', align: 'right', alwaysVisible: true },
  { title: 'Quantity Available', key: 'quantityAvailable', align: 'right' },
  { title: 'Pending Quantity', key: 'pendingQuantity', align: 'right' },
  { title: 'Base Price', key: 'basePrice', align: 'right', alwaysVisible: true },
  { title: 'Discount Type', key: 'discountType' },
  { title: 'Discount %', key: 'discountPercent', align: 'right', alwaysVisible: true },
  { title: 'Discount Value', key: 'discountValue', align: 'right' },
  { title: 'Sale Price', key: 'salePrice', align: 'right', alwaysVisible: true },
  { title: 'Total In', key: 'totalIn', align: 'right' },
  { title: 'Total Out', key: 'totalOut', align: 'right' },
  { title: 'Ws Price', key: 'wsPrice', align: 'right' },
]

const TOGGLEABLE_COLUMNS = POS_COLUMNS.filter((c) => !c.alwaysVisible)

function buildDefaultVisible(): Record<string, boolean> {
  const out: Record<string, boolean> = {}
  for (const col of POS_COLUMNS) {
    out[col.key] = Boolean(col.alwaysVisible)
  }
  return out
}

const DEFAULT_VISIBLE = buildDefaultVisible()

function getDefaultVisibleColumns(): Record<string, boolean> {
  if (typeof window === 'undefined') return { ...DEFAULT_VISIBLE }
  try {
    const raw = localStorage.getItem(COL_VIS_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as Record<string, boolean>
      const out = { ...DEFAULT_VISIBLE }
      for (const col of POS_COLUMNS) {
        if (col.alwaysVisible) out[col.key] = true
        else out[col.key] = parsed[col.key] === true
      }
      return out
    }
  } catch {
    // ignore
  }
  return { ...DEFAULT_VISIBLE }
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString()
  } catch {
    return iso
  }
}

export default function PosSystemPage() {
  const { loading, meta, rows, error, importMappedSheet, clearData } = usePosData()
  const inputRef = useRef<HTMLInputElement>(null)
  const columnPickerRef = useRef<HTMLDivElement>(null)
  const [busy, setBusy] = useState(false)
  const [localError, setLocalError] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE)
  const [visibleColumns, setVisibleColumns] = useState<Record<string, boolean>>(() => ({
    ...DEFAULT_VISIBLE,
  }))
  const [columnPickerOpen, setColumnPickerOpen] = useState(false)
  const [importSheet, setImportSheet] = useState<ParsedCsvSheet | null>(null)
  const [importFileName, setImportFileName] = useState('')
  const [importModalOpen, setImportModalOpen] = useState(false)

  const displayError = localError || error
  const totalItems = rows.length
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize) || 1)

  const visibleColDefs = useMemo(
    () => POS_COLUMNS.filter((c) => c.alwaysVisible || visibleColumns[c.key] === true),
    [visibleColumns]
  )

  useEffect(() => {
    setVisibleColumns(getDefaultVisibleColumns())
  }, [])

  useEffect(() => {
    if (typeof window === 'undefined') return
    localStorage.setItem(COL_VIS_KEY, JSON.stringify(visibleColumns))
  }, [visibleColumns])

  useEffect(() => {
    setPage(1)
  }, [meta?.importedAt, rows.length, pageSize])

  useEffect(() => {
    if (page > totalPages) setPage(totalPages)
  }, [page, totalPages])

  useEffect(() => {
    if (!columnPickerOpen) return
    const onPointerDown = (e: MouseEvent) => {
      if (!columnPickerRef.current?.contains(e.target as Node)) {
        setColumnPickerOpen(false)
      }
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setColumnPickerOpen(false)
    }
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [columnPickerOpen])

  const pageRows = useMemo(() => {
    const start = (page - 1) * pageSize
    return rows.slice(start, start + pageSize)
  }, [rows, page, pageSize])

  async function handleFile(file: File | null | undefined) {
    if (!file) return
    const lower = file.name.toLowerCase()
    if (!lower.endsWith('.csv')) {
      setLocalError('Please choose a CSV file (Stock summary Web Store export).')
      return
    }
    setLocalError(null)
    try {
      const text = await file.text()
      const sheet = parseCsvSheet(text)
      setImportSheet(sheet)
      setImportFileName(file.name)
      setImportModalOpen(true)
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Could not read CSV')
    } finally {
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  function closeImportModal() {
    if (busy) return
    setImportModalOpen(false)
    setImportSheet(null)
    setImportFileName('')
  }

  async function confirmImportMapping(mapping: PosColumnMapping) {
    if (!importSheet) return
    setBusy(true)
    setLocalError(null)
    try {
      await importMappedSheet(importSheet, mapping, importFileName)
      setImportModalOpen(false)
      setImportSheet(null)
      setImportFileName('')
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Import failed')
    } finally {
      setBusy(false)
    }
  }

  async function handleClear() {
    if (!meta) return
    const ok = window.confirm('Remove the stored POS data file from this PC?')
    if (!ok) return
    setBusy(true)
    setLocalError(null)
    try {
      await clearData()
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Could not clear data')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <PosImportMapModal
        open={importModalOpen}
        sheet={importSheet}
        fileName={importFileName}
        busy={busy}
        onClose={closeImportModal}
        onConfirm={(mapping) => void confirmImportMapping(mapping)}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">POS System</h1>
          {meta ? (
            <p className="mt-0.5 truncate text-xs text-gray-500 dark:text-gray-400">
              {meta.fileName} · {meta.rowCount.toLocaleString()} rows · {formatDate(meta.importedAt)}
            </p>
          ) : (
            <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
              Import a stock summary CSV — data stays on this PC
            </p>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {meta && (
            <button
              type="button"
              onClick={() => void handleClear()}
              disabled={busy}
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-gray-300 text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700 disabled:opacity-50"
              title="Clear local data"
              aria-label="Clear local data"
            >
              <Trash2 className="h-4 w-4" aria-hidden />
            </button>
          )}

          <div className="relative" ref={columnPickerRef}>
            <button
              type="button"
              onClick={() => setColumnPickerOpen((open) => !open)}
              className={`inline-flex h-9 w-9 items-center justify-center rounded-md border transition-colors ${
                columnPickerOpen
                  ? 'border-primary-500 bg-primary-50 text-primary-700 dark:border-primary-400 dark:bg-gray-700 dark:text-primary-300'
                  : 'border-gray-300 text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700'
              }`}
              aria-expanded={columnPickerOpen}
              aria-haspopup="dialog"
              title="Show columns"
              aria-label="Show columns"
            >
              <Columns3 className="h-4 w-4" aria-hidden />
            </button>
            {columnPickerOpen && (
              <div className="absolute right-0 top-full mt-1 z-50 max-h-80 min-w-[220px] overflow-y-auto rounded-lg border border-gray-200 bg-white py-2 px-3 shadow-lg dark:border-gray-600 dark:bg-gray-800">
                <p className="mb-2 px-1 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  Always visible
                </p>
                <ul className="mb-2 space-y-1 border-b border-gray-100 pb-2 dark:border-gray-700">
                  {POS_COLUMNS.filter((c) => c.alwaysVisible).map((col) => (
                    <li
                      key={col.key}
                      className="flex items-center gap-2 px-1 py-1 text-sm text-gray-500 dark:text-gray-400"
                    >
                      <input type="checkbox" checked disabled className="rounded border-gray-300" />
                      {col.title}
                    </li>
                  ))}
                </ul>
                <p className="mb-2 px-1 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  Optional columns
                </p>
                {TOGGLEABLE_COLUMNS.map((col) => (
                  <label
                    key={col.key}
                    className="flex cursor-pointer items-center gap-2 rounded px-1 py-1.5 hover:bg-gray-50 dark:hover:bg-gray-700"
                  >
                    <input
                      type="checkbox"
                      checked={visibleColumns[col.key] === true}
                      onChange={() =>
                        setVisibleColumns((v) => ({
                          ...v,
                          [col.key]: !(v[col.key] === true),
                        }))
                      }
                      className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                    />
                    <span className="text-sm text-gray-700 dark:text-gray-300">{col.title}</span>
                  </label>
                ))}
              </div>
            )}
          </div>

          <input
            ref={inputRef}
            type="file"
            accept=".csv,text/csv"
            className="sr-only"
            id="pos-csv-input"
            disabled={busy}
            onChange={(e) => void handleFile(e.target.files?.[0])}
          />
          <label
            htmlFor="pos-csv-input"
            title={busy ? 'Uploading…' : 'Upload data file'}
            aria-label={busy ? 'Uploading…' : 'Upload data file'}
            className={`inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md bg-primary-600 text-white hover:bg-primary-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 ${
              busy ? 'pointer-events-none opacity-60' : ''
            }`}
          >
            {busy ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
            ) : (
              <FileUp className="h-4 w-4" aria-hidden />
            )}
          </label>
        </div>
      </div>

      {displayError && (
        <div
          className="mt-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200"
          role="alert"
        >
          {displayError}
        </div>
      )}

      <div className="mt-4 overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-xs">
            <thead className="sticky top-0 bg-gray-50 dark:bg-gray-800">
              <tr className="text-gray-500 dark:text-gray-400">
                {visibleColDefs.map((col) => (
                  <th
                    key={col.key}
                    className={`px-3 py-2.5 font-medium whitespace-nowrap ${
                      col.align === 'right' ? 'text-right' : ''
                    }`}
                  >
                    {col.title}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {loading ? (
                <tr>
                  <td
                    colSpan={Math.max(visibleColDefs.length, 1)}
                    className="px-3 py-10 text-center text-sm text-gray-500 dark:text-gray-400"
                  >
                    Loading local POS data…
                  </td>
                </tr>
              ) : pageRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={Math.max(visibleColDefs.length, 1)}
                    className="px-3 py-10 text-center text-sm text-gray-500 dark:text-gray-400"
                  >
                    No data yet. Use <span className="font-medium">Upload data file</span> to import
                    your stock summary CSV.
                  </td>
                </tr>
              ) : (
                pageRows.map((row, i) => (
                  <tr
                    key={`${row.sku}-${row.barcode}-${(page - 1) * pageSize + i}`}
                    className="bg-white hover:bg-gray-50 dark:bg-gray-900/40 dark:hover:bg-gray-800/80"
                  >
                    {visibleColDefs.map((col) => {
                      const value = row[col.key]
                      const isName = col.key === 'name'
                      return (
                        <td
                          key={col.key}
                          className={`px-3 py-2 whitespace-nowrap ${
                            col.align === 'right'
                              ? 'text-right tabular-nums text-gray-900 dark:text-gray-100'
                              : isName
                                ? 'text-gray-900 dark:text-gray-100 max-w-[16rem] truncate'
                                : 'text-gray-700 dark:text-gray-300'
                          }`}
                          title={isName ? String(value) : undefined}
                        >
                          {value}
                        </td>
                      )
                    })}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {totalItems > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-gray-200 bg-gray-50 px-4 py-4 dark:border-gray-700 dark:bg-gray-800">
            <div className="flex items-center gap-2">
              <label className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                <span className="whitespace-nowrap">Records per page</span>
                <select
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(Number(e.target.value))
                    setPage(1)
                  }}
                  className="px-3 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-md text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  aria-label="Records per page"
                >
                  {PAGE_SIZE_OPTIONS.map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div className="flex items-center gap-1 flex-wrap justify-center sm:justify-end">
              <span className="text-sm text-gray-600 dark:text-gray-400 mr-2 tabular-nums">
                {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, totalItems)} of{' '}
                {totalItems.toLocaleString()}
              </span>
              <TablePaginationNav page={page} totalPages={totalPages} onPageChange={setPage} />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
