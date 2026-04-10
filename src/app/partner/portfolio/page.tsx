'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { Plus, Trash2, ArrowLeft, Camera, Calendar, MapPin } from 'lucide-react'
import Link from 'next/link'
import toast from 'react-hot-toast'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import Button from '@/components/ui/Button'
import Modal from '@/components/ui/Modal'
import { Input, Textarea, Select } from '@/components/ui/Input'
import { formatDate, EVENT_TYPES } from '@/lib/utils'
import type { PortfolioPostData } from '@/types'

const EVENT_TYPE_OPTIONS = [
  { value: '', label: 'Select event type (optional)' },
  ...EVENT_TYPES.map(t => ({ value: t, label: t })),
]

export default function PartnerPortfolioPage() {
  const router = useRouter()
  const [posts, setPosts] = useState<PortfolioPostData[]>([])
  const [loading, setLoading] = useState(true)
  const [addOpen, setAddOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [partnerId, setPartnerId] = useState('')

  const [form, setForm] = useState({
    title: '', description: '', imageUrl: '', eventType: '', eventDate: '', location: '',
  })
  const [preview, setPreview] = useState('')

  useEffect(() => {
    fetch('/api/auth/me')
      .then(r => r.json())
      .then(d => { if (!d.success || d.data.role !== 'PARTNER') router.push('/login') })

    fetch('/api/partner/profile')
      .then(r => r.json())
      .then(d => {
        if (!d.success) return
        setPartnerId(d.data.id)
      })
  }, [router])

  const fetchPosts = useCallback(async () => {
    if (!partnerId) return
    const res = await fetch(`/api/portfolio?partnerId=${partnerId}`)
    const data = await res.json()
    if (data.success) setPosts(data.data)
    setLoading(false)
  }, [partnerId])

  useEffect(() => { if (partnerId) fetchPosts() }, [partnerId, fetchPosts])

  const handleAdd = async () => {
    if (!form.title || !form.imageUrl) {
      toast.error('Title and image URL are required')
      return
    }
    setSaving(true)
    try {
      const res = await fetch('/api/portfolio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      toast.success('Portfolio post added!')
      setAddOpen(false)
      setForm({ title: '', description: '', imageUrl: '', eventType: '', eventDate: '', location: '' })
      setPreview('')
      fetchPosts()
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to add post')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this portfolio post?')) return
    const res = await fetch(`/api/portfolio/${id}`, { method: 'DELETE' })
    if (res.ok) { toast.success('Post deleted'); fetchPosts() }
    else toast.error('Failed to delete post')
  }

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gray-50 pt-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <Link href="/partner/dashboard" className="p-2 rounded-xl hover:bg-gray-200 text-gray-600 transition-colors">
                <ArrowLeft className="w-5 h-5" />
              </Link>
              <div>
                <h1 className="text-2xl font-serif font-bold text-gray-900">Portfolio</h1>
                <p className="text-sm text-gray-500">Showcase your best work to attract clients</p>
              </div>
            </div>
            <Button onClick={() => setAddOpen(true)} icon={<Plus className="w-4 h-4" />}>
              Add Post
            </Button>
          </div>

          {/* Grid */}
          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {[1,2,3,4,5,6].map(i => <div key={i} className="skeleton rounded-2xl aspect-[4/3]" />)}
            </div>
          ) : posts.length === 0 ? (
            <div className="text-center py-24 bg-white rounded-2xl border border-gray-100">
              <Camera className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <h3 className="text-xl font-semibold text-gray-700 mb-2">No portfolio posts yet</h3>
              <p className="text-gray-500 mb-6">Add photos of your best events to attract more clients</p>
              <Button onClick={() => setAddOpen(true)} icon={<Plus className="w-4 h-4" />}>
                Add Your First Post
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {posts.map(post => (
                <div key={post.id} className="group relative rounded-2xl overflow-hidden bg-gray-100 aspect-[4/3] shadow-sm">
                  <Image src={post.imageUrl} alt={post.title} fill className="object-cover" />
                  {/* Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  <div className="absolute bottom-0 left-0 right-0 p-4 translate-y-2 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-300">
                    <h4 className="text-white font-semibold text-sm mb-1 line-clamp-1">{post.title}</h4>
                    <div className="flex items-center gap-3 text-white/70 text-xs">
                      {post.eventDate && <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{formatDate(post.eventDate)}</span>}
                      {post.location && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{post.location}</span>}
                    </div>
                  </div>
                  {/* Delete button */}
                  <button
                    onClick={() => handleDelete(post.id)}
                    className="absolute top-3 right-3 w-8 h-8 bg-red-500/80 hover:bg-red-500 backdrop-blur-sm text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 shadow-lg"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  {post.eventType && (
                    <div className="absolute top-3 left-3">
                      <span className="bg-black/50 backdrop-blur-sm text-white text-xs px-2.5 py-1 rounded-full">{post.eventType}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      <Footer />

      {/* Add post modal */}
      <Modal isOpen={addOpen} onClose={() => setAddOpen(false)} title="Add Portfolio Post" size="md">
        <div className="p-6 space-y-4">
          <Input
            label="Title"
            required
            placeholder="e.g. Sharma Wedding at Grand Hyatt"
            value={form.title}
            onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
          />
          <Input
            label="Image URL"
            required
            placeholder="https://... (paste a photo URL)"
            value={form.imageUrl}
            onChange={e => {
              setForm(f => ({ ...f, imageUrl: e.target.value }))
              setPreview(e.target.value)
            }}
          />
          {preview && (
            <div className="relative w-full h-40 rounded-xl overflow-hidden bg-gray-100">
              <Image src={preview} alt="preview" fill className="object-cover" onError={() => setPreview('')} />
            </div>
          )}
          <Textarea
            label="Description"
            placeholder="Tell the story behind this event..."
            value={form.description}
            onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
            rows={3}
          />
          <div className="grid grid-cols-2 gap-3">
            <Select
              label="Event Type"
              options={EVENT_TYPE_OPTIONS}
              value={form.eventType}
              onChange={e => setForm(f => ({ ...f, eventType: e.target.value }))}
            />
            <Input
              label="Event Date"
              type="date"
              value={form.eventDate}
              onChange={e => setForm(f => ({ ...f, eventDate: e.target.value }))}
              leftIcon={<Calendar className="w-4 h-4" />}
            />
          </div>
          <Input
            label="Location"
            placeholder="e.g. Grand Hyatt, Mumbai"
            value={form.location}
            onChange={e => setForm(f => ({ ...f, location: e.target.value }))}
            leftIcon={<MapPin className="w-4 h-4" />}
          />
          <div className="flex gap-3 pt-2">
            <Button variant="outline" onClick={() => setAddOpen(false)} className="flex-1">Cancel</Button>
            <Button loading={saving} onClick={handleAdd} className="flex-1">Add Post</Button>
          </div>
        </div>
      </Modal>
    </>
  )
}
