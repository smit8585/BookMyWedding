'use client'

import { useState, useEffect } from 'react'
import { useParams, notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import {
  MapPin, Star, Shield, Globe, Instagram, Phone, Calendar,
  ChevronRight, MessageSquare, Camera, Award, Users, Briefcase
} from 'lucide-react'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import PortfolioCard from '@/components/portfolio/PortfolioCard'
import ReviewCard from '@/components/reviews/ReviewCard'
import QuoteRequestModal from '@/components/quotes/QuoteRequestModal'
import Button from '@/components/ui/Button'
import StarRating from '@/components/ui/StarRating'
import { getCategoryLabel, getCategoryIcon, formatPrice } from '@/lib/utils'
import type { PartnerFullData } from '@/types'

type Tab = 'overview' | 'portfolio' | 'reviews' | 'services'

export default function ProviderProfilePage() {
  const { id } = useParams<{ id: string }>()
  const [provider, setProvider] = useState<PartnerFullData | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<Tab>('overview')
  const [quoteOpen, setQuoteOpen] = useState(false)

  useEffect(() => {
    fetch(`/api/providers/${id}`)
      .then(r => r.json())
      .then(d => {
        if (d.success) setProvider(d.data)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [id])

  if (loading) return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gray-50 pt-16">
        <div className="max-w-5xl mx-auto px-4 py-10">
          <div className="skeleton h-64 rounded-2xl mb-6" />
          <div className="skeleton h-8 w-1/3 rounded mb-3" />
          <div className="skeleton h-4 w-2/3 rounded" />
        </div>
      </div>
    </>
  )

  if (!provider) return (
    <>
      <Navbar />
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-700 mb-2">Vendor not found</h2>
          <Link href="/services" className="text-brand-600 hover:underline">Browse all vendors</Link>
        </div>
      </div>
    </>
  )

  const tabs: { id: Tab; label: string; count?: number }[] = [
    { id: 'overview',  label: 'Overview' },
    { id: 'portfolio', label: 'Portfolio', count: provider.portfolio.length },
    { id: 'reviews',   label: 'Reviews',   count: provider.reviewCount },
    { id: 'services',  label: 'Services',  count: provider.services.length },
  ]

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gray-50 pt-16">
        {/* Breadcrumb */}
        <div className="bg-white border-b border-gray-100 py-3">
          <div className="max-w-5xl mx-auto px-4 flex items-center gap-2 text-sm text-gray-500">
            <Link href="/" className="hover:text-brand-600">Home</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link href="/services" className="hover:text-brand-600">Services</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link href={`/services/${provider.category}`} className="hover:text-brand-600">
              {getCategoryLabel(provider.category)}
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-gray-700 font-medium">{provider.businessName}</span>
          </div>
        </div>

        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
          {/* Profile header */}
          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden mb-6">
            {/* Cover */}
            <div className="relative h-56 md:h-72 bg-gradient-to-br from-brand-400 to-brand-700">
              {provider.coverImage && (
                <Image src={provider.coverImage} alt={provider.businessName} fill className="object-cover" />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />

              {/* Category & badges */}
              <div className="absolute top-4 left-4 flex items-center gap-2">
                <span className="bg-black/40 backdrop-blur-sm text-white text-sm font-medium px-3 py-1.5 rounded-full">
                  {getCategoryIcon(provider.category)} {getCategoryLabel(provider.category)}
                </span>
                {provider.verified && (
                  <span className="flex items-center gap-1.5 bg-green-500/90 text-white text-xs font-semibold px-3 py-1.5 rounded-full">
                    <Shield className="w-3.5 h-3.5" /> Verified
                  </span>
                )}
                {provider.featured && (
                  <span className="bg-amber-500 text-white text-xs font-semibold px-3 py-1.5 rounded-full">
                    Featured
                  </span>
                )}
              </div>
            </div>

            {/* Info */}
            <div className="p-6 md:p-8">
              <div className="flex flex-col md:flex-row md:items-start gap-6">
                <div className="flex-1">
                  <h1 className="text-3xl font-serif font-bold text-gray-900 mb-1">{provider.businessName}</h1>
                  <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 mt-2 mb-4">
                    <span className="flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-brand-500" />
                      {provider.location}
                    </span>
                    {provider.yearsExp && (
                      <span className="flex items-center gap-1.5">
                        <Award className="w-4 h-4 text-amber-500" />
                        {provider.yearsExp} years experience
                      </span>
                    )}
                    <span className="flex items-center gap-1.5">
                      <Camera className="w-4 h-4 text-purple-500" />
                      {provider.eventsCount}+ events
                    </span>
                  </div>

                  {/* Rating */}
                  <div className="flex items-center gap-3 mb-4">
                    <StarRating rating={provider.rating} size="lg" showValue reviewCount={provider.reviewCount} />
                  </div>

                  {/* Tags */}
                  {provider.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-4">
                      {provider.tags.map(({ tag }) => (
                        <span key={tag} className="px-3 py-1 bg-brand-50 text-brand-700 text-xs font-medium rounded-full">
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Links */}
                  <div className="flex flex-wrap items-center gap-4 text-sm">
                    {provider.website && (
                      <a href={provider.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-gray-500 hover:text-brand-600 transition-colors">
                        <Globe className="w-4 h-4" /> Website
                      </a>
                    )}
                    {provider.instagram && (
                      <a href={`https://instagram.com/${provider.instagram}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-gray-500 hover:text-pink-600 transition-colors">
                        <Instagram className="w-4 h-4" /> @{provider.instagram}
                      </a>
                    )}
                    {provider.user.phone && (
                      <a href={`tel:${provider.user.phone}`} className="flex items-center gap-1.5 text-gray-500 hover:text-green-600 transition-colors">
                        <Phone className="w-4 h-4" /> {provider.user.phone}
                      </a>
                    )}
                  </div>
                </div>

                {/* CTA card */}
                <div className="md:w-72 bg-brand-50 rounded-2xl p-5 border border-brand-100">
                  {provider.priceRange && (
                    <p className="text-xl font-bold text-brand-700 mb-1">{provider.priceRange}</p>
                  )}
                  <p className="text-sm text-gray-500 mb-4">Starting price range</p>
                  <Button
                    onClick={() => setQuoteOpen(true)}
                    className="w-full"
                    size="lg"
                    icon={<MessageSquare className="w-4 h-4" />}
                  >
                    Request Quote
                  </Button>
                  <p className="text-xs text-gray-400 text-center mt-3">Free · No obligation</p>
                </div>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="flex border-b border-gray-100 overflow-x-auto">
              {tabs.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-5 py-4 text-sm font-medium whitespace-nowrap transition-colors border-b-2 ${
                    activeTab === tab.id
                      ? 'border-brand-600 text-brand-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  {tab.label}
                  {tab.count !== undefined && (
                    <span className={`text-xs px-2 py-0.5 rounded-full ${activeTab === tab.id ? 'bg-brand-100 text-brand-600' : 'bg-gray-100 text-gray-500'}`}>
                      {tab.count}
                    </span>
                  )}
                </button>
              ))}
            </div>

            <div className="p-6">
              {/* Overview */}
              {activeTab === 'overview' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-3">About</h3>
                    <p className="text-gray-600 leading-relaxed whitespace-pre-line">{provider.description}</p>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {[
                      { icon: Star,     value: provider.rating.toFixed(1), label: 'Rating' },
                      { icon: Users,    value: `${provider.reviewCount}+`, label: 'Reviews' },
                      { icon: Camera,   value: `${provider.eventsCount}+`, label: 'Events' },
                      { icon: Briefcase, value: provider.yearsExp ? `${provider.yearsExp} yrs` : 'N/A', label: 'Experience' },
                    ].map(({ icon: Icon, value, label }) => (
                      <div key={label} className="bg-gray-50 rounded-2xl p-4 text-center">
                        <Icon className="w-5 h-5 text-brand-500 mx-auto mb-2" />
                        <p className="text-xl font-bold text-gray-900">{value}</p>
                        <p className="text-xs text-gray-500 mt-0.5">{label}</p>
                      </div>
                    ))}
                  </div>
                  {/* Recent portfolio preview */}
                  {provider.portfolio.length > 0 && (
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="text-lg font-semibold text-gray-900">Recent Work</h3>
                        <button onClick={() => setActiveTab('portfolio')} className="text-sm text-brand-600 hover:text-brand-700 font-medium">
                          View all →
                        </button>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        {provider.portfolio.slice(0, 3).map(post => (
                          <PortfolioCard key={post.id} post={post} />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Portfolio */}
              {activeTab === 'portfolio' && (
                <div>
                  {provider.portfolio.length === 0 ? (
                    <div className="text-center py-12 text-gray-500">
                      <Camera className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                      <p>No portfolio posts yet</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                      {provider.portfolio.map(post => (
                        <PortfolioCard key={post.id} post={post} />
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Reviews */}
              {activeTab === 'reviews' && (
                <div className="space-y-4">
                  {provider.rating > 0 && (
                    <div className="bg-brand-50 rounded-2xl p-5 flex items-center gap-6 mb-6">
                      <div className="text-center">
                        <p className="text-5xl font-bold text-brand-700">{provider.rating.toFixed(1)}</p>
                        <StarRating rating={provider.rating} size="sm" />
                        <p className="text-sm text-gray-500 mt-1">{provider.reviewCount} reviews</p>
                      </div>
                    </div>
                  )}

                  {provider.reviews.length === 0 ? (
                    <div className="text-center py-12 text-gray-500">
                      <Star className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                      <p>No reviews yet. Be the first!</p>
                    </div>
                  ) : (
                    provider.reviews.map(r => <ReviewCard key={r.id} review={r} />)
                  )}
                </div>
              )}

              {/* Services */}
              {activeTab === 'services' && (
                <div>
                  {provider.services.length === 0 ? (
                    <div className="text-center py-12 text-gray-500">
                      <Briefcase className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                      <p>No services listed yet</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {provider.services.map(svc => (
                        <div key={svc.id} className="flex items-start justify-between gap-4 p-4 bg-gray-50 rounded-2xl">
                          <div className="flex-1">
                            <p className="font-semibold text-gray-900">{svc.name}</p>
                            <p className="text-sm text-gray-500 mt-1">{svc.description}</p>
                          </div>
                          {svc.price && (
                            <div className="text-right flex-shrink-0">
                              <p className="font-bold text-brand-600">{formatPrice(svc.price)}</p>
                              {svc.priceUnit && (
                                <p className="text-xs text-gray-400">{svc.priceUnit.replace('_', ' ')}</p>
                              )}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="mt-6">
                    <Button onClick={() => setQuoteOpen(true)} className="w-full sm:w-auto" icon={<MessageSquare className="w-4 h-4" />}>
                      Request a Custom Quote
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <Footer />

      <QuoteRequestModal
        isOpen={quoteOpen}
        onClose={() => setQuoteOpen(false)}
        partnerId={provider.id}
        partnerName={provider.businessName}
      />
    </>
  )
}
