/*
  # Create activity_logs table

  1. New Tables
    - `activity_logs`
      - `id` (uuid, primary key)
      - `employee_id` (uuid) — who performed the action (references employees.id)
      - `employee_name` (text) — denormalized name for display (survives employee deletion)
      - `action` (text) — e.g. 'created_product', 'deleted_rental', 'updated_employee'
      - `entity_type` (text) — 'product' | 'rental' | 'employee' | 'category'
      - `entity_id` (uuid) — the ID of the affected record
      - `entity_name` (text) — human-readable name of the affected record
      - `details` (jsonb) — optional extra context (old values, new values, etc.)
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS
    - Only authenticated users can read logs (admin dashboard)
    - Authenticated users can insert logs (triggered from app code)
    - No update or delete — logs are immutable

  3. Notes
    - Logs are append-only for audit integrity
    - employee_name is stored directly so logs remain readable if an employee is removed
*/

CREATE TABLE IF NOT EXISTS activity_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id uuid REFERENCES employees(id) ON DELETE SET NULL,
  employee_name text NOT NULL DEFAULT '',
  action text NOT NULL,
  entity_type text NOT NULL DEFAULT '' CHECK (entity_type IN ('product', 'rental', 'employee', 'category', '')),
  entity_id uuid,
  entity_name text DEFAULT '',
  details jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view activity logs"
  ON activity_logs FOR SELECT
  TO authenticated
  USING (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can insert activity logs"
  ON activity_logs FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() IS NOT NULL);
