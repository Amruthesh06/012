import Link from "next/link";
import { MessageCircle, CircleCheck as CheckCircle, Circle as XCircle, Clock } from "lucide-react";
import siteConfig from "@/config/siteConfig";

export interface Rental {
  id: string;
  name: string;
  description: string;
  price_per_day: number;
  image: string;
  availability: boolean;
  contact_link: string;
  created_at: string;
}

interface RentalCardProps {
  rental: Rental;
}

export default function RentalCard({ rental }: RentalCardProps) {
  const whatsappUrl = `${siteConfig.whatsappLink}?text=${encodeURIComponent(
    `Hi, I'm interested in renting: ${rental.name}`
  )}`;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden group hover:shadow-md transition-all duration-300 hover:-translate-y-1 flex flex-col">
      <div className="relative overflow-hidden aspect-[4/3]">
        <img
          src={rental.image || "https://images.pexels.com/photos/1170412/pexels-photo-1170412.jpeg?auto=compress&cs=tinysrgb&w=600"}
          alt={rental.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div
          className={`absolute top-3 right-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
            rental.availability
              ? "bg-emerald-500 text-white"
              : "bg-slate-400 text-white"
          }`}
        >
          {rental.availability ? (
            <CheckCircle className="w-3 h-3" />
          ) : (
            <XCircle className="w-3 h-3" />
          )}
          {rental.availability ? "Available" : "Rented Out"}
        </div>
      </div>

      <div className="p-5 flex flex-col flex-1">
        <Link href={`/rentals/${rental.id}`} className="hover:underline">
          <h3 className="font-semibold text-slate-800 text-base leading-snug mb-1 line-clamp-2">
            {rental.name}
          </h3>
        </Link>
        <p className="text-slate-500 text-sm leading-relaxed line-clamp-2 mb-4 flex-1">
          {rental.description}
        </p>

        <div className="flex items-center justify-between mt-auto">
          <div>
            <span className="text-2xl font-bold" style={{ color: siteConfig.primaryColor }}>
              {siteConfig.currencySymbol}{rental.price_per_day.toLocaleString()}
            </span>
            <span className="text-slate-400 text-xs ml-1 flex items-center gap-0.5 mt-0.5">
              <Clock className="w-3 h-3" /> per day
            </span>
          </div>
          {rental.availability ? (
            <a
              href={rental.contact_link || whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white transition-all duration-200 hover:opacity-90 active:scale-95"
              style={{ backgroundColor: "#25D366" }}
            >
              <MessageCircle className="w-4 h-4" />
              Rent Now
            </a>
          ) : (
            <span className="px-4 py-2 rounded-xl text-sm font-medium bg-slate-100 text-slate-400 cursor-not-allowed">
              Unavailable
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
