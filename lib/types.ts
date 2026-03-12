import type { Permissions } from "./permissions";

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  created_at: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  external_link: string;
  is_active: boolean;
  created_at: string;
}

export interface Rental {
  id: string;
  name: string;
  description: string;
  price_per_day: number;
  image: string;
  availability: boolean;
  contact_link: string;
  category: string;
  is_active: boolean;
  created_at: string;
}

export interface Employee {
  id: string;
  name: string;
  email: string;
  role: "owner" | "admin" | "employee";
  permissions: Permissions;
  status: "active" | "inactive";
  created_at: string;
}

export interface ActivityLog {
  id: string;
  employee_id: string | null;
  employee_name: string;
  action: string;
  entity_type: "product" | "rental" | "employee" | "category" | "";
  entity_id: string | null;
  entity_name: string;
  details: Record<string, unknown>;
  created_at: string;
}
