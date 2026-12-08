'use client'

import { useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import { useRouter } from 'next/navigation'

type Comment = {
  id: string
  text: string
  createdAt: Date
  user: { email: string; name: string | null }
}

export function Comments({ projectId, initialComments }: { projectId: string, initialComments: Comment[] }) {
  const [comments, setComments] = useState(initialComments)
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(false)
  const supabase = createClient()
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      router.push('/login')
      return
    }

    setLoading(true)
    const res = await fetch('/api/comment', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ projectId, text }),
    })

    if (res.ok) {
      const newComment = await res.json()
      setComments([{ ...newComment, user: { email: user.email, name: null } }, ...comments])
      setText('')
      router.refresh()
    } else {
      alert('Ошибка при отправке')
    }
    setLoading(false)
  }

  return (
    <div className="mt-10 border-t border-gray-200 dark:border-gray-700 pt-6">
      <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Комментарии ({comments.length})</h2>

      <form onSubmit={handleSubmit} className="mb-6">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Написать комментарий..."
          className="w-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded p-2 mb-2 h-20 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
          required
        />
        <button
          type="submit"
          disabled={loading}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm disabled:opacity-50 transition"
        >
          {loading ? 'Отправка...' : 'Отправить'}
        </button>
      </form>

      <div className="space-y-4">
        {comments.map((comment) => (
          <div key={comment.id} className="bg-gray-50 dark:bg-gray-800 p-3 rounded-lg border border-gray-200 dark:border-gray-700 transition-colors">
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-1 font-medium">
              {comment.user.name || comment.user.email}
            </p>
            <p className="text-sm text-gray-900 dark:text-gray-100">{comment.text}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
