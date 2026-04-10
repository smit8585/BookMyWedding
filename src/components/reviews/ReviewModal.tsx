'use client'

import { useState } from 'react'
import toast from 'react-hot-toast'
import Modal from '@/components/ui/Modal'
import Button from '@/components/ui/Button'
import { Textarea } from '@/components/ui/Input'
import StarRating from '@/components/ui/StarRating'
import { Select } from '@/components/ui/Input'
import { EVENT_TYPES } from '@/lib/utils'

interface Props {
  isOpen: boolean
  onClose: () => void
  partnerId: string
  partnerName: string
  quoteRequestId?: string
  onSuccess?: () => void
}

export default function ReviewModal({ isOpen, onClose, partnerId, partnerName, quoteRequestId, onSuccess }: Props) {
  const [loading, setLoading] = useState(false)
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [eventType, setEventType] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!rating) { setError('Please select a rating'); return }
    if (comment.length < 20) { setError('Please write at least 20 characters'); return }
    setError('')
    setLoading(true)

    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ partnerId, quoteRequestId, rating, comment, eventType }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)

      toast.success('Review submitted! Thank you.')
      onClose()
      onSuccess?.()
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to submit review')
    } finally {
      setLoading(false)
    }
  }

  const eventTypeOptions = [
    { value: '', label: 'Select event type (optional)' },
    ...EVENT_TYPES.map(t => ({ value: t, label: t })),
  ]

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Review ${partnerName}`} size="md">
      <form onSubmit={handleSubmit} className="p-6 space-y-5">
        <div>
          <p className="label">Your Rating</p>
          <StarRating
            rating={rating}
            size="lg"
            interactive
            onChange={setRating}
          />
          {!rating && error && <p className="mt-1.5 text-sm text-red-600">{error}</p>}
        </div>

        <Select
          label="Event Type"
          options={eventTypeOptions}
          value={eventType}
          onChange={e => setEventType(e.target.value)}
        />

        <Textarea
          label="Your Review"
          required
          placeholder="Share your experience with this vendor..."
          value={comment}
          onChange={e => setComment(e.target.value)}
          error={comment.length > 0 && comment.length < 20 ? 'Write at least 20 characters' : ''}
          rows={4}
        />

        <div className="flex gap-3 pt-1">
          <Button type="button" variant="outline" onClick={onClose} className="flex-1">Cancel</Button>
          <Button type="submit" loading={loading} className="flex-1">Submit Review</Button>
        </div>
      </form>
    </Modal>
  )
}
