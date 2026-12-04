'use client'

import { useState, useEffect, useLayoutEffect, useCallback, useMemo } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  MonitorSmartphone,
  ListPlus,
  Settings,
  ChevronDown,
  Sun,
  Moon,
  X,
  type LucideIcon,
} from 'lucide-react'
import BusinessBrandMark from '@/components/BusinessBrandMark'
import {
  applyThemePreference,
  getActiveThemePreference,
  getDefaultTheme,
  readStoredTheme,
  type ThemePreference,
} from '@/lib/theme'

const APP_NAME = 'Shopify Sale Update System'

const settingsSubmenuActionClass =
  'flex w-full items-center gap-2 px-6 py-2 pl-14 text-xs text-left text-gray-600 dark:text-gray-300 hover:bg-primary-50 dark:hover:bg-gray-700 hover:text-primary-600 dark:hover:text-primary-400 transition-colors'

interface SubItem {
  name: string
  path: string
  pageKey: string
  subItems?: SubItem[]
}

interface MenuItem {
  name: string
  path: string
  pageKey: string
  icon: LucideIcon
  subItems?: SubItem[]
}

function isSubPathActive(pathname: string, sub: SubItem): boolean {
  if (sub.subItems?.some((nested) => isSubPathActive(pathname, nested))) return true
  if (sub.path === '/') return pathname === '/'
  return pathname === sub.path || pathname.startsWith(sub.path + '/')
}

type SidebarProps = {
  open?: boolean
  onClose?: () => void
}

