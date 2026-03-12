"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, ShoppingBag, Package, CalendarDays, Tag, MessageCircle, Star, Shield, Zap } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import RentalCard from "@/components/RentalCard";
import { supabase } from "@/lib/supabaseClient";
import siteConfig from "@/config/siteConfig";
import type { Product, Rental, Category } from "@/lib/types";

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [rentals, setRentals] = useState<Rental[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [counts, setCounts] = useState({ products: 0, rentals: 0, categories: 0 });

  useEffect(() => {
    async function load() {
      const [{ data: prods }, { data: rents }, { data: cats }, { count: pCount }, { count: rCount }, { count: cCount }] =
        await Promise.all([
          supabase.from("products").select("*").eq("is_active", true).order("created_at", { ascending: false }).limit(6),
          supabase.from("rentals").select("*").eq("is_active", true).order("created_at", { ascending: false }).limit(4),
          supabase.from("categories").select("*").order("name").limit(8),
          supabase.from("products").select("*", { count: "exact", head: true }).eq("is_active", true),
          supabase.from("rentals").select("*", { count: "exact", head: true }).eq("is_active", true),
          supabase.from("categories").select("*", { count: "exact", head: true }),
        ]);
      setProducts(prods || []);
      setRentals(rents || []);
      setCategories(cats || []);
      setCounts({ products: pCount || 0, rentals: rCount || 0, categories: cCount || 0 });
    }
    load();
  }, []);

  const statItems = [
    { icon: Package, label: "Products Listed", value: counts.products },
    { icon: CalendarDays, label: "Items for Rent", value: counts.rentals },
    { icon: Tag, label: "Categories", value: counts.categories },
  ];

  const features = [
    { icon: Shield, title: "Trusted Sellers", description: "All products link to verified marketplace listings on Amazon, Flipkart, and more." },
    { icon: Zap, title: "Instant Inquiry", description: "Reach out via WhatsApp instantly to rent any item in our catalog." },
    { icon: Star, title: "Curated Selection", description: "Handpicked products and rental items across multiple categories." },
  ];

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />

      <section
        className="relative overflow-hidden"
        style={{ backgroundColor: siteConfig.navbarColor }}
      >
        <div className="absolute inset-0 opacity-10">
          <div
            className="absolute top-0 right-0 w-96 h-96 rounded-full blur-3xl"
            style={{ backgroundColor: siteConfig.primaryColor }}
          />
          <div
            className="absolute bottom-0 left-0 w-64 h-64 rounded-full blur-3xl"
            style={{ backgroundColor: siteConfig.accentColor }}
          />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-32">
          <div className="max-w-3xl">
            <div
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold mb-6"
              style={{ backgroundColor: `${siteConfig.primaryColor}20`, color: siteConfig.primaryColor }}
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              {siteConfig.tagline}
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-tight mb-6">
              Discover Products{" "}
              <span style={{ color: siteConfig.primaryColor }}>&amp; Rentals</span>{" "}
              You Love
            </h1>
            <p className="text-slate-300 text-lg md:text-xl leading-relaxed mb-10 max-w-2xl">
              Browse our curated catalog of products with direct marketplace links, or rent what you need by the day — delivered with a single message.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                href="/products"
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl font-semibold text-white transition-all duration-200 hover:opacity-90 hover:-translate-y-0.5 shadow-lg"
                style={{ backgroundColor: siteConfig.primaryColor }}
              >
                <Package className="w-4.5 h-4.5" />
                Browse Products
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/rentals"
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl font-semibold text-white border border-white/20 hover:bg-white/10 transition-all duration-200 hover:-translate-y-0.5"
              >
                <CalendarDays className="w-4.5 h-4.5" />
                View Rentals
              </Link>
            </div>
          </div>
        </div>

        <div
          className="relative"
          style={{ backgroundColor: siteConfig.navbarColor }}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-10">
            <div className="grid grid-cols-3 gap-4 md:gap-8 border-t border-white/10 pt-8">
              {statItems.map((stat) => {
                const Icon = stat.icon;
                return (
                  <div key={stat.label} className="text-center">
                    <Icon className="w-5 h-5 mx-auto mb-2 opacity-60" style={{ color: siteConfig.primaryColor }} />
                    <p className="text-2xl md:text-3xl font-bold text-white">{stat.value}+</p>
                    <p className="text-slate-400 text-xs md:text-sm mt-1">{stat.label}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {features.length > 0 && (
        <section className="py-16 bg-white border-b border-slate-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {features.map((feat) => {
                const Icon = feat.icon;
                return (
                  <div key={feat.title} className="flex items-start gap-4">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{ backgroundColor: `${siteConfig.primaryColor}15` }}
                    >
                      <Icon className="w-5 h-5" style={{ color: siteConfig.primaryColor }} />
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-800 mb-1">{feat.title}</h3>
                      <p className="text-slate-500 text-sm leading-relaxed">{feat.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {products.length > 0 && (
        <section className="py-16" style={{ backgroundColor: siteConfig.backgroundColor }}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between mb-10">
              <div>
                <p className="text-sm font-semibold uppercase tracking-wider mb-2" style={{ color: siteConfig.primaryColor }}>
                  Marketplace
                </p>
                <h2 className="text-3xl font-bold text-slate-800">Featured Products</h2>
              </div>
              <Link
                href="/products"
                className="hidden sm:flex items-center gap-1.5 text-sm font-semibold transition-colors hover:underline"
                style={{ color: siteConfig.primaryColor }}
              >
                View All <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
            <div className="mt-8 text-center sm:hidden">
              <Link
                href="/products"
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold text-white"
                style={{ backgroundColor: siteConfig.primaryColor }}
              >
                View All Products <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {rentals.length > 0 && (
        <section className="py-16 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between mb-10">
              <div>
                <p className="text-sm font-semibold uppercase tracking-wider mb-2" style={{ color: siteConfig.accentColor }}>
                  Rentals
                </p>
                <h2 className="text-3xl font-bold text-slate-800">Available to Rent</h2>
              </div>
              <Link
                href="/rentals"
                className="hidden sm:flex items-center gap-1.5 text-sm font-semibold transition-colors hover:underline"
                style={{ color: siteConfig.primaryColor }}
              >
                View All <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {rentals.map((r) => <RentalCard key={r.id} rental={r} />)}
            </div>
          </div>
        </section>
      )}

      {categories.length > 0 && (
        <section className="py-16" style={{ backgroundColor: siteConfig.backgroundColor }}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-10">
              <p className="text-sm font-semibold uppercase tracking-wider mb-2" style={{ color: siteConfig.primaryColor }}>
                Browse
              </p>
              <h2 className="text-3xl font-bold text-slate-800">Shop by Category</h2>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/categories?slug=${cat.slug}`}
                  className="group bg-white rounded-2xl p-5 text-center border border-slate-100 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300"
                >
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-3 transition-colors"
                    style={{ backgroundColor: `${siteConfig.primaryColor}15` }}
                  >
                    <Tag className="w-5 h-5" style={{ color: siteConfig.primaryColor }} />
                  </div>
                  <p className="font-semibold text-slate-700 text-sm">{cat.name}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <section
        className="py-20"
        style={{ backgroundColor: siteConfig.navbarColor }}
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Need Help Finding Something?
          </h2>
          <p className="text-slate-300 text-lg mb-8">
            Chat with us on WhatsApp — we respond fast.
          </p>
          <a
            href={`${siteConfig.whatsappLink}?text=${encodeURIComponent(siteConfig.whatsappMessage)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-xl font-bold text-white text-lg transition-all duration-200 hover:opacity-90 hover:-translate-y-0.5 shadow-lg"
            style={{ backgroundColor: "#25D366" }}
          >
            <MessageCircle className="w-5 h-5" />
            Chat on WhatsApp
          </a>
        </div>
      </section>

      <Footer />
    </div>
  );
}
