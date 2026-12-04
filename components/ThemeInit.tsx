'use client'

import { useLayoutEffect } from 'react'
import { readStoredTheme, getDefaultTheme } from '@/lib/theme'

export default function ThemeInit() {
  useLayoutEffect(() => {
    const t = readStoredTheme() ?? getDefaultTheme()
    document.documentElement.classList.toggle('dark', t === 'dark')
  }, [])

  return null
}
