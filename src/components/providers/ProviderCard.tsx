import Link from 'next/link'
import Image from 'next/image'
import { MapPin, CheckCircle, Star, Camera } from 'lucide-react'
import { getCategoryIcon, getCategoryLabel } from '@/lib/utils'
import type { PartnerCardData } from '@/types'
import Badge from '@/components/ui/Badge'

interface Props {
  provider: PartnerCardData
}

export default function ProviderCard({ provider }: Props) {
  return (
    <Link href={`/providers/${provider.id}`} className="card group block">
      {/* Cover image */}
      <div className="relative h-48 bg-gradient-to-br from-brand-100 to-brand-200 overflow-hidden">
        {provider.coverImage ? (
          <Image
            src={provider.coverImage}
            alt={provider.businessName}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-brand-400">
            <span className="text-5xl mb-2">{getCategoryIcon(provider.category)}</span>
            <span className="text-sm font-medium">{getCategoryLabel(provider.category)}</span>
          </div>
        )}
        {/* Badges overlay */}
        <div className="absolute top-3 left-3 flex items-center gap-2">
          {provider.verified && (
            <span className="flex items-center gap-1 bg-white/90 backdrop-blur-sm text-green-700 text-xs font-semibold px-2 py-1 rounded-full shadow-sm">
              <CheckCircle className="w-3 h-3" />
              Verified
            </span>
          )}
          {provider.featured && (
            <span className="bg-amber-500 text-white text-xs font-semibold px-2 py-1 rounded-full shadow-sm">
              Featured
            </span>
          )}
        </div>
        {/* Category badge */}
        <div className="absolute top-3 right-3">
          <span className="bg-black/50 backdrop-blur-sm text-white text-xs font-medium px-2.5 py-1 rounded-full">
            {getCategoryLabel(provider.category)}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="font-serif font-semibold text-gray-900 text-lg leading-tight group-hover:text-brand-600 transition-colors line-clamp-1">
            {provider.businessName}
          </h3>
          <div className="flex items-center gap-1 flex-shrink-0">
            <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
            <span className="text-sm font-bold text-gray-800">{provider.rating.toFixed(1)}</span>
            <span className="text-xs text-gray-500">({provider.reviewCount})</span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-gray-500 text-sm mb-3">
          <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
          <span className="line-clamp-1">{provider.location}</span>
        </div>

        <p className="text-gray-600 text-sm line-clamp-2 mb-3 leading-relaxed">
          {provider.description}
        </p>

        {/* Tags */}
        {provider.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-3">
            {provider.tags.slice(0, 3).map(({ tag }) => (
              <span key={tag} className="px-2 py-0.5 bg-brand-50 text-brand-700 text-xs rounded-full font-medium">
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between pt-3 border-t border-gray-100">
          <div className="flex items-center gap-1.5 text-gray-500 text-xs">
            <Camera className="w-3.5 h-3.5" />
            <span>{provider.eventsCount}+ events</span>
          </div>
          {provider.priceRange && (
            <span className="text-sm font-semibold text-brand-600">{provider.priceRange}</span>
          )}
        </div>
      </div>
    </Link>
  )
}