/** Off-canvas navigation drawer — same pattern as Courier-Dashboard. */
export default function Sidebar({ open = false, onClose }: SidebarProps) {
  const pathname = usePathname()
  const [openMenu, setOpenMenu] = useState<string | null>(null)
  const [theme, setTheme] = useState<ThemePreference>(getDefaultTheme())

  useEffect(() => {
    if (!open) return
    setTheme(readStoredTheme() ?? getActiveThemePreference())
  }, [open])

  const toggleTheme = () => {
    const next: ThemePreference = theme === 'light' ? 'dark' : 'light'
    setTheme(next)
    applyThemePreference(next)
  }

  const menuItems: MenuItem[] = useMemo(
    () => [
      {
        name: 'Dashboard',
        path: '/',
        pageKey: 'dashboard',
        icon: LayoutDashboard,
      },
      {
        name: 'POS System',
        path: '/pos-system',
        pageKey: 'pos-system',
        icon: MonitorSmartphone,
      },
      {
        name: 'New Sale List',
        path: '/new-sale-list',
        pageKey: 'new-sale-list',
        icon: ListPlus,
      },
      {
        name: 'Settings',
        path: '/settings',
        pageKey: 'settings',
        icon: Settings,
        subItems: [{ name: 'Profile', path: '/settings', pageKey: 'settings' }],
      },
    ],
    []
  )

  const hasActiveSubItem = useCallback(
    (item: MenuItem) => item.subItems?.some((sub) => isSubPathActive(pathname, sub)) ?? false,
    [pathname]
  )

  useLayoutEffect(() => {
    const match = menuItems.find(
      (item) => !!item.subItems?.length && (pathname === item.path || hasActiveSubItem(item))
    )
    setOpenMenu(match?.path ?? null)
  }, [pathname, hasActiveSubItem, menuItems])

  const toggleExpand = (path: string) => {
    setOpenMenu((prev) => (prev === path ? null : path))
  }

  useEffect(() => {
    if (!open) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose?.()
    }
    document.addEventListener('keydown', onKeyDown)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = prevOverflow
    }
  }, [open, onClose])

  return (
    <>
      <div
        className={`fixed inset-0 z-40 bg-black/50 transition-opacity duration-200 ${
          open ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
        onClick={onClose}
        aria-hidden
      />
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] transform flex-col bg-white shadow-xl transition-transform duration-200 ease-out dark:bg-gray-800 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
        aria-label="Main navigation"
        aria-hidden={!open}
        onMouseLeave={() => {
          if (open) onClose?.()
        }}
      >
        <div className="flex items-center justify-between gap-2 px-4 py-4 border-b border-gray-100 dark:border-gray-700 shrink-0">
          <Link
            href="/"
            onClick={onClose}
            className="flex items-center gap-2 min-w-0 flex-1 rounded-md outline-none focus:outline-none focus-visible:outline-none"
            aria-label="Go to home"
            title="Home"
          >
            <BusinessBrandMark businessName={APP_NAME} size="sm" />
            <span className="text-lg font-bold text-primary-600 dark:text-primary-400 tracking-tight shrink-0">
              SS
            </span>
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-md text-gray-600 hover:bg-primary-50 hover:text-primary-600 dark:text-gray-300 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500 shrink-0"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <nav className="flex-1 mt-2 min-h-0 overflow-y-auto overflow-x-hidden" aria-label="Sidebar menu">
          <ul className="space-y-0">
            {menuItems.map((item) => {
              const Icon = item.icon
              const hasSubItems = item.subItems && item.subItems.length > 0
              const isExpanded = openMenu === item.path
              const isParentActive =
                pathname === item.path ||
                (hasSubItems ? hasActiveSubItem(item) : pathname.startsWith(item.path + '/'))
              const isActive = hasSubItems
                ? isParentActive
                : pathname === item.path || pathname.startsWith(item.path + '/')

              return (
                <li
                  key={item.pageKey}
                  onMouseEnter={() => {
                    setOpenMenu(hasSubItems ? item.path : null)
                  }}
                >
                  <div
                    className={`flex items-center justify-between px-6 py-3 text-gray-700 dark:text-gray-300 hover:bg-primary-50 dark:hover:bg-gray-700 hover:text-primary-600 dark:hover:text-primary-400 transition-colors ${
                      isActive && !hasSubItems
                        ? 'bg-primary-50 dark:bg-gray-700 text-primary-600 dark:text-primary-400 border-r-4 border-primary-600'
                        : ''
                    } ${
                      isActive && hasSubItems
                        ? 'bg-primary-50/70 dark:bg-gray-700/70 text-primary-600 dark:text-primary-400 border-r-4 border-primary-600'
                        : ''
                    }`}
                  >
                    <Link
                      href={item.path}
                      prefetch={false}
                      onClick={onClose}
                      className="flex flex-1 items-center min-w-0"
                      aria-current={pathname === item.path ? 'page' : undefined}
                    >
                      <Icon className="w-5 h-5 shrink-0 mr-3" aria-hidden />
                      <span className="font-medium truncate">{item.name}</span>
                    </Link>
                    {hasSubItems && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault()
                          e.stopPropagation()
                          toggleExpand(item.path)
                        }}
                        className="ml-2 shrink-0 p-1 rounded hover:bg-primary-100 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-primary-500"
                        aria-expanded={isExpanded}
                        aria-label={isExpanded ? 'Collapse submenu' : 'Expand submenu'}
                      >
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 transition-transform duration-200 ease-out motion-reduce:transition-none ${
                            isExpanded ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                    )}
                  </div>
                  {hasSubItems && item.subItems && (
                    <div
                      className="grid transition-[grid-template-rows] duration-200 ease-out motion-reduce:transition-none"
                      style={{ gridTemplateRows: isExpanded ? '1fr' : '0fr' }}
                      aria-hidden={!isExpanded}
                    >
                      <div className="overflow-hidden min-h-0">
                        <ul className="bg-gray-50 dark:bg-gray-700/50">
                          {item.subItems.map((sub) => {
                            const isExactSubActive =
                              pathname === sub.path || pathname.startsWith(sub.path + '/')
                            return (
                              <li key={sub.path + sub.pageKey}>
                                <Link
                                  href={sub.path}
                                  prefetch={false}
                                  onClick={onClose}
                                  className={`flex px-6 py-2 pl-14 text-xs text-gray-600 dark:text-gray-300 hover:bg-primary-50 dark:hover:bg-gray-700 hover:text-primary-600 dark:hover:text-primary-400 transition-colors ${
                                    isExactSubActive
                                      ? 'bg-primary-50 dark:bg-gray-700 text-primary-600 dark:text-primary-400 font-medium'
                                      : ''
                                  }`}
                                  aria-current={isExactSubActive ? 'page' : undefined}
                                >
                                  {sub.name}
                                </Link>
                              </li>
                            )
                          })}
                          {item.pageKey === 'settings' && (
                            <li>
                              <button
                                type="button"
                                onClick={toggleTheme}
                                className={settingsSubmenuActionClass}
                                aria-label={
                                  theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'
                                }
                              >
                                {theme === 'light' ? (
                                  <Moon
                                    className="w-3.5 h-3.5 shrink-0 text-gray-500 dark:text-gray-400"
                                    aria-hidden
                                  />
                                ) : (
                                  <Sun
                                    className="w-3.5 h-3.5 shrink-0 text-gray-500 dark:text-gray-400"
                                    aria-hidden
                                  />
                                )}
                                {theme === 'light' ? 'Dark' : 'Light'}
                              </button>
                            </li>
                          )}
                        </ul>
                      </div>
                    </div>
                  )}
                </li>
              )
            })}
          </ul>
        </nav>
      </aside>
    </>
  )
}
