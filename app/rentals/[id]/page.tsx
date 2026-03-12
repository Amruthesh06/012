"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, MessageCircle, Calendar, Clock, Tag } from "lucide-react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { supabase } from "@/lib/supabaseClient";
import siteConfig from "@/config/siteConfig";
import type { Rental } from "@/lib/types";

export default function RentalDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [rental, setRental] = useState<Rental | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const { data } = await supabase.from("rentals").select("*").eq("id", id).maybeSingle();
      if (!data) { router.push("/rentals"); return; }
      setRental(data);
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

  if (!rental) return null;

  const whatsappUrl = `${siteConfig.whatsappLink}?text=${encodeURIComponent(`Hi, I'd like to rent: ${rental.name}`)}`;

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1 py-10" style={{ backgroundColor: siteConfig.backgroundColor }}>
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link href="/rentals" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 mb-8 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to Rentals
          </Link>
          <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="grid grid-cols-1 md:grid-cols-2">
              <div className="relative aspect-square overflow-hidden">
                <img
                  src={rental.image || "https://images.pexels.com/photos/1170412/pexels-photo-1170412.jpeg?auto=compress&cs=tinysrgb&w=800"}
                  alt={rental.name}
                  className="w-full h-full object-cover"
                />
                <div className={`absolute top-4 left-4 px-3 py-1.5 rounded-full text-xs font-semibold text-white ${rental.availability ? "bg-emerald-500" : "bg-slate-400"}`}>
                  {rental.availability ? "Available Now" : "Currently Rented"}
                </div>
              </div>
              <div className="p-8 md:p-10 flex flex-col">
                <div className="flex items-center gap-2 mb-4">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full text-white" style={{ backgroundColor: siteConfig.navbarColor }}>
                    <Tag className="w-3 h-3" />{rental.category || "General"}
                  </span>
                </div>
                <h1 className="text-2xl md:text-3xl font-bold text-slate-800 mb-3 leading-tight">{rental.name}</h1>
                <p className="text-slate-500 leading-relaxed mb-6 flex-1">{rental.description || "No description available."}</p>
                <div className="mb-6 p-4 rounded-2xl" style={{ backgroundColor: `${siteConfig.primaryColor}08` }}>
                  <p className="text-xs text-slate-500 mb-1 flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> Daily Rate</p>
                  <span className="text-4xl font-bold" style={{ color: siteConfig.primaryColor }}>
                    {siteConfig.currencySymbol}{rental.price_per_day.toLocaleString()}
                  </span>
                  <span className="text-slate-400 text-sm ml-2">/ day</span>
                </div>
                <div className="flex flex-col gap-3">
                  {rental.availability ? (
                    <a
                      href={rental.contact_link || whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2 py-3.5 rounded-xl font-bold text-white text-base transition-all duration-200 hover:opacity-90 active:scale-95 shadow-md"
                      style={{ backgroundColor: "#25D366" }}
                    >
                      <MessageCircle className="w-5 h-5" /> Rent Now via WhatsApp
                    </a>
                  ) : (
                    <div className="flex items-center justify-center gap-2 py-3.5 rounded-xl font-bold text-slate-400 bg-slate-100 cursor-not-allowed">
                      Currently Unavailable
                    </div>
                  )}
                </div>
                <div className="mt-6 pt-6 border-t border-slate-100">
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <Calendar className="w-3.5 h-3.5" />
                    Listed {new Date(rental.created_at).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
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
