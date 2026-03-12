"use client";

import { Shield, Users, Zap, Heart } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import siteConfig from "@/config/siteConfig";

export default function AboutPage() {
  const values = [
    { icon: Shield, title: "Trust & Quality", description: "Every product in our catalog links directly to verified marketplace listings." },
    { icon: Users, title: "Customer First", description: "We prioritize fast responses, clear pricing, and honest listings." },
    { icon: Zap, title: "Speed & Convenience", description: "Browse, discover, and connect with one click via WhatsApp." },
    { icon: Heart, title: "Built with Care", description: "Curated with love for our local community and beyond." },
  ];

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />

      <div className="py-20" style={{ backgroundColor: siteConfig.navbarColor }}>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-sm font-semibold uppercase tracking-wider mb-4" style={{ color: siteConfig.primaryColor }}>
            Our Story
          </p>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-6">About {siteConfig.businessName}</h1>
          <p className="text-slate-300 text-lg leading-relaxed max-w-2xl mx-auto">
            {siteConfig.tagline}. We connect buyers and renters with the best products and services.
          </p>
        </div>
      </div>

      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wider mb-4" style={{ color: siteConfig.primaryColor }}>
                Who We Are
              </p>
              <h2 className="text-3xl font-bold text-slate-800 mb-5">
                Your Trusted Marketplace & Rental Partner
              </h2>
              <p className="text-slate-500 leading-relaxed mb-4">
                {siteConfig.businessName} is a curated platform connecting shoppers with top marketplace products and offering rental services for everyday and special-occasion needs.
              </p>
              <p className="text-slate-500 leading-relaxed">
                We believe finding what you need should be simple, fast, and trustworthy. That's why every product links directly to verified sellers, and every rental inquiry goes straight to our team via WhatsApp.
              </p>
            </div>
            <div className="relative">
              <img
                src="https://images.pexels.com/photos/3184465/pexels-photo-3184465.jpeg?auto=compress&cs=tinysrgb&w=800"
                alt="Our team"
                className="rounded-3xl shadow-lg w-full object-cover aspect-[4/3]"
              />
              <div
                className="absolute -bottom-4 -left-4 w-24 h-24 rounded-2xl opacity-20"
                style={{ backgroundColor: siteConfig.primaryColor }}
              />
            </div>
          </div>
        </div>
      </section>

      <section className="py-20" style={{ backgroundColor: siteConfig.backgroundColor }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="text-sm font-semibold uppercase tracking-wider mb-2" style={{ color: siteConfig.primaryColor }}>
              What Drives Us
            </p>
            <h2 className="text-3xl font-bold text-slate-800">Our Core Values</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((val) => {
              const Icon = val.icon;
              return (
                <div key={val.title} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"
                    style={{ backgroundColor: `${siteConfig.primaryColor}15` }}
                  >
                    <Icon className="w-6 h-6" style={{ color: siteConfig.primaryColor }} />
                  </div>
                  <h3 className="font-bold text-slate-800 mb-2">{val.title}</h3>
                  <p className="text-slate-500 text-sm leading-relaxed">{val.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
