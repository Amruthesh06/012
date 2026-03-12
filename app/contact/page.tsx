"use client";

import { useState } from "react";
import { Phone, Mail, MapPin, MessageCircle, Send, CircleCheck as CheckCircle } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import siteConfig from "@/config/siteConfig";

export default function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [sent, setSent] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const text = `Hi, I'm ${form.name} (${form.email}). ${form.message}`;
    window.open(`${siteConfig.whatsappLink}?text=${encodeURIComponent(text)}`, "_blank");
    setSent(true);
    setTimeout(() => setSent(false), 4000);
    setForm({ name: "", email: "", message: "" });
  }

  const contactInfo = [
    { icon: Phone, label: "Phone", value: siteConfig.contactPhone, href: `tel:${siteConfig.contactPhone}` },
    { icon: Mail, label: "Email", value: siteConfig.contactEmail, href: `mailto:${siteConfig.contactEmail}` },
    { icon: MapPin, label: "Address", value: siteConfig.contactAddress, href: "#" },
  ];

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />

      <div className="py-16" style={{ backgroundColor: siteConfig.navbarColor }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-sm font-semibold uppercase tracking-wider mb-2" style={{ color: siteConfig.primaryColor }}>Get in Touch</p>
          <h1 className="text-3xl md:text-4xl font-bold text-white">Contact Us</h1>
          <p className="text-slate-400 mt-2">We respond fast — usually within minutes on WhatsApp.</p>
        </div>
      </div>

      <main className="flex-1 py-16" style={{ backgroundColor: siteConfig.backgroundColor }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div>
              <h2 className="text-2xl font-bold text-slate-800 mb-8">Send us a message</h2>
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Your Name</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-orange-400 bg-white text-slate-800"
                    placeholder="John Smith"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Email Address</label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-orange-400 bg-white text-slate-800"
                    placeholder="you@example.com"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Message</label>
                  <textarea
                    required
                    rows={5}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-orange-400 bg-white text-slate-800 resize-none"
                    placeholder="Tell us what you're looking for..."
                  />
                </div>
                <div className="flex flex-col gap-3">
                  <button
                    type="submit"
                    className="flex items-center justify-center gap-2 py-3.5 rounded-xl font-bold text-white transition-all duration-200 hover:opacity-90 active:scale-95"
                    style={{ backgroundColor: siteConfig.primaryColor }}
                  >
                    {sent ? <CheckCircle className="w-5 h-5" /> : <Send className="w-4 h-4" />}
                    {sent ? "Sent via WhatsApp!" : "Send via WhatsApp"}
                  </button>
                </div>
              </form>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-slate-800 mb-8">Contact Information</h2>
              <div className="space-y-5 mb-8">
                {contactInfo.map((item) => {
                  const Icon = item.icon;
                  return (
                    <a
                      key={item.label}
                      href={item.href}
                      className="flex items-start gap-4 p-5 bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow group"
                    >
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform"
                        style={{ backgroundColor: `${siteConfig.primaryColor}15` }}
                      >
                        <Icon className="w-5 h-5" style={{ color: siteConfig.primaryColor }} />
                      </div>
                      <div>
                        <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold mb-1">{item.label}</p>
                        <p className="text-slate-700 font-medium">{item.value}</p>
                      </div>
                    </a>
                  );
                })}
              </div>

              <a
                href={`${siteConfig.whatsappLink}?text=${encodeURIComponent(siteConfig.whatsappMessage)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-3 w-full py-4 rounded-2xl font-bold text-white text-base shadow-lg transition-all duration-200 hover:opacity-90 hover:-translate-y-0.5"
                style={{ backgroundColor: "#25D366" }}
              >
                <MessageCircle className="w-6 h-6" />
                Chat on WhatsApp — We're Online
              </a>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
