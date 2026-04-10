import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const provider = await prisma.partnerProfile.findUnique({
      where: { id: params.id },
      include: {
        user: { select: { name: true, avatar: true, phone: true, email: true } },
        services: { orderBy: { createdAt: 'asc' } },
        portfolio: { orderBy: { createdAt: 'desc' }, take: 20 },
        reviews: {
          orderBy: { createdAt: 'desc' },
          take: 20,
          include: {
            customer: { select: { name: true, avatar: true } },
          },
        },
        tags: { select: { tag: true } },
      },
    })

    if (!provider) {
      return NextResponse.json({ success: false, error: 'Provider not found' }, { status: 404 })
    }

    return NextResponse.json({ success: true, data: provider })
  } catch (err) {
    console.error('[provider GET]', err)
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
  }
}
