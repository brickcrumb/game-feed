'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export function ProfileSettings({ initialName, email }: { initialName: string, email: string }) {
  const [name, setName] = useState(initialName)
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    const res = await fetch('/api/profile', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name }),
    })

    if (res.ok) {
      router.refresh()
      alert('Имя обновлено!')
    } else {
      alert('Ошибка при обновлении имени')
    }
    setLoading(false)
  }

  return (
    <div className="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm transition-colors">
      <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">Email: {email}</p>
      <form onSubmit={handleSave} className="flex gap-2">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ваше отображаемое имя"
          className="border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded p-2 flex-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button 
          type="submit" 
          disabled={loading}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded text-sm disabled:opacity-50 transition"
        >
          {loading ? '...' : 'Сохранить'}
        </button>
      </form>
    </div>
  )
}
