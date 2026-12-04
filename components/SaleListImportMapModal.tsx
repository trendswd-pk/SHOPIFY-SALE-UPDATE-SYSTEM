'use client'

import { useEffect, useMemo, useState } from 'react'
import {
  FormModalBody,
  FormModalFooter,
  FormModalHeader,
  formModalOverlayClass,
  formModalPanelClass,
  formModalPrimaryButtonClass,
  formModalSecondaryButtonClass,
} from '@/components/FormModal'
import {
  buildInitialSaleListColumnMapping,
  SALE_LIST_FIELDS,
  type SaleListColumnMapping,
  type SaleListFieldKey,
} from '@/lib/saleList/fields'
import type { ParsedCsvSheet } from '@/lib/pos/parseCsv'

type SaleListImportMapModalProps = {
  open: boolean
  sheet: ParsedCsvSheet | null
  fileName: string
  busy?: boolean
  onClose: () => void
  onConfirm: (mapping: SaleListColumnMapping) => void
}

const SKIP_VALUE = ''

export default function SaleListImportMapModal({
  open,
  sheet,
  fileName,
  busy = false,
  onClose,
  onConfirm,
}: SaleListImportMapModalProps) {
  const [mapping, setMapping] = useState<SaleListColumnMapping>({})

  useEffect(() => {
    if (!open || !sheet) return
    setMapping(buildInitialSaleListColumnMapping(sheet.headers))
  }, [open, sheet])

  useEffect(() => {
    if (!open) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !busy) onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = prev
    }
  }, [open, busy, onClose])

  const usedHeaders = useMemo(() => {
    const set = new Set<string>()
    for (const field of SALE_LIST_FIELDS) {
      const h = mapping[field.key]
      if (h) set.add(h)
    }
    return set
  }, [mapping])

  const skippedCount = sheet
    ? sheet.headers.filter((h) => h && !usedHeaders.has(h)).length
    : 0

  const requiredOk = SALE_LIST_FIELDS.filter((f) => f.required).every((f) =>
    Boolean(mapping[f.key])
  )

  if (!open || !sheet) return null

  function setField(key: SaleListFieldKey, header: string) {
    setMapping((prev) => {
      const next: SaleListColumnMapping = { ...prev }
      if (header) {
        for (const field of SALE_LIST_FIELDS) {
          if (field.key !== key && next[field.key] === header) delete next[field.key]
        }
        next[key] = header
      } else {
        delete next[key]
      }
      return next
    })
  }

  return (
    <div
      className={formModalOverlayClass}
      role="dialog"
      aria-modal="true"
      aria-labelledby="sale-import-map-title"
    >
      <div className={`${formModalPanelClass} max-w-xl`} onClick={(e) => e.stopPropagation()}>
        <FormModalHeader
          titleId="sale-import-map-title"
          title="Map columns"
          subtitle={fileName}
          onClose={onClose}
          closeDisabled={busy}
        />
        <FormModalBody>
          <p className="text-sm text-gray-600 dark:text-gray-300">
            Map sheet columns to New Sale List fields. Extra sheet columns are skipped.
          </p>
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            {sheet.dataLines.length.toLocaleString()} rows · {sheet.headers.length} sheet columns ·{' '}
            {skippedCount} will be skipped
          </p>

          <div className="mt-4 overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-gray-50 dark:bg-gray-900/40">
                <tr className="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">
                  <th className="px-3 py-2 font-medium">App field</th>
                  <th className="px-3 py-2 font-medium">Sheet column</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                {SALE_LIST_FIELDS.map((field) => (
                  <tr key={field.key} className="bg-white dark:bg-gray-800">
                    <td className="px-3 py-2 text-gray-800 dark:text-gray-100 whitespace-nowrap">
                      {field.label}
                      {field.required ? (
                        <span className="ml-1 text-red-500" aria-label="required">
                          *
                        </span>
                      ) : null}
                    </td>
                    <td className="px-3 py-2">
                      <select
                        value={mapping[field.key] ?? SKIP_VALUE}
                        onChange={(e) => setField(field.key, e.target.value)}
                        disabled={busy}
                        className="w-full rounded-md border border-gray-300 bg-white px-2 py-1.5 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-primary-500 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                        aria-label={`Map ${field.label}`}
                      >
                        <option value={SKIP_VALUE}>— Skip —</option>
                        {sheet.headers.map((header) => {
                          const takenByOther =
                            usedHeaders.has(header) && mapping[field.key] !== header
                          return (
                            <option key={header} value={header} disabled={takenByOther}>
                              {header}
                              {takenByOther ? ' (mapped)' : ''}
                            </option>
                          )
                        })}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </FormModalBody>
        <FormModalFooter>
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className={formModalSecondaryButtonClass}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onConfirm(mapping)}
            disabled={busy || !requiredOk}
            className={formModalPrimaryButtonClass}
          >
            {busy ? 'Importing…' : 'Import mapped data'}
          </button>
        </FormModalFooter>
      </div>
    </div>
  )
}
