'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import { User } from '@supabase/supabase-js'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

export function HeaderAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const supabase = createClient()
  const router = useRouter()

  useEffect(() => {
    const getUser = async () => {
      const { data } = await supabase.auth.getUser()
      setUser(data.user)
      setLoading(false)
    }
    getUser()

    const { data: authListener } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setUser(session?.user || null)
        router.refresh() // Обновляем страницу при выходе/входе
      }
    )

    return () => {
      authListener.subscription.unsubscribe()
    }
  }, [supabase, router])

  if (loading) return <div className="w-20 h-9 bg-gray-200 animate-pulse rounded-lg" />

  if (!user) {
    return (
      <Link href="/login" className="bg-gray-200 text-gray-800 px-4 py-2 rounded-lg text-sm">
        Войти
      </Link>
    )
  }

  return (
    <div className="flex gap-2 items-center">
      <Link href="/profile" className="bg-gray-200 text-gray-800 px-4 py-2 rounded-lg text-sm">
        Профиль
      </Link>
    </div>
  )
}
