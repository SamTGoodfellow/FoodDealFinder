'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { VIBES, MEAL_PERIODS, DAYS_OF_WEEK, type Vibe, type MealPeriod, type DayOfWeek } from '@fdf/shared'

export function SearchForm() {
  const router = useRouter()
  const [postcode, setPostcode] = useState('')
  const [selectedVibes, setSelectedVibes] = useState<Vibe[]>([])
  const [selectedDays, setSelectedDays] = useState<DayOfWeek[]>([])
  const [selectedPeriods, setSelectedPeriods] = useState<MealPeriod[]>([])
  const [locating, setLocating] = useState(false)

  function toggleItem<T>(arr: T[], item: T): T[] {
    return arr.includes(item) ? arr.filter(x => x !== item) : [...arr, item]
  }

  function useCurrentLocation() {
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false)
        const params = buildParams(pos.coords.latitude, pos.coords.longitude)
        router.push(`/deals?${params}`)
      },
      () => {
        setLocating(false)
        alert('Could not get your location. Please enter a postcode.')
      }
    )
  }

  function buildParams(lat?: number, lng?: number, pc?: string) {
    const p = new URLSearchParams()
    if (lat !== undefined) p.set('lat', lat.toString())
    if (lng !== undefined) p.set('lng', lng.toString())
    if (pc) p.set('postcode', pc)
    if (selectedVibes.length) p.set('vibes', selectedVibes.join(','))
    if (selectedDays.length) p.set('days', selectedDays.join(','))
    if (selectedPeriods.length) p.set('mealPeriods', selectedPeriods.join(','))
    return p.toString()
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!postcode.trim()) return

    // Geocode the UK postcode via postcodes.io (free, no key needed)
    try {
      const res = await fetch(`https://api.postcodes.io/postcodes/${encodeURIComponent(postcode.trim())}`)
      const data = await res.json()
      if (data.result) {
        const { latitude, longitude } = data.result
        router.push(`/deals?${buildParams(latitude, longitude)}`)
      } else {
        alert('Postcode not found. Please try again.')
      }
    } catch {
      alert('Could not look up postcode. Please try again.')
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 text-left">
      {/* Location row */}
      <div className="flex gap-2">
        <input
          type="text"
          placeholder="Enter postcode (e.g. EC1A 1BB)"
          value={postcode}
          onChange={e => setPostcode(e.target.value)}
          className="flex-1 px-4 py-3 rounded-xl text-gray-900 text-base focus:outline-none focus:ring-2 focus:ring-brand-300"
        />
        <button
          type="button"
          onClick={useCurrentLocation}
          disabled={locating}
          className="px-4 py-3 bg-white/20 hover:bg-white/30 text-white rounded-xl transition-colors text-sm whitespace-nowrap disabled:opacity-50"
        >
          {locating ? 'Locating…' : 'Use my location'}
        </button>
      </div>

      {/* Vibes */}
      <div>
        <p className="text-sm text-brand-100 mb-2 font-medium">Vibe (optional)</p>
        <div className="flex flex-wrap gap-2">
          {(Object.entries(VIBES) as [Vibe, { label: string; emoji: string }][]).map(([key, { label, emoji }]) => (
            <button
              key={key}
              type="button"
              onClick={() => setSelectedVibes(v => toggleItem(v, key))}
              className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                selectedVibes.includes(key)
                  ? 'bg-white text-brand-600'
                  : 'bg-white/20 text-white hover:bg-white/30'
              }`}
            >
              {emoji} {label}
            </button>
          ))}
        </div>
      </div>

      {/* Day + Meal Period row */}
      <div className="flex flex-wrap gap-4">
        <div>
          <p className="text-sm text-brand-100 mb-2 font-medium">Day (optional)</p>
          <div className="flex flex-wrap gap-2">
            {(Object.entries(DAYS_OF_WEEK) as [DayOfWeek, { short: string }][]).map(([key, { short }]) => (
              <button
                key={key}
                type="button"
                onClick={() => setSelectedDays(d => toggleItem(d, key))}
                className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                  selectedDays.includes(key)
                    ? 'bg-white text-brand-600'
                    : 'bg-white/20 text-white hover:bg-white/30'
                }`}
              >
                {short}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="text-sm text-brand-100 mb-2 font-medium">Meal period (optional)</p>
          <div className="flex flex-wrap gap-2">
            {(Object.entries(MEAL_PERIODS) as [MealPeriod, { label: string }][]).map(([key, { label }]) => (
              <button
                key={key}
                type="button"
                onClick={() => setSelectedPeriods(p => toggleItem(p, key))}
                className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                  selectedPeriods.includes(key)
                    ? 'bg-white text-brand-600'
                    : 'bg-white/20 text-white hover:bg-white/30'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <button
        type="submit"
        className="w-full py-3 bg-white text-brand-600 font-bold rounded-xl hover:bg-brand-50 transition-colors text-base"
      >
        Find Deals
      </button>
    </form>
  )
}
