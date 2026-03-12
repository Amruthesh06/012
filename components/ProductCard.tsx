import Link from "next/link";
import { ExternalLink, Tag } from "lucide-react";
import siteConfig from "@/config/siteConfig";

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  external_link: string;
  created_at: string;
}

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden group hover:shadow-md transition-all duration-300 hover:-translate-y-1 flex flex-col">
      <div className="relative overflow-hidden aspect-[4/3]">
        <img
          src={product.image || "https://images.pexels.com/photos/5632373/pexels-photo-5632373.jpeg?auto=compress&cs=tinysrgb&w=600"}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div
          className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-xs font-semibold text-white"
          style={{ backgroundColor: siteConfig.navbarColor }}
        >
          <span className="flex items-center gap-1">
            <Tag className="w-3 h-3" />
            {product.category}
          </span>
        </div>
      </div>

      <div className="p-5 flex flex-col flex-1">
        <Link href={`/products/${product.id}`} className="hover:underline">
          <h3 className="font-semibold text-slate-800 text-base leading-snug mb-1 line-clamp-2">
            {product.name}
          </h3>
        </Link>
        <p className="text-slate-500 text-sm leading-relaxed line-clamp-2 mb-4 flex-1">
          {product.description}
        </p>

        <div className="flex items-center justify-between mt-auto">
          <span className="text-2xl font-bold" style={{ color: siteConfig.primaryColor }}>
            {siteConfig.currencySymbol}{product.price.toLocaleString()}
          </span>
          <a
            href={product.external_link}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white transition-all duration-200 hover:opacity-90 active:scale-95"
            style={{ backgroundColor: siteConfig.primaryColor }}
          >
            Buy Now
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
