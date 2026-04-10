import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { format, formatDistanceToNow } from 'date-fns'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: Date | string): string {
  return format(new Date(date), 'dd MMM yyyy')
}

export function formatDateRelative(date: Date | string): string {
  return formatDistanceToNow(new Date(date), { addSuffix: true })
}

export function formatPrice(price: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(price)
}

export const SERVICE_CATEGORIES = [
  { value: 'VENUE',         label: 'Venues',            icon: '🏛️',  description: 'Banquet halls, resorts, gardens & more' },
  { value: 'CATERING',      label: 'Catering',          icon: '🍽️',  description: 'Multi-cuisine caterers & food stations' },
  { value: 'PHOTOGRAPHY',   label: 'Photography',       icon: '📸',  description: 'Photographers & videographers' },
  { value: 'DECORATION',    label: 'Decoration',        icon: '🌸',  description: 'Floral & theme decoration experts' },
  { value: 'MUSIC',         label: 'Music & DJ',        icon: '🎵',  description: 'DJs, bands, singers & sound systems' },
  { value: 'PLANNING',      label: 'Event Planning',    icon: '📋',  description: 'Full-service wedding planners' },
  { value: 'BEAUTY',        label: 'Beauty & Makeup',   icon: '💄',  description: 'Bridal makeup & styling artists' },
  { value: 'ENTERTAINMENT', label: 'Entertainment',     icon: '🎭',  description: 'Artists, performers & anchors' },
  { value: 'TRANSPORT',     label: 'Transport',         icon: '🚗',  description: 'Luxury cars & guest transportation' },
  { value: 'CLEANING',      label: 'Cleaning',          icon: '✨',  description: 'Pre & post event cleaning services' },
] as const

export type ServiceCategoryValue = typeof SERVICE_CATEGORIES[number]['value']

export function getCategoryLabel(value: string): string {
  return SERVICE_CATEGORIES.find(c => c.value === value)?.label ?? value
}

export function getCategoryIcon(value: string): string {
  return SERVICE_CATEGORIES.find(c => c.value === value)?.icon ?? '🎊'
}

export const QUOTE_STATUSES = {
  PENDING:   { label: 'Pending',    color: 'bg-amber-100 text-amber-800' },
  RESPONDED: { label: 'Responded',  color: 'bg-blue-100 text-blue-800' },
  ACCEPTED:  { label: 'Accepted',   color: 'bg-green-100 text-green-800' },
  REJECTED:  { label: 'Rejected',   color: 'bg-red-100 text-red-800' },
  COMPLETED: { label: 'Completed',  color: 'bg-gray-100 text-gray-800' },
} as const

export const EVENT_TYPES = [
  'Wedding',
  'Engagement',
  'Reception',
  'Mehendi',
  'Haldi',
  'Sangeet',
  'Baby Shower',
  'Birthday Party',
  'Anniversary',
  'Corporate Event',
  'Other',
]

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map(part => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

export function generateAvatarColor(name: string): string {
  const colors = [
    'bg-rose-500', 'bg-pink-500', 'bg-purple-500', 'bg-indigo-500',
    'bg-blue-500', 'bg-teal-500', 'bg-green-500', 'bg-amber-500',
  ]
  const index = name.charCodeAt(0) % colors.length
  return colors[index]
}
