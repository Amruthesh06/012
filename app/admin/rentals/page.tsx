"use client";

import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, CalendarDays, X } from "lucide-react";
import AdminShell from "@/components/AdminShell";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "@/contexts/AuthContext";
import { logActivity } from "@/lib/auth";
import siteConfig from "@/config/siteConfig";
import type { Rental, Category } from "@/lib/types";

const BLANK: Omit<Rental, "id" | "created_at"> = {
  name: "", description: "", price_per_day: 0, image: "", availability: true, contact_link: "", category: "", is_active: true,
};

export default function AdminRentalsPage() {
  const { employee } = useAuth();
  const [rentals, setRentals] = useState<Rental[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<"add" | "edit" | null>(null);
  const [form, setForm] = useState(BLANK);
  const [editId, setEditId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const canManage = employee?.permissions.can_manage_rentals;

  useEffect(() => { load(); }, []);

  async function load() {
    const [{ data: rents }, { data: cats }] = await Promise.all([
      supabase.from("rentals").select("*").order("created_at", { ascending: false }),
      supabase.from("categories").select("*").order("name"),
    ]);
    setRentals(rents || []);
    setCategories(cats || []);
    setLoading(false);
  }

  function openAdd() { setForm(BLANK); setEditId(null); setModal("add"); }
  function openEdit(r: Rental) { const { id, created_at, ...rest } = r; setForm(rest); setEditId(id); setModal("edit"); }

  async function handleSave() {
    if (!employee) return;
    setSaving(true);
    if (modal === "add") {
      const { data, error } = await supabase.from("rentals").insert(form).select().maybeSingle();
      if (!error && data) {
        await logActivity({ employee_id: employee.id, employee_name: employee.name, action: "created_rental", entity_type: "rental", entity_id: data.id, entity_name: data.name, details: {} });
        await load();
      }
    } else if (modal === "edit" && editId) {
      const { error } = await supabase.from("rentals").update(form).eq("id", editId);
      if (!error) {
        await logActivity({ employee_id: employee.id, employee_name: employee.name, action: "updated_rental", entity_type: "rental", entity_id: editId, entity_name: form.name, details: {} });
        await load();
      }
    }
    setSaving(false);
    setModal(null);
  }

  async function handleDelete() {
    if (!deleteId || !employee) return;
    const rental = rentals.find((r) => r.id === deleteId);
    await supabase.from("rentals").delete().eq("id", deleteId);
    await logActivity({ employee_id: employee.id, employee_name: employee.name, action: "deleted_rental", entity_type: "rental", entity_id: deleteId, entity_name: rental?.name || "", details: {} });
    setDeleteId(null);
    await load();
  }

  return (
    <AdminShell>
      <div className="p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Rentals</h1>
            <p className="text-slate-500 mt-1">{rentals.length} rental items</p>
          </div>
          {canManage && (
            <button onClick={openAdd} className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white shadow-sm hover:opacity-90 transition-opacity" style={{ backgroundColor: siteConfig.primaryColor }}>
              <Plus className="w-4 h-4" /> Add Rental
            </button>
          )}
        </div>

        {loading ? (
          <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="bg-white rounded-2xl h-16 animate-pulse border border-slate-100" />)}</div>
        ) : rentals.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <CalendarDays className="w-14 h-14 text-slate-300 mb-4" />
            <h3 className="text-xl font-semibold text-slate-700 mb-2">No rentals yet</h3>
            {canManage && <button onClick={openAdd} className="mt-3 px-5 py-2 rounded-xl text-sm font-bold text-white" style={{ backgroundColor: siteConfig.primaryColor }}>Add First Rental</button>}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Rental Item</th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider hidden md:table-cell">Category</th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider hidden sm:table-cell">Rate/Day</th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Availability</th>
                  <th className="text-right px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {rentals.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl overflow-hidden bg-slate-100 flex-shrink-0">
                          {r.image ? <img src={r.image} alt={r.name} className="w-full h-full object-cover" /> : <CalendarDays className="w-5 h-5 m-2.5 text-slate-400" />}
                        </div>
                        <p className="font-semibold text-slate-800 text-sm">{r.name}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600 hidden md:table-cell">{r.category || "—"}</td>
                    <td className="px-6 py-4 text-sm font-semibold hidden sm:table-cell" style={{ color: siteConfig.primaryColor }}>{siteConfig.currencySymbol}{r.price_per_day.toLocaleString()}/day</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-semibold ${r.availability ? "bg-emerald-50 text-emerald-600" : "bg-orange-50 text-orange-600"}`}>
                        {r.availability ? "Available" : "Rented Out"}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        {canManage && <button onClick={() => openEdit(r)} className="p-2 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-700 transition-colors"><Pencil className="w-4 h-4" /></button>}
                        {canManage && <button onClick={() => setDeleteId(r.id)} className="p-2 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-500 transition-colors"><Trash2 className="w-4 h-4" /></button>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-slate-100">
              <h2 className="text-lg font-bold text-slate-800">{modal === "add" ? "Add Rental" : "Edit Rental"}</h2>
              <button onClick={() => setModal(null)} className="p-2 rounded-xl hover:bg-slate-100 text-slate-500"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-4">
              {(["name", "description", "image", "contact_link"] as const).map((field) => (
                <div key={field}>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5 capitalize">{field.replace("_", " ")}</label>
                  {field === "description" ? (
                    <textarea rows={3} value={form[field]} onChange={(e) => setForm({ ...form, [field]: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-orange-400 resize-none text-slate-800" />
                  ) : (
                    <input type="text" value={form[field]} onChange={(e) => setForm({ ...form, [field]: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-orange-400 text-slate-800" />
                  )}
                </div>
              ))}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Price/Day ({siteConfig.currencySymbol})</label>
                  <input type="number" min="0" step="0.01" value={form.price_per_day} onChange={(e) => setForm({ ...form, price_per_day: parseFloat(e.target.value) || 0 })} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-orange-400 text-slate-800" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Category</label>
                  <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none text-slate-700">
                    <option value="">Select category</option>
                    {categories.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}
                  </select>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={form.availability} onChange={(e) => setForm({ ...form, availability: e.target.checked })} className="rounded" />
                  <span className="text-sm font-medium text-slate-700">Currently available</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} className="rounded" />
                  <span className="text-sm font-medium text-slate-700">Visible on site</span>
                </label>
              </div>
            </div>
            <div className="flex gap-3 p-6 pt-0">
              <button onClick={() => setModal(null)} className="flex-1 py-3 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors">Cancel</button>
              <button onClick={handleSave} disabled={saving || !form.name} className="flex-1 py-3 rounded-xl text-sm font-bold text-white disabled:opacity-50 transition-opacity hover:opacity-90" style={{ backgroundColor: siteConfig.primaryColor }}>
                {saving ? "Saving..." : modal === "add" ? "Add Rental" : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm p-8 text-center">
            <div className="w-14 h-14 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-4"><Trash2 className="w-7 h-7 text-red-500" /></div>
            <h2 className="text-lg font-bold text-slate-800 mb-2">Delete Rental?</h2>
            <p className="text-slate-500 text-sm mb-6">This action cannot be undone.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)} className="flex-1 py-3 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50">Cancel</button>
              <button onClick={handleDelete} className="flex-1 py-3 rounded-xl text-sm font-bold text-white bg-red-500 hover:bg-red-600 transition-colors">Delete</button>
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
