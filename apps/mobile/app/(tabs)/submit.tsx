import { useState } from 'react'
import {
  View, Text, TextInput, TouchableOpacity,
  ScrollView, StyleSheet, Alert, ActivityIndicator,
} from 'react-native'
import type { Vibe, MealPeriod, DayOfWeek } from '@fdf/shared'
import { VIBES, MEAL_PERIODS, DAYS_OF_WEEK } from '@fdf/shared'

const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3001'

export default function SubmitScreen() {
  const [venueName, setVenueName] = useState('')
  const [venuePostcode, setVenuePostcode] = useState('')
  const [dealTitle, setDealTitle] = useState('')
  const [dealDescription, setDealDescription] = useState('')
  const [selectedVibes, setSelectedVibes] = useState<Vibe[]>([])
  const [selectedDays, setSelectedDays] = useState<DayOfWeek[]>([])
  const [selectedPeriods, setSelectedPeriods] = useState<MealPeriod[]>([])
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(false)

  function toggle<T>(setter: React.Dispatch<React.SetStateAction<T[]>>, item: T) {
    setter(prev => prev.includes(item) ? prev.filter(x => x !== item) : [...prev, item])
  }

  async function handleSubmit() {
    if (!venueName.trim() || !dealTitle.trim()) {
      Alert.alert('Missing info', 'Please fill in the venue name and deal title.')
      return
    }

    setSubmitting(true)
    try {
      const res = await fetch(`${API_URL}/api/submissions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          venueName,
          venuePostcode: venuePostcode.toUpperCase(),
          dealTitle,
          dealDescription,
          vibes: selectedVibes,
          validDays: selectedDays,
          mealPeriods: selectedPeriods,
        }),
      })

      if (!res.ok) throw new Error('Submission failed')
      setDone(true)
    } catch {
      Alert.alert('Error', 'Could not submit. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (done) {
    return (
      <View style={styles.doneContainer}>
        <Text style={styles.doneEmoji}>🎉</Text>
        <Text style={styles.doneTitle}>Thanks!</Text>
        <Text style={styles.doneText}>Your deal is in our review queue and will be live shortly.</Text>
        <TouchableOpacity style={styles.resetBtn} onPress={() => {
          setDone(false); setVenueName(''); setVenuePostcode('')
          setDealTitle(''); setDealDescription(''); setSelectedVibes([])
          setSelectedDays([]); setSelectedPeriods([])
        }}>
          <Text style={styles.resetBtnText}>Submit another</Text>
        </TouchableOpacity>
      </View>
    )
  }

  return (
    <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={styles.sectionLabel}>Venue</Text>
      <TextInput style={styles.input} placeholder="Venue name *" value={venueName} onChangeText={setVenueName} />
      <TextInput style={styles.input} placeholder="Postcode *" value={venuePostcode} onChangeText={setVenuePostcode} autoCapitalize="characters" />

      <Text style={styles.sectionLabel}>Deal</Text>
      <TextInput style={styles.input} placeholder="Deal title *" value={dealTitle} onChangeText={setDealTitle} />
      <TextInput
        style={[styles.input, { height: 80, textAlignVertical: 'top' }]}
        placeholder="Description (optional)"
        value={dealDescription}
        onChangeText={setDealDescription}
        multiline
      />

      <Text style={styles.sectionLabel}>Vibe</Text>
      <View style={styles.chipRow}>
        {(Object.entries(VIBES) as [Vibe, { label: string; emoji: string }][]).map(([key, { label, emoji }]) => (
          <TouchableOpacity key={key} onPress={() => toggle(setSelectedVibes, key)}
            style={[styles.chip, selectedVibes.includes(key) && styles.chipActive]}>
            <Text style={[styles.chipText, selectedVibes.includes(key) && styles.chipTextActive]}>{emoji} {label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.sectionLabel}>Days</Text>
      <View style={styles.chipRow}>
        {(Object.entries(DAYS_OF_WEEK) as [DayOfWeek, { short: string }][]).map(([key, { short }]) => (
          <TouchableOpacity key={key} onPress={() => toggle(setSelectedDays, key)}
            style={[styles.chip, selectedDays.includes(key) && styles.chipActive]}>
            <Text style={[styles.chipText, selectedDays.includes(key) && styles.chipTextActive]}>{short}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.sectionLabel}>Meal period</Text>
      <View style={styles.chipRow}>
        {(Object.entries(MEAL_PERIODS) as [MealPeriod, { label: string }][]).map(([key, { label }]) => (
          <TouchableOpacity key={key} onPress={() => toggle(setSelectedPeriods, key)}
            style={[styles.chip, selectedPeriods.includes(key) && styles.chipActive]}>
            <Text style={[styles.chipText, selectedPeriods.includes(key) && styles.chipTextActive]}>{label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={[styles.submitBtn, submitting && { opacity: 0.6 }]} onPress={handleSubmit} disabled={submitting}>
        {submitting
          ? <ActivityIndicator color="#fff" />
          : <Text style={styles.submitBtnText}>Submit deal</Text>
        }
      </TouchableOpacity>

      <View style={{ height: 32 }} />
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb', padding: 16 },
  sectionLabel: { fontSize: 13, fontWeight: '600', color: '#6b7280', marginTop: 16, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#d1d5db', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 10, fontSize: 15, marginBottom: 10 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 4 },
  chip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: '#d1d5db', backgroundColor: '#fff' },
  chipActive: { backgroundColor: '#f97316', borderColor: '#f97316' },
  chipText: { fontSize: 13, color: '#374151' },
  chipTextActive: { color: '#fff' },
  submitBtn: { backgroundColor: '#f97316', borderRadius: 12, paddingVertical: 14, alignItems: 'center', marginTop: 24 },
  submitBtnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  doneContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  doneEmoji: { fontSize: 64, marginBottom: 16 },
  doneTitle: { fontSize: 28, fontWeight: '800', marginBottom: 8 },
  doneText: { fontSize: 16, color: '#6b7280', textAlign: 'center', marginBottom: 32 },
  resetBtn: { borderWidth: 1, borderColor: '#f97316', borderRadius: 12, paddingVertical: 12, paddingHorizontal: 24 },
  resetBtnText: { color: '#f97316', fontWeight: '600' },
})
