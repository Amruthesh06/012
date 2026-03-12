"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Tag, Package, CalendarDays } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import RentalCard from "@/components/RentalCard";
import { supabase } from "@/lib/supabaseClient";
import siteConfig from "@/config/siteConfig";
import type { Product, Rental, Category } from "@/lib/types";

export default function CategoriesPage() {
  const searchParams = useSearchParams();
  const slugParam = searchParams.get("slug");
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [rentals, setRentals] = useState<Rental[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>(slugParam || "all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const [{ data: cats }, { data: prods }, { data: rents }] = await Promise.all([
        supabase.from("categories").select("*").order("name"),
        supabase.from("products").select("*").eq("is_active", true),
        supabase.from("rentals").select("*").eq("is_active", true),
      ]);
      setCategories(cats || []);
      setProducts(prods || []);
      setRentals(rents || []);
      setLoading(false);
    }
    load();
  }, []);

  useEffect(() => {
    if (slugParam) setActiveCategory(slugParam);
  }, [slugParam]);

  const filteredProducts = activeCategory === "all" ? products : products.filter((p) => p.category === activeCategory);
  const filteredRentals = activeCategory === "all" ? rentals : rentals.filter((r) => r.category === activeCategory);

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />

      <div className="py-12" style={{ backgroundColor: siteConfig.navbarColor }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-sm font-semibold uppercase tracking-wider mb-2" style={{ color: siteConfig.primaryColor }}>Browse</p>
          <h1 className="text-3xl md:text-4xl font-bold text-white">Categories</h1>
          <p className="text-slate-400 mt-2">Find exactly what you need by category.</p>
        </div>
      </div>

      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
            <button
              onClick={() => setActiveCategory("all")}
              className="flex-shrink-0 px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200"
              style={activeCategory === "all" ? { backgroundColor: siteConfig.primaryColor, color: "white" } : { backgroundColor: "#f1f5f9", color: "#475569" }}
            >
              All
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.slug)}
                className="flex-shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200"
                style={activeCategory === cat.slug ? { backgroundColor: siteConfig.primaryColor, color: "white" } : { backgroundColor: "#f1f5f9", color: "#475569" }}
              >
                <Tag className="w-3.5 h-3.5" />
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      <main className="flex-1 py-10" style={{ backgroundColor: siteConfig.backgroundColor }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="bg-white rounded-2xl h-72 animate-pulse border border-slate-100" />
              ))}
            </div>
          ) : (
            <>
              {filteredProducts.length > 0 && (
                <div className="mb-12">
                  <div className="flex items-center gap-2 mb-6">
                    <Package className="w-5 h-5" style={{ color: siteConfig.primaryColor }} />
                    <h2 className="text-xl font-bold text-slate-800">Products ({filteredProducts.length})</h2>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredProducts.map((p) => <ProductCard key={p.id} product={p} />)}
                  </div>
                </div>
              )}
              {filteredRentals.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-6">
                    <CalendarDays className="w-5 h-5" style={{ color: siteConfig.accentColor }} />
                    <h2 className="text-xl font-bold text-slate-800">Rentals ({filteredRentals.length})</h2>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {filteredRentals.map((r) => <RentalCard key={r.id} rental={r} />)}
                  </div>
                </div>
              )}
              {filteredProducts.length === 0 && filteredRentals.length === 0 && (
                <div className="flex flex-col items-center justify-center py-24 text-center">
                  <Tag className="w-14 h-14 text-slate-300 mb-4" />
                  <h3 className="text-xl font-semibold text-slate-700 mb-2">Nothing here yet</h3>
                  <p className="text-slate-400 text-sm">No items found in this category.</p>
                </div>
              )}
            </>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
