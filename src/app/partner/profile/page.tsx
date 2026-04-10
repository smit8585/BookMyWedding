'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Save, Plus, Trash2, Eye, ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import toast from 'react-hot-toast'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import Button from '@/components/ui/Button'
import { Input, Textarea, Select } from '@/components/ui/Input'
import { SERVICE_CATEGORIES, formatPrice } from '@/lib/utils'

interface Service {
  name: string
  description: string
  price: string
  priceUnit: string
}

const PRICE_UNITS = [
  { value: '',           label: 'Select unit...' },
  { value: 'per_event',  label: 'Per Event' },
  { value: 'per_hour',   label: 'Per Hour' },
  { value: 'per_person', label: 'Per Person' },
  { value: 'per_day',    label: 'Per Day' },
]

export default function PartnerProfilePage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [partnerId, setPartnerId] = useState('')

  const [profile, setProfile] = useState({
    businessName: '', description: '', location: '', priceRange: '',
    website: '', instagram: '', coverImage: '', yearsExp: '',
    phone: '', tagInput: '',
  })
  const [tags, setTags] = useState<string[]>([])
  const [services, setServices] = useState<Service[]>([])

  useEffect(() => {
    fetch('/api/auth/me')
      .then(r => r.json())
      .then(d => {
        if (!d.success || d.data.role !== 'PARTNER') { router.push('/login'); return }
      })

    fetch('/api/partner/profile')
      .then(r => r.json())
      .then(d => {
        if (!d.success) return
        const p = d.data
        setPartnerId(p.id)
        setProfile({
          businessName: p.businessName || '',
          description: p.description || '',
          location: p.location || '',
          priceRange: p.priceRange || '',
          website: p.website || '',
          instagram: p.instagram || '',
          coverImage: p.coverImage || '',
          yearsExp: p.yearsExp?.toString() || '',
          phone: p.user.phone || '',
          tagInput: '',
        })
        setTags(p.tags.map((t: { tag: string }) => t.tag))
        setServices(p.services.map((s: { name: string; description: string; price: number | null; priceUnit: string | null }) => ({
          name: s.name,
          description: s.description,
          price: s.price?.toString() || '',
          priceUnit: s.priceUnit || '',
        })))
        setLoading(false)
      })
  }, [router])

  const addTag = () => {
    const t = profile.tagInput.trim()
    if (t && !tags.includes(t) && tags.length < 8) {
      setTags(prev => [...prev, t])
      setProfile(p => ({ ...p, tagInput: '' }))
    }
  }

  const removeTag = (tag: string) => setTags(prev => prev.filter(t => t !== tag))

  const addService = () => setServices(prev => [...prev, { name: '', description: '', price: '', priceUnit: '' }])
  const removeService = (i: number) => setServices(prev => prev.filter((_, idx) => idx !== i))
  const updateService = (i: number, field: keyof Service, value: string) => {
    setServices(prev => prev.map((s, idx) => idx === i ? { ...s, [field]: value } : s))
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const res = await fetch('/api/partner/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...profile,
          yearsExp: profile.yearsExp || undefined,
          phone: profile.phone || undefined,
          tags,
          services: services.filter(s => s.name.trim()).map(s => ({
            name: s.name,
            description: s.description,
            price: s.price ? parseFloat(s.price) : undefined,
            priceUnit: s.priceUnit || undefined,
          })),
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      toast.success('Profile saved!')
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to save')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gray-50 pt-16 flex items-center justify-center">
        <div className="text-center text-gray-500">Loading profile...</div>
      </div>
    </>
  )

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gray-50 pt-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <Link href="/partner/dashboard" className="p-2 rounded-xl hover:bg-gray-200 text-gray-600 transition-colors">
                <ArrowLeft className="w-5 h-5" />
              </Link>
              <div>
                <h1 className="text-2xl font-serif font-bold text-gray-900">Edit Profile</h1>
                <p className="text-sm text-gray-500">Update your business information</p>
              </div>
            </div>
            <div className="flex gap-2">
              {partnerId && (
                <Link href={`/providers/${partnerId}`} className="btn-outline flex items-center gap-2 py-2 px-4 text-sm">
                  <Eye className="w-4 h-4" /> Preview
                </Link>
              )}
              <Button loading={saving} onClick={handleSave} icon={<Save className="w-4 h-4" />}>
                Save
              </Button>
            </div>
          </div>

          <div className="space-y-6">
            {/* Basic info */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <h2 className="font-serif font-semibold text-lg text-gray-900 mb-5">Basic Information</h2>
              <div className="space-y-4">
                <Input label="Business Name" required value={profile.businessName} onChange={e => setProfile(p => ({ ...p, businessName: e.target.value }))} />
                <Textarea label="Business Description" required rows={4} placeholder="Describe your services, expertise, and what makes you unique..." value={profile.description} onChange={e => setProfile(p => ({ ...p, description: e.target.value }))} />
                <div className="grid grid-cols-2 gap-4">
                  <Input label="City / Location" required value={profile.location} onChange={e => setProfile(p => ({ ...p, location: e.target.value }))} />
                  <Input label="Price Range" placeholder="e.g. ₹50,000 - ₹2,00,000" value={profile.priceRange} onChange={e => setProfile(p => ({ ...p, priceRange: e.target.value }))} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <Input label="Years of Experience" type="number" min="0" placeholder="e.g. 5" value={profile.yearsExp} onChange={e => setProfile(p => ({ ...p, yearsExp: e.target.value }))} />
                  <Input label="Phone Number" type="tel" placeholder="+91 98765 43210" value={profile.phone} onChange={e => setProfile(p => ({ ...p, phone: e.target.value }))} />
                </div>
              </div>
            </div>

            {/* Media & links */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <h2 className="font-serif font-semibold text-lg text-gray-900 mb-5">Media & Links</h2>
              <div className="space-y-4">
                <Input label="Cover Image URL" placeholder="https://..." value={profile.coverImage} onChange={e => setProfile(p => ({ ...p, coverImage: e.target.value }))} hint="Paste a URL to a high-quality cover photo for your profile" />
                <div className="grid grid-cols-2 gap-4">
                  <Input label="Website URL" placeholder="https://yourwebsite.com" value={profile.website} onChange={e => setProfile(p => ({ ...p, website: e.target.value }))} />
                  <Input label="Instagram Handle" placeholder="@yourbusiness" value={profile.instagram} onChange={e => setProfile(p => ({ ...p, instagram: e.target.value }))} />
                </div>
              </div>
            </div>

            {/* Tags */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <h2 className="font-serif font-semibold text-lg text-gray-900 mb-2">Speciality Tags</h2>
              <p className="text-sm text-gray-500 mb-4">Add tags to help customers find you (e.g. Candid Photography, Veg Catering, Outdoor)</p>
              <div className="flex flex-wrap gap-2 mb-3">
                {tags.map(tag => (
                  <span key={tag} className="flex items-center gap-1.5 px-3 py-1.5 bg-brand-50 text-brand-700 text-sm rounded-full font-medium">
                    {tag}
                    <button onClick={() => removeTag(tag)} className="hover:text-brand-900">
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  className="input-field flex-1"
                  placeholder="Add a tag..."
                  value={profile.tagInput}
                  onChange={e => setProfile(p => ({ ...p, tagInput: e.target.value }))}
                  onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addTag())}
                />
                <Button variant="outline" onClick={addTag} icon={<Plus className="w-4 h-4" />}>Add</Button>
              </div>
            </div>

            {/* Services */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="font-serif font-semibold text-lg text-gray-900">Services & Pricing</h2>
                  <p className="text-sm text-gray-500 mt-0.5">List the specific services you offer</p>
                </div>
                <Button variant="outline" size="sm" onClick={addService} icon={<Plus className="w-4 h-4" />}>
                  Add Service
                </Button>
              </div>
              {services.length === 0 ? (
                <div className="text-center py-8 border-2 border-dashed border-gray-200 rounded-xl">
                  <p className="text-gray-400 text-sm">No services added yet</p>
                  <button onClick={addService} className="text-brand-600 text-sm font-medium hover:text-brand-700 mt-1">
                    + Add your first service
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {services.map((svc, i) => (
                    <div key={i} className="p-4 bg-gray-50 rounded-xl border border-gray-200">
                      <div className="flex justify-between items-start mb-3">
                        <span className="text-sm font-medium text-gray-500">Service #{i + 1}</span>
                        <button onClick={() => removeService(i)} className="text-red-400 hover:text-red-600 p-1 rounded-lg hover:bg-red-50 transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="space-y-3">
                        <Input placeholder="Service name (e.g. Bridal Makeup)" value={svc.name} onChange={e => updateService(i, 'name', e.target.value)} />
                        <Input placeholder="Short description" value={svc.description} onChange={e => updateService(i, 'description', e.target.value)} />
                        <div className="grid grid-cols-2 gap-3">
                          <Input type="number" placeholder="Price (₹)" value={svc.price} onChange={e => updateService(i, 'price', e.target.value)} />
                          <Select options={PRICE_UNITS} value={svc.priceUnit} onChange={e => updateService(i, 'priceUnit', e.target.value)} />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <Button loading={saving} onClick={handleSave} className="w-full" size="lg" icon={<Save className="w-4 h-4" />}>
              Save Profile
            </Button>
          </div>
        </div>
      </div>
      <Footer />
    </>
  )
}
