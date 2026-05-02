import { useState, useCallback } from 'react'
import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  FlatList, ActivityIndicator, StyleSheet, Alert,
} from 'react-native'
import * as Location from 'expo-location'
import type { Deal, Vibe, MealPeriod, DayOfWeek } from '@fdf/shared'
import { VIBES, MEAL_PERIODS, DAYS_OF_WEEK } from '@fdf/shared'

const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3001'

export default function FindDealsScreen() {
  const [postcode, setPostcode] = useState('')
  const [selectedVibes, setSelectedVibes] = useState<Vibe[]>([])
  const [selectedDays, setSelectedDays] = useState<DayOfWeek[]>([])
  const [selectedPeriods, setSelectedPeriods] = useState<MealPeriod[]>([])
  const [deals, setDeals] = useState<Deal[]>([])
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)

  function toggle<T>(setter: React.Dispatch<React.SetStateAction<T[]>>, item: T) {
    setter(prev => prev.includes(item) ? prev.filter(x => x !== item) : [...prev, item])
  }

  async function searchByLocation(lat: number, lng: number) {
    setLoading(true)
    setSearched(true)
    try {
      const params = new URLSearchParams({ lat: lat.toString(), lng: lng.toString() })
      if (selectedVibes.length) params.set('vibes', selectedVibes.join(','))
      if (selectedDays.length) params.set('days', selectedDays.join(','))
      if (selectedPeriods.length) params.set('mealPeriods', selectedPeriods.join(','))

      const res = await fetch(`${API_URL}/api/deals?${params}`)
      const data = await res.json()
      setDeals(data.deals)
    } catch {
      Alert.alert('Error', 'Could not fetch deals. Check your connection.')
    } finally {
      setLoading(false)
    }
  }

  async function handleSearch() {
    if (!postcode.trim()) return
    try {
      const res = await fetch(`https://api.postcodes.io/postcodes/${encodeURIComponent(postcode)}`)
      const data = await res.json()
      if (data.result) {
        await searchByLocation(data.result.latitude, data.result.longitude)
      } else {
        Alert.alert('Postcode not found', 'Please enter a valid UK postcode.')
      }
    } catch {
      Alert.alert('Error', 'Could not look up postcode.')
    }
  }

  const useMyLocation = useCallback(async () => {
    const { status } = await Location.requestForegroundPermissionsAsync()
    if (status !== 'granted') {
      Alert.alert('Permission denied', 'Location permission is needed to find deals near you.')
      return
    }
    const loc = await Location.getCurrentPositionAsync({})
    await searchByLocation(loc.coords.latitude, loc.coords.longitude)
  }, [selectedVibes, selectedDays, selectedPeriods])

  return (
    <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
      {/* Search bar */}
      <View style={styles.searchRow}>
        <TextInput
          style={styles.input}
          placeholder="Postcode (e.g. EC1A 1BB)"
          value={postcode}
          onChangeText={setPostcode}
          autoCapitalize="characters"
          returnKeyType="search"
          onSubmitEditing={handleSearch}
        />
        <TouchableOpacity style={styles.searchBtn} onPress={handleSearch}>
          <Text style={styles.searchBtnText}>Go</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.locBtn} onPress={useMyLocation}>
        <Text style={styles.locBtnText}>📍 Use my location</Text>
      </TouchableOpacity>

      {/* Vibes */}
      <Text style={styles.filterLabel}>Vibe</Text>
      <View style={styles.chipRow}>
        {(Object.entries(VIBES) as [Vibe, { label: string; emoji: string }][]).map(([key, { label, emoji }]) => (
          <TouchableOpacity
            key={key}
            onPress={() => toggle(setSelectedVibes, key)}
            style={[styles.chip, selectedVibes.includes(key) && styles.chipActive]}
          >
            <Text style={[styles.chipText, selectedVibes.includes(key) && styles.chipTextActive]}>
              {emoji} {label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Days */}
      <Text style={styles.filterLabel}>Day</Text>
      <View style={styles.chipRow}>
        {(Object.entries(DAYS_OF_WEEK) as [DayOfWeek, { short: string }][]).map(([key, { short }]) => (
          <TouchableOpacity
            key={key}
            onPress={() => toggle(setSelectedDays, key)}
            style={[styles.chip, selectedDays.includes(key) && styles.chipActive]}
          >
            <Text style={[styles.chipText, selectedDays.includes(key) && styles.chipTextActive]}>{short}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Meal periods */}
      <Text style={styles.filterLabel}>Meal period</Text>
      <View style={styles.chipRow}>
        {(Object.entries(MEAL_PERIODS) as [MealPeriod, { label: string }][]).map(([key, { label }]) => (
          <TouchableOpacity
            key={key}
            onPress={() => toggle(setSelectedPeriods, key)}
            style={[styles.chip, selectedPeriods.includes(key) && styles.chipActive]}
          >
            <Text style={[styles.chipText, selectedPeriods.includes(key) && styles.chipTextActive]}>{label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Results */}
      {loading && <ActivityIndicator style={{ marginTop: 24 }} color="#f97316" />}

      {!loading && searched && deals.length === 0 && (
        <Text style={styles.emptyText}>No deals found nearby. Try adjusting your filters.</Text>
      )}

      {deals.map(deal => (
        <View key={deal.id} style={styles.dealCard}>
          <View style={styles.dealHeader}>
            <Text style={styles.dealTitle} numberOfLines={2}>{deal.title}</Text>
            <View style={styles.discountBadge}>
              <Text style={styles.discountText}>{deal.dealType.replace(/_/g, ' ')}</Text>
            </View>
          </View>
          {deal.venue && (
            <Text style={styles.venueName}>{deal.venue.name} · {deal.venue.city}</Text>
          )}
          <View style={styles.vibeRow}>
            {deal.vibes.slice(0, 3).map(v => (
              <Text key={v} style={styles.vibePill}>{VIBES[v].emoji} {VIBES[v].label}</Text>
            ))}
          </View>
          {deal.distanceMeters && (
            <Text style={styles.distance}>
              {deal.distanceMeters < 1000
                ? `${Math.round(deal.distanceMeters)}m away`
                : `${(deal.distanceMeters / 1000).toFixed(1)}km away`}
            </Text>
          )}
        </View>
      ))}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb', padding: 16 },
  searchRow: { flexDirection: 'row', gap: 8, marginBottom: 10 },
  input: { flex: 1, borderWidth: 1, borderColor: '#d1d5db', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 10, backgroundColor: '#fff', fontSize: 15 },
  searchBtn: { backgroundColor: '#f97316', borderRadius: 10, paddingHorizontal: 18, justifyContent: 'center' },
  searchBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  locBtn: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#d1d5db', borderRadius: 10, paddingVertical: 10, alignItems: 'center', marginBottom: 20 },
  locBtnText: { color: '#374151', fontSize: 14 },
  filterLabel: { fontSize: 13, fontWeight: '600', color: '#6b7280', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  chip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: '#d1d5db', backgroundColor: '#fff' },
  chipActive: { backgroundColor: '#f97316', borderColor: '#f97316' },
  chipText: { fontSize: 13, color: '#374151' },
  chipTextActive: { color: '#fff' },
  emptyText: { textAlign: 'center', color: '#9ca3af', marginTop: 32, fontSize: 15 },
  dealCard: { backgroundColor: '#fff', borderRadius: 12, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: '#e5e7eb' },
  dealHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8, marginBottom: 4 },
  dealTitle: { flex: 1, fontWeight: '600', fontSize: 15, color: '#111827' },
  discountBadge: { backgroundColor: '#fff7ed', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20 },
  discountText: { fontSize: 11, color: '#c2410c', fontWeight: '600', textTransform: 'capitalize' },
  venueName: { fontSize: 13, color: '#6b7280', marginBottom: 8 },
  vibeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  vibePill: { fontSize: 11, color: '#4b5563', backgroundColor: '#f3f4f6', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20 },
  distance: { fontSize: 11, color: '#9ca3af', marginTop: 6 },
})
