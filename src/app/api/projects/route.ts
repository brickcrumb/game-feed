import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { createClient } from '@/utils/supabase/server'

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Не авторизован' }, { status: 401 })
    }

    await prisma.user.upsert({
      where: { id: user.id },
      update: {},
      create: { id: user.id, email: user.email! },
    })

    const body = await request.json()
    const { title, description, coverImage, websiteUrl, slug, images } = body

    const project = await prisma.project.create({
      data: {
        title,
        description,
        coverImage,
        websiteUrl: websiteUrl || null,
        slug,
        authorId: user.id,
        images: {
          create: images.map((url: string) => ({ url })),
        },
      },
    })

    return NextResponse.json(project)
  } catch (error: any) {
    console.error(error)
    if (error.code === 'P2002') {
      return NextResponse.json({ error: 'Такое название уже существует' }, { status: 400 })
    }
    return NextResponse.json({ error: 'Ошибка сохранения' }, { status: 500 })
  }
}
