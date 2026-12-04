import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import LayoutContent from '@/components/LayoutContent'
import ThemeInit from '@/components/ThemeInit'
import { PosDataProvider } from '@/context/PosDataContext'

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  preload: false,
})

export const metadata: Metadata = {
  title: { default: 'Shopify Sale Update System', template: '%s | Shopify Sale Update' },
  description: 'Manage Shopify sale updates with local POS stock data.',
  applicationName: 'Shopify Sale Update System',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={inter.className} suppressHydrationWarning>
        <ThemeInit />
        <PosDataProvider>
          <LayoutContent>{children}</LayoutContent>
        </PosDataProvider>
      </body>
    </html>
  )
}
