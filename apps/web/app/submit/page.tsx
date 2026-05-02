'use client'

import { useState } from 'react'
import { VIBES, MEAL_PERIODS, DAYS_OF_WEEK, DEAL_TYPES, type Vibe, type MealPeriod, type DayOfWeek, type DealType } from '@fdf/shared'

type Status = 'idle' | 'submitting' | 'success' | 'error'

export default function SubmitPage() {
  const [status, setStatus] = useState<Status>('idle')
  const [selectedVibes, setSelectedVibes] = useState<Vibe[]>([])
  const [selectedDays, setSelectedDays] = useState<DayOfWeek[]>([])
  const [selectedPeriods, setSelectedPeriods] = useState<MealPeriod[]>([])
  const [dealType, setDealType] = useState<DealType | ''>('')

  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001'

  function toggle<T>(setter: React.Dispatch<React.SetStateAction<T[]>>, item: T) {
    setter(prev => prev.includes(item) ? prev.filter(x => x !== item) : [...prev, item])
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setStatus('submitting')

    const form = new FormData(e.currentTarget)
    const body: any = {
      venueName: form.get('venueName'),
      venuePostcode: form.get('venuePostcode'),
      venueAddress: form.get('venueAddress'),
      dealTitle: form.get('dealTitle'),
      dealDescription: form.get('dealDescription'),
      submitterName: form.get('submitterName'),
      submitterEmail: form.get('submitterEmail'),
      vibes: selectedVibes,
      validDays: selectedDays,
      mealPeriods: selectedPeriods,
    }

    if (dealType) body.dealType = dealType
    const discountValue = form.get('discountValue')
    if (discountValue) body.discountValue = parseFloat(discountValue as string)
    const startTime = form.get('startTime')
    if (startTime) body.startTime = startTime
    const endTime = form.get('endTime')
    if (endTime) body.endTime = endTime

    try {
      const res = await fetch(`${apiUrl}/api/submissions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.message ?? 'Submission failed')
      }

      setStatus('success')
    } catch (err: any) {
      console.error(err)
      setStatus('error')
    }
  }

  if (status === 'success') {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <p className="text-5xl mb-4">🎉</p>
        <h1 className="text-2xl font-bold mb-2">Thanks for the tip!</h1>
        <p className="text-gray-500 mb-6">Your deal submission is in our moderation queue and will be live shortly once verified.</p>
        <a href="/" className="text-brand-600 underline">Find more deals</a>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-2">Submit a deal</h1>
      <p className="text-gray-500 mb-8">Know of a deal that&apos;s not listed? Share it with the community.</p>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Venue */}
        <fieldset className="space-y-4">
          <legend className="font-semibold text-lg">Venue details</legend>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Venue name *</label>
            <input name="venueName" required className={inputCls} placeholder="e.g. The Red Lion" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Postcode *</label>
              <input name="venuePostcode" required className={inputCls} placeholder="e.g. SW1A 1AA" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Street address</label>
              <input name="venueAddress" className={inputCls} placeholder="Optional" />
            </div>
          </div>
        </fieldset>

        {/* Deal */}
        <fieldset className="space-y-4">
          <legend className="font-semibold text-lg">Deal details</legend>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Deal title *</label>
            <input name="dealTitle" required className={inputCls} placeholder="e.g. 2 courses for £15 every Tuesday" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea name="dealDescription" rows={3} className={inputCls} placeholder="Any extra info about the deal…" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Deal type</label>
              <select
                className={inputCls}
                value={dealType}
                onChange={e => setDealType(e.target.value as DealType | '')}
              >
                <option value="">Select…</option>
                {(Object.entries(DEAL_TYPES) as [DealType, { label: string }][]).map(([key, { label }]) => (
                  <option key={key} value={key}>{label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Discount value</label>
              <input name="discountValue" type="number" min="0" step="0.01" className={inputCls} placeholder="e.g. 25 (for 25%)" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Start time</label>
              <input name="startTime" type="time" className={inputCls} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">End time</label>
              <input name="endTime" type="time" className={inputCls} />
            </div>
          </div>
        </fieldset>

        {/* Vibes */}
        <fieldset>
          <legend className="font-semibold text-lg mb-3">Vibe</legend>
          <div className="flex flex-wrap gap-2">
            {(Object.entries(VIBES) as [Vibe, { label: string; emoji: string }][]).map(([key, { label, emoji }]) => (
              <button
                key={key}
                type="button"
                onClick={() => toggle(setSelectedVibes, key)}
                className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-colors ${
                  selectedVibes.includes(key)
                    ? 'bg-brand-500 text-white border-brand-500'
                    : 'bg-white text-gray-700 border-gray-300 hover:border-brand-400'
                }`}
              >
                {emoji} {label}
              </button>
            ))}
          </div>
        </fieldset>

        {/* Days */}
        <fieldset>
          <legend className="font-semibold text-lg mb-3">Valid days</legend>
          <div className="flex flex-wrap gap-2">
            {(Object.entries(DAYS_OF_WEEK) as [DayOfWeek, { short: string }][]).map(([key, { short }]) => (
              <button
                key={key}
                type="button"
                onClick={() => toggle(setSelectedDays, key)}
                className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-colors ${
                  selectedDays.includes(key)
                    ? 'bg-brand-500 text-white border-brand-500'
                    : 'bg-white text-gray-700 border-gray-300 hover:border-brand-400'
                }`}
              >
                {short}
              </button>
            ))}
          </div>
        </fieldset>

        {/* Meal periods */}
        <fieldset>
          <legend className="font-semibold text-lg mb-3">Meal period</legend>
          <div className="flex flex-wrap gap-2">
            {(Object.entries(MEAL_PERIODS) as [MealPeriod, { label: string }][]).map(([key, { label }]) => (
              <button
                key={key}
                type="button"
                onClick={() => toggle(setSelectedPeriods, key)}
                className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-colors ${
                  selectedPeriods.includes(key)
                    ? 'bg-brand-500 text-white border-brand-500'
                    : 'bg-white text-gray-700 border-gray-300 hover:border-brand-400'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </fieldset>

        {/* Submitter */}
        <fieldset className="space-y-4">
          <legend className="font-semibold text-lg">About you (optional)</legend>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
              <input name="submitterName" className={inputCls} placeholder="Your name" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input name="submitterEmail" type="email" className={inputCls} placeholder="your@email.com" />
            </div>
          </div>
        </fieldset>

        {status === 'error' && (
          <p className="text-red-600 text-sm">Something went wrong. Please try again.</p>
        )}

        <button
          type="submit"
          disabled={status === 'submitting'}
          className="w-full py-3 bg-brand-500 hover:bg-brand-600 text-white font-bold rounded-xl transition-colors disabled:opacity-50"
        >
          {status === 'submitting' ? 'Submitting…' : 'Submit deal'}
        </button>
      </form>
    </div>
  )
}

const inputCls = 'w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-400 text-sm'
