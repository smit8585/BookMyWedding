import Link from 'next/link'
import Image from 'next/image'
import { Search, Star, Shield, Clock, ChevronRight, Heart, ArrowRight } from 'lucide-react'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import { SERVICE_CATEGORIES } from '@/lib/utils'
import { prisma } from '@/lib/db'
import ProviderCard from '@/components/providers/ProviderCard'

async function getFeaturedProviders() {
  try {
    return await prisma.partnerProfile.findMany({
      where: { featured: true },
      take: 4,
      orderBy: { rating: 'desc' },
      select: {
        id: true, businessName: true, category: true, description: true,
        location: true, priceRange: true, coverImage: true, verified: true,
        featured: true, rating: true, reviewCount: true, eventsCount: true,
        tags: { select: { tag: true } },
        user: { select: { name: true, avatar: true } },
      },
    })
  } catch {
    return []
  }
}

async function getStats() {
  try {
    const [partners, reviews] = await Promise.all([
      prisma.partnerProfile.count(),
      prisma.review.count(),
    ])
    return { partners, reviews, cities: 50 }
  } catch {
    return { partners: 1000, reviews: 5000, cities: 50 }
  }
}

const TESTIMONIALS = [
  {
    name: 'Priya & Arjun',
    text: 'BookMyWedding made planning our dream wedding so effortless. We found our perfect venue, caterer, and photographer all in one place!',
    rating: 5,
    event: 'Wedding in Mumbai',
    avatar: 'PA',
  },
  {
    name: 'Sneha Sharma',
    text: 'The vendors on this platform are truly top-notch. Our sangeet night was absolutely magical, thanks to the entertainment team we found here.',
    rating: 5,
    event: 'Sangeet in Delhi',
    avatar: 'SS',
  },
  {
    name: 'Rahul & Divya',
    text: 'Getting multiple quotes was a breeze. Saved us so much time and money. Highly recommend to every couple planning their big day!',
    rating: 5,
    event: 'Reception in Bangalore',
    avatar: 'RD',
  },
]

