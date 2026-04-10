'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  MessageSquare, Star, Camera, Users, TrendingUp, CheckCircle,
  Clock, ArrowRight, Settings, PlusCircle, Package
} from 'lucide-react'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import Button from '@/components/ui/Button'
import { Input, Textarea } from '@/components/ui/Input'
import Modal from '@/components/ui/Modal'
import { formatDate, formatDateRelative, formatPrice, QUOTE_STATUSES } from '@/lib/utils'
import type { QuoteRequestData } from '@/types'
import toast from 'react-hot-toast'
import { cn } from '@/lib/utils'

export default function PartnerDashboard() {
  const router = useRouter()
  const [quotes, setQuotes] = useState<QuoteRequestData[]>([])
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<{ name: string; email: string } | null>(null)
  const [stats, setStats] = useState({ total: 0, pending: 0, responded: 0, completed: 0 })
  const [filterStatus, setFilterStatus] = useState('')
  const [respondModal, setRespondModal] = useState<QuoteRequestData | null>(null)
  const [responseForm, setResponseForm] = useState({ response: '', quotedPrice: '' })
  const [responding, setResponding] = useState(false)

  useEffect(() => {
    fetch('/api/auth/me')
      .then(r => r.json())
      .then(d => {
        if (!d.success) { router.push('/login'); return }
        if (d.data.role !== 'PARTNER') { router.push('/dashboard'); return }
        setUser(d.data)
      })
  }, [router])

  const fetchQuotes = useCallback(async () => {
    const url = filterStatus ? `/api/quotes?status=${filterStatus}` : '/api/quotes'
    const res = await fetch(url)
    const data = await res.json()
    if (data.success) {
      setQuotes(data.data)
      setStats({
        total: data.data.length,
        pending: data.data.filter((q: QuoteRequestData) => q.status === 'PENDING').length,
        responded: data.data.filter((q: QuoteRequestData) => q.status === 'RESPONDED').length,
        completed: data.data.filter((q: QuoteRequestData) => q.status === 'COMPLETED').length,
      })
    }
    setLoading(false)
  }, [filterStatus])

  useEffect(() => { fetchQuotes() }, [fetchQuotes])

  const handleRespond = async () => {
    if (!respondModal) return
    if (!responseForm.response.trim()) { toast.error('Please write a response'); return }

    setResponding(true)
    try {
      const res = await fetch(`/api/quotes/${respondModal.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          response: responseForm.response,
          quotedPrice: responseForm.quotedPrice || undefined,
          status: 'RESPONDED',
        }),
      })
      if (!res.ok) throw new Error('Failed to respond')
      toast.success('Response sent!')
      setRespondModal(null)
      setResponseForm({ response: '', quotedPrice: '' })
      fetchQuotes()
    } catch {
      toast.error('Failed to send response')
    } finally {
      setResponding(false)
    }
  }

  const statusKeys = Object.keys(QUOTE_STATUSES) as (keyof typeof QUOTE_STATUSES)[]

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gray-50 pt-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
          {/* Header */}
          <div className="flex items-start justify-between mb-8 gap-4">
            <div>
              <h1 className="text-3xl font-serif font-bold text-gray-900">Partner Dashboard</h1>
              {user && <p className="text-gray-500 mt-1">Manage your business on BookMyWedding</p>}
            </div>
            <div className="flex gap-2">
              <Link href="/partner/portfolio" className="btn-outline flex items-center gap-2 text-sm py-2 px-4">
                <Camera className="w-4 h-4" />
                <span className="hidden sm:inline">Portfolio</span>
              </Link>
              <Link href="/partner/profile" className="btn-primary flex items-center gap-2 text-sm py-2 px-4">
                <Settings className="w-4 h-4" />
                <span className="hidden sm:inline">Profile</span>
              </Link>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
            {[
              { label: 'Total Enquiries', value: stats.total,    icon: Package,      color: 'text-brand-600 bg-brand-50' },
              { label: 'New Requests',    value: stats.pending,  icon: Clock,        color: 'text-amber-600 bg-amber-50' },
              { label: 'Responded',       value: stats.responded, icon: MessageSquare, color: 'text-blue-600 bg-blue-50' },
              { label: 'Completed',       value: stats.completed, icon: CheckCircle,  color: 'text-green-600 bg-green-50' },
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

          {/* Quick links */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
            {[
              { icon: Camera,      label: 'Add Portfolio Post',  href: '/partner/portfolio', color: 'bg-purple-50 text-purple-600' },
              { icon: Settings,    label: 'Edit Profile',         href: '/partner/profile',   color: 'bg-brand-50 text-brand-600' },
              { icon: TrendingUp,  label: 'View Public Profile',  href: '#',                  color: 'bg-green-50 text-green-600', onClick: true },
            ].map(item => (
              <Link
                key={item.label}
                href={item.href}
                className="bg-white rounded-2xl border border-gray-100 p-4 flex items-center gap-3 hover:shadow-md transition-all group"
              >
                <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0', item.color)}>
                  <item.icon className="w-5 h-5" />
                </div>
                <span className="font-medium text-gray-700 group-hover:text-gray-900 text-sm">{item.label}</span>
                <ArrowRight className="w-4 h-4 text-gray-400 ml-auto group-hover:text-gray-600" />
              </Link>
            ))}
          </div>

          {/* Quote requests */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="p-5 border-b border-gray-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-serif font-semibold text-gray-900">Quote Requests</h2>
                {stats.pending > 0 && (
                  <span className="bg-amber-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                    {stats.pending} new
                  </span>
                )}
              </div>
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
                <h3 className="text-gray-700 font-semibold mb-1">No requests yet</h3>
                <p className="text-gray-500 text-sm mb-4">Complete your profile to attract more customers</p>
                <Link href="/partner/profile" className="btn-primary inline-flex items-center gap-2">
                  <Settings className="w-4 h-4" /> Complete Profile
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-gray-50">
                {quotes.map(q => {
                  const statusInfo = QUOTE_STATUSES[q.status as keyof typeof QUOTE_STATUSES]
                  return (
                    <div key={q.id} className="p-5 hover:bg-gray-50 transition-colors">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap mb-1">
                            <h3 className="font-semibold text-gray-900">{q.customer?.name}</h3>
                            <span className={cn('badge', statusInfo?.color)}>{statusInfo?.label}</span>
                          </div>
                          <div className="flex flex-wrap gap-3 text-sm text-gray-500 mb-2">
                            <span>📅 {formatDate(q.eventDate)}</span>
                            <span>🎉 {q.eventType}</span>
                            <span>📍 {q.location}</span>
                            {q.guestCount && <span>👥 {q.guestCount} guests</span>}
                            {q.budget && <span>💰 Budget: {formatPrice(q.budget)}</span>}
                          </div>
                          <p className="text-sm text-gray-600 bg-gray-50 rounded-xl p-3 border border-gray-100">
                            {q.message}
                          </p>
                          {q.customer?.phone && (
                            <p className="text-sm text-gray-500 mt-1">📞 {q.customer.phone} • {q.customer.email}</p>
                          )}
                        </div>
                        <time className="text-xs text-gray-400 flex-shrink-0">{formatDateRelative(q.createdAt)}</time>
                      </div>

                      {/* Your response */}
                      {q.response && (
                        <div className="mt-3 p-3 bg-green-50 rounded-xl border border-green-100">
                          <p className="text-xs font-semibold text-green-700 mb-1">Your Response:</p>
                          <p className="text-sm text-green-800">{q.response}</p>
                          {q.quotedPrice && (
                            <p className="text-sm font-bold text-green-700 mt-1">Quoted: {formatPrice(q.quotedPrice)}</p>
                          )}
                        </div>
                      )}

                      {/* Actions */}
                      {q.status === 'PENDING' && (
                        <div className="mt-3">
                          <Button
                            size="sm"
                            onClick={() => { setRespondModal(q); setResponseForm({ response: '', quotedPrice: '' }) }}
                            icon={<MessageSquare className="w-3.5 h-3.5" />}
                          >
                            Respond to Request
                          </Button>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>
      <Footer />

      {/* Respond modal */}
      <Modal isOpen={!!respondModal} onClose={() => setRespondModal(null)} title="Respond to Quote Request" size="md">
        <div className="p-6 space-y-4">
          {respondModal && (
            <div className="bg-gray-50 rounded-xl p-4 text-sm text-gray-600 mb-4">
              <p className="font-semibold text-gray-800 mb-1">{respondModal.customer?.name}&apos;s request</p>
              <p>{respondModal.eventType} · {formatDate(respondModal.eventDate)} · {respondModal.location}</p>
              <p className="mt-2 text-gray-500 italic">&ldquo;{respondModal.message}&rdquo;</p>
            </div>
          )}
          <Textarea
            label="Your Response"
            required
            placeholder="Introduce yourself, confirm availability, and describe what you can offer..."
            value={responseForm.response}
            onChange={e => setResponseForm(f => ({ ...f, response: e.target.value }))}
            rows={4}
          />
          <Input
            label="Quoted Price (₹, optional)"
            type="number"
            placeholder="e.g. 150000"
            value={responseForm.quotedPrice}
            onChange={e => setResponseForm(f => ({ ...f, quotedPrice: e.target.value }))}
          />
          <div className="flex gap-3 pt-2">
            <Button variant="outline" onClick={() => setRespondModal(null)} className="flex-1">Cancel</Button>
            <Button loading={responding} onClick={handleRespond} className="flex-1">Send Response</Button>
          </div>
        </div>
      </Modal>
    </>
  )
}
