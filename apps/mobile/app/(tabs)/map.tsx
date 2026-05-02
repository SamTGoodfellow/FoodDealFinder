import { useState, useEffect } from 'react'
import { View, Text, StyleSheet, ActivityIndicator, Alert } from 'react-native'
import MapView, { Marker, Callout, Region } from 'react-native-maps'
import * as Location from 'expo-location'
import type { Deal } from '@fdf/shared'
import { VIBES } from '@fdf/shared'

const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3001'

const UK_CENTER: Region = {
  latitude: 52.5,
  longitude: -1.5,
  latitudeDelta: 5,
  longitudeDelta: 5,
}

export default function MapScreen() {
  const [region, setRegion] = useState<Region>(UK_CENTER)
  const [deals, setDeals] = useState<Deal[]>([])
  const [loading, setLoading] = useState(false)
  const [hasLocation, setHasLocation] = useState(false)

  useEffect(() => {
    async function init() {
      const { status } = await Location.requestForegroundPermissionsAsync()
      if (status !== 'granted') return

      const loc = await Location.getCurrentPositionAsync({})
      const { latitude, longitude } = loc.coords

      const r: Region = { latitude, longitude, latitudeDelta: 0.05, longitudeDelta: 0.05 }
      setRegion(r)
      setHasLocation(true)
      fetchDeals(latitude, longitude)
    }
    init()
  }, [])

  async function fetchDeals(lat: number, lng: number) {
    setLoading(true)
    try {
      const res = await fetch(`${API_URL}/api/deals?lat=${lat}&lng=${lng}&radiusKm=5`)
      const data = await res.json()
      setDeals(data.deals)
    } catch {
      Alert.alert('Error', 'Could not load deals.')
    } finally {
      setLoading(false)
    }
  }

  function onRegionChangeComplete(r: Region) {
    setRegion(r)
    if (r.latitudeDelta < 0.2) {
      fetchDeals(r.latitude, r.longitude)
    }
  }

  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        region={region}
        onRegionChangeComplete={onRegionChangeComplete}
        showsUserLocation
      >
        {deals.map(deal => {
          if (!deal.venue) return null
          const emoji = deal.vibes[0] ? VIBES[deal.vibes[0]].emoji : '🍽️'
          return (
            <Marker
              key={deal.id}
              coordinate={{ latitude: deal.venue.lat, longitude: deal.venue.lng }}
              title={deal.title}
              description={deal.venue.name}
            >
              <View style={styles.markerBubble}>
                <Text style={styles.markerEmoji}>{emoji}</Text>
              </View>
              <Callout>
                <View style={styles.callout}>
                  <Text style={styles.calloutTitle}>{deal.title}</Text>
                  <Text style={styles.calloutVenue}>{deal.venue.name}</Text>
                  <Text style={styles.calloutPostcode}>{deal.venue.postcode}</Text>
                </View>
              </Callout>
            </Marker>
          )
        })}
      </MapView>

      {loading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator color="#f97316" />
        </View>
      )}

      {!hasLocation && (
        <View style={styles.banner}>
          <Text style={styles.bannerText}>Enable location to see deals near you</Text>
        </View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1 },
  markerBubble: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: '#f97316', alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: '#fff',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.3, shadowRadius: 3,
    elevation: 4,
  },
  markerEmoji: { fontSize: 18 },
  callout: { width: 200, padding: 8 },
  calloutTitle: { fontWeight: '700', fontSize: 14, marginBottom: 2 },
  calloutVenue: { fontSize: 13, color: '#4b5563' },
  calloutPostcode: { fontSize: 12, color: '#9ca3af' },
  loadingOverlay: { position: 'absolute', top: 16, right: 16, backgroundColor: '#fff', padding: 8, borderRadius: 8, shadowOpacity: 0.15, shadowRadius: 4, elevation: 3 },
  banner: { position: 'absolute', bottom: 24, left: 16, right: 16, backgroundColor: '#fff', borderRadius: 12, padding: 12, alignItems: 'center', shadowOpacity: 0.1, shadowRadius: 8, elevation: 3 },
  bannerText: { color: '#374151', fontSize: 14 },
})
