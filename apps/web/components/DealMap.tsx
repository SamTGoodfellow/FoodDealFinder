'use client'

import { useEffect, useRef } from 'react'
import type { Deal } from '@fdf/shared'
import { VIBES } from '@fdf/shared'

interface Props {
  deals: Deal[]
  center: { lat: number; lng: number }
  highlightedDealId?: string
  onDealClick?: (deal: Deal) => void
}

export function DealMap({ deals, center, highlightedDealId, onDealClick }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<any>(null)
  const markersRef = useRef<any[]>([])

  useEffect(() => {
    // Leaflet must be loaded client-side
    let L: any
    let isMounted = true

    async function init() {
      L = (await import('leaflet')).default

      // Fix Leaflet default icon path issue in Next.js
      delete (L.Icon.Default.prototype as any)._getIconUrl
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
        iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
        shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
      })

      if (!containerRef.current || mapRef.current || !isMounted) return

      mapRef.current = L.map(containerRef.current).setView([center.lat, center.lng], 14)

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19,
      }).addTo(mapRef.current)
    }

    init()
    return () => { isMounted = false }
  }, [])

  // Update markers when deals change
  useEffect(() => {
    if (!mapRef.current) return

    import('leaflet').then(({ default: L }) => {
      markersRef.current.forEach(m => m.remove())
      markersRef.current = []

      deals.forEach(deal => {
        if (!deal.venue) return
        const { lat, lng } = deal.venue
        const isHighlighted = deal.id === highlightedDealId

        const icon = L.divIcon({
          className: '',
          html: `<div style="
            background: ${isHighlighted ? '#ea580c' : '#f97316'};
            color: white;
            border-radius: 50%;
            width: 28px;
            height: 28px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 14px;
            border: 2px solid white;
            box-shadow: 0 2px 4px rgba(0,0,0,0.3);
          ">${deal.vibes[0] ? VIBES[deal.vibes[0]].emoji : '🍽️'}</div>`,
          iconSize: [28, 28],
          iconAnchor: [14, 14],
        })

        const marker = L.marker([lat, lng], { icon })
          .addTo(mapRef.current)
          .bindPopup(`
            <strong>${deal.title}</strong><br>
            ${deal.venue?.name ?? ''}<br>
            <small>${deal.venue?.postcode ?? ''}</small>
          `)

        if (onDealClick) {
          marker.on('click', () => onDealClick(deal))
        }

        markersRef.current.push(marker)
      })
    })
  }, [deals, highlightedDealId, onDealClick])

  return (
    <div ref={containerRef} className="w-full h-full rounded-xl overflow-hidden" />
  )
}
