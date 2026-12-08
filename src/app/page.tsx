import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { Header } from '@/components/Header'
import { ProjectCard } from '@/components/ProjectCard'
import { createClient } from '@/utils/supabase/server'

export default async function Home({ searchParams }: { searchParams: Promise<{ sort?: string }> }) {
  const resolvedParams = await searchParams
  const sort = resolvedParams.sort || 'new'

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const projects = await prisma.project.findMany({
    orderBy: 
      sort === 'popular' ? { likes: { _count: 'desc' } } : 
      sort === 'az' ? { title: 'asc' } : 
      { createdAt: 'desc' },
    include: {
      likes: true,
      comments: true,
    },
  })

  return (
    <div className="bg-gray-50 dark:bg-gray-900 min-h-screen transition-colors duration-300">
      <Header />
      <main className="max-w-xl mx-auto pb-10 px-4">
        <div className="flex gap-4 mb-6 text-sm bg-white dark:bg-gray-800 p-2 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm transition-colors">
          <Link href="/?sort=new" className={`px-3 py-1 rounded-md transition ${sort === 'new' ? 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-200 font-medium' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'}`}>
            Новые
          </Link>
          <Link href="/?sort=popular" className={`px-3 py-1 rounded-md transition ${sort === 'popular' ? 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-200 font-medium' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'}`}>
            Популярные
          </Link>
          <Link href="/?sort=az" className={`px-3 py-1 rounded-md transition ${sort === 'az' ? 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-200 font-medium' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'}`}>
            По алфавиту
          </Link>
        </div>

        <div className="space-y-6">
          {projects.length === 0 ? (
            <p className="text-center text-gray-500 dark:text-gray-400 py-10">
              Пока нет ни одного проекта. Добавьте первый!
            </p>
          ) : (
            projects.map((project) => (
              <ProjectCard 
                key={project.id} 
                project={{
                  ...project,
                  likesCount: project.likes.length,
                  commentsCount: project.comments.length,
                  isLiked: user ? project.likes.some((like) => like.userId === user.id) : false,
                }} 
              />
            ))
          )}
        </div>
      </main>
    </div>
  )
}
