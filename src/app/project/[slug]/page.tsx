import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { Comments } from '@/components/Comments'
import { ProjectActions } from '@/components/ProjectActions'
import { createClient } from '@/utils/supabase/server'
import { Header } from '@/components/Header'

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params

  const project = await prisma.project.findUnique({
    where: { slug },
    include: {
      comments: {
        include: { user: true },
        orderBy: { createdAt: 'desc' },
      },
      images: true,
    },
  })

  if (!project) return notFound()

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const isAuthor = user?.id === project.authorId

  return (
    <div className="bg-gray-50 dark:bg-gray-900 min-h-screen transition-colors duration-300">
      <Header />
      <main className="max-w-xl mx-auto pb-10 px-4">
        <Link href="/" className="text-gray-500 dark:text-gray-400 hover:text-blue-600 mb-4 inline-block transition">
          &larr; Назад в ленту
        </Link>
        
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 mb-6 overflow-hidden">
          <a href={project.coverImage} target="_blank" rel="noopener noreferrer">
            <img 
              src={project.coverImage} 
              alt={project.title} 
              className="w-full h-64 object-cover hover:opacity-90 transition"
            />
          </a>

          {project.images && project.images.length > 0 && (
            <div className="grid grid-cols-2 gap-2 p-6 pb-0">
              {project.images.map((img) => (
                <a 
                  key={img.id} 
                  href={img.url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="block"
                >
                  <img 
                    src={img.url} 
                    className="w-full h-40 object-cover rounded-lg hover:opacity-90 transition cursor-pointer" 
                  />
                </a>
              ))}
            </div>
          )}
          
          <div className="p-6">
            <h1 className="text-3xl font-bold mb-4 text-gray-900 dark:text-white">{project.title}</h1>
            <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap mb-6 leading-relaxed">{project.description}</p>

            {project.websiteUrl && (
              <a href={project.websiteUrl} target="_blank" rel="noreferrer" className="inline-block bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200 px-4 py-2 rounded-lg text-sm font-medium transition">
                Посетить сайт проекта
              </a>
            )}

            {isAuthor && <div className="mt-6 pt-6 border-t border-gray-100 dark:border-gray-700"><ProjectActions projectId={project.id} initialData={project} /></div>}
          </div>
        </div>

        <Comments projectId={project.id} initialComments={project.comments} />
      </main>
    </div>
  )
}
