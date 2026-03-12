"use client";

import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, FolderOpen, X } from "lucide-react";
import AdminShell from "@/components/AdminShell";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "@/contexts/AuthContext";
import { logActivity } from "@/lib/auth";
import siteConfig from "@/config/siteConfig";
import type { Category } from "@/lib/types";

const BLANK: Omit<Category, "id" | "created_at"> = { name: "", slug: "", description: "", icon: "" };

function toSlug(str: string) {
  return str.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
}

export default function AdminCategoriesPage() {
  const { employee } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<"add" | "edit" | null>(null);
  const [form, setForm] = useState(BLANK);
  const [editId, setEditId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  useEffect(() => { load(); }, []);

  async function load() {
    const { data } = await supabase.from("categories").select("*").order("name");
    setCategories(data || []);
    setLoading(false);
  }

  function openAdd() { setForm(BLANK); setEditId(null); setModal("add"); }

  function openEdit(cat: Category) {
    const { id, created_at, ...rest } = cat;
    setForm(rest);
    setEditId(id);
    setModal("edit");
  }

  function handleNameChange(name: string) {
    setForm({ ...form, name, slug: form.slug || toSlug(name) });
  }

  async function handleSave() {
    if (!employee) return;
    setSaving(true);
    const payload = { ...form, slug: form.slug || toSlug(form.name) };
    if (modal === "add") {
      const { data, error } = await supabase.from("categories").insert(payload).select().maybeSingle();
      if (!error && data) {
        await logActivity({ employee_id: employee.id, employee_name: employee.name, action: "created_category", entity_type: "category", entity_id: data.id, entity_name: data.name, details: {} });
        await load();
      }
    } else if (modal === "edit" && editId) {
      const { error } = await supabase.from("categories").update(payload).eq("id", editId);
      if (!error) {
        await logActivity({ employee_id: employee.id, employee_name: employee.name, action: "updated_category", entity_type: "category", entity_id: editId, entity_name: form.name, details: {} });
        await load();
      }
    }
    setSaving(false);
    setModal(null);
  }

  async function handleDelete() {
    if (!deleteId || !employee) return;
    const cat = categories.find((c) => c.id === deleteId);
    await supabase.from("categories").delete().eq("id", deleteId);
    await logActivity({ employee_id: employee.id, employee_name: employee.name, action: "deleted_category", entity_type: "category", entity_id: deleteId, entity_name: cat?.name || "", details: {} });
    setDeleteId(null);
    await load();
  }

  return (
    <AdminShell>
      <div className="p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Categories</h1>
            <p className="text-slate-500 mt-1">{categories.length} categories</p>
          </div>
          <button onClick={openAdd} className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white shadow-sm hover:opacity-90 transition-opacity" style={{ backgroundColor: siteConfig.primaryColor }}>
            <Plus className="w-4 h-4" /> Add Category
          </button>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => <div key={i} className="bg-white rounded-2xl h-24 animate-pulse border border-slate-100" />)}
          </div>
        ) : categories.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <FolderOpen className="w-14 h-14 text-slate-300 mb-4" />
            <h3 className="text-xl font-semibold text-slate-700 mb-2">No categories yet</h3>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {categories.map((cat) => (
              <div key={cat.id} className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm flex items-center justify-between hover:shadow-md transition-shadow">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: `${siteConfig.primaryColor}15` }}>
                    <FolderOpen className="w-5 h-5" style={{ color: siteConfig.primaryColor }} />
                  </div>
                  <div>
                    <p className="font-semibold text-slate-800 text-sm">{cat.name}</p>
                    <p className="text-slate-400 text-xs">/{cat.slug}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button onClick={() => openEdit(cat)} className="p-2 rounded-lg hover:bg-slate-100 text-slate-500 transition-colors"><Pencil className="w-4 h-4" /></button>
                  <button onClick={() => setDeleteId(cat.id)} className="p-2 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-500 transition-colors"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md">
            <div className="flex items-center justify-between p-6 border-b border-slate-100">
              <h2 className="text-lg font-bold text-slate-800">{modal === "add" ? "Add Category" : "Edit Category"}</h2>
              <button onClick={() => setModal(null)} className="p-2 rounded-xl hover:bg-slate-100 text-slate-500"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Category Name</label>
                <input type="text" value={form.name} onChange={(e) => handleNameChange(e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-orange-400 text-slate-800" placeholder="Electronics" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Slug (URL)</label>
                <input type="text" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-orange-400 text-slate-800 font-mono" placeholder="electronics" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Description (optional)</label>
                <textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-orange-400 resize-none text-slate-800" />
              </div>
            </div>
            <div className="flex gap-3 p-6 pt-0">
              <button onClick={() => setModal(null)} className="flex-1 py-3 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50">Cancel</button>
              <button onClick={handleSave} disabled={saving || !form.name} className="flex-1 py-3 rounded-xl text-sm font-bold text-white disabled:opacity-50 hover:opacity-90" style={{ backgroundColor: siteConfig.primaryColor }}>
                {saving ? "Saving..." : modal === "add" ? "Add Category" : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm p-8 text-center">
            <div className="w-14 h-14 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-4"><Trash2 className="w-7 h-7 text-red-500" /></div>
            <h2 className="text-lg font-bold text-slate-800 mb-2">Delete Category?</h2>
            <p className="text-slate-500 text-sm mb-6">Products using this category will not be deleted but will lose their category label.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)} className="flex-1 py-3 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600">Cancel</button>
              <button onClick={handleDelete} className="flex-1 py-3 rounded-xl text-sm font-bold text-white bg-red-500 hover:bg-red-600">Delete</button>
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
