import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { getCurrentUser } from '@/lib/auth'

export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })

    const { searchParams } = new URL(req.url)
    const status = searchParams.get('status') || undefined

    if (user.role === 'CUSTOMER') {
      const quotes = await prisma.quoteRequest.findMany({
        where: { customerId: user.userId, ...(status ? { status } : {}) },
        orderBy: { createdAt: 'desc' },
        include: {
          partner: {
            select: {
              id: true, businessName: true, category: true, coverImage: true,
              user: { select: { name: true } },
            },
          },
        },
      })
      return NextResponse.json({ success: true, data: quotes })
    }

    if (user.role === 'PARTNER') {
      const partner = await prisma.partnerProfile.findUnique({ where: { userId: user.userId }, select: { id: true } })
      if (!partner) return NextResponse.json({ success: false, error: 'Partner not found' }, { status: 404 })

      const quotes = await prisma.quoteRequest.findMany({
        where: { partnerId: partner.id, ...(status ? { status } : {}) },
        orderBy: { createdAt: 'desc' },
        include: {
          customer: { select: { name: true, email: true, phone: true, avatar: true } },
        },
      })
      return NextResponse.json({ success: true, data: quotes })
    }

    return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })
  } catch (err) {
    console.error('[quotes GET]', err)
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    if (user.role !== 'CUSTOMER') return NextResponse.json({ success: false, error: 'Only customers can request quotes' }, { status: 403 })

    const body = await req.json()
    const { partnerId, eventType, eventDate, guestCount, location, message, budget } = body

    if (!partnerId || !eventType || !eventDate || !location || !message) {
      return NextResponse.json({ success: false, error: 'Missing required fields' }, { status: 400 })
    }

    const partner = await prisma.partnerProfile.findUnique({ where: { id: partnerId } })
    if (!partner) return NextResponse.json({ success: false, error: 'Provider not found' }, { status: 404 })

    const quote = await prisma.quoteRequest.create({
      data: {
        customerId: user.userId,
        partnerId,
        eventType,
        eventDate: new Date(eventDate),
        guestCount: guestCount ? parseInt(guestCount) : null,
        location,
        message,
        budget: budget ? parseFloat(budget) : null,
      },
    })

    return NextResponse.json({ success: true, data: quote }, { status: 201 })
  } catch (err) {
    console.error('[quotes POST]', err)
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
  }
}
