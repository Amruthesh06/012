import { Shield, CircleCheck as CheckCircle, Circle as XCircle } from "lucide-react";
import type { Permissions } from "@/lib/permissions";
import type { Employee } from "@/lib/types";
import siteConfig from "@/config/siteConfig";

interface EmployeeCardProps {
  employee: Employee;
  onEdit?: (employee: Employee) => void;
  onDelete?: (id: string) => void;
}

const roleBadgeStyles: Record<string, string> = {
  owner: "bg-amber-100 text-amber-700",
  admin: "bg-blue-100 text-blue-700",
  employee: "bg-slate-100 text-slate-600",
};

const permissionLabels: Record<keyof Permissions, string> = {
  can_add_products: "Add Products",
  can_edit_products: "Edit Products",
  can_delete_products: "Delete Products",
  can_manage_rentals: "Manage Rentals",
  can_manage_employees: "Manage Employees",
  can_view_analytics: "View Analytics",
};

export default function EmployeeCard({ employee, onEdit, onDelete }: EmployeeCardProps) {
  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 hover:shadow-md transition-shadow duration-200">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold text-sm"
            style={{ backgroundColor: siteConfig.navbarColor }}
          >
            {employee.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h3 className="font-semibold text-slate-800 text-sm">{employee.name}</h3>
            <p className="text-slate-400 text-xs">{employee.email}</p>
          </div>
        </div>
        <div className="flex flex-col items-end gap-1.5">
          <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full capitalize ${roleBadgeStyles[employee.role]}`}>
            <span className="flex items-center gap-1">
              <Shield className="w-3 h-3" />
              {employee.role}
            </span>
          </span>
          <span className={`text-xs px-2 py-0.5 rounded-full ${employee.status === "active" ? "bg-emerald-50 text-emerald-600" : "bg-slate-100 text-slate-400"}`}>
            {employee.status}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-1.5 mb-4">
        {(Object.entries(permissionLabels) as [keyof Permissions, string][]).map(([key, label]) => (
          <div key={key} className="flex items-center gap-1.5 text-xs text-slate-500">
            {employee.permissions[key] ? (
              <CheckCircle className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
            ) : (
              <XCircle className="w-3.5 h-3.5 text-slate-300 flex-shrink-0" />
            )}
            <span className={employee.permissions[key] ? "text-slate-700" : "text-slate-400"}>
              {label}
            </span>
          </div>
        ))}
      </div>

      {(onEdit || onDelete) && (
        <div className="flex gap-2 pt-3 border-t border-slate-100">
          {onEdit && (
            <button
              onClick={() => onEdit(employee)}
              className="flex-1 py-1.5 text-xs font-medium rounded-lg border transition-colors"
              style={{ borderColor: siteConfig.primaryColor, color: siteConfig.primaryColor }}
            >
              Edit
            </button>
          )}
          {onDelete && employee.role !== "owner" && (
            <button
              onClick={() => onDelete(employee.id)}
              className="flex-1 py-1.5 text-xs font-medium rounded-lg border border-red-200 text-red-500 hover:bg-red-50 transition-colors"
            >
              Remove
            </button>
          )}
        </div>
      )}
    </div>
  );
}