export default async function HomePage() {
  const [featuredProviders, stats] = await Promise.all([getFeaturedProviders(), getStats()])

  return (
    <>
      <Navbar />

      {/* Hero */}
      <section className="relative min-h-[92vh] flex items-center justify-center overflow-hidden bg-hero-gradient">
        {/* Decorative circles */}
        <div className="absolute top-20 left-10 w-72 h-72 bg-white/5 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-white/5 rounded-full blur-3xl" />

        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 text-center py-24">
          <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm border border-white/20 text-white text-sm font-medium px-4 py-2 rounded-full mb-6">
            <Heart className="w-4 h-4 fill-white" />
            India's Most Trusted Wedding Platform
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-serif font-bold text-white leading-tight mb-6">
            Plan Your
            <span className="block italic text-amber-300">Dream Wedding</span>
          </h1>

          <p className="text-xl text-white/80 mb-10 max-w-2xl mx-auto">
            Discover thousands of verified vendors — venues, catering, photography, decoration and more.
            Request quotes, compare, and book with confidence.
          </p>

          {/* Search bar */}
          <div className="bg-white rounded-2xl shadow-2xl p-2 flex flex-col sm:flex-row gap-2 max-w-2xl mx-auto mb-10">
            <div className="flex items-center gap-3 flex-1 px-4 py-2">
              <Search className="w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search vendors, services, locations..."
                className="flex-1 text-gray-700 placeholder-gray-400 focus:outline-none text-sm"
                readOnly
                onClick={() => { if (typeof window !== 'undefined') window.location.href = '/services' }}
              />
            </div>
            <Link
              href="/services"
              className="bg-brand-600 hover:bg-brand-700 text-white font-semibold px-8 py-3 rounded-xl transition-colors text-sm flex items-center justify-center gap-2"
            >
              Search
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Quick category links */}
          <div className="flex flex-wrap justify-center gap-2">
            {SERVICE_CATEGORIES.slice(0, 6).map(cat => (
              <Link
                key={cat.value}
                href={`/services/${cat.value}`}
                className="bg-white/15 hover:bg-white/25 backdrop-blur-sm border border-white/20 text-white text-sm px-4 py-2 rounded-full transition-colors"
              >
                {cat.icon} {cat.label}
              </Link>
            ))}
          </div>
        </div>

        {/* Wave */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 80" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 80L60 66.7C120 53.3 240 26.7 360 20C480 13.3 600 26.7 720 33.3C840 40 960 40 1080 36.7C1200 33.3 1320 26.7 1380 23.3L1440 20V80H0Z" fill="white"/>
          </svg>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-white py-10">
        <div className="max-w-5xl mx-auto px-4">
          <div className="grid grid-cols-3 gap-6 text-center">
            {[
              { value: `${stats.partners}+`, label: 'Verified Vendors' },
              { value: `${stats.reviews}+`, label: 'Happy Couples' },
              { value: `${stats.cities}+`, label: 'Cities Covered' },
            ].map(stat => (
              <div key={stat.label}>
                <p className="text-3xl md:text-4xl font-serif font-bold text-brand-600">{stat.value}</p>
                <p className="text-gray-500 text-sm mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="section-title">Browse by Service</h2>
            <p className="section-subtitle mx-auto">
              Everything you need for your perfect celebration, all in one place
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {SERVICE_CATEGORIES.map(cat => (
              <Link
                key={cat.value}
                href={`/services/${cat.value}`}
                className="group bg-white rounded-2xl p-5 text-center shadow-sm border border-gray-100 hover:shadow-md hover:border-brand-200 hover:-translate-y-1 transition-all duration-300"
              >
                <div className="w-14 h-14 bg-brand-50 rounded-2xl flex items-center justify-center mx-auto mb-3 group-hover:bg-brand-100 transition-colors">
                  <span className="text-3xl">{cat.icon}</span>
                </div>
                <h3 className="text-sm font-semibold text-gray-800 mb-1">{cat.label}</h3>
                <p className="text-xs text-gray-500 leading-tight hidden sm:block">{cat.description}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Providers */}
      {featuredProviders.length > 0 && (
        <section className="py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between mb-12">
              <div>
                <h2 className="section-title">Featured Vendors</h2>
                <p className="section-subtitle">Hand-picked top-rated professionals</p>
              </div>
              <Link href="/services" className="hidden sm:flex items-center gap-1 text-brand-600 font-semibold hover:text-brand-700 transition-colors">
                View all <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredProviders.map(p => (
                <ProviderCard key={p.id} provider={p} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* How it works */}
      <section className="py-20 bg-brand-50">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center">
          <h2 className="section-title mb-4">How It Works</h2>
          <p className="section-subtitle mx-auto mb-14">Book your dream vendors in 3 simple steps</p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12 relative">
            {/* Connector line */}
            <div className="hidden md:block absolute top-10 left-1/3 right-1/3 h-0.5 bg-brand-200" />

            {[
              { step: '1', icon: Search, title: 'Browse & Discover', desc: 'Search vendors by category, location, and budget. View profiles, portfolios, and reviews.' },
              { step: '2', icon: Clock, title: 'Request Quotes', desc: 'Send quote requests with your event details to multiple vendors and compare their offers.' },
              { step: '3', icon: Shield, title: 'Book with Confidence', desc: 'Choose your favourite vendor, confirm the booking, and celebrate your big day stress-free!' },
            ].map(({ step, icon: Icon, title, desc }) => (
              <div key={step} className="relative flex flex-col items-center text-center">
                <div className="w-20 h-20 bg-brand-600 text-white rounded-full flex items-center justify-center mb-5 shadow-lg relative z-10">
                  <Icon className="w-8 h-8" />
                  <span className="absolute -top-1 -right-1 w-6 h-6 bg-amber-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
                    {step}
                  </span>
                </div>
                <h3 className="text-lg font-serif font-bold text-gray-900 mb-2">{title}</h3>
                <p className="text-gray-600 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-12 flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/services" className="btn-primary inline-flex items-center gap-2">
              Start Browsing <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/register?role=partner" className="btn-outline inline-flex items-center gap-2">
              List Your Business
            </Link>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="section-title">Loved by Couples</h2>
            <p className="section-subtitle mx-auto">Real stories from real weddings</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map(t => (
              <div key={t.name} className="bg-brand-50 rounded-2xl p-6 border border-brand-100">
                <div className="flex items-center gap-1 mb-3">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-gray-700 text-sm leading-relaxed mb-4 italic">&ldquo;{t.text}&rdquo;</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-brand-600 text-white flex items-center justify-center text-sm font-bold">
                    {t.avatar}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 text-sm">{t.name}</p>
                    <p className="text-gray-500 text-xs">{t.event}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Partner CTA */}
      <section className="py-16 bg-gray-900 text-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-serif font-bold mb-4">
            Are You a Wedding Professional?
          </h2>
          <p className="text-gray-400 mb-8 text-lg">
            Join thousands of vendors growing their business on BookMyWedding. List your services, showcase your work, and get discovered by couples planning their dream wedding.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/register?role=partner"
              className="bg-brand-600 hover:bg-brand-700 text-white font-semibold px-8 py-4 rounded-xl transition-colors inline-flex items-center gap-2"
            >
              <Heart className="w-5 h-5" fill="white" />
              Join as a Vendor
            </Link>
            <Link
              href="/services"
              className="border-2 border-white/30 hover:border-white/60 text-white font-semibold px-8 py-4 rounded-xl transition-colors"
            >
              Learn More
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </>
  )
}
