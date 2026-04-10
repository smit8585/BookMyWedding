import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const category  = searchParams.get('category') || undefined
    const location  = searchParams.get('location') || undefined
    const search    = searchParams.get('search') || undefined
    const sort      = searchParams.get('sort') || 'rating'
    const featured  = searchParams.get('featured') === 'true'
    const page      = parseInt(searchParams.get('page') || '1')
    const limit     = Math.min(parseInt(searchParams.get('limit') || '12'), 50)

    const where: Record<string, unknown> = {}
    if (category) where.category = category
    if (location) where.location = { contains: location }
    if (featured) where.featured = true
    if (search) {
      where.OR = [
        { businessName: { contains: search } },
        { description: { contains: search } },
        { location: { contains: search } },
      ]
    }

    const [total, providers] = await Promise.all([
      prisma.partnerProfile.count({ where }),
      prisma.partnerProfile.findMany({
        where,
        orderBy: sort === 'rating'
          ? { rating: 'desc' }
          : sort === 'reviews'
            ? { reviewCount: 'desc' }
            : sort === 'events'
              ? { eventsCount: 'desc' }
              : { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          businessName: true,
          category: true,
          description: true,
          location: true,
          priceRange: true,
          coverImage: true,
          verified: true,
          featured: true,
          rating: true,
          reviewCount: true,
          eventsCount: true,
          tags: { select: { tag: true } },
          user: { select: { name: true, avatar: true } },
        },
      }),
    ])

    return NextResponse.json({
      success: true,
      data: providers,
      meta: { total, page, limit, pages: Math.ceil(total / limit) },
    })
  } catch (err) {
    console.error('[providers GET]', err)
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
  }
}
