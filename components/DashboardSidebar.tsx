"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  CalendarDays,
  Users,
  FolderOpen,
  ClipboardList,
  LogOut,
  ShoppingBag,
  ChevronRight,
} from "lucide-react";
import siteConfig from "@/config/siteConfig";
import type { Permissions } from "@/lib/permissions";
import { useAuth } from "@/contexts/AuthContext";

interface SidebarLink {
  label: string;
  href: string;
  icon: React.ElementType;
  permission?: keyof Permissions;
}

const links: SidebarLink[] = [
  { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { label: "Products", href: "/admin/products", icon: Package, permission: "can_add_products" },
  { label: "Rentals", href: "/admin/rentals", icon: CalendarDays, permission: "can_manage_rentals" },
  { label: "Employees", href: "/admin/employees", icon: Users, permission: "can_manage_employees" },
  { label: "Categories", href: "/admin/categories", icon: FolderOpen },
  { label: "Activity Logs", href: "/admin/logs", icon: ClipboardList, permission: "can_view_analytics" },
];

interface DashboardSidebarProps {
  permissions?: Permissions;
}

export default function DashboardSidebar({ permissions }: DashboardSidebarProps) {
  const pathname = usePathname();
  const { employee, signOut } = useAuth();

  const isVisible = (link: SidebarLink) => {
    if (!link.permission) return true;
    if (!permissions) return false;
    return permissions[link.permission] === true;
  };

  return (
    <aside
      className="w-64 min-h-screen flex flex-col shadow-xl flex-shrink-0"
      style={{ backgroundColor: siteConfig.navbarColor }}
    >
      <div className="p-6 border-b border-white/10">
        <Link href="/" className="flex items-center gap-2">
          <ShoppingBag className="w-6 h-6" style={{ color: siteConfig.primaryColor }} />
          <span className="text-white font-bold text-base">{siteConfig.businessName}</span>
        </Link>
        <p className="text-slate-400 text-xs mt-1">Admin Panel</p>
      </div>

      {employee && (
        <div className="px-4 py-3 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
              style={{ backgroundColor: siteConfig.primaryColor }}
            >
              {employee.name.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-white text-xs font-semibold truncate">{employee.name}</p>
              <p className="text-slate-400 text-xs capitalize">{employee.role}</p>
            </div>
          </div>
        </div>
      )}

      <nav className="flex-1 p-4 space-y-1">
        {links.map((link) => {
          if (!isVisible(link)) return null;
          const Icon = link.icon;
          const active = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group ${
                active
                  ? "text-white"
                  : "text-slate-400 hover:text-white hover:bg-white/5"
              }`}
              style={active ? { backgroundColor: siteConfig.primaryColor } : {}}
            >
              <span className="flex items-center gap-3">
                <Icon className="w-4 h-4" />
                {link.label}
              </span>
              {active && <ChevronRight className="w-3.5 h-3.5 opacity-70" />}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/10">
        <button
          onClick={signOut}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-medium text-slate-400 hover:text-white hover:bg-white/5 transition-all duration-200"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>
    </aside>
  );
}
