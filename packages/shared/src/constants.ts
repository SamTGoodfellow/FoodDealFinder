import type { Vibe, MealPeriod, DayOfWeek, DealType } from './types'

export const VIBES: Record<Vibe, { label: string; emoji: string; description: string }> = {
  pub_grub: { label: 'Pub Grub', emoji: '🍺', description: 'Classic pub food & drink deals' },
  bar_bites: { label: 'Bar Bites', emoji: '🍟', description: 'Small plates & snacks at the bar' },
  fancy_dinner: { label: 'Fancy Dinner', emoji: '🍽️', description: 'Fine dining at a reduced price' },
  casual_dining: { label: 'Casual Dining', emoji: '🥗', description: 'Relaxed restaurant deals' },
  fast_food: { label: 'Fast Food', emoji: '🍔', description: 'Quick bites & value meals' },
  takeaway: { label: 'Takeaway', emoji: '📦', description: 'Order in & save' },
  family_friendly: { label: 'Family Friendly', emoji: '👨‍👩‍👧‍👦', description: 'Kids eat free & family deals' },
  brunch_spot: { label: 'Brunch Spot', emoji: '🥞', description: 'Weekend brunch specials' },
  coffee_light_bites: { label: 'Coffee & Light Bites', emoji: '☕', description: 'Café deals & snack offers' },
}

export const MEAL_PERIODS: Record<MealPeriod, { label: string; timeRange: string }> = {
  breakfast: { label: 'Breakfast', timeRange: '07:00–11:00' },
  lunch: { label: 'Lunch', timeRange: '11:00–15:00' },
  tea: { label: 'Tea', timeRange: '15:00–18:00' },
  dinner: { label: 'Dinner', timeRange: '18:00–22:00' },
  all_day: { label: 'All Day', timeRange: 'All day' },
}

export const DAYS_OF_WEEK: Record<DayOfWeek, { label: string; short: string }> = {
  monday: { label: 'Monday', short: 'Mon' },
  tuesday: { label: 'Tuesday', short: 'Tue' },
  wednesday: { label: 'Wednesday', short: 'Wed' },
  thursday: { label: 'Thursday', short: 'Thu' },
  friday: { label: 'Friday', short: 'Fri' },
  saturday: { label: 'Saturday', short: 'Sat' },
  sunday: { label: 'Sunday', short: 'Sun' },
}

export const DEAL_TYPES: Record<DealType, { label: string }> = {
  percentage_off: { label: '% Off' },
  fixed_price: { label: 'Fixed Price' },
  bogof: { label: 'Buy One Get One Free' },
  set_menu: { label: 'Set Menu' },
  happy_hour: { label: 'Happy Hour' },
  other: { label: 'Other' },
}

export const DAYS_ORDER: DayOfWeek[] = [
  'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday',
]

export const DEFAULT_SEARCH_RADIUS_KM = 5
export const MAX_SEARCH_RADIUS_KM = 25
export const DEFAULT_RESULTS_LIMIT = 20
