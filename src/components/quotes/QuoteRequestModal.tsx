'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import Modal from '@/components/ui/Modal'
import Button from '@/components/ui/Button'
import { Input, Textarea, Select } from '@/components/ui/Input'
import { EVENT_TYPES } from '@/lib/utils'
import { Calendar, Users, MapPin, DollarSign, MessageSquare } from 'lucide-react'

interface Props {
  isOpen: boolean
  onClose: () => void
  partnerId: string
  partnerName: string
}

export default function QuoteRequestModal({ isOpen, onClose, partnerId, partnerName }: Props) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    eventType: '',
    eventDate: '',
    guestCount: '',
    location: '',
    message: '',
    budget: '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})

  const validate = () => {
    const e: Record<string, string> = {}
    if (!form.eventType) e.eventType = 'Select an event type'
    if (!form.eventDate) e.eventDate = 'Select a date'
    if (!form.location) e.location = 'Enter the event location'
    if (!form.message || form.message.length < 20) e.message = 'Describe your requirements (min 20 chars)'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return

    setLoading(true)
    try {
      const res = await fetch('/api/quotes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, partnerId }),
      })

      const data = await res.json()

      if (!res.ok) {
        if (res.status === 401) {
          toast.error('Please login to request a quote')
          router.push('/login')
          return
        }
        throw new Error(data.error)
      }

      toast.success('Quote request sent! The provider will respond shortly.')
      onClose()
      router.push('/dashboard')
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to send quote request')
    } finally {
      setLoading(false)
    }
  }

  const eventTypeOptions = [
    { value: '', label: 'Select event type...' },
    ...EVENT_TYPES.map(t => ({ value: t, label: t })),
  ]

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Request Quote from ${partnerName}`} size="lg">
      <form onSubmit={handleSubmit} className="p-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <Select
            label="Event Type"
            required
            options={eventTypeOptions}
            value={form.eventType}
            onChange={e => setForm(f => ({ ...f, eventType: e.target.value }))}
            error={errors.eventType}
          />
          <Input
            label="Event Date"
            type="date"
            required
            min={new Date().toISOString().split('T')[0]}
            value={form.eventDate}
            onChange={e => setForm(f => ({ ...f, eventDate: e.target.value }))}
            error={errors.eventDate}
            leftIcon={<Calendar className="w-4 h-4" />}
          />
          <Input
            label="Number of Guests"
            type="number"
            placeholder="e.g. 300"
            min="1"
            value={form.guestCount}
            onChange={e => setForm(f => ({ ...f, guestCount: e.target.value }))}
            leftIcon={<Users className="w-4 h-4" />}
          />
          <Input
            label="Approximate Budget (₹)"
            type="number"
            placeholder="e.g. 500000"
            min="0"
            value={form.budget}
            onChange={e => setForm(f => ({ ...f, budget: e.target.value }))}
            leftIcon={<DollarSign className="w-4 h-4" />}
          />
        </div>

        <Input
          label="Event Location / City"
          required
          placeholder="e.g. Mumbai, Maharashtra"
          value={form.location}
          onChange={e => setForm(f => ({ ...f, location: e.target.value }))}
          error={errors.location}
          leftIcon={<MapPin className="w-4 h-4" />}
        />

        <Textarea
          label="Your Requirements"
          required
          placeholder="Describe your event in detail — theme, preferences, special requests..."
          value={form.message}
          onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
          error={errors.message}
          rows={4}
        />

        <div className="flex items-center gap-3 pt-2">
          <Button type="button" variant="outline" onClick={onClose} className="flex-1">
            Cancel
          </Button>
          <Button type="submit" loading={loading} className="flex-1" icon={<MessageSquare className="w-4 h-4" />}>
            Send Quote Request
          </Button>
        </div>
      </form>
    </Modal>
  )
}
