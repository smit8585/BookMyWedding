import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { getCurrentUser } from '@/lib/auth'

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await getCurrentUser()
    if (!user) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })

    const post = await prisma.portfolioPost.findUnique({
      where: { id: params.id },
      include: { partner: { select: { userId: true } } },
    })
    if (!post) return NextResponse.json({ success: false, error: 'Post not found' }, { status: 404 })
    if (post.partner.userId !== user.userId) return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })

    const { title, description, imageUrl, eventType, eventDate, location } = await req.json()

    const updated = await prisma.portfolioPost.update({
      where: { id: params.id },
      data: {
        title: title ?? post.title,
        description: description ?? post.description,
        imageUrl: imageUrl ?? post.imageUrl,
        eventType: eventType ?? post.eventType,
        eventDate: eventDate ? new Date(eventDate) : post.eventDate,
        location: location ?? post.location,
      },
    })

    return NextResponse.json({ success: true, data: updated })
  } catch (err) {
    console.error('[portfolio PATCH]', err)
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await getCurrentUser()
    if (!user) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })

    const post = await prisma.portfolioPost.findUnique({
      where: { id: params.id },
      include: { partner: { select: { userId: true } } },
    })
    if (!post) return NextResponse.json({ success: false, error: 'Post not found' }, { status: 404 })
    if (post.partner.userId !== user.userId) return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })

    await prisma.portfolioPost.delete({ where: { id: params.id } })
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[portfolio DELETE]', err)
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
  }
}
