"use client";

import { useEffect, useState } from "react";
import { ClipboardList, Clock, Filter } from "lucide-react";
import AdminShell from "@/components/AdminShell";
import { supabase } from "@/lib/supabaseClient";
import siteConfig from "@/config/siteConfig";
import type { ActivityLog } from "@/lib/types";

const entityColors: Record<string, string> = {
  product: "#FF8C00",
  rental: "#5FB3FF",
  employee: "#10b981",
  category: "#f59e0b",
  "": "#94a3b8",
};

const actionLabels: Record<string, string> = {
  created_product: "Added product",
  updated_product: "Updated product",
  deleted_product: "Deleted product",
  created_rental: "Added rental",
  updated_rental: "Updated rental",
  deleted_rental: "Deleted rental",
  created_employee: "Added employee",
  updated_employee: "Updated employee",
  deleted_employee: "Removed employee",
  created_category: "Added category",
  updated_category: "Updated category",
  deleted_category: "Deleted category",
};

export default function AdminLogsPage() {
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    async function load() {
      const { data } = await supabase.from("activity_logs").select("*").order("created_at", { ascending: false }).limit(100);
      setLogs(data || []);
      setLoading(false);
    }
    load();
  }, []);

  const filtered = filter === "all" ? logs : logs.filter((l) => l.entity_type === filter);

  return (
    <AdminShell>
      <div className="p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Activity Logs</h1>
            <p className="text-slate-500 mt-1">Full audit trail of all admin actions.</p>
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-400" />
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-700 bg-white focus:outline-none"
            >
              <option value="all">All Types</option>
              <option value="product">Products</option>
              <option value="rental">Rentals</option>
              <option value="employee">Employees</option>
              <option value="category">Categories</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="bg-white rounded-2xl h-16 animate-pulse border border-slate-100" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <ClipboardList className="w-14 h-14 text-slate-300 mb-4" />
            <h3 className="text-xl font-semibold text-slate-700 mb-2">No activity yet</h3>
            <p className="text-slate-400 text-sm">Actions performed by team members will appear here.</p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="divide-y divide-slate-50">
              {filtered.map((log) => {
                const color = entityColors[log.entity_type] || "#94a3b8";
                return (
                  <div key={log.id} className="flex items-start gap-4 px-6 py-4 hover:bg-slate-50/50 transition-colors">
                    <div
                      className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0 mt-0.5"
                      style={{ backgroundColor: siteConfig.navbarColor }}
                    >
                      {log.employee_name.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-slate-800 text-sm">{log.employee_name}</span>
                        <span className="text-slate-500 text-sm">{actionLabels[log.action] || log.action}</span>
                        {log.entity_name && (
                          <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{ backgroundColor: `${color}15`, color }}>
                            {log.entity_name}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {new Date(log.created_at).toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                      </p>
                    </div>
                    <div className="flex-shrink-0">
                      <span className="text-xs font-semibold px-2 py-1 rounded-full capitalize" style={{ backgroundColor: `${color}15`, color }}>
                        {log.entity_type || "system"}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </AdminShell>
  );
}
