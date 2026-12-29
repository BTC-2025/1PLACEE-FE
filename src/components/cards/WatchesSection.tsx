"use client";

import React, { useRef, useState, useEffect } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { SellerCard } from "../SellerCatalog";
import { sellerCatalogUrl, type SellerListing } from "@/lib/sellerListing";

export const WatchesSection: React.FC = () => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [products, setProducts] = useState<SellerListing[]>([]);
  useEffect(() => {
    const request = new AbortController();
    fetch(sellerCatalogUrl + "?category=Watches", { cache: "no-store", signal: request.signal })
      .then(response => response.ok ? response.json() : [])
      .then(rows => { if (Array.isArray(rows)) setProducts(rows); })
      .catch(() => { /* Optional rail stays hidden if the catalog is offline. */ });
    return () => request.abort();
  }, []);
  if (!products.length) return null;

  const scroll = (direction: "left" | "right") => {
    if (scrollRef.current) {
      const scrollAmount = direction === "left" ? -380 : 380;
      scrollRef.current.scrollBy({ left: scrollAmount, behavior: "smooth" });
    }
  };

  return (
    <div role="region" aria-label="Watches" className="w-full space-y-2.5 select-none my-4">
      {/* Header with Title on Left and 'View All >' on Right */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight">
          Watches
        </h2>
        <Link
          href="/search?category=Watches"
          className="text-sm font-bold text-gray-800 hover:text-[#1559ac] flex items-center gap-0.5 transition"
        >
          <span>View All</span>
          <ChevronRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Main Container with 2 parts: Left Luxury Watches Poster + Right Slide Carousel with Navigation */}
      <div className="w-full flex flex-col lg:flex-row gap-3 sm:gap-4 items-stretch">
        
        {/* 1. Left Feature Banner: Luxury Watches Trio Showcase */}
        <Link
          href="/search?category=Watches"
          className="lg:w-[260px] xl:w-[290px] shrink-0 rounded-2xl overflow-hidden group shadow-xs hover:shadow-md transition-all duration-300 border border-blue-100 bg-[#eef5fd] flex items-center justify-center cursor-pointer min-h-[260px] lg:min-h-full"
        >
          <img loading="lazy" decoding="async"
            src="/banners/watches-poster.png"
            alt="Luxury Watches Showcase"
            className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
          />
        </Link>

        {/* 2. Right Products Carousel with Soft Lilac Background & Left/Right Arrows */}
        <div className="flex-1 rounded-2xl bg-gray-100 p-3 sm:p-4.5 relative flex items-center min-w-0 border border-gray-200">
          
          {/* Left Arrow Button */}
          <button hidden={products.length < 2}
            onClick={() => scroll("left")}
            aria-label="Previous Watches"
            className="absolute left-1.5 top-1/2 -translate-y-1/2 w-8 h-14 sm:w-9 sm:h-16 bg-white/95 hover:bg-white text-gray-700 rounded-lg flex items-center justify-center shadow-md z-20 border border-gray-200/80 transition cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5 stroke-[2.2]" />
          </button>

          {/* Product Items Scroll Track */}
          <div
            ref={scrollRef}
            className="w-full flex items-stretch gap-3 overflow-x-auto no-scrollbar scroll-smooth px-6 sm:px-8 py-1"
          >
            {products.map(product => (
              <div key={product.id} className="w-44 shrink-0">
                <SellerCard product={product} />
              </div>
            ))}
          </div>

          {/* Right Arrow Button */}
          <button hidden={products.length < 2}
            onClick={() => scroll("right")}
            aria-label="Next Watches"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 w-8 h-14 sm:w-9 sm:h-16 bg-white/95 hover:bg-white text-gray-700 rounded-lg flex items-center justify-center shadow-md z-20 border border-gray-200/80 transition cursor-pointer"
          >
            <ChevronRight className="w-5 h-5 stroke-[2.2]" />
          </button>
        </div>
      </div>
    </div>
  );
};
