/*
  # Create products table

  1. New Tables
    - `products`
      - `id` (uuid, primary key)
      - `name` (text) — product display name
      - `description` (text) — full product description
      - `price` (numeric) — display price (not for checkout, just informational)
      - `image` (text) — image URL
      - `category` (text) — FK reference to categories.slug
      - `external_link` (text) — Amazon / Flipkart / any marketplace URL
      - `is_active` (boolean) — whether product is visible on public site
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS
    - Public can read active products
    - Authenticated users (admin/employee) can manage products based on app-level permission checks
*/

CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text DEFAULT '',
  price numeric(10, 2) DEFAULT 0,
  image text DEFAULT '',
  category text DEFAULT '',
  external_link text DEFAULT '',
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active products"
  ON products FOR SELECT
  TO anon, authenticated
  USING (is_active = true);

CREATE POLICY "Authenticated users can insert products"
  ON products FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can update products"
  ON products FOR UPDATE
  TO authenticated
  USING (auth.uid() IS NOT NULL)
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can delete products"
  ON products FOR DELETE
  TO authenticated
  USING (auth.uid() IS NOT NULL);
