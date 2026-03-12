import Link from "next/link";
import { ShoppingBag, Phone, Mail, MapPin } from "lucide-react";
import siteConfig from "@/config/siteConfig";

export default function Footer() {
  return (
    <footer style={{ backgroundColor: siteConfig.navbarColor }} className="text-slate-300 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <ShoppingBag className="w-6 h-6" style={{ color: siteConfig.primaryColor }} />
              <span className="text-white font-bold text-lg">{siteConfig.businessName}</span>
            </div>
            <p className="text-sm leading-relaxed text-slate-400 max-w-xs">
              {siteConfig.tagline}
            </p>
          </div>

          <div>
            <h3 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">
              Quick Links
            </h3>
            <ul className="space-y-2 text-sm">
              {[
                { label: "Products", href: "/products" },
                { label: "Rentals", href: "/rentals" },
                { label: "Categories", href: "/categories" },
                { label: "About", href: "/about" },
                { label: "Contact", href: "/contact" },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="hover:text-white transition-colors duration-200"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">
              Contact
            </h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2">
                <Phone className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: siteConfig.primaryColor }} />
                <span>{siteConfig.contactPhone}</span>
              </li>
              <li className="flex items-start gap-2">
                <Mail className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: siteConfig.primaryColor }} />
                <span>{siteConfig.contactEmail}</span>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: siteConfig.primaryColor }} />
                <span>{siteConfig.contactAddress}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 mt-10 pt-6 flex flex-col sm:flex-row justify-between items-center gap-2 text-xs text-slate-500">
          <span>&copy; {new Date().getFullYear()} {siteConfig.businessName}. All rights reserved.</span>
          <span>Powered by MarketHub Template</span>
        </div>
      </div>
    </footer>
  );
}
