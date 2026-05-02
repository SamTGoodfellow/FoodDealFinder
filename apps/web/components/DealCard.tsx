import type { Deal } from '@fdf/shared'
import { VIBES, DEAL_TYPES, DAYS_OF_WEEK } from '@fdf/shared'

interface Props {
  deal: Deal
  isHighlighted?: boolean
  onClick?: () => void
}

function formatDistance(m?: number) {
  if (!m) return null
  if (m < 1000) return `${Math.round(m)}m away`
  return `${(m / 1000).toFixed(1)}km away`
}

function formatDiscount(deal: Deal) {
  if (deal.dealType === 'percentage_off' && deal.discountValue) {
    return `${deal.discountValue}% off`
  }
  if (deal.dealType === 'fixed_price' && deal.discountValue) {
    return `£${deal.discountValue} set price`
  }
  if (deal.dealType === 'bogof') return 'Buy 1 Get 1 Free'
  if (deal.dealType === 'set_menu') return 'Set menu deal'
  if (deal.dealType === 'happy_hour') return 'Happy hour'
  return DEAL_TYPES[deal.dealType].label
}

export function DealCard({ deal, isHighlighted, onClick }: Props) {
  const distance = formatDistance(deal.distanceMeters)

  return (
    <button
      onClick={onClick}
      className={`w-full text-left p-4 rounded-xl border transition-all ${
        isHighlighted
          ? 'border-brand-500 bg-brand-50 shadow-md'
          : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-semibold text-gray-900 truncate">{deal.title}</p>
          {deal.venue && (
            <p className="text-sm text-gray-500 truncate">{deal.venue.name} · {deal.venue.city}</p>
          )}
        </div>
        <div className="shrink-0 text-right">
          <span className="inline-block bg-brand-100 text-brand-700 text-xs font-bold px-2 py-1 rounded-full">
            {formatDiscount(deal)}
          </span>
          {distance && <p className="text-xs text-gray-400 mt-1">{distance}</p>}
        </div>
      </div>

      {/* Vibes */}
      {deal.vibes.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-3">
          {deal.vibes.map(v => {
            const vibe = VIBES[v]
            return (
              <span key={v} className="text-xs px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full">
                {vibe.emoji} {vibe.label}
              </span>
            )
          })}
        </div>
      )}

      {/* Days + time */}
      <div className="flex flex-wrap gap-3 mt-2 text-xs text-gray-400">
        {deal.validDays.length > 0 && (
          <span>
            {deal.validDays.length === 7
              ? 'Every day'
              : deal.validDays.map(d => DAYS_OF_WEEK[d].short).join(', ')}
          </span>
        )}
        {deal.startTime && deal.endTime && (
          <span>{deal.startTime.slice(0, 5)} – {deal.endTime.slice(0, 5)}</span>
        )}
        {deal.isVerified && (
          <span className="text-green-600 font-medium">Verified</span>
        )}
      </div>
    </button>
  )
}
