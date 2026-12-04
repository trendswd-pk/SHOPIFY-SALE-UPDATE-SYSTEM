import Link from 'next/link'

export default function HomePage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">Dashboard</h1>
      <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
        Start by importing your POS stock summary under{' '}
        <Link href="/pos-system" className="text-primary-600 hover:underline dark:text-primary-400">
          POS System
        </Link>
        . Data stays on this PC in browser local storage.
      </p>
    </div>
  )
}
