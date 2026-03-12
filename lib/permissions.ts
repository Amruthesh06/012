export type Role = "owner" | "admin" | "employee";

export interface Permissions {
  can_add_products: boolean;
  can_edit_products: boolean;
  can_delete_products: boolean;
  can_manage_rentals: boolean;
  can_manage_employees: boolean;
  can_view_analytics: boolean;
}

export const roleDefaults: Record<Role, Permissions> = {
  owner: {
    can_add_products: true,
    can_edit_products: true,
    can_delete_products: true,
    can_manage_rentals: true,
    can_manage_employees: true,
    can_view_analytics: true,
  },
  admin: {
    can_add_products: true,
    can_edit_products: true,
    can_delete_products: false,
    can_manage_rentals: true,
    can_manage_employees: false,
    can_view_analytics: true,
  },
  employee: {
    can_add_products: false,
    can_edit_products: false,
    can_delete_products: false,
    can_manage_rentals: false,
    can_manage_employees: false,
    can_view_analytics: false,
  },
};

export function hasPermission(
  permissions: Permissions,
  key: keyof Permissions
): boolean {
  return permissions[key] === true;
}

export function getDefaultPermissions(role: Role): Permissions {
  return { ...roleDefaults[role] };
}
