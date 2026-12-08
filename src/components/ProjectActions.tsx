'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

type ProjectImage = { id: string, url: string }

export function ProjectActions({ 
  projectId, 
  initialData 
}: { 
  projectId: string, 
  initialData: any 
}) {
  const router = useRouter()
  const [isEditing, setIsEditing] = useState(false)
  const [title, setTitle] = useState(initialData.title)
  const [description, setDescription] = useState(initialData.description)
  const [websiteUrl, setWebsiteUrl] = useState(initialData.websiteUrl || '')
  
  // Состояния для картинок
  const [coverImage, setCoverImage] = useState(initialData.coverImage)
  const [images, setImages] = useState<ProjectImage[]>(initialData.images || [])
  
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)

  // Загрузка новой главной картинки
  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    const formData = new FormData()
    formData.append('file', file)
    const res = await fetch('/api/upload', { method: 'POST', body: formData })
    if (res.ok) {
      const data = await res.json()
      setCoverImage(data.url)
    }
    setUploading(false)
  }

  // Загрузка новых дополнительных картинок
  const handleImagesUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files) return
    setUploading(true)
    const newImages = [...images]

    for (let i = 0; i < files.length; i++) {
      if (newImages.length >= 5) break
      const file = files[i]
      const formData = new FormData()
      formData.append('file', file)
      const res = await fetch('/api/upload', { method: 'POST', body: formData })
      if (res.ok) {
        const data = await res.json()
        newImages.push({ id: `temp-${Date.now()}`, url: data.url }) // Временный id для UI
      }
    }
    setImages(newImages)
    setUploading(false)
  }

  const handleDeleteImage = (url: string) => {
    setImages(images.filter(img => img.url !== url))
  }

  const handleDelete = async () => {
    if (!confirm('Вы уверены, что хотите удалить проект?')) return
    setLoading(true)
    const res = await fetch(`/api/projects/${projectId}`, { method: 'DELETE' })
    if (res.ok) {
      router.push('/')
      router.refresh()
    } else {
      alert('Ошибка удаления')
      setLoading(false)
    }
  }

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    const res = await fetch(`/api/projects/${projectId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, description, websiteUrl, coverImage, images }),
    })

    if (res.ok) {
      setIsEditing(false)
      router.refresh()
    } else {
      alert('Ошибка обновления')
    }
    setLoading(false)
  }

  if (isEditing) {
    return (
      <div className="bg-gray-50 p-4 rounded-lg border">
        <h3 className="font-bold mb-4 text-lg">Редактировать проект</h3>
        <form onSubmit={handleUpdate} className="space-y-4">
          <div>
            <label className="block text-sm mb-1">Название</label>
            <input value={title} onChange={e => setTitle(e.target.value)} className="w-full border p-2 rounded" />
          </div>
          <div>
            <label className="block text-sm mb-1">Описание</label>
            <textarea value={description} onChange={e => setDescription(e.target.value)} className="w-full border p-2 rounded h-24" />
          </div>
          <div>
            <label className="block text-sm mb-1">Ссылка на сайт</label>
            <input value={websiteUrl} onChange={e => setWebsiteUrl(e.target.value)} className="w-full border p-2 rounded" />
          </div>

          {/* Главная картинка */}
          <div>
            <label className="block text-sm mb-1">Главная картинка (обложка)</label>
            <div className="flex items-center gap-2">
              <img src={coverImage} className="h-16 w-16 object-cover rounded" />
              <input type="file" onChange={handleCoverUpload} accept="image/*" className="text-sm" />
            </div>
          </div>

          {/* Дополнительные картинки */}
          <div>
            <label className="block text-sm mb-1">Дополнительные скриншоты</label>
            <div className="flex gap-2 flex-wrap mb-2">
              {images.map((img) => (
                <div key={img.id} className="relative">
                  <img src={img.url} className="h-16 w-16 object-cover rounded" />
                  <button 
                    type="button"
                    onClick={() => handleDeleteImage(img.url)}
                    className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-5 h-5 text-xs flex items-center justify-center"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
            <input type="file" onChange={handleImagesUpload} accept="image/*" multiple className="text-sm" />
            {uploading && <p className="text-xs text-blue-600">Загрузка...</p>}
          </div>

          <div className="flex gap-2 pt-2">
            <button type="submit" disabled={loading || uploading} className="bg-green-600 text-white px-4 py-2 rounded text-sm">
              {loading ? 'Сохранение...' : 'Сохранить'}
            </button>
            <button type="button" onClick={() => setIsEditing(false)} className="bg-gray-300 text-gray-800 px-4 py-2 rounded text-sm">
              Отмена
            </button>
          </div>
        </form>
      </div>
    )
  }

  return (
    <div className="flex gap-2 mb-4">
      <button onClick={() => setIsEditing(true)} className="bg-gray-200 text-gray-800 px-3 py-1 rounded text-sm hover:bg-gray-300 transition">
        ✏️ Редактировать
      </button>
      <button onClick={handleDelete} disabled={loading} className="bg-red-100 text-red-600 px-3 py-1 rounded text-sm hover:bg-red-200 transition">
        🗑️ Удалить
      </button>
    </div>
  )
}
