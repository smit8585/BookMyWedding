'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import toast from 'react-hot-toast'
import { Heart, User, Building2, ArrowRight, Check } from 'lucide-react'
import Button from '@/components/ui/Button'
import { Input, Textarea, Select } from '@/components/ui/Input'
import { SERVICE_CATEGORIES } from '@/lib/utils'
import { cn } from '@/lib/utils'

type Step = 'role' | 'details'

export default function RegisterPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const roleParam = searchParams.get('role')

  const [step, setStep] = useState<Step>(roleParam ? 'details' : 'role')
  const [role, setRole] = useState<'CUSTOMER' | 'PARTNER'>(roleParam === 'partner' ? 'PARTNER' : 'CUSTOMER')
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const [form, setForm] = useState({
    name: '', email: '', password: '', confirmPassword: '',
    // Partner fields
    businessName: '', category: '', location: '', description: '',
  })

  const handleRoleSelect = (r: 'CUSTOMER' | 'PARTNER') => {
    setRole(r)
    setStep('details')
  }

  const validate = () => {
    const e: Record<string, string> = {}
    if (!form.name.trim()) e.name = 'Name is required'
    if (!form.email) e.email = 'Email is required'
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Enter a valid email'
    if (!form.password) e.password = 'Password is required'
    else if (form.password.length < 6) e.password = 'Password must be at least 6 characters'
    if (form.password !== form.confirmPassword) e.confirmPassword = 'Passwords do not match'
    if (role === 'PARTNER') {
      if (!form.businessName.trim()) e.businessName = 'Business name is required'
      if (!form.category) e.category = 'Select a service category'
      if (!form.location.trim()) e.location = 'Location is required'
      if (!form.description.trim() || form.description.length < 30) e.description = 'Write at least 30 characters'
    }
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return

    setLoading(true)
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, role }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)

      toast.success('Account created successfully!')
      router.push(role === 'PARTNER' ? '/partner/dashboard' : '/dashboard')
      router.refresh()
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  const categoryOptions = [
    { value: '', label: 'Select category...' },
    ...SERVICE_CATEGORIES.map(c => ({ value: c.value, label: `${c.icon} ${c.label}` })),
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-50 via-white to-rose-50 flex items-center justify-center p-4 py-12">
      <div className="w-full max-w-lg">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-6">
            <div className="w-10 h-10 rounded-full bg-brand-600 flex items-center justify-center">
              <Heart className="w-5 h-5 text-white" fill="white" />
            </div>
            <span className="font-serif font-bold text-2xl text-gray-900">BookMyWedding</span>
          </Link>
          <h1 className="text-3xl font-serif font-bold text-gray-900 mb-2">
            {step === 'role' ? 'Join BookMyWedding' : `Create ${role === 'PARTNER' ? 'Partner' : 'Customer'} Account`}
          </h1>
          <p className="text-gray-500">
            {step === 'role' ? 'Tell us who you are' : 'Fill in your details to get started'}
          </p>
        </div>

        <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-8">
          {/* Step: Role selection */}
          {step === 'role' && (
            <div className="space-y-4">
              <button
                onClick={() => handleRoleSelect('CUSTOMER')}
                className="w-full group flex items-center gap-4 p-5 border-2 border-gray-200 hover:border-brand-500 hover:bg-brand-50 rounded-2xl transition-all text-left"
              >
                <div className="w-12 h-12 rounded-xl bg-brand-100 group-hover:bg-brand-200 flex items-center justify-center transition-colors flex-shrink-0">
                  <User className="w-6 h-6 text-brand-600" />
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-gray-900 text-lg">I'm Planning a Wedding</p>
                  <p className="text-gray-500 text-sm">Browse vendors, compare quotes, book services</p>
                </div>
                <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-brand-600 transition-colors" />
              </button>

              <button
                onClick={() => handleRoleSelect('PARTNER')}
                className="w-full group flex items-center gap-4 p-5 border-2 border-gray-200 hover:border-brand-500 hover:bg-brand-50 rounded-2xl transition-all text-left"
              >
                <div className="w-12 h-12 rounded-xl bg-amber-100 group-hover:bg-amber-200 flex items-center justify-center transition-colors flex-shrink-0">
                  <Building2 className="w-6 h-6 text-amber-600" />
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-gray-900 text-lg">I'm a Service Provider</p>
                  <p className="text-gray-500 text-sm">List your services, showcase work, get clients</p>
                </div>
                <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-brand-600 transition-colors" />
              </button>
            </div>
          )}

          {/* Step: Details form */}
          {step === 'details' && (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Role indicator */}
              <div className={cn(
                'flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium mb-2',
                role === 'PARTNER' ? 'bg-amber-50 text-amber-700' : 'bg-brand-50 text-brand-700'
              )}>
                {role === 'PARTNER' ? <Building2 className="w-4 h-4" /> : <User className="w-4 h-4" />}
                {role === 'PARTNER' ? 'Partner Account' : 'Customer Account'}
                <button
                  type="button"
                  onClick={() => setStep('role')}
                  className="ml-auto text-xs underline opacity-70 hover:opacity-100"
                >
                  Change
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <Input
                    label="Full Name"
                    placeholder="Your full name"
                    value={form.name}
                    onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                    error={errors.name}
                    required
                  />
                </div>
                <div className="col-span-2">
                  <Input
                    label="Email Address"
                    type="email"
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                    error={errors.email}
                    required
                  />
                </div>
                <Input
                  label="Password"
                  type="password"
                  placeholder="Min. 6 characters"
                  value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  error={errors.password}
                  required
                />
                <Input
                  label="Confirm Password"
                  type="password"
                  placeholder="Repeat password"
                  value={form.confirmPassword}
                  onChange={e => setForm(f => ({ ...f, confirmPassword: e.target.value }))}
                  error={errors.confirmPassword}
                  required
                />
              </div>

              {/* Partner-specific fields */}
              {role === 'PARTNER' && (
                <div className="space-y-4 pt-2 border-t border-gray-100">
                  <p className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Business Details</p>
                  <Input
                    label="Business Name"
                    placeholder="Your business / brand name"
                    value={form.businessName}
                    onChange={e => setForm(f => ({ ...f, businessName: e.target.value }))}
                    error={errors.businessName}
                    required
                  />
                  <Select
                    label="Service Category"
                    options={categoryOptions}
                    value={form.category}
                    onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                    error={errors.category}
                    required
                  />
                  <Input
                    label="City / Location"
                    placeholder="e.g. Mumbai, Maharashtra"
                    value={form.location}
                    onChange={e => setForm(f => ({ ...f, location: e.target.value }))}
                    error={errors.location}
                    required
                  />
                  <Textarea
                    label="Business Description"
                    placeholder="Describe your services, experience, and what makes you special..."
                    value={form.description}
                    onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                    error={errors.description}
                    rows={3}
                    required
                  />
                </div>
              )}

              <Button type="submit" loading={loading} className="w-full" size="lg" icon={<Check className="w-4 h-4" />}>
                Create Account
              </Button>
            </form>
          )}

          <div className="mt-5 pt-4 border-t border-gray-100 text-center">
            <p className="text-gray-600 text-sm">
              Already have an account?{' '}
              <Link href="/login" className="text-brand-600 font-semibold hover:text-brand-700">Sign in</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
