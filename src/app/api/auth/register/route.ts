import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/db'
import { signToken, setAuthCookie } from '@/lib/auth'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { name, email, password, role, businessName, category, location, description } = body

    if (!name || !email || !password || !role) {
      return NextResponse.json({ success: false, error: 'Missing required fields' }, { status: 400 })
    }

    if (password.length < 6) {
      return NextResponse.json({ success: false, error: 'Password must be at least 6 characters' }, { status: 400 })
    }

    const existing = await prisma.user.findUnique({ where: { email: email.toLowerCase() } })
    if (existing) {
      return NextResponse.json({ success: false, error: 'Email already registered' }, { status: 409 })
    }

    const hashedPassword = await bcrypt.hash(password, 12)

    const user = await prisma.user.create({
      data: {
        name: name.trim(),
        email: email.toLowerCase().trim(),
        password: hashedPassword,
        role: role === 'PARTNER' ? 'PARTNER' : 'CUSTOMER',
      },
    })

    if (role === 'PARTNER') {
      if (!businessName || !category || !location || !description) {
        await prisma.user.delete({ where: { id: user.id } })
        return NextResponse.json({ success: false, error: 'Missing partner profile fields' }, { status: 400 })
      }
      await prisma.partnerProfile.create({
        data: {
          userId: user.id,
          businessName: businessName.trim(),
          category,
          location: location.trim(),
          description: description.trim(),
        },
      })
    }

    const token = signToken({ userId: user.id, email: user.email, role: user.role, name: user.name })
    setAuthCookie(token)

    return NextResponse.json({
      success: true,
      data: { id: user.id, name: user.name, email: user.email, role: user.role },
    })
  } catch (err) {
    console.error('[register]', err)
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
  }
}
