import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { createClient } from '@/utils/supabase/server'

// Вспомогательная функция для удаления файла из хранилища Supabase
async function deleteImageFromStorage(supabase: any, imageUrl: string) {
  if (!imageUrl) return
  // Извлекаем имя файла из URL (всё, что после последнего слэша)
  const fileName = imageUrl.split('/').pop()
  if (fileName) {
    await supabase.storage.from('project-images').remove([fileName])
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return NextResponse.json({ error: 'Не авторизован' }, { status: 401 })

    const project = await prisma.project.findUnique({ 
      where: { id },
      include: { images: true }
    })
    
    if (!project || project.authorId !== user.id) {
      return NextResponse.json({ error: 'Нет прав' }, { status: 403 })
    }

    // Удаляем главную картинку из хранилища
    await deleteImageFromStorage(supabase, project.coverImage)
    
    // Удаляем дополнительные картинки из хранилища
    for (const img of project.images) {
      await deleteImageFromStorage(supabase, img.url)
    }

    // Удаляем проект из базы (картинки удалятся каскадно)
    await prisma.project.delete({ where: { id } })
    
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Ошибка удаления' }, { status: 500 })
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return NextResponse.json({ error: 'Не авторизован' }, { status: 401 })

    const project = await prisma.project.findUnique({ 
      where: { id },
      include: { images: true }
    })
    
    if (!project || project.authorId !== user.id) {
      return NextResponse.json({ error: 'Нет прав' }, { status: 403 })
    }

    const body = await request.json()
    const { title, description, websiteUrl, coverImage, images } = body

    // Если главная картинка изменилась — удаляем старую
    if (coverImage && coverImage !== project.coverImage) {
      await deleteImageFromStorage(supabase, project.coverImage)
    }

    // Если список картинок изменился — удаляем те, которых больше нет
    if (images) {
      const newImageUrls = images.map((img: any) => img.url)
      const imagesToDelete = project.images.filter(img => !newImageUrls.includes(img.url))
      
      for (const img of imagesToDelete) {
        await deleteImageFromStorage(supabase, img.url)
      }
      
      // Удаляем старые записи из базы
      await prisma.projectImage.deleteMany({
        where: { projectId: id }
      })
    }

    const updatedProject = await prisma.project.update({
      where: { id },
      data: { 
        title, 
        description, 
        websiteUrl,
        coverImage: coverImage || project.coverImage,
        images: images ? {
          create: images.map((img: any) => ({ url: img.url }))
        } : undefined
      },
    })

    return NextResponse.json(updatedProject)
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Ошибка обновления' }, { status: 500 })
  }
}
