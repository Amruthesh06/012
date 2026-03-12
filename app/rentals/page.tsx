"use client";

import { useEffect, useState } from "react";
import { Search, SlidersHorizontal, CalendarDays } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import RentalCard from "@/components/RentalCard";
import { supabase } from "@/lib/supabaseClient";
import siteConfig from "@/config/siteConfig";
import type { Rental, Category } from "@/lib/types";

export default function RentalsPage() {
  const [rentals, setRentals] = useState<Rental[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [availableOnly, setAvailableOnly] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const [{ data: rents }, { data: cats }] = await Promise.all([
        supabase.from("rentals").select("*").eq("is_active", true).order("created_at", { ascending: false }),
        supabase.from("categories").select("*").order("name"),
      ]);
      setRentals(rents || []);
      setCategories(cats || []);
      setLoading(false);
    }
    load();
  }, []);

  const filtered = rentals.filter((r) => {
    const matchesSearch = search === "" || r.name.toLowerCase().includes(search.toLowerCase());
    const matchesCat = selectedCategory === "all" || r.category === selectedCategory;
    const matchesAvail = !availableOnly || r.availability === true;
    return matchesSearch && matchesCat && matchesAvail;
  });

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />

      <div className="py-12" style={{ backgroundColor: siteConfig.navbarColor }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-sm font-semibold uppercase tracking-wider mb-2" style={{ color: siteConfig.accentColor }}>
            Rentals
          </p>
          <h1 className="text-3xl md:text-4xl font-bold text-white">Items for Rent</h1>
          <p className="text-slate-400 mt-2">Rent by the day — contact us via WhatsApp to book.</p>
        </div>
      </div>

      <div className="sticky top-16 z-40 bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search rentals..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-orange-400 text-slate-800 bg-white"
              />
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-slate-400 flex-shrink-0" />
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none text-slate-700 bg-white"
                >
                  <option value="all">All Categories</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.slug}>{c.name}</option>
                  ))}
                </select>
              </div>
              <label className="flex items-center gap-2 text-sm text-slate-600 cursor-pointer whitespace-nowrap">
                <input
                  type="checkbox"
                  checked={availableOnly}
                  onChange={(e) => setAvailableOnly(e.target.checked)}
                  className="rounded"
                />
                Available only
              </label>
            </div>
          </div>
        </div>
      </div>

      <main className="flex-1 py-10" style={{ backgroundColor: siteConfig.backgroundColor }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="bg-white rounded-2xl h-72 animate-pulse border border-slate-100" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <CalendarDays className="w-14 h-14 text-slate-300 mb-4" />
              <h3 className="text-xl font-semibold text-slate-700 mb-2">No rentals found</h3>
              <p className="text-slate-400 text-sm">Try adjusting your filters.</p>
            </div>
          ) : (
            <>
              <p className="text-sm text-slate-500 mb-6">
                {filtered.length} item{filtered.length !== 1 ? "s" : ""} found
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filtered.map((r) => <RentalCard key={r.id} rental={r} />)}
              </div>
            </>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
