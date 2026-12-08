import Link from 'next/link'
import { HeaderAuth } from './HeaderAuth'
import { ThemeToggle } from './ThemeToggle'

export function Header() {
  return (
    <header className="sticky top-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-100 dark:border-gray-800 mb-6">
      <div className="max-w-xl mx-auto flex justify-between items-center px-4 py-3">
        <Link href="/" className="text-xl font-bold text-gray-900 dark:text-white">
          Манжеты ГД | Ваши Игры
        </Link>
        <div className="flex gap-2 items-center">
          <ThemeToggle />
          <HeaderAuth />
          <Link href="/add" className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition">
            Добавить
          </Link>
        </div>
      </div>
    </header>
  )
}
