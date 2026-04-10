'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Search, Calendar, MessageSquare, Clock, CheckCircle, XCircle, Star, ArrowRight, Package } from 'lucide-react'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import Button from '@/components/ui/Button'
import ReviewModal from '@/components/reviews/ReviewModal'
import { formatDate, formatDateRelative, formatPrice, getCategoryIcon, getCategoryLabel, QUOTE_STATUSES } from '@/lib/utils'
import type { QuoteRequestData } from '@/types'
import toast from 'react-hot-toast'
import { cn } from '@/lib/utils'

export default function CustomerDashboard() {
  const router = useRouter()
  const [quotes, setQuotes] = useState<QuoteRequestData[]>([])
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<{ name: string; email: string } | null>(null)
  const [filterStatus, setFilterStatus] = useState<string>('')
  const [reviewTarget, setReviewTarget] = useState<{ partnerId: string; partnerName: string; quoteId: string } | null>(null)

  useEffect(() => {
    fetch('/api/auth/me')
      .then(r => r.json())
      .then(d => {
        if (!d.success) { router.push('/login'); return }
        if (d.data.role !== 'CUSTOMER') { router.push('/partner/dashboard'); return }
        setUser(d.data)
      })
  }, [router])

  const fetchQuotes = useCallback(async () => {
    const url = filterStatus ? `/api/quotes?status=${filterStatus}` : '/api/quotes'
    const res = await fetch(url)
    const data = await res.json()
    if (data.success) setQuotes(data.data)
    setLoading(false)
  }, [filterStatus])

  useEffect(() => { fetchQuotes() }, [fetchQuotes])

  const handleAccept = async (id: string) => {
    const res = await fetch(`/api/quotes/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'ACCEPTED' }),
    })
    if (res.ok) { toast.success('Quote accepted!'); fetchQuotes() }
  }

  const handleReject = async (id: string) => {
    const res = await fetch(`/api/quotes/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'REJECTED' }),
    })
    if (res.ok) { toast.success('Quote rejected'); fetchQuotes() }
  }

  const handleComplete = async (id: string) => {
    const res = await fetch(`/api/quotes/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'COMPLETED' }),
    })
    if (res.ok) { toast.success('Marked as completed!'); fetchQuotes() }
  }

  const stats = {
    total: quotes.length,
    pending: quotes.filter(q => q.status === 'PENDING').length,
    responded: quotes.filter(q => q.status === 'RESPONDED').length,
    accepted: quotes.filter(q => q.status === 'ACCEPTED').length,
  }

  const statusKeys = Object.keys(QUOTE_STATUSES) as (keyof typeof QUOTE_STATUSES)[]

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gray-50 pt-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-serif font-bold text-gray-900">
              My Dashboard {user && <span className="text-brand-600">👋</span>}
            </h1>
            {user && <p className="text-gray-500 mt-1">Welcome back, {user.name}</p>}
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
            {[
              { label: 'Total Requests', value: stats.total, icon: Package, color: 'text-brand-600 bg-brand-50' },
              { label: 'Pending',        value: stats.pending, icon: Clock,    color: 'text-amber-600 bg-amber-50' },
              { label: 'Responded',      value: stats.responded, icon: MessageSquare, color: 'text-blue-600 bg-blue-50' },
              { label: 'Accepted',       value: stats.accepted,  icon: CheckCircle,   color: 'text-green-600 bg-green-50' },
            ].map(s => (
              <div key={s.label} className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
                <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center mb-3', s.color)}>
                  <s.icon className="w-5 h-5" />
                </div>
                <p className="text-2xl font-bold text-gray-900">{s.value}</p>
                <p className="text-sm text-gray-500">{s.label}</p>
              </div>
            ))}
          </div>

          {/* Quick actions */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 mb-8 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h3 className="font-semibold text-gray-900">Find More Vendors</h3>
              <p className="text-sm text-gray-500">Browse thousands of verified wedding service providers</p>
            </div>
            <Link href="/services" className="btn-primary flex items-center gap-2 whitespace-nowrap">
              <Search className="w-4 h-4" />
              Browse Vendors
            </Link>
          </div>

          {/* Quotes */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="p-5 border-b border-gray-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <h2 className="text-xl font-serif font-semibold text-gray-900">My Quote Requests</h2>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setFilterStatus('')}
                  className={cn('px-3 py-1 rounded-full text-xs font-medium transition-colors', !filterStatus ? 'bg-brand-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200')}
                >
                  All
                </button>
                {statusKeys.map(s => (
                  <button
                    key={s}
                    onClick={() => setFilterStatus(filterStatus === s ? '' : s)}
                    className={cn('px-3 py-1 rounded-full text-xs font-medium transition-colors', filterStatus === s ? 'bg-brand-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200')}
                  >
                    {QUOTE_STATUSES[s].label}
                  </button>
                ))}
              </div>
            </div>

            {loading ? (
              <div className="p-8 space-y-4">
                {[1, 2, 3].map(i => <div key={i} className="skeleton h-24 rounded-xl" />)}
              </div>
            ) : quotes.length === 0 ? (
              <div className="text-center py-16">
                <MessageSquare className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <h3 className="text-gray-700 font-semibold mb-1">No quote requests yet</h3>
                <p className="text-gray-500 text-sm mb-4">Browse vendors and send your first quote request!</p>
                <Link href="/services" className="btn-primary inline-flex items-center gap-2">
                  <Search className="w-4 h-4" /> Browse Vendors
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-gray-50">
                {quotes.map(q => {
                  const statusInfo = QUOTE_STATUSES[q.status as keyof typeof QUOTE_STATUSES]
                  return (
                    <div key={q.id} className="p-5 hover:bg-gray-50 transition-colors">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3 flex-1 min-w-0">
                          <div className="w-12 h-12 rounded-xl bg-brand-50 flex items-center justify-center text-2xl flex-shrink-0">
                            {q.partner ? getCategoryIcon(q.partner.category) : '🎊'}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="font-semibold text-gray-900">
                                {q.partner?.businessName || 'Unknown Vendor'}
                              </h3>
                              <span className={cn('badge', statusInfo?.color)}>
                                {statusInfo?.label}
                              </span>
                            </div>
                            <p className="text-sm text-gray-500 mt-0.5">
                              {q.partner && getCategoryLabel(q.partner.category)} • {q.eventType} • {formatDate(q.eventDate)}
                            </p>
                            <p className="text-sm text-gray-600 mt-1 line-clamp-1">{q.location}</p>
                          </div>
                        </div>
                        <time className="text-xs text-gray-400 flex-shrink-0">{formatDateRelative(q.createdAt)}</time>
                      </div>

                      {/* Partner response */}
                      {q.response && (
                        <div className="mt-3 p-3 bg-blue-50 rounded-xl border border-blue-100">
                          <p className="text-xs font-semibold text-blue-700 mb-1">Vendor Response:</p>
                          <p className="text-sm text-blue-800">{q.response}</p>
                          {q.quotedPrice && (
                            <p className="text-sm font-bold text-blue-700 mt-1">Quoted: {formatPrice(q.quotedPrice)}</p>
                          )}
                        </div>
                      )}

                      {/* Actions */}
                      <div className="flex flex-wrap gap-2 mt-3">
                        {q.partner && (
                          <Link href={`/providers/${q.partner.id}`} className="text-xs text-brand-600 hover:text-brand-700 font-medium flex items-center gap-1">
                            View Profile <ArrowRight className="w-3 h-3" />
                          </Link>
                        )}
                        {q.status === 'RESPONDED' && (
                          <>
                            <Button size="sm" onClick={() => handleAccept(q.id)} icon={<CheckCircle className="w-3.5 h-3.5" />}>
                              Accept
                            </Button>
                            <Button size="sm" variant="danger" onClick={() => handleReject(q.id)} icon={<XCircle className="w-3.5 h-3.5" />}>
                              Decline
                            </Button>
                          </>
                        )}
                        {q.status === 'ACCEPTED' && (
                          <Button size="sm" variant="outline" onClick={() => handleComplete(q.id)} icon={<Calendar className="w-3.5 h-3.5" />}>
                            Mark Completed
                          </Button>
                        )}
                        {q.status === 'COMPLETED' && !q.partner && (
                          <span className="text-xs text-gray-400">Review unavailable</span>
                        )}
                        {q.status === 'COMPLETED' && q.partner && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setReviewTarget({ partnerId: q.partner!.id, partnerName: q.partner!.businessName, quoteId: q.id })}
                            icon={<Star className="w-3.5 h-3.5" />}
                          >
                            Write Review
                          </Button>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>
      <Footer />

      {reviewTarget && (
        <ReviewModal
          isOpen={!!reviewTarget}
          onClose={() => setReviewTarget(null)}
          partnerId={reviewTarget.partnerId}
          partnerName={reviewTarget.partnerName}
          quoteRequestId={reviewTarget.quoteId}
          onSuccess={fetchQuotes}
        />
      )}
    </>
  )
}
