/*
  # Create rentals table

  1. New Tables
    - `rentals`
      - `id` (uuid, primary key)
      - `name` (text) — rental item name
      - `description` (text) — detailed description
      - `price_per_day` (numeric) — daily rental rate
      - `image` (text) — image URL
      - `availability` (boolean) — whether item is currently available for rent
      - `contact_link` (text) — WhatsApp link or inquiry form URL
      - `category` (text) — optional category reference
      - `is_active` (boolean) — whether listing is visible on public site
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS
    - Public can read active rentals
    - Authenticated users can manage rentals
*/

CREATE TABLE IF NOT EXISTS rentals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text DEFAULT '',
  price_per_day numeric(10, 2) DEFAULT 0,
  image text DEFAULT '',
  availability boolean DEFAULT true,
  contact_link text DEFAULT '',
  category text DEFAULT '',
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE rentals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active rentals"
  ON rentals FOR SELECT
  TO anon, authenticated
  USING (is_active = true);

CREATE POLICY "Authenticated users can insert rentals"
  ON rentals FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can update rentals"
  ON rentals FOR UPDATE
  TO authenticated
  USING (auth.uid() IS NOT NULL)
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can delete rentals"
  ON rentals FOR DELETE
  TO authenticated
  USING (auth.uid() IS NOT NULL);
