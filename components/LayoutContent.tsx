'use client'

import { useEffect, useState, useRef } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Menu } from 'lucide-react'
import Sidebar from './Sidebar'
import RightMenuPanel from './RightMenuPanel'
import RightMenuIcon from './icons/RightMenuIcon'
import BusinessBrandMark from './BusinessBrandMark'

const APP_NAME = 'Shopify Sale Update System'

export default function LayoutContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const [navOpen, setNavOpen] = useState(false)
  const [rightMenuOpen, setRightMenuOpen] = useState(false)
  const mainScrollRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    setNavOpen(false)
    setRightMenuOpen(false)
  }, [pathname])

  if (pathname === '/login') {
    return <>{children}</>
  }

  return (
    <div className="flex h-screen flex-col bg-gray-50 dark:bg-gray-900">
      <Sidebar open={navOpen} onClose={() => setNavOpen(false)} />
      <RightMenuPanel open={rightMenuOpen} onClose={() => setRightMenuOpen(false)} />
      <header className="flex items-center gap-3 px-4 py-3 bg-white dark:bg-gray-800 shadow-sm shrink-0">
        <button
          type="button"
          onClick={() => {
            setRightMenuOpen(false)
            setNavOpen(true)
          }}
          onMouseEnter={() => {
            setRightMenuOpen(false)
            setNavOpen(true)
          }}
          className="shrink-0 p-2 -ml-2 rounded-md text-gray-700 hover:bg-primary-50 hover:text-primary-600 dark:text-gray-300 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500"
          aria-label="Open menu"
        >
          <Menu className="w-6 h-6" />
        </button>
        <Link
          href="/"
          className="flex min-w-0 max-w-[min(100%,28rem)] items-center gap-2 rounded-md outline-none focus:outline-none focus-visible:outline-none"
          aria-label="Go to home"
          title="Home"
        >
          <BusinessBrandMark businessName={APP_NAME} size="sm" />
          <span
            className="text-base font-bold text-primary-600 dark:text-primary-400 truncate hover:text-primary-700 dark:hover:text-primary-300"
            title={APP_NAME}
          >
            {APP_NAME}
          </span>
        </Link>
        <div className="ml-auto flex shrink-0 items-center gap-0.5">
          <button
            type="button"
            onClick={() => {
              setNavOpen(false)
              setRightMenuOpen(true)
            }}
            className="p-2 -mr-2 rounded-md text-gray-700 hover:bg-primary-50 hover:text-primary-600 dark:text-gray-300 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500"
            aria-label="Open tools menu"
            title="Open menu"
          >
            <RightMenuIcon className="h-6 w-6" />
          </button>
        </div>
      </header>
      <main ref={mainScrollRef} className="flex-1 min-h-0 overflow-y-auto">
        {children}
      </main>
    </div>
  )
}
