'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'

export default function AddProject() {
  const router = useRouter()
  const supabase = createClient()
  const [isChecking, setIsChecking] = useState(true)
  
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [coverImage, setCoverImage] = useState('')
  const [websiteUrl, setWebsiteUrl] = useState('')
  const [additionalImages, setAdditionalImages] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)

  // Проверка авторизации при загрузке страницы
  useEffect(() => {
    const checkAuth = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/login')
      } else {
        setIsChecking(false)
      }
    }
    checkAuth()
  }, [router, supabase])

  // Загрузка обложки
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    const formData = new FormData()
    formData.append('file', file)
    const res = await fetch('/api/upload', { method: 'POST', body: formData })
    if (res.ok) {
      const data = await res.json()
      setCoverImage(data.url)
    } else {
      alert('Ошибка загрузки картинки')
    }
    setUploading(false)
  }

  // Загрузка дополнительных скриншотов
  const handleAdditionalUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files) return
    setUploading(true)
    const newImages = [...additionalImages]

    for (let i = 0; i < files.length; i++) {
      if (newImages.length >= 5) break
      const file = files[i]
      const formData = new FormData()
      formData.append('file', file)
      const res = await fetch('/api/upload', { method: 'POST', body: formData })
      if (res.ok) {
        const data = await res.json()
        newImages.push(data.url)
      }
    }
    setAdditionalImages(newImages)
    setUploading(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!coverImage) {
      alert('Пожалуйста, загрузите обложку')
      return
    }
    setLoading(true)

    const baseSlug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-')
    const slug = `${baseSlug}-${Math.random().toString(36).substring(2, 6)}`

    const res = await fetch('/api/projects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, description, coverImage, websiteUrl, slug, images: additionalImages }),
    })

    if (res.ok) {
      router.push('/')
      router.refresh()
    } else {
      const errorData = await res.json().catch(() => ({}))
      if (errorData.error === 'Такое название уже существует') {
        alert('Проект с таким названием уже есть. Попробуйте другое название.')
      } else {
        alert('Ошибка при добавлении проекта')
      }
      setLoading(false)
    }
  }

  // Пока проверяем авторизацию, показываем пустой экран (чтобы не мигала форма)
  if (isChecking) {
    return <div className="text-center py-10">Проверка авторизации...</div>
  }

  return (
    <div className="max-w-xl mx-auto p-4">
      <h1 className="text-2xl font-bold mb-6">Добавить проект</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Название</label>
          <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} className="w-full border rounded-lg p-2" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Описание</label>
          <textarea required value={description} onChange={(e) => setDescription(e.target.value)} className="w-full border rounded-lg p-2 h-24" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Обложка (картинка)</label>
          <input type="file" accept="image/*" onChange={handleImageUpload} className="w-full border rounded-lg p-2" />
          {coverImage && <img src={coverImage} alt="Обложка" className="mt-2 h-32 object-cover rounded" />}
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-1">Дополнительные скриншоты (до 5 шт.)</label>
          <input type="file" accept="image/*" multiple onChange={handleAdditionalUpload} className="w-full border rounded-lg p-2" />
          <div className="flex gap-2 mt-2 flex-wrap">
            {additionalImages.map((url, i) => (
              <img key={i} src={url} className="h-16 w-16 object-cover rounded" />
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Ссылка на сайт (необязательно)</label>
          <input type="url" value={websiteUrl} onChange={(e) => setWebsiteUrl(e.target.value)} className="w-full border rounded-lg p-2" />
        </div>
        <button type="submit" disabled={loading || uploading} className="bg-blue-600 text-white px-4 py-2 rounded-lg w-full disabled:opacity-50">
          {loading ? 'Сохранение...' : 'Сохранить'}
        </button>
        <button
          type="button"
          onClick={() => router.push('/')}
          className="w-full bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition mt-2"
        >
          Отменить
        </button>
      </form>
    </div>
  )
}
