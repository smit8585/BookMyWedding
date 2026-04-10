import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { getCurrentUser } from '@/lib/auth'

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await getCurrentUser()
    if (!user) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })

    const quote = await prisma.quoteRequest.findUnique({
      where: { id: params.id },
      include: { partner: { select: { userId: true } } },
    })
    if (!quote) return NextResponse.json({ success: false, error: 'Quote not found' }, { status: 404 })

    const body = await req.json()

    // Partner responding to quote
    if (user.role === 'PARTNER' && quote.partner.userId === user.userId) {
      const { response, quotedPrice, status } = body
      const updated = await prisma.quoteRequest.update({
        where: { id: params.id },
        data: {
          response: response ?? quote.response,
          quotedPrice: quotedPrice !== undefined ? parseFloat(quotedPrice) : quote.quotedPrice,
          status: status ?? 'RESPONDED',
        },
      })
      return NextResponse.json({ success: true, data: updated })
    }

    // Customer accepting/rejecting
    if (user.role === 'CUSTOMER' && quote.customerId === user.userId) {
      const { status } = body
      if (!['ACCEPTED', 'REJECTED', 'COMPLETED'].includes(status)) {
        return NextResponse.json({ success: false, error: 'Invalid status' }, { status: 400 })
      }
      const updated = await prisma.quoteRequest.update({
        where: { id: params.id },
        data: { status },
      })

      // If completed, increment partner events count
      if (status === 'COMPLETED') {
        await prisma.partnerProfile.update({
          where: { id: quote.partnerId },
          data: { eventsCount: { increment: 1 } },
        })
      }

      return NextResponse.json({ success: true, data: updated })
    }

    return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })
  } catch (err) {
    console.error('[quote PATCH]', err)
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await getCurrentUser()
    if (!user) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })

    const quote = await prisma.quoteRequest.findUnique({ where: { id: params.id } })
    if (!quote) return NextResponse.json({ success: false, error: 'Quote not found' }, { status: 404 })
    if (quote.customerId !== user.userId) return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })
    if (quote.status !== 'PENDING') return NextResponse.json({ success: false, error: 'Cannot delete a responded quote' }, { status: 400 })

    await prisma.quoteRequest.delete({ where: { id: params.id } })
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[quote DELETE]', err)
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
  }
}
