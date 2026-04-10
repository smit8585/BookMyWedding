import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import ProviderCard from '@/components/providers/ProviderCard'
import { SERVICE_CATEGORIES } from '@/lib/utils'
import { prisma } from '@/lib/db'

interface Props {
  params: { category: string }
}

export async function generateMetadata({ params }: Props) {
  const cat = SERVICE_CATEGORIES.find(c => c.value === params.category)
  if (!cat) return { title: 'Not Found' }
  return {
    title: `${cat.label} Services — BookMyWedding`,
    description: cat.description,
  }
}

export default async function CategoryPage({ params }: Props) {
  const cat = SERVICE_CATEGORIES.find(c => c.value === params.category)
  if (!cat) notFound()

  const providers = await prisma.partnerProfile.findMany({
    where: { category: params.category },
    orderBy: { rating: 'desc' },
    take: 50,
    select: {
      id: true, businessName: true, category: true, description: true,
      location: true, priceRange: true, coverImage: true, verified: true,
      featured: true, rating: true, reviewCount: true, eventsCount: true,
      tags: { select: { tag: true } },
      user: { select: { name: true, avatar: true } },
    },
  })

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gray-50 pt-16">
        {/* Hero banner */}
        <div className="bg-hero-gradient text-white py-14">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <nav className="flex items-center gap-2 text-white/70 text-sm mb-4">
              <Link href="/" className="hover:text-white">Home</Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <Link href="/services" className="hover:text-white">Services</Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="text-white">{cat.label}</span>
            </nav>
            <div className="flex items-center gap-4">
              <span className="text-6xl">{cat.icon}</span>
              <div>
                <h1 className="text-4xl font-serif font-bold">{cat.label}</h1>
                <p className="text-white/80 mt-1 text-lg">{cat.description}</p>
                <p className="text-white/60 mt-1 text-sm">{providers.length} vendors available</p>
              </div>
            </div>
          </div>
        </div>

        {/* Providers grid */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          {providers.length === 0 ? (
            <div className="text-center py-20">
              <span className="text-6xl mb-4 block">{cat.icon}</span>
              <h3 className="text-xl font-semibold text-gray-700 mb-2">No vendors yet in this category</h3>
              <p className="text-gray-500 mb-6">Be the first to list your {cat.label.toLowerCase()} services!</p>
              <Link href="/register?role=partner" className="btn-primary">
                List Your Business
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {providers.map(p => <ProviderCard key={p.id} provider={p} />)}
            </div>
          )}
        </div>

        {/* Related categories */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-10">
          <h2 className="text-lg font-semibold text-gray-700 mb-4">Browse Other Categories</h2>
          <div className="flex flex-wrap gap-3">
            {SERVICE_CATEGORIES.filter(c => c.value !== params.category).map(c => (
              <Link
                key={c.value}
                href={`/services/${c.value}`}
                className="flex items-center gap-2 px-4 py-2 bg-white rounded-full border border-gray-200 text-sm text-gray-600 hover:border-brand-300 hover:text-brand-600 transition-colors"
              >
                {c.icon} {c.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
      <Footer />
    </>
  )
}
