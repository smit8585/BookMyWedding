'use client'

import { Star } from 'lucide-react'
import { cn } from '@/lib/utils'

interface StarRatingProps {
  rating: number
  max?: number
  size?: 'sm' | 'md' | 'lg'
  showValue?: boolean
  reviewCount?: number
  interactive?: boolean
  onChange?: (rating: number) => void
}

export default function StarRating({
  rating,
  max = 5,
  size = 'md',
  showValue = false,
  reviewCount,
  interactive = false,
  onChange,
}: StarRatingProps) {
  const sizes = { sm: 'w-3.5 h-3.5', md: 'w-4 h-4', lg: 'w-5 h-5' }
  const textSizes = { sm: 'text-xs', md: 'text-sm', lg: 'text-base' }

  return (
    <div className="flex items-center gap-1.5">
      <div className="flex items-center gap-0.5">
        {Array.from({ length: max }).map((_, i) => {
          const filled = i < Math.floor(rating)
          const partial = !filled && i < rating
          return (
            <button
              key={i}
              type={interactive ? 'button' : undefined}
              onClick={interactive && onChange ? () => onChange(i + 1) : undefined}
              className={cn(
                'relative',
                interactive && 'cursor-pointer hover:scale-110 transition-transform',
                !interactive && 'cursor-default'
              )}
            >
              <Star
                className={cn(
                  sizes[size],
                  filled ? 'fill-amber-400 text-amber-400' : 'fill-gray-200 text-gray-200'
                )}
              />
              {partial && (
                <span
                  className="absolute inset-0 overflow-hidden"
                  style={{ width: `${(rating - Math.floor(rating)) * 100}%` }}
                >
                  <Star className={cn(sizes[size], 'fill-amber-400 text-amber-400')} />
                </span>
              )}
            </button>
          )
        })}
      </div>
      {showValue && (
        <span className={cn('font-semibold text-gray-800', textSizes[size])}>
          {rating.toFixed(1)}
        </span>
      )}
      {reviewCount !== undefined && (
        <span className={cn('text-gray-500', textSizes[size])}>
          ({reviewCount})
        </span>
      )}
    </div>
  )
}
