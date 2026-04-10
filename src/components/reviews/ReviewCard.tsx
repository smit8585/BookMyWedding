import { formatDate } from '@/lib/utils'
import StarRating from '@/components/ui/StarRating'
import Avatar from '@/components/ui/Avatar'
import type { ReviewData } from '@/types'

export default function ReviewCard({ review }: { review: ReviewData }) {
  return (
    <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
      <div className="flex items-start gap-3 mb-3">
        <Avatar name={review.customer.name} src={review.customer.avatar} size="md" />
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-gray-900">{review.customer.name}</p>
          <div className="flex items-center gap-2 mt-0.5">
            <StarRating rating={review.rating} size="sm" />
            {review.eventType && (
              <span className="text-xs text-gray-400">• {review.eventType}</span>
            )}
          </div>
        </div>
        <time className="text-xs text-gray-400 flex-shrink-0">{formatDate(review.createdAt)}</time>
      </div>
      <p className="text-gray-700 text-sm leading-relaxed">{review.comment}</p>
    </div>
  )
}
