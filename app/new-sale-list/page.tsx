'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { FileUp, Loader2, Trash2 } from 'lucide-react'
import SaleListImportMapModal from '@/components/SaleListImportMapModal'
import { TablePaginationNav } from '@/components/TablePaginationNav'
import { parseCsvSheet, type ParsedCsvSheet } from '@/lib/pos/parseCsv'
import {
  saveSaleListColumnMapping,
  type SaleListColumnMapping,
  type SaleListMeta,
  type SaleListRow,
} from '@/lib/saleList/fields'
import { mapSheetToSaleListRows } from '@/lib/saleList/mapCsv'
import { clearSaleListData, loadSaleListData, saveSaleListData } from '@/lib/saleList/storage'

const PAGE_SIZE_OPTIONS = [25, 50, 100, 200] as const
const DEFAULT_PAGE_SIZE = 50

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString()
  } catch {
    return iso
  }
}

function formatOptionalNumber(value: number | null): string {
  if (value == null) return '—'
  return String(value)
}

export default function NewSaleListPage() {
  const inputRef = useRef<HTMLInputElement>(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [localError, setLocalError] = useState<string | null>(null)
  const [meta, setMeta] = useState<SaleListMeta | null>(null)
  const [rows, setRows] = useState<SaleListRow[]>([])
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE)
  const [importSheet, setImportSheet] = useState<ParsedCsvSheet | null>(null)
  const [importFileName, setImportFileName] = useState('')
  const [importModalOpen, setImportModalOpen] = useState(false)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      setLoading(true)
      try {
        const data = await loadSaleListData()
        if (cancelled) return
        setMeta(data.meta)
        setRows(data.rows)
      } catch (err) {
        if (!cancelled) {
          setLocalError(err instanceof Error ? err.message : 'Failed to load sale list')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  const totalItems = rows.length
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize) || 1)

  useEffect(() => {
    setPage(1)
  }, [meta?.importedAt, rows.length, pageSize])

  useEffect(() => {
    if (page > totalPages) setPage(totalPages)
  }, [page, totalPages])

  const pageRows = useMemo(() => {
    const start = (page - 1) * pageSize
    return rows.slice(start, start + pageSize)
  }, [rows, page, pageSize])

  async function persistRows(nextMeta: SaleListMeta, nextRows: SaleListRow[]) {
    await saveSaleListData(nextMeta, nextRows)
    setMeta(nextMeta)
    setRows(nextRows)
  }

  async function handleFile(file: File | null | undefined) {
    if (!file) return
    if (!file.name.toLowerCase().endsWith('.csv')) {
      setLocalError('Please choose a CSV file.')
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

  async function confirmImportMapping(mapping: SaleListColumnMapping) {
    if (!importSheet) return
    setBusy(true)
    setLocalError(null)
    try {
      const { rows: mapped } = mapSheetToSaleListRows(importSheet, mapping)
      saveSaleListColumnMapping(mapping)
      const nextMeta: SaleListMeta = {
        fileName: importFileName,
        importedAt: new Date().toISOString(),
        rowCount: mapped.length,
      }
      await persistRows(nextMeta, mapped)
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
    const ok = window.confirm('Remove the New Sale List data from this PC?')
    if (!ok) return
    setBusy(true)
    setLocalError(null)
    try {
      await clearSaleListData()
      setMeta(null)
      setRows([])
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Could not clear data')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <SaleListImportMapModal
        open={importModalOpen}
        sheet={importSheet}
        fileName={importFileName}
        busy={busy}
        onClose={closeImportModal}
        onConfirm={(mapping) => void confirmImportMapping(mapping)}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">New Sale List</h1>
          {meta ? (
            <p className="mt-0.5 truncate text-xs text-gray-500 dark:text-gray-400">
              {meta.fileName} · {meta.rowCount.toLocaleString()} rows · {formatDate(meta.importedAt)}
            </p>
          ) : (
            <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
              Upload a separate sheet for this sale list — data stays on this PC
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
          <input
            ref={inputRef}
            type="file"
            accept=".csv,text/csv"
            className="sr-only"
            id="sale-list-csv-input"
            disabled={busy}
            onChange={(e) => void handleFile(e.target.files?.[0])}
          />
          <label
            htmlFor="sale-list-csv-input"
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

      {localError && (
        <div
          className="mt-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200"
          role="alert"
        >
          {localError}
        </div>
      )}

      <div className="mt-4 overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-xs">
            <thead className="sticky top-0 bg-gray-50 dark:bg-gray-800">
              <tr className="text-gray-500 dark:text-gray-400">
                <th className="px-3 py-2.5 font-medium whitespace-nowrap">SKU</th>
                <th className="px-3 py-2.5 font-medium text-right whitespace-nowrap">Base Price</th>
                <th className="px-3 py-2.5 font-medium text-right whitespace-nowrap">New %</th>
                <th className="px-3 py-2.5 font-medium text-right whitespace-nowrap">
                  New Sale Price
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {loading ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-3 py-10 text-center text-sm text-gray-500 dark:text-gray-400"
                  >
                    Loading sale list…
                  </td>
                </tr>
              ) : pageRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-3 py-10 text-center text-sm text-gray-500 dark:text-gray-400"
                  >
                    No data yet. Use the upload button to import a CSV for this sale list.
                  </td>
                </tr>
              ) : (
                pageRows.map((row, i) => (
                  <tr
                    key={`${row.sku}-${(page - 1) * pageSize + i}`}
                    className="bg-white hover:bg-gray-50 dark:bg-gray-900/40 dark:hover:bg-gray-800/80"
                  >
                    <td className="px-3 py-2 text-gray-900 dark:text-gray-100 whitespace-nowrap">
                      {row.sku}
                    </td>
                    <td className="px-3 py-2 text-right tabular-nums text-gray-900 dark:text-gray-100 whitespace-nowrap">
                      {row.basePrice}
                    </td>
                    <td className="px-3 py-2 text-right tabular-nums text-gray-900 dark:text-gray-100 whitespace-nowrap">
                      {formatOptionalNumber(row.newPercent)}
                    </td>
                    <td className="px-3 py-2 text-right tabular-nums text-gray-900 dark:text-gray-100 whitespace-nowrap">
                      {formatOptionalNumber(row.newSalePrice)}
                    </td>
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
