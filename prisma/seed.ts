import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // ── Users ──────────────────────────────────────────────────────────────────
  const pw = await bcrypt.hash('demo1234', 12)

  const customer = await prisma.user.upsert({
    where: { email: 'customer@demo.com' },
    update: {},
    create: {
      email: 'customer@demo.com',
      name: 'Priya Sharma',
      password: pw,
      role: 'CUSTOMER',
      phone: '+91 98765 00001',
    },
  })

  const partnerUser = await prisma.user.upsert({
    where: { email: 'partner@demo.com' },
    update: {},
    create: {
      email: 'partner@demo.com',
      name: 'Rajesh Kumar',
      password: pw,
      role: 'PARTNER',
      phone: '+91 98765 00002',
    },
  })

  // Extra customer for reviews
  const customer2 = await prisma.user.upsert({
    where: { email: 'customer2@demo.com' },
    update: {},
    create: {
      email: 'customer2@demo.com',
      name: 'Anita Mehta',
      password: pw,
      role: 'CUSTOMER',
    },
  })

  const customer3 = await prisma.user.upsert({
    where: { email: 'customer3@demo.com' },
    update: {},
    create: {
      email: 'customer3@demo.com',
      name: 'Vikram Singh',
      password: pw,
      role: 'CUSTOMER',
    },
  })

  // ── Partner Users ──────────────────────────────────────────────────────────
  const partnerUsers: Record<string, string> = {}
  const partnerEmails = [
    { email: 'venue@demo.com',        name: 'Anand Palace Events' },
    { email: 'catering@demo.com',     name: 'Spice Garden Catering' },
    { email: 'photo@demo.com',        name: 'Lens & Love Studio' },
    { email: 'decor@demo.com',        name: 'Bloom Decor Co.' },
    { email: 'music@demo.com',        name: 'Rhythm Beats DJ' },
    { email: 'planner@demo.com',      name: 'Dream Day Planners' },
    { email: 'beauty@demo.com',       name: 'Glam Studio by Neha' },
    { email: 'entertainment@demo.com', name: 'StarShow Entertainment' },
  ]

  for (const pe of partnerEmails) {
    const u = await prisma.user.upsert({
      where: { email: pe.email },
      update: {},
      create: { email: pe.email, name: pe.name, password: pw, role: 'PARTNER' },
    })
    partnerUsers[pe.email] = u.id
  }

  // ── Partner Profiles ───────────────────────────────────────────────────────
  const partnersData = [
    {
      userId: partnerUser.id,
      businessName: 'Royal Frames Photography',
      category: 'PHOTOGRAPHY',
      description:
        'Award-winning photography studio specializing in candid wedding photography and cinematic videography. We capture every emotion, every glance, every tear of joy — to preserve your most precious memories forever. With a team of 6 experienced photographers and videographers, we cover everything from pre-wedding shoots to wedding day coverage and highlight films.',
      location: 'Mumbai, Maharashtra',
      priceRange: '₹80,000 – ₹3,00,000',
      website: 'https://royalframes.in',
      instagram: 'royalframesphotography',
      coverImage: 'https://images.unsplash.com/photo-1606216794074-735e91aa2c92?w=1200&q=80',
      verified: true,
      featured: true,
      yearsExp: 8,
      eventsCount: 320,
      rating: 4.9,
      reviewCount: 3,
      tags: ['Candid', 'Cinematic', 'Pre-wedding', 'Drone shots', 'Albums'],
      services: [
        { name: 'Full Wedding Coverage', description: 'Two photographers all day, 500+ edited photos, 2 highlight videos', price: 150000, priceUnit: 'per_event' },
        { name: 'Pre-Wedding Shoot', description: 'Half-day shoot at 2 locations, 50 edited photos', price: 40000, priceUnit: 'per_event' },
        { name: 'Engagement Ceremony', description: 'Single photographer, 4 hrs, 200 edited photos', price: 35000, priceUnit: 'per_event' },
      ],
      portfolio: [
        { title: 'Sharma–Kapoor Wedding', imageUrl: 'https://images.unsplash.com/photo-1519741497674-611481863552?w=800&q=80', eventType: 'Wedding', location: 'Taj Mahal Palace, Mumbai', description: 'A fairy-tale wedding set against the iconic backdrop of the Taj.' },
        { title: 'Rooftop Sangeet Night', imageUrl: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?w=800&q=80', eventType: 'Sangeet', location: 'Mumbai', description: 'Electric energy, colourful lights and unforgettable performances.' },
        { title: 'Beach Pre-wedding', imageUrl: 'https://images.unsplash.com/photo-1537633552985-df8429e8048b?w=800&q=80', eventType: 'Pre-wedding', location: 'Goa', description: 'Golden hour magic on the shores of Goa.' },
        { title: 'Grand Mehendi Ceremony', imageUrl: 'https://images.unsplash.com/photo-1591604021695-0c69b7c05981?w=800&q=80', eventType: 'Mehendi', location: 'Pune' },
      ],
    },
    {
      userId: partnerUsers['venue@demo.com'],
      businessName: 'Anand Palace & Banquet',
      category: 'VENUE',
      description:
        'A grand heritage venue spread across 5 acres in the heart of Delhi. Anand Palace offers multiple indoor and outdoor event spaces perfect for weddings of all sizes — from intimate gatherings of 50 to grand celebrations of 2000 guests. Features include a royal durbar hall, poolside lawns, and a rooftop terrace with panoramic city views.',
      location: 'New Delhi, Delhi',
      priceRange: '₹5,00,000 – ₹25,00,000',
      website: 'https://anandpalace.in',
      coverImage: 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=1200&q=80',
      verified: true,
      featured: true,
      yearsExp: 15,
      eventsCount: 1200,
      rating: 4.8,
      reviewCount: 2,
      tags: ['Heritage', 'Poolside', 'Rooftop', 'Luxury', '2000 guests'],
      services: [
        { name: 'Grand Durbar Hall', description: 'Air-conditioned hall for 800–1500 guests, stage, dance floor', price: 1500000, priceUnit: 'per_event' },
        { name: 'Poolside Lawn', description: 'Open-air lawn for 200–500 guests', price: 600000, priceUnit: 'per_event' },
        { name: 'Rooftop Terrace', description: 'Intimate rooftop for 50–150 guests, panoramic views', price: 350000, priceUnit: 'per_event' },
      ],
      portfolio: [
        { title: 'Gupta Family Grand Wedding', imageUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&q=80', eventType: 'Wedding', location: 'Anand Palace, Delhi', description: '1500-guest extravaganza in the Grand Durbar Hall.' },
        { title: 'Poolside Engagement', imageUrl: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=800&q=80', eventType: 'Engagement', location: 'Anand Palace, Delhi' },
        { title: 'Rooftop Cocktail Evening', imageUrl: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=800&q=80', eventType: 'Reception', location: 'Anand Palace, Delhi' },
      ],
    },
    {
      userId: partnerUsers['catering@demo.com'],
      businessName: 'Spice Garden Catering',
      category: 'CATERING',
      description:
        'Premium multi-cuisine catering services for weddings and corporate events. From traditional Indian thali spreads to continental buffets and live food stations, our experienced culinary team of 50+ chefs ensures every dish is a masterpiece. We handle complete kitchen setup, service staff, and post-event cleanup.',
      location: 'Bangalore, Karnataka',
      priceRange: '₹800 – ₹2,500 per plate',
      coverImage: 'https://images.unsplash.com/photo-1555244162-803834f70033?w=1200&q=80',
      verified: true,
      featured: false,
      yearsExp: 12,
      eventsCount: 850,
      rating: 4.7,
      reviewCount: 2,
      tags: ['Multi-cuisine', 'Veg & Non-veg', 'Live stations', 'South Indian', 'Continental'],
      services: [
        { name: 'Premium Veg Buffet', description: '8 curries, breads, rice, desserts, salads — unlimited service', price: 1200, priceUnit: 'per_person' },
        { name: 'Royal Non-veg Buffet', description: 'Full spread including biryani, kebabs, seafood, desserts', price: 1800, priceUnit: 'per_person' },
        { name: 'Live Food Stations', description: 'Chaat, pasta, dosa, ice cream stations for interactive dining', price: 80000, priceUnit: 'per_event' },
      ],
      portfolio: [
        { title: 'Reddy Wedding — 800 guests', imageUrl: 'https://images.unsplash.com/photo-1565299507177-b0ac66763828?w=800&q=80', eventType: 'Wedding', location: 'Bangalore' },
        { title: 'Corporate Gala Dinner', imageUrl: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800&q=80', eventType: 'Corporate Event', location: 'Bangalore' },
      ],
    },
    {
      userId: partnerUsers['decor@demo.com'],
      businessName: 'Bloom Décor & Events',
      category: 'DECORATION',
      description:
        'Transforming spaces into dream settings since 2010. We specialise in floral décor, thematic setups, lighting design, and custom stage & mandap decoration. Our creative team works closely with couples to bring their unique vision to life — whether it\'s a garden fairy-tale, a royal Mughal theme, or a modern minimalist celebration.',
      location: 'Jaipur, Rajasthan',
      priceRange: '₹1,50,000 – ₹15,00,000',
      coverImage: 'https://images.unsplash.com/photo-1478146059778-26028b07395a?w=1200&q=80',
      verified: true,
      featured: true,
      yearsExp: 13,
      eventsCount: 600,
      rating: 4.9,
      reviewCount: 2,
      tags: ['Floral', 'Thematic', 'Stage decor', 'Lighting', 'Mandap'],
      services: [
        { name: 'Full Venue Decoration', description: 'Complete floral + lighting setup for wedding venue', price: 500000, priceUnit: 'per_event' },
        { name: 'Mandap & Stage', description: 'Custom mandap design with floral backdrop and lighting', price: 200000, priceUnit: 'per_event' },
        { name: 'Mehendi Decoration', description: 'Colourful tent, cushions, flower décor for mehendi function', price: 80000, priceUnit: 'per_event' },
      ],
      portfolio: [
        { title: 'Floral Fairy-tale Wedding', imageUrl: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=800&q=80', eventType: 'Wedding', location: 'Jaipur', description: 'Over 10,000 roses and orchids in a dreamy floral wonderland.' },
        { title: 'Royal Mughal Theme Reception', imageUrl: 'https://images.unsplash.com/photo-1571115177098-24ec42ed204d?w=800&q=80', eventType: 'Reception', location: 'Jaipur' },
        { title: 'Colourful Mehendi Setup', imageUrl: 'https://images.unsplash.com/photo-1591604021695-0c69b7c05981?w=800&q=80', eventType: 'Mehendi', location: 'Jaipur' },
      ],
    },
    {
      userId: partnerUsers['music@demo.com'],
      businessName: 'Rhythm Beats DJ & Sound',
      category: 'MUSIC',
      description:
        'Professional DJ and live sound services for weddings and events across India. Our DJs bring energy and expertise to every dance floor — playing the perfect mix of Bollywood, Punjabi, EDM, and international hits. We also offer live dhol players, LED DJ consoles, and premium sound & lighting packages.',
      location: 'Chandigarh, Punjab',
      priceRange: '₹40,000 – ₹3,00,000',
      coverImage: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=1200&q=80',
      verified: true,
      featured: false,
      yearsExp: 9,
      eventsCount: 500,
      rating: 4.6,
      reviewCount: 1,
      tags: ['DJ', 'Bollywood', 'Punjabi', 'Dhol', 'LED console', 'Lighting'],
      services: [
        { name: 'DJ + Sound System', description: 'Professional DJ, premium speakers, 6-hour set', price: 60000, priceUnit: 'per_event' },
        { name: 'DJ + Dhol + LED Setup', description: 'Full package with live dhol player and LED DJ console', price: 120000, priceUnit: 'per_event' },
        { name: 'Sangeet Night Package', description: 'DJ + karaoke + live music + lighting for sangeet function', price: 150000, priceUnit: 'per_event' },
      ],
      portfolio: [
        { title: 'Baraat — The Grand Entry', imageUrl: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&q=80', eventType: 'Wedding', location: 'Chandigarh' },
        { title: 'Sangeet Dance Night', imageUrl: 'https://images.unsplash.com/photo-1429962714451-bb934ecdc4ec?w=800&q=80', eventType: 'Sangeet', location: 'Amritsar' },
      ],
    },
    {
      userId: partnerUsers['planner@demo.com'],
      businessName: 'Dream Day Planners',
      category: 'PLANNING',
      description:
        'Full-service wedding planning and coordination for discerning couples. From initial concept and vendor sourcing to day-of coordination, our team of 10 dedicated planners handles every detail so you can fully enjoy your big day. We have successfully planned 400+ weddings across India and internationally.',
      location: 'Hyderabad, Telangana',
      priceRange: '₹2,00,000 – ₹10,00,000',
      coverImage: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=1200&q=80',
      verified: true,
      featured: true,
      yearsExp: 10,
      eventsCount: 420,
      rating: 4.8,
      reviewCount: 1,
      tags: ['Full-service', 'Destination weddings', 'Budget management', 'Coordination'],
      services: [
        { name: 'Full Wedding Planning', description: 'End-to-end planning from engagement to honeymoon', price: 500000, priceUnit: 'per_event' },
        { name: 'Partial Planning', description: 'Vendor sourcing, timeline, and day-of coordination', price: 200000, priceUnit: 'per_event' },
        { name: 'Day-of Coordination', description: 'Dedicated coordinator on your wedding day', price: 80000, priceUnit: 'per_event' },
      ],
      portfolio: [
        { title: 'Destination Wedding — Udaipur', imageUrl: 'https://images.unsplash.com/photo-1568702846914-96b305d2aaeb?w=800&q=80', eventType: 'Wedding', location: 'Udaipur, Rajasthan' },
        { title: 'Three-day Celebration', imageUrl: 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=800&q=80', eventType: 'Wedding', location: 'Goa' },
      ],
    },
    {
      userId: partnerUsers['beauty@demo.com'],
      businessName: 'Glam Studio by Neha',
      category: 'BEAUTY',
      description:
        'Luxury bridal makeup and styling services by Neha Kapoor and her team of certified artists. Specialising in South Asian bridal looks — from traditional to contemporary. We use only premium international brands and offer airbrush makeup, hair styling, saree draping, and complete pre-bridal treatments.',
      location: 'Chennai, Tamil Nadu',
      priceRange: '₹25,000 – ₹1,50,000',
      coverImage: 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=1200&q=80',
      verified: false,
      featured: false,
      yearsExp: 7,
      eventsCount: 280,
      rating: 4.7,
      reviewCount: 1,
      tags: ['Bridal makeup', 'Airbrush', 'Hair styling', 'Saree draping', 'HD makeup'],
      services: [
        { name: 'Bridal Makeup & Hair', description: 'Full bridal glam — makeup, hairstyle, accessories, touchups', price: 50000, priceUnit: 'per_event' },
        { name: 'Bridesmaid Package', description: 'Makeup and hair for up to 4 bridesmaids', price: 40000, priceUnit: 'per_event' },
        { name: 'Pre-Bridal Packages', description: 'Facial, waxing, D-tan — 3 sessions over 1 month', price: 15000, priceUnit: 'per_event' },
      ],
      portfolio: [
        { title: 'South Indian Bridal Look', imageUrl: 'https://images.unsplash.com/photo-1522338242992-e1a54906a8da?w=800&q=80', eventType: 'Wedding', location: 'Chennai' },
        { title: 'Contemporary Fusion Bridal', imageUrl: 'https://images.unsplash.com/photo-1594744803329-e58b31de8bf5?w=800&q=80', eventType: 'Wedding', location: 'Bangalore' },
      ],
    },
    {
      userId: partnerUsers['entertainment@demo.com'],
      businessName: 'StarShow Entertainment',
      category: 'ENTERTAINMENT',
      description:
        'India\'s premier wedding entertainment company. We provide celebrity anchors, stand-up comedians, folk dancers, fire performers, acrobats, and customised entertainment programs for weddings. Our talent roster includes 200+ artists and we have performed at weddings for some of India\'s most prominent families.',
      location: 'Kolkata, West Bengal',
      priceRange: '₹50,000 – ₹5,00,000',
      coverImage: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=1200&q=80',
      verified: true,
      featured: false,
      yearsExp: 11,
      eventsCount: 350,
      rating: 4.5,
      reviewCount: 0,
      tags: ['Anchor', 'Folk dance', 'Stand-up', 'Fire show', 'Acrobats'],
      services: [
        { name: 'Celebrity Anchor', description: 'Professional anchor for full wedding day / reception', price: 75000, priceUnit: 'per_event' },
        { name: 'Folk Dance Troupe', description: 'Rajasthani / Punjabi / Garba dance group, 45-min show', price: 60000, priceUnit: 'per_event' },
        { name: 'Fire & Acrobat Show', description: 'Spectacular fire + acrobatics stage show, 30 min', price: 80000, priceUnit: 'per_event' },
      ],
      portfolio: [
        { title: 'Spectacular Sangeet Show', imageUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800&q=80', eventType: 'Sangeet', location: 'Kolkata' },
      ],
    },
  ]

  for (const pd of partnersData) {
    const { tags, services, portfolio, ...profileData } = pd

    const existing = await prisma.partnerProfile.findUnique({ where: { userId: profileData.userId } })
    let partner
    if (existing) {
      partner = existing
    } else {
      partner = await prisma.partnerProfile.create({ data: profileData })
    }

    // Tags
    await prisma.partnerTag.deleteMany({ where: { partnerId: partner.id } })
    if (tags.length > 0) {
      await prisma.partnerTag.createMany({ data: tags.map(tag => ({ partnerId: partner.id, tag })) })
    }

    // Services
    await prisma.service.deleteMany({ where: { partnerId: partner.id } })
    if (services.length > 0) {
      await prisma.service.createMany({ data: services.map(s => ({ partnerId: partner.id, ...s })) })
    }

    // Portfolio posts
    await prisma.portfolioPost.deleteMany({ where: { partnerId: partner.id } })
    if (portfolio.length > 0) {
      await prisma.portfolioPost.createMany({
        data: portfolio.map(p => ({
          partnerId: partner.id,
          title: p.title,
          imageUrl: p.imageUrl,
          eventType: p.eventType || null,
          location: p.location || null,
          description: (p as { description?: string }).description || null,
        })),
      })
    }
  }

  // ── Reviews ────────────────────────────────────────────────────────────────
  const photo = await prisma.partnerProfile.findFirst({ where: { category: 'PHOTOGRAPHY' } })
  const venue = await prisma.partnerProfile.findFirst({ where: { category: 'VENUE' } })
  const decor = await prisma.partnerProfile.findFirst({ where: { category: 'DECORATION' } })

  const reviewsData = [
    { customerId: customer.id,  partnerId: photo!.id, rating: 5, comment: 'Absolutely phenomenal! Rajesh and his team captured every single precious moment of our wedding. The photos are so stunning we keep looking at them every day. Highly recommend Royal Frames to any couple!', eventType: 'Wedding' },
    { customerId: customer2.id, partnerId: photo!.id, rating: 5, comment: 'Best investment we made for our wedding. The candid shots are magical. The team was professional, unobtrusive, and the delivery was super fast. 5 stars without hesitation.', eventType: 'Wedding' },
    { customerId: customer3.id, partnerId: photo!.id, rating: 5, comment: 'Booked for our pre-wedding shoot and the main wedding. Both times exceeded our expectations. The drone shots are breathtaking!', eventType: 'Pre-wedding' },
    { customerId: customer.id,  partnerId: venue!.id, rating: 5, comment: 'Anand Palace is truly magical. The staff were attentive, the venue looked gorgeous, and our 1000-guest wedding went off without a single hitch. Worth every rupee.', eventType: 'Wedding' },
    { customerId: customer2.id, partnerId: venue!.id, rating: 4, comment: 'Beautiful venue with a helpful coordinator. The only minor issue was parking space for a large event. But the actual hall and lawns are stunning. Would recommend!', eventType: 'Reception' },
    { customerId: customer3.id, partnerId: decor!.id, rating: 5, comment: 'Bloom Décor transformed our venue into a literal fairy-tale. The floral setup was beyond anything we imagined. Our guests kept complimenting the décor throughout the evening. Truly world-class!', eventType: 'Wedding' },
    { customerId: customer.id,  partnerId: decor!.id, rating: 5, comment: 'Hired Bloom for our mehendi and wedding décor. Both were absolutely stunning. The team is creative, punctual, and delivers exactly what they promise. Highly recommended!', eventType: 'Mehendi' },
  ]

  for (const r of reviewsData) {
    const exists = await prisma.review.findFirst({
      where: { customerId: r.customerId, partnerId: r.partnerId, eventType: r.eventType },
    })
    if (!exists) {
      await prisma.review.create({ data: r })
    }
  }

  // Recalculate ratings
  for (const partnerId of [photo!.id, venue!.id, decor!.id]) {
    const agg = await prisma.review.aggregate({
      where: { partnerId },
      _avg: { rating: true },
      _count: { rating: true },
    })
    await prisma.partnerProfile.update({
      where: { id: partnerId },
      data: { rating: agg._avg.rating ?? 0, reviewCount: agg._count.rating },
    })
  }

  // ── Sample quote request ───────────────────────────────────────────────────
  const existingQuote = await prisma.quoteRequest.findFirst({ where: { customerId: customer.id } })
  if (!existingQuote && photo) {
    await prisma.quoteRequest.create({
      data: {
        customerId: customer.id,
        partnerId: photo.id,
        eventType: 'Wedding',
        eventDate: new Date('2025-02-14'),
        guestCount: 300,
        location: 'Mumbai, Maharashtra',
        message: 'Hi! We are planning a grand wedding in February 2025 with around 300 guests. We would love full wedding coverage including 2 photographers and a highlight reel. Can you please share your packages and availability?',
        budget: 200000,
        status: 'RESPONDED',
        response: 'Thank you so much for reaching out! February 14th sounds like a perfect date. We have availability and would love to be part of your special day. Our Royal Package (₹1.5L) includes 2 senior photographers, a dedicated videographer, and a 4-min highlight film. Would you like to schedule a call to discuss further?',
        quotedPrice: 150000,
      },
    })
  }

  console.log('✅ Seeding complete!')
  console.log('\n📋 Demo accounts:')
  console.log('  Customer : customer@demo.com  / demo1234')
  console.log('  Partner  : partner@demo.com   / demo1234')
  console.log('\n🚀 Run: npm run dev')
}

main()
  .catch(e => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())
