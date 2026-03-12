"use client";

import { useEffect, useState } from "react";
import { Package, CalendarDays, Users, FolderOpen, TrendingUp, Clock, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import AdminShell from "@/components/AdminShell";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "@/contexts/AuthContext";
import siteConfig from "@/config/siteConfig";
import type { ActivityLog } from "@/lib/types";

interface Stats {
  products: number;
  rentals: number;
  employees: number;
  categories: number;
}

export default function AdminDashboardPage() {
  const { employee } = useAuth();
  const [stats, setStats] = useState<Stats>({ products: 0, rentals: 0, employees: 0, categories: 0 });
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const [
        { count: pCount },
        { count: rCount },
        { count: eCount },
        { count: cCount },
        { data: recentLogs },
      ] = await Promise.all([
        supabase.from("products").select("*", { count: "exact", head: true }),
        supabase.from("rentals").select("*", { count: "exact", head: true }),
        supabase.from("employees").select("*", { count: "exact", head: true }),
        supabase.from("categories").select("*", { count: "exact", head: true }),
        supabase.from("activity_logs").select("*").order("created_at", { ascending: false }).limit(8),
      ]);
      setStats({ products: pCount || 0, rentals: rCount || 0, employees: eCount || 0, categories: cCount || 0 });
      setLogs(recentLogs || []);
      setLoading(false);
    }
    load();
  }, []);

  const statCards = [
    { label: "Total Products", value: stats.products, icon: Package, href: "/admin/products", color: siteConfig.primaryColor },
    { label: "Rental Items", value: stats.rentals, icon: CalendarDays, href: "/admin/rentals", color: siteConfig.accentColor },
    { label: "Team Members", value: stats.employees, icon: Users, href: "/admin/employees", color: "#10b981" },
    { label: "Categories", value: stats.categories, icon: FolderOpen, href: "/admin/categories", color: "#f59e0b" },
  ];

  const actionMap: Record<string, string> = {
    created_product: "Added a new product",
    updated_product: "Updated a product",
    deleted_product: "Deleted a product",
    created_rental: "Added a new rental",
    updated_rental: "Updated a rental",
    deleted_rental: "Deleted a rental",
    created_employee: "Added a team member",
    updated_employee: "Updated a team member",
    deleted_employee: "Removed a team member",
    created_category: "Created a category",
    updated_category: "Updated a category",
    deleted_category: "Deleted a category",
  };

  return (
    <AdminShell>
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-800">
            Welcome back{employee ? `, ${employee.name.split(" ")[0]}` : ""}!
          </h1>
          <p className="text-slate-500 mt-1">Here's what's happening with your store today.</p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="bg-white rounded-2xl h-28 animate-pulse border border-slate-100" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
            {statCards.map((card) => {
              const Icon = card.icon;
              return (
                <Link
                  key={card.label}
                  href={card.href}
                  className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm hover:shadow-md transition-all duration-200 hover:-translate-y-0.5 group"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${card.color}15` }}>
                      <Icon className="w-5 h-5" style={{ color: card.color }} />
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-slate-300 group-hover:text-slate-500 transition-colors" />
                  </div>
                  <p className="text-3xl font-bold text-slate-800">{card.value}</p>
                  <p className="text-slate-500 text-sm mt-1">{card.label}</p>
                </Link>
              );
            })}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 shadow-sm">
            <div className="flex items-center justify-between p-6 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5" style={{ color: siteConfig.primaryColor }} />
                <h2 className="font-bold text-slate-800">Recent Activity</h2>
              </div>
              <Link href="/admin/logs" className="text-xs font-semibold hover:underline" style={{ color: siteConfig.primaryColor }}>View all</Link>
            </div>
            <div className="divide-y divide-slate-50">
              {logs.length === 0 ? (
                <p className="text-center py-10 text-slate-400 text-sm">No activity yet.</p>
              ) : (
                logs.map((log) => (
                  <div key={log.id} className="flex items-start gap-3 px-6 py-4">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0" style={{ backgroundColor: siteConfig.navbarColor }}>
                      {log.employee_name.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-slate-700">
                        <span className="font-semibold">{log.employee_name}</span>{" "}
                        {actionMap[log.action] || log.action}
                        {log.entity_name && <span className="text-slate-500"> — <em>{log.entity_name}</em></span>}
                      </p>
                      <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {new Date(log.created_at).toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm">
            <div className="p-6 border-b border-slate-100">
              <h2 className="font-bold text-slate-800">Quick Actions</h2>
            </div>
            <div className="p-4 space-y-2">
              {[
                { label: "Add Product", href: "/admin/products", icon: Package },
                { label: "Add Rental", href: "/admin/rentals", icon: CalendarDays },
                { label: "Add Category", href: "/admin/categories", icon: FolderOpen },
                { label: "Manage Team", href: "/admin/employees", icon: Users },
              ].map((action) => {
                const Icon = action.icon;
                return (
                  <Link
                    key={action.label}
                    href={action.href}
                    className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-800 transition-colors"
                  >
                    <Icon className="w-4 h-4" style={{ color: siteConfig.primaryColor }} />
                    {action.label}
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
