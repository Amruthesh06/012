/*
  # Create employees table

  1. New Tables
    - `employees`
      - `id` (uuid, primary key) — matches auth.users.id for authenticated employees
      - `name` (text) — display name
      - `email` (text, unique) — login email
      - `role` (text) — 'owner' | 'admin' | 'employee'
      - `permissions` (jsonb) — granular permission flags
        - can_add_products (boolean)
        - can_edit_products (boolean)
        - can_delete_products (boolean)
        - can_manage_rentals (boolean)
        - can_manage_employees (boolean)
        - can_view_analytics (boolean)
      - `status` (text) — 'active' | 'inactive'
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS
    - Employees can only read their own record
    - Only owners/admins can read all employees (enforced at app level via role check)
    - Authenticated users can read all employees (needed for dashboard listing)
    - Only authenticated users can insert/update/delete
*/

CREATE TABLE IF NOT EXISTS employees (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text UNIQUE NOT NULL,
  role text NOT NULL DEFAULT 'employee' CHECK (role IN ('owner', 'admin', 'employee')),
  permissions jsonb NOT NULL DEFAULT '{
    "can_add_products": false,
    "can_edit_products": false,
    "can_delete_products": false,
    "can_manage_rentals": false,
    "can_manage_employees": false,
    "can_view_analytics": false
  }'::jsonb,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE employees ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Employees can view their own record"
  ON employees FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Authenticated users can view all employees"
  ON employees FOR SELECT
  TO authenticated
  USING (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can insert employees"
  ON employees FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can update employees"
  ON employees FOR UPDATE
  TO authenticated
  USING (auth.uid() IS NOT NULL)
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can delete employees"
  ON employees FOR DELETE
  TO authenticated
  USING (auth.uid() IS NOT NULL);
