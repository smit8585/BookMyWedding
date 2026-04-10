import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { getCurrentUser } from '@/lib/auth'

export async function GET() {
  try {
    const user = await getCurrentUser()
    if (!user) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    if (user.role !== 'PARTNER') return NextResponse.json({ success: false, error: 'Partners only' }, { status: 403 })

    const profile = await prisma.partnerProfile.findUnique({
      where: { userId: user.userId },
      include: {
        services: true,
        tags: { select: { tag: true } },
        user: { select: { name: true, email: true, phone: true, avatar: true } },
      },
    })

    if (!profile) return NextResponse.json({ success: false, error: 'Profile not found' }, { status: 404 })
    return NextResponse.json({ success: true, data: profile })
  } catch (err) {
    console.error('[partner profile GET]', err)
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    if (user.role !== 'PARTNER') return NextResponse.json({ success: false, error: 'Partners only' }, { status: 403 })

    const body = await req.json()
    const {
      businessName, description, location, priceRange, website, instagram,
      coverImage, yearsExp, phone, tags, services,
    } = body

    const profile = await prisma.partnerProfile.findUnique({ where: { userId: user.userId } })
    if (!profile) return NextResponse.json({ success: false, error: 'Profile not found' }, { status: 404 })

    // Update user phone
    if (phone !== undefined) {
      await prisma.user.update({ where: { id: user.userId }, data: { phone } })
    }

    // Update tags
    if (Array.isArray(tags)) {
      await prisma.partnerTag.deleteMany({ where: { partnerId: profile.id } })
      if (tags.length > 0) {
        await prisma.partnerTag.createMany({
          data: tags.map((tag: string) => ({ partnerId: profile.id, tag })),
        })
      }
    }

    // Update services
    if (Array.isArray(services)) {
      await prisma.service.deleteMany({ where: { partnerId: profile.id } })
      if (services.length > 0) {
        await prisma.service.createMany({
          data: services.map((s: { name: string; description: string; price?: number; priceUnit?: string }) => ({
            partnerId: profile.id,
            name: s.name,
            description: s.description,
            price: s.price || null,
            priceUnit: s.priceUnit || null,
          })),
        })
      }
    }

    const updated = await prisma.partnerProfile.update({
      where: { userId: user.userId },
      data: {
        businessName: businessName ?? profile.businessName,
        description: description ?? profile.description,
        location: location ?? profile.location,
        priceRange: priceRange ?? profile.priceRange,
        website: website ?? profile.website,
        instagram: instagram ?? profile.instagram,
        coverImage: coverImage ?? profile.coverImage,
        yearsExp: yearsExp !== undefined ? parseInt(yearsExp) : profile.yearsExp,
      },
      include: {
        services: true,
        tags: { select: { tag: true } },
        user: { select: { name: true, email: true, phone: true, avatar: true } },
      },
    })

    return NextResponse.json({ success: true, data: updated })
  } catch (err) {
    console.error('[partner profile PATCH]', err)
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
  }
}
