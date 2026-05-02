export type Vibe =
  | 'pub_grub'
  | 'bar_bites'
  | 'fancy_dinner'
  | 'casual_dining'
  | 'fast_food'
  | 'takeaway'
  | 'family_friendly'
  | 'brunch_spot'
  | 'coffee_light_bites'

export type MealPeriod = 'breakfast' | 'lunch' | 'tea' | 'dinner' | 'all_day'

export type DayOfWeek =
  | 'monday'
  | 'tuesday'
  | 'wednesday'
  | 'thursday'
  | 'friday'
  | 'saturday'
  | 'sunday'

export type DealType =
  | 'percentage_off'
  | 'fixed_price'
  | 'bogof'
  | 'set_menu'
  | 'happy_hour'
  | 'other'

export type SubmissionStatus = 'pending' | 'approved' | 'rejected'

export interface Venue {
  id: string
  name: string
  slug: string
  addressLine1: string
  addressLine2?: string
  city: string
  postcode: string
  country: string
  lat: number
  lng: number
  phone?: string
  website?: string
  googlePlaceId?: string
  createdAt: string
  updatedAt: string
}

export interface Deal {
  id: string
  venueId: string
  venue?: Venue
  title: string
  description?: string
  dealType: DealType
  discountValue?: number
  validDays: DayOfWeek[]
  mealPeriods: MealPeriod[]
  vibes: Vibe[]
  startTime?: string
  endTime?: string
  validFrom?: string
  validUntil?: string
  isRecurring: boolean
  isVerified: boolean
  isActive: boolean
  source?: string
  sourceUrl?: string
  distanceMeters?: number
  createdAt: string
  updatedAt: string
}

export interface CommunitySubmission {
  id: string
  venueId?: string
  venueName?: string
  venueAddress?: string
  venuePostcode?: string
  dealTitle: string
  dealDescription?: string
  dealType?: DealType
  discountValue?: number
  validDays?: DayOfWeek[]
  mealPeriods?: MealPeriod[]
  vibes?: Vibe[]
  startTime?: string
  endTime?: string
  validFrom?: string
  validUntil?: string
  submitterEmail?: string
  submitterName?: string
  status: SubmissionStatus
  reviewerNotes?: string
  reviewedAt?: string
  createdAt: string
}

export interface DealSearchParams {
  lat: number
  lng: number
  radiusKm?: number
  vibes?: Vibe[]
  days?: DayOfWeek[]
  mealPeriods?: MealPeriod[]
  limit?: number
  offset?: number
}

export interface DealSearchResponse {
  deals: Deal[]
  total: number
  limit: number
  offset: number
}

export interface SubmitDealPayload {
  venueId?: string
  venueName?: string
  venueAddress?: string
  venuePostcode?: string
  dealTitle: string
  dealDescription?: string
  dealType?: DealType
  discountValue?: number
  validDays?: DayOfWeek[]
  mealPeriods?: MealPeriod[]
  vibes?: Vibe[]
  startTime?: string
  endTime?: string
  validFrom?: string
  validUntil?: string
  submitterEmail?: string
  submitterName?: string
}
