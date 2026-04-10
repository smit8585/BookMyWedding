import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { getCurrentUser } from '@/lib/auth'

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    if (user.role !== 'CUSTOMER') return NextResponse.json({ success: false, error: 'Only customers can review' }, { status: 403 })

    const { partnerId, quoteRequestId, rating, comment, eventType } = await req.json()

    if (!partnerId || !rating || !comment) {
      return NextResponse.json({ success: false, error: 'Missing required fields' }, { status: 400 })
    }
    if (rating < 1 || rating > 5) {
      return NextResponse.json({ success: false, error: 'Rating must be between 1 and 5' }, { status: 400 })
    }

    // Check for duplicate
    if (quoteRequestId) {
      const existing = await prisma.review.findUnique({ where: { quoteRequestId } })
      if (existing) return NextResponse.json({ success: false, error: 'Already reviewed this booking' }, { status: 409 })
    }

    const review = await prisma.review.create({
      data: {
        customerId: user.userId,
        partnerId,
        quoteRequestId: quoteRequestId || null,
        rating: parseInt(rating),
        comment,
        eventType: eventType || null,
      },
    })

    // Recalculate partner rating
    const agg = await prisma.review.aggregate({
      where: { partnerId },
      _avg: { rating: true },
      _count: { rating: true },
    })

    await prisma.partnerProfile.update({
      where: { id: partnerId },
      data: {
        rating: agg._avg.rating ?? 0,
        reviewCount: agg._count.rating,
      },
    })

    return NextResponse.json({ success: true, data: review }, { status: 201 })
  } catch (err) {
    console.error('[reviews POST]', err)
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const partnerId = searchParams.get('partnerId')
    if (!partnerId) return NextResponse.json({ success: false, error: 'partnerId required' }, { status: 400 })

    const reviews = await prisma.review.findMany({
      where: { partnerId },
      orderBy: { createdAt: 'desc' },
      include: { customer: { select: { name: true, avatar: true } } },
    })

    return NextResponse.json({ success: true, data: reviews })
  } catch (err) {
    console.error('[reviews GET]', err)
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
  }
}
