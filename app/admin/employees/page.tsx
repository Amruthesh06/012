"use client";

import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Users, X } from "lucide-react";
import AdminShell from "@/components/AdminShell";
import EmployeeCard from "@/components/EmployeeCard";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "@/contexts/AuthContext";
import { logActivity } from "@/lib/auth";
import { roleDefaults, getDefaultPermissions } from "@/lib/permissions";
import type { Permissions, Role } from "@/lib/permissions";
import siteConfig from "@/config/siteConfig";
import type { Employee } from "@/lib/types";

const BLANK_FORM = {
  name: "",
  email: "",
  role: "employee" as Role,
  status: "active" as "active" | "inactive",
  permissions: getDefaultPermissions("employee"),
};

const permissionLabels: { key: keyof Permissions; label: string }[] = [
  { key: "can_add_products", label: "Add Products" },
  { key: "can_edit_products", label: "Edit Products" },
  { key: "can_delete_products", label: "Delete Products" },
  { key: "can_manage_rentals", label: "Manage Rentals" },
  { key: "can_manage_employees", label: "Manage Employees" },
  { key: "can_view_analytics", label: "View Analytics" },
];

export default function AdminEmployeesPage() {
  const { employee: currentEmployee } = useAuth();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<"add" | "edit" | null>(null);
  const [form, setForm] = useState(BLANK_FORM);
  const [editId, setEditId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const canManage = currentEmployee?.permissions.can_manage_employees;

  useEffect(() => { load(); }, []);

  async function load() {
    const { data } = await supabase.from("employees").select("*").order("created_at");
    setEmployees(data || []);
    setLoading(false);
  }

  function openAdd() {
    setForm(BLANK_FORM);
    setEditId(null);
    setModal("add");
  }

  function openEdit(emp: Employee) {
    setForm({ name: emp.name, email: emp.email, role: emp.role, status: emp.status, permissions: { ...emp.permissions } });
    setEditId(emp.id);
    setModal("edit");
  }

  function handleRoleChange(role: Role) {
    setForm({ ...form, role, permissions: getDefaultPermissions(role) });
  }

  function togglePermission(key: keyof Permissions) {
    setForm({ ...form, permissions: { ...form.permissions, [key]: !form.permissions[key] } });
  }

  async function handleSave() {
    if (!currentEmployee) return;
    setSaving(true);
    if (modal === "add") {
      const { data, error } = await supabase.from("employees").insert({ name: form.name, email: form.email, role: form.role, status: form.status, permissions: form.permissions }).select().maybeSingle();
      if (!error && data) {
        await logActivity({ employee_id: currentEmployee.id, employee_name: currentEmployee.name, action: "created_employee", entity_type: "employee", entity_id: data.id, entity_name: data.name, details: {} });
        await load();
      }
    } else if (modal === "edit" && editId) {
      const { error } = await supabase.from("employees").update({ name: form.name, email: form.email, role: form.role, status: form.status, permissions: form.permissions }).eq("id", editId);
      if (!error) {
        await logActivity({ employee_id: currentEmployee.id, employee_name: currentEmployee.name, action: "updated_employee", entity_type: "employee", entity_id: editId, entity_name: form.name, details: {} });
        await load();
      }
    }
    setSaving(false);
    setModal(null);
  }

  async function handleDelete() {
    if (!deleteId || !currentEmployee) return;
    const emp = employees.find((e) => e.id === deleteId);
    await supabase.from("employees").delete().eq("id", deleteId);
    await logActivity({ employee_id: currentEmployee.id, employee_name: currentEmployee.name, action: "deleted_employee", entity_type: "employee", entity_id: deleteId, entity_name: emp?.name || "", details: {} });
    setDeleteId(null);
    await load();
  }

  return (
    <AdminShell>
      <div className="p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Team Members</h1>
            <p className="text-slate-500 mt-1">{employees.length} team member{employees.length !== 1 ? "s" : ""}</p>
          </div>
          {canManage && (
            <button onClick={openAdd} className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white shadow-sm hover:opacity-90 transition-opacity" style={{ backgroundColor: siteConfig.primaryColor }}>
              <Plus className="w-4 h-4" /> Add Member
            </button>
          )}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: 3 }).map((_, i) => <div key={i} className="bg-white rounded-2xl h-56 animate-pulse border border-slate-100" />)}
          </div>
        ) : employees.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <Users className="w-14 h-14 text-slate-300 mb-4" />
            <h3 className="text-xl font-semibold text-slate-700 mb-2">No team members yet</h3>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {employees.map((emp) => (
              <EmployeeCard
                key={emp.id}
                employee={emp}
                onEdit={canManage ? openEdit : undefined}
                onDelete={canManage ? (id) => setDeleteId(id) : undefined}
              />
            ))}
          </div>
        )}
      </div>

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-slate-100">
              <h2 className="text-lg font-bold text-slate-800">{modal === "add" ? "Add Team Member" : "Edit Team Member"}</h2>
              <button onClick={() => setModal(null)} className="p-2 rounded-xl hover:bg-slate-100 text-slate-500"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Full Name</label>
                  <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-orange-400 text-slate-800" />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Email</label>
                  <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-orange-400 text-slate-800" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Role</label>
                  <select value={form.role} onChange={(e) => handleRoleChange(e.target.value as Role)} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none text-slate-700">
                    <option value="owner">Owner</option>
                    <option value="admin">Admin</option>
                    <option value="employee">Employee</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Status</label>
                  <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as "active" | "inactive" })} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none text-slate-700">
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-700 mb-3">Permissions</p>
                <div className="grid grid-cols-2 gap-2">
                  {permissionLabels.map(({ key, label }) => (
                    <label key={key} className="flex items-center gap-2 cursor-pointer p-2.5 rounded-xl hover:bg-slate-50 border border-slate-100">
                      <input type="checkbox" checked={form.permissions[key]} onChange={() => togglePermission(key)} className="rounded" />
                      <span className="text-sm text-slate-700">{label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex gap-3 p-6 pt-0">
              <button onClick={() => setModal(null)} className="flex-1 py-3 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50">Cancel</button>
              <button onClick={handleSave} disabled={saving || !form.name || !form.email} className="flex-1 py-3 rounded-xl text-sm font-bold text-white disabled:opacity-50 hover:opacity-90 transition-opacity" style={{ backgroundColor: siteConfig.primaryColor }}>
                {saving ? "Saving..." : modal === "add" ? "Add Member" : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm p-8 text-center">
            <div className="w-14 h-14 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-4"><Trash2 className="w-7 h-7 text-red-500" /></div>
            <h2 className="text-lg font-bold text-slate-800 mb-2">Remove Team Member?</h2>
            <p className="text-slate-500 text-sm mb-6">This action cannot be undone.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)} className="flex-1 py-3 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600">Cancel</button>
              <button onClick={handleDelete} className="flex-1 py-3 rounded-xl text-sm font-bold text-white bg-red-500 hover:bg-red-600">Remove</button>
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
