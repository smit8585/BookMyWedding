export interface UserSession {
  userId: string
  email: string
  role: 'CUSTOMER' | 'PARTNER' | 'ADMIN'
  name: string
}

export interface PartnerCardData {
  id: string
  businessName: string
  category: string
  description: string
  location: string
  priceRange: string | null
  coverImage: string | null
  verified: boolean
  featured: boolean
  rating: number
  reviewCount: number
  eventsCount: number
  tags: { tag: string }[]
  user: { name: string; avatar: string | null; phone?: string | null; email?: string }
}

export interface PartnerFullData extends PartnerCardData {
  yearsExp: number | null
  website: string | null
  instagram: string | null
  services: ServiceData[]
  portfolio: PortfolioPostData[]
  reviews: ReviewData[]
}

export interface ServiceData {
  id: string
  name: string
  description: string
  price: number | null
  priceUnit: string | null
}

export interface PortfolioPostData {
  id: string
  title: string
  description: string | null
  imageUrl: string
  eventType: string | null
  eventDate: string | null
  location: string | null
  likes: number
  createdAt: string
}

export interface ReviewData {
  id: string
  rating: number
  comment: string
  eventType: string | null
  createdAt: string
  customer: {
    name: string
    avatar: string | null
  }
}

export interface QuoteRequestData {
  id: string
  eventType: string
  eventDate: string
  guestCount: number | null
  location: string
  message: string
  budget: number | null
  status: string
  response: string | null
  quotedPrice: number | null
  createdAt: string
  updatedAt: string
  customer?: {
    name: string
    email: string
    phone: string | null
    avatar: string | null
  }
  partner?: {
    id: string
    businessName: string
    category: string
    coverImage: string | null
    user: { name: string }
  }
}

export interface ApiResponse<T = unknown> {
  success: boolean
  data?: T
  error?: string
  message?: string
}
