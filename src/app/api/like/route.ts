import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { createClient } from '@/utils/supabase/server'

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Необходимо войти' }, { status: 401 })
    }

    // --- НОВЫЙ БЛОК: Гарантируем, что пользователь есть в нашей таблице ---
    await prisma.user.upsert({
      where: { id: user.id },
      update: {},
      create: {
        id: user.id,
        email: user.email!,
      },
    })
    // ---------------------------------------------------------------------

    const { projectId } = await request.json()

    // Проверяем, есть ли уже лайк
    const existingLike = await prisma.like.findUnique({
      where: {
        userId_projectId: {
          userId: user.id,
          projectId: projectId,
        },
      },
    })

    if (existingLike) {
      // Если лайк есть — удаляем его (дизлайк)
      await prisma.like.delete({
        where: { id: existingLike.id },
      })
      return NextResponse.json({ liked: false })
    } else {
      // Если лайка нет — создаём
      await prisma.like.create({
        data: {
          userId: user.id,
          projectId: projectId,
        },
      })
      return NextResponse.json({ liked: true })
    }
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Ошибка сервера' }, { status: 500 })
  }
}
