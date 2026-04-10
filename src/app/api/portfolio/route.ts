import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { getCurrentUser } from '@/lib/auth'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const partnerId = searchParams.get('partnerId')
    if (!partnerId) return NextResponse.json({ success: false, error: 'partnerId required' }, { status: 400 })

    const posts = await prisma.portfolioPost.findMany({
      where: { partnerId },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json({ success: true, data: posts })
  } catch (err) {
    console.error('[portfolio GET]', err)
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    if (user.role !== 'PARTNER') return NextResponse.json({ success: false, error: 'Partners only' }, { status: 403 })

    const partner = await prisma.partnerProfile.findUnique({ where: { userId: user.userId } })
    if (!partner) return NextResponse.json({ success: false, error: 'Profile not found' }, { status: 404 })

    const { title, description, imageUrl, eventType, eventDate, location } = await req.json()

    if (!title || !imageUrl) {
      return NextResponse.json({ success: false, error: 'Title and image URL are required' }, { status: 400 })
    }

    const post = await prisma.portfolioPost.create({
      data: {
        partnerId: partner.id,
        title,
        description: description || null,
        imageUrl,
        eventType: eventType || null,
        eventDate: eventDate ? new Date(eventDate) : null,
        location: location || null,
      },
    })

    return NextResponse.json({ success: true, data: post }, { status: 201 })
  } catch (err) {
    console.error('[portfolio POST]', err)
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
  }
}
