import { createClient } from '@/utils/supabase/server'
import { prisma } from '@/lib/prisma'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { ProjectCard } from '@/components/ProjectCard'
import { ProfileSettings } from '@/components/ProfileSettings'
import { Header } from '@/components/Header'

export default async function ProfilePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const dbUser = await prisma.user.findUnique({
    where: { id: user.id }
  })

  const projects = await prisma.project.findMany({
    where: {
      likes: {
        some: { userId: user.id },
      },
    },
    include: {
      likes: true,
      comments: true,
    },
  })

  return (
    <div className="bg-gray-50 dark:bg-gray-900 min-h-screen transition-colors duration-300">
      <Header />
      <main className="max-w-xl mx-auto pb-10 px-4">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Мой профиль</h1>
          <Link href="/" className="text-blue-600 dark:text-blue-400 hover:underline">
            &larr; Назад в ленту
          </Link>
        </div>

        <ProfileSettings initialName={dbUser?.name || ''} email={user.email!} />

        <h2 className="text-xl font-bold mt-10 mb-4 text-gray-900 dark:text-white">Мои лайки</h2>

        {projects.length === 0 ? (
          <p className="text-center text-gray-500 dark:text-gray-400 py-10">
            Вы пока ничего не лайкнули.
          </p>
        ) : (
          <div className="space-y-6">
            {projects.map((project) => (
              <ProjectCard 
                key={project.id} 
                project={{
                  ...project,
                  likesCount: project.likes.length,
                  commentsCount: project.comments.length,
                  isLiked: true,
                }} 
              />
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
