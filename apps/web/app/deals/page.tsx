'use client'

import { useEffect, useState, useCallback } from 'react'
import { useSearchParams } from 'next/navigation'
import type { Deal } from '@fdf/shared'
import { DealCard } from '@/components/DealCard'
import { DealMap } from '@/components/DealMap'

type View = 'list' | 'map'

export default function DealsPage() {
  const searchParams = useSearchParams()
  const [deals, setDeals] = useState<Deal[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [view, setView] = useState<View>('list')
  const [highlightedId, setHighlightedId] = useState<string | undefined>()

  const lat = searchParams.get('lat')
  const lng = searchParams.get('lng')
  const vibes = searchParams.get('vibes')
  const days = searchParams.get('days')
  const mealPeriods = searchParams.get('mealPeriods')

  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001'

  const fetchDeals = useCallback(async () => {
    if (!lat || !lng) return
    setLoading(true)
    setError(null)
    try {
      const params = new URLSearchParams({ lat, lng })
      if (vibes) params.set('vibes', vibes)
      if (days) params.set('days', days)
      if (mealPeriods) params.set('mealPeriods', mealPeriods)

      const res = await fetch(`${apiUrl}/api/deals?${params}`)
      if (!res.ok) throw new Error('Failed to fetch deals')
      const data = await res.json()
      setDeals(data.deals)
      setTotal(data.total)
    } catch (err) {
      setError('Could not load deals. Please try again.')
    } finally {
      setLoading(false)
    }
  }, [lat, lng, vibes, days, mealPeriods, apiUrl])

  useEffect(() => { fetchDeals() }, [fetchDeals])

  if (!lat || !lng) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <p className="text-gray-500">No location set. <a href="/" className="text-brand-600 underline">Go back to search.</a></p>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-[calc(100vh-3.5rem)]">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 bg-white">
        <p className="text-sm text-gray-500">
          {loading ? 'Searching…' : error ? error : `${total} deal${total !== 1 ? 's' : ''} found`}
        </p>
        <div className="flex bg-gray-100 rounded-lg p-1 gap-1">
          {(['list', 'map'] as View[]).map(v => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={`px-3 py-1 text-sm font-medium rounded-md transition-colors capitalize ${
                view === v ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* List panel */}
        <div
          className={`flex flex-col overflow-y-auto bg-gray-50 ${
            view === 'list' ? 'w-full' : 'hidden lg:flex lg:w-96'
          }`}
        >
          {loading && (
            <div className="flex-1 flex items-center justify-center text-gray-400">
              Loading deals…
            </div>
          )}
          {!loading && deals.length === 0 && (
            <div className="flex-1 flex items-center justify-center text-center px-8">
              <div>
                <p className="text-2xl mb-2">🍽️</p>
                <p className="text-gray-500">No deals found nearby. Try expanding your search or changing filters.</p>
              </div>
            </div>
          )}
          {!loading && deals.length > 0 && (
            <div className="p-3 space-y-2">
              {deals.map(deal => (
                <DealCard
                  key={deal.id}
                  deal={deal}
                  isHighlighted={highlightedId === deal.id}
                  onClick={() => {
                    setHighlightedId(deal.id)
                    setView('map')
                  }}
                />
              ))}
            </div>
          )}
        </div>

        {/* Map panel */}
        <div className={`flex-1 ${view === 'map' ? 'block' : 'hidden lg:block'}`}>
          <div className="h-full p-2">
            <DealMap
              deals={deals}
              center={{ lat: parseFloat(lat), lng: parseFloat(lng) }}
              highlightedDealId={highlightedId}
              onDealClick={deal => {
                setHighlightedId(deal.id)
                setView('list')
              }}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
