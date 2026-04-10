'use client'

import { useState, useEffect, useCallback } from 'react'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import ProviderCard from '@/components/providers/ProviderCard'
import { SERVICE_CATEGORIES } from '@/lib/utils'
import type { PartnerCardData } from '@/types'
import { cn } from '@/lib/utils'

const SORT_OPTIONS = [
  { value: 'rating',   label: 'Top Rated' },
  { value: 'reviews',  label: 'Most Reviewed' },
  { value: 'events',   label: 'Most Experienced' },
  { value: 'newest',   label: 'Newest' },
]

export default function ServicesPage() {
  const [providers, setProviders] = useState<PartnerCardData[]>([])
  const [loading, setLoading] = useState(true)
  const [total, setTotal] = useState(0)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [sort, setSort] = useState('rating')
  const [filtersOpen, setFiltersOpen] = useState(false)

  const fetchProviders = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ sort })
      if (search) params.set('search', search)
      if (category) params.set('category', category)

      const res = await fetch(`/api/providers?${params}`)
      const data = await res.json()
      if (data.success) {
        setProviders(data.data)
        setTotal(data.meta.total)
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [search, category, sort])

  useEffect(() => {
    const t = setTimeout(fetchProviders, 300)
    return () => clearTimeout(t)
  }, [fetchProviders])

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gray-50 pt-16">
        {/* Header */}
        <div className="bg-white border-b border-gray-100 py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h1 className="text-3xl font-serif font-bold text-gray-900 mb-6">Browse Wedding Services</h1>

            {/* Search and filter bar */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search vendors, services..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  className="input-field pl-10 w-full"
                />
                {search && (
                  <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
              <select
                value={sort}
                onChange={e => setSort(e.target.value)}
                className="input-field w-full sm:w-48 appearance-none bg-white"
              >
                {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
              <button
                onClick={() => setFiltersOpen(!filtersOpen)}
                className={cn('btn-outline flex items-center gap-2', filtersOpen && 'bg-brand-50')}
              >
                <SlidersHorizontal className="w-4 h-4" />
                Filters
              </button>
            </div>

            {/* Category filter chips */}
            <div className="flex flex-wrap gap-2 mt-4">
              <button
                onClick={() => setCategory('')}
                className={cn(
                  'px-4 py-1.5 rounded-full text-sm font-medium transition-colors',
                  !category ? 'bg-brand-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                )}
              >
                All
              </button>
              {SERVICE_CATEGORIES.map(cat => (
                <button
                  key={cat.value}
                  onClick={() => setCategory(category === cat.value ? '' : cat.value)}
                  className={cn(
                    'px-4 py-1.5 rounded-full text-sm font-medium transition-colors flex items-center gap-1',
                    category === cat.value
                      ? 'bg-brand-600 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  )}
                >
                  {cat.icon} {cat.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Results */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {!loading && (
            <p className="text-gray-500 text-sm mb-6">
              Showing <span className="font-semibold text-gray-700">{total}</span> service providers
              {category && ` in ${SERVICE_CATEGORIES.find(c => c.value === category)?.label}`}
              {search && ` matching "${search}"`}
            </p>
          )}

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="rounded-2xl overflow-hidden">
                  <div className="skeleton h-48" />
                  <div className="p-4 space-y-3">
                    <div className="skeleton h-5 w-3/4 rounded" />
                    <div className="skeleton h-4 w-1/2 rounded" />
                    <div className="skeleton h-4 w-full rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : providers.length === 0 ? (
            <div className="text-center py-20">
              <span className="text-6xl mb-4 block">🔍</span>
              <h3 className="text-xl font-semibold text-gray-700 mb-2">No vendors found</h3>
              <p className="text-gray-500">Try changing your search or filters</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {providers.map(p => <ProviderCard key={p.id} provider={p} />)}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </>
  )
}
