"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, ExternalLink, Tag, Calendar, MessageCircle } from "lucide-react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { supabase } from "@/lib/supabaseClient";
import siteConfig from "@/config/siteConfig";
import type { Product } from "@/lib/types";

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const { data } = await supabase.from("products").select("*").eq("id", id).maybeSingle();
      if (!data) { router.push("/products"); return; }
      setProduct(data);
      setLoading(false);
    }
    load();
  }, [id, router]);

  if (loading) {
    return (
      <div className="flex flex-col min-h-screen">
        <Navbar />
        <div className="flex-1 flex items-center justify-center" style={{ backgroundColor: siteConfig.backgroundColor }}>
          <div className="w-8 h-8 rounded-full border-4 border-t-transparent animate-spin" style={{ borderColor: siteConfig.primaryColor, borderTopColor: "transparent" }} />
        </div>
      </div>
    );
  }

  if (!product) return null;

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1 py-10" style={{ backgroundColor: siteConfig.backgroundColor }}>
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link href="/products" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 mb-8 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to Products
          </Link>
          <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="grid grid-cols-1 md:grid-cols-2">
              <div className="aspect-square overflow-hidden">
                <img
                  src={product.image || "https://images.pexels.com/photos/5632373/pexels-photo-5632373.jpeg?auto=compress&cs=tinysrgb&w=800"}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-8 md:p-10 flex flex-col">
                <div className="flex items-center gap-2 mb-4">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full text-white" style={{ backgroundColor: siteConfig.navbarColor }}>
                    <Tag className="w-3 h-3" />{product.category || "General"}
                  </span>
                </div>
                <h1 className="text-2xl md:text-3xl font-bold text-slate-800 mb-3 leading-tight">{product.name}</h1>
                <p className="text-slate-500 leading-relaxed mb-6 flex-1">{product.description || "No description available."}</p>
                <div className="mb-6">
                  <span className="text-4xl font-bold" style={{ color: siteConfig.primaryColor }}>
                    {siteConfig.currencySymbol}{product.price.toLocaleString()}
                  </span>
                </div>
                <div className="flex flex-col gap-3">
                  <a
                    href={product.external_link || "#"}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 py-3.5 rounded-xl font-bold text-white text-base transition-all duration-200 hover:opacity-90 active:scale-95 shadow-md"
                    style={{ backgroundColor: siteConfig.primaryColor }}
                  >
                    Buy Now on Marketplace <ExternalLink className="w-4 h-4" />
                  </a>
                  <a
                    href={`${siteConfig.whatsappLink}?text=${encodeURIComponent(`Hi, I'm interested in: ${product.name}`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-sm border-2 transition-all duration-200 hover:bg-slate-50"
                    style={{ borderColor: siteConfig.primaryColor, color: siteConfig.primaryColor }}
                  >
                    <MessageCircle className="w-4 h-4" /> Ask on WhatsApp
                  </a>
                </div>
                <div className="mt-6 pt-6 border-t border-slate-100">
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <Calendar className="w-3.5 h-3.5" />
                    Added {new Date(product.created_at).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
