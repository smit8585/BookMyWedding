import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { verifyToken } from '@/lib/auth'

const PROTECTED_CUSTOMER = ['/dashboard']
const PROTECTED_PARTNER  = ['/partner']
const AUTH_PAGES         = ['/login', '/register']

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const token = request.cookies.get('bmw_auth')?.value

  const user = token ? verifyToken(token) : null

  // Redirect authenticated users away from auth pages
  if (AUTH_PAGES.some(p => pathname.startsWith(p)) && user) {
    const target = user.role === 'PARTNER' ? '/partner/dashboard' : '/dashboard'
    return NextResponse.redirect(new URL(target, request.url))
  }

  // Protect customer routes
  if (PROTECTED_CUSTOMER.some(p => pathname.startsWith(p))) {
    if (!user) {
      return NextResponse.redirect(new URL('/login?redirect=' + pathname, request.url))
    }
  }

  // Protect partner routes
  if (PROTECTED_PARTNER.some(p => pathname.startsWith(p))) {
    if (!user) {
      return NextResponse.redirect(new URL('/login?redirect=' + pathname, request.url))
    }
    if (user.role !== 'PARTNER') {
      return NextResponse.redirect(new URL('/dashboard', request.url))
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/dashboard/:path*', '/partner/:path*', '/login', '/register'],
}
