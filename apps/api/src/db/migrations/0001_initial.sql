-- Enable PostGIS
CREATE EXTENSION IF NOT EXISTS postgis;

-- Enums
CREATE TYPE vibe AS ENUM (
  'pub_grub', 'bar_bites', 'fancy_dinner', 'casual_dining',
  'fast_food', 'takeaway', 'family_friendly', 'brunch_spot', 'coffee_light_bites'
);

CREATE TYPE meal_period AS ENUM (
  'breakfast', 'lunch', 'tea', 'dinner', 'all_day'
);

CREATE TYPE day_of_week AS ENUM (
  'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'
);

CREATE TYPE deal_type AS ENUM (
  'percentage_off', 'fixed_price', 'bogof', 'set_menu', 'happy_hour', 'other'
);

CREATE TYPE submission_status AS ENUM (
  'pending', 'approved', 'rejected'
);

-- Venues
CREATE TABLE venues (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  address_line1 TEXT NOT NULL,
  address_line2 TEXT,
  city TEXT NOT NULL,
  postcode TEXT NOT NULL,
  country TEXT NOT NULL DEFAULT 'GB',
  location GEOGRAPHY(POINT, 4326) NOT NULL,
  lat NUMERIC(10, 7) NOT NULL,
  lng NUMERIC(10, 7) NOT NULL,
  phone TEXT,
  website TEXT,
  google_place_id TEXT UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX venues_location_idx ON venues USING GIST (location);
CREATE INDEX venues_postcode_idx ON venues (postcode);

-- Deals
CREATE TABLE deals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  venue_id UUID NOT NULL REFERENCES venues(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  deal_type deal_type NOT NULL,
  discount_value NUMERIC(5, 2),
  valid_days day_of_week[] NOT NULL,
  meal_periods meal_period[] NOT NULL,
  vibes vibe[] NOT NULL,
  start_time TIME,
  end_time TIME,
  valid_from DATE,
  valid_until DATE,
  is_recurring BOOLEAN NOT NULL DEFAULT TRUE,
  is_verified BOOLEAN NOT NULL DEFAULT FALSE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  source TEXT,
  source_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX deals_venue_id_idx ON deals (venue_id);
CREATE INDEX deals_is_active_idx ON deals (is_active);
-- GIN index for array overlap searches (&&)
CREATE INDEX deals_vibes_idx ON deals USING GIN (vibes);
CREATE INDEX deals_valid_days_idx ON deals USING GIN (valid_days);
CREATE INDEX deals_meal_periods_idx ON deals USING GIN (meal_periods);

-- Community submissions
CREATE TABLE community_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  venue_id UUID REFERENCES venues(id),
  venue_name TEXT,
  venue_address TEXT,
  venue_postcode TEXT,
  deal_title TEXT NOT NULL,
  deal_description TEXT,
  deal_type deal_type,
  discount_value NUMERIC(5, 2),
  valid_days day_of_week[],
  meal_periods meal_period[],
  vibes vibe[],
  start_time TIME,
  end_time TIME,
  valid_from DATE,
  valid_until DATE,
  submitter_email TEXT,
  submitter_name TEXT,
  status submission_status NOT NULL DEFAULT 'pending',
  reviewer_notes TEXT,
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX submissions_status_idx ON community_submissions (status);
CREATE INDEX submissions_created_at_idx ON community_submissions (created_at DESC);

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER venues_updated_at BEFORE UPDATE ON venues
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER deals_updated_at BEFORE UPDATE ON deals
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
