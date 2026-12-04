'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { savePosColumnMapping, type PosColumnMapping } from '@/lib/pos/fields'
import { mapSheetToPosRows, type ParsedCsvSheet } from '@/lib/pos/parseCsv'
import { clearPosData, loadPosData, savePosData } from '@/lib/pos/storage'
import type { PosDataMeta, PosStockRow } from '@/lib/pos/types'

type PosDataContextValue = {
  loading: boolean
  meta: PosDataMeta | null
  rows: PosStockRow[]
  error: string | null
  importMappedSheet: (
    sheet: ParsedCsvSheet,
    mapping: PosColumnMapping,
    fileName: string
  ) => Promise<void>
  clearData: () => Promise<void>
  refresh: () => Promise<void>
}

const PosDataContext = createContext<PosDataContextValue | null>(null)

export function PosDataProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true)
  const [meta, setMeta] = useState<PosDataMeta | null>(null)
  const [rows, setRows] = useState<PosStockRow[]>([])
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await loadPosData()
      setMeta(data.meta)
      setRows(data.rows)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load POS data')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const importMappedSheet = useCallback(
    async (sheet: ParsedCsvSheet, mapping: PosColumnMapping, fileName: string) => {
      setError(null)
      const { rows: parsed, skippedSheetColumns } = mapSheetToPosRows(sheet, mapping)
      savePosColumnMapping(mapping)
      const nextMeta: PosDataMeta = {
        fileName,
        importedAt: new Date().toISOString(),
        rowCount: parsed.length,
        sourceLabel:
          skippedSheetColumns.length > 0
            ? `POS stock summary (${skippedSheetColumns.length} sheet columns skipped)`
            : 'POS stock summary (Web Store)',
      }
      await savePosData(nextMeta, parsed)
      setMeta(nextMeta)
      setRows(parsed)
    },
    []
  )

  const clearData = useCallback(async () => {
    setError(null)
    await clearPosData()
    setMeta(null)
    setRows([])
  }, [])

  const value = useMemo(
    () => ({ loading, meta, rows, error, importMappedSheet, clearData, refresh }),
    [loading, meta, rows, error, importMappedSheet, clearData, refresh]
  )

  return <PosDataContext.Provider value={value}>{children}</PosDataContext.Provider>
}

export function usePosData(): PosDataContextValue {
  const ctx = useContext(PosDataContext)
  if (!ctx) throw new Error('usePosData must be used within PosDataProvider')
  return ctx
}
