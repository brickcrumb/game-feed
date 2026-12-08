'use client'

import { useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

type ProjectProps = {
  project: {
    id: string
    title: string
    slug: string
    description: string
    coverImage: string
    likesCount: number
    isLiked: boolean
    commentsCount: number
  }
}

export function ProjectCard({ project }: ProjectProps) {
  const [isLiked, setIsLiked] = useState(project.isLiked)
  const [likesCount, setLikesCount] = useState(project.likesCount)
  const router = useRouter()
  const supabase = createClient()

  const handleLike = async (e: React.MouseEvent) => {
    e.preventDefault()
    
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      router.push('/login')
      return
    }

    const newLikedState = !isLiked
    setIsLiked(newLikedState)
    setLikesCount(prev => newLikedState ? prev + 1 : prev - 1)

    const res = await fetch('/api/like', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ projectId: project.id }),
    })

    if (!res.ok) {
      setIsLiked(!newLikedState)
      setLikesCount(prev => newLikedState ? prev - 1 : prev + 1)
    }
  }

  return (
    <Link href={`/project/${project.slug}`} className="block bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition duration-200">
      <img 
        src={project.coverImage} 
        alt={project.title} 
        className="w-full h-64 object-cover"
      />
      <div className="p-4">
        <h2 className="text-xl font-bold mb-2 text-gray-900 dark:text-white">{project.title}</h2>
        <p className="text-gray-600 dark:text-gray-300 text-sm mb-4 line-clamp-2">{project.description}</p>
        
        <div className="flex gap-4 text-sm text-gray-500 dark:text-gray-400 border-t border-gray-100 dark:border-gray-700 pt-3">
          <button onClick={handleLike} className="flex items-center gap-1 hover:text-red-500 transition">
            {isLiked ? '❤️' : '🤍'} {likesCount}
          </button>
          <span className="flex items-center gap-1">
            💬 {project.commentsCount}
          </span>
          <button onClick={(e) => {
            e.preventDefault()
            navigator.clipboard.writeText(`${window.location.origin}/project/${project.slug}`)
            alert('Ссылка скопирована!')
          }} className="hover:text-blue-500 transition">
            🔗 Поделиться
          </button>
        </div>
      </div>
    </Link>
  )
}
