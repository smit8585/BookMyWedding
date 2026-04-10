'use client'

import Image from 'next/image'
import { Calendar, MapPin, Heart } from 'lucide-react'
import { formatDate } from '@/lib/utils'
import type { PortfolioPostData } from '@/types'

export default function PortfolioCard({ post }: { post: PortfolioPostData }) {
  return (
    <div className="group relative rounded-2xl overflow-hidden bg-gray-100 aspect-[4/3] shadow-sm hover:shadow-lg transition-all duration-300">
      <Image
        src={post.imageUrl}
        alt={post.title}
        fill
        className="object-cover group-hover:scale-105 transition-transform duration-500"
      />
      {/* Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

      {/* Content */}
      <div className="absolute bottom-0 left-0 right-0 p-4 translate-y-2 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-300">
        <h4 className="text-white font-semibold text-sm mb-1 line-clamp-1">{post.title}</h4>
        {post.description && (
          <p className="text-white/80 text-xs line-clamp-2 mb-2">{post.description}</p>
        )}
        <div className="flex items-center gap-3 text-white/70 text-xs">
          {post.eventDate && (
            <span className="flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              {formatDate(post.eventDate)}
            </span>
          )}
          {post.location && (
            <span className="flex items-center gap-1">
              <MapPin className="w-3 h-3" />
              {post.location}
            </span>
          )}
        </div>
      </div>

      {/* Event type badge */}
      {post.eventType && (
        <div className="absolute top-3 left-3">
          <span className="bg-black/50 backdrop-blur-sm text-white text-xs px-2.5 py-1 rounded-full">
            {post.eventType}
          </span>
        </div>
      )}

      {/* Likes */}
      <div className="absolute top-3 right-3 flex items-center gap-1 bg-black/40 backdrop-blur-sm text-white text-xs px-2 py-1 rounded-full">
        <Heart className="w-3 h-3" />
        {post.likes}
      </div>
    </div>
  )
}
