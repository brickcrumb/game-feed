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

    // Убеждаемся, что пользователь есть в нашей таблице (как делали для лайков)
    await prisma.user.upsert({
      where: { id: user.id },
      update: {},
      create: { id: user.id, email: user.email! },
    })

    const { projectId, text } = await request.json()

    if (!text || text.trim() === '') {
      return NextResponse.json({ error: 'Текст не может быть пустым' }, { status: 400 })
    }

    const comment = await prisma.comment.create({
      data: {
        text: text.trim(),
        userId: user.id,
        projectId: projectId,
      },
    })

    return NextResponse.json(comment)
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Ошибка сервера' }, { status: 500 })
  }
}
