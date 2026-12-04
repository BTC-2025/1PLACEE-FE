"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Heart,
  Star,
  ShoppingCart,
  ShieldCheck,
  SlidersHorizontal,
  Check,
} from "lucide-react";
import { useCartStore } from "@/stores/cartStore";
import { useWishlistStore } from "@/stores/wishlistStore";

interface CatalogProduct {
  id: string;
  name: string;
  category: string;
  subcategory?: string;
  brand: string;
  price: number;
  originalPrice: number;
  discount: number;
  rating: number;
  reviewsCount: number;
  image: string;
  badge?: string;
  inStock: boolean;
}

const CATALOG_PRODUCTS: CatalogProduct[] = [
  {
    id: "p1",
    name: "OnePlus Nord CE4 Lite 5G (Super Silver, 8GB RAM, 128GB Storage)",
    category: "Electronics",
    brand: "OnePlus",
    price: 19999,
    originalPrice: 20999,
    discount: 5,
    rating: 4.5,
    reviewsCount: 3824,
    image: "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=500&q=80",
    badge: "Best Seller",
    inStock: true,
  },
  {
    id: "p2",
    name: "Samsung Galaxy S24 5G AI Smartphone (Onyx Black, 8GB, 256GB)",
    category: "Electronics",
    brand: "Samsung",
    price: 64999,
    originalPrice: 79999,
    discount: 19,
    rating: 4.7,
    reviewsCount: 2140,
    image: "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?auto=format&fit=crop&w=500&q=80",
    badge: "Hot Deal",
    inStock: true,
  },
  {
    id: "p3",
    name: "Apple iPhone 16 Pro (Natural Titanium, 128GB)",
    category: "Electronics",
    brand: "Apple",
    price: 119900,
    originalPrice: 129900,
    discount: 8,
    rating: 4.9,
    reviewsCount: 5120,
    image: "https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?auto=format&fit=crop&w=500&q=80",
    badge: "100% Genuine",
    inStock: true,
  },
  {
    id: "p4",
    name: "Kotty Men's Relaxed Fit Light Blue Cotton Blend Denim Jeans",
    category: "Men's Fashion",
    subcategory: "Pants",
    brand: "Kotty",
    price: 799,
    originalPrice: 1999,
    discount: 60,
    rating: 4.2,
    reviewsCount: 1420,
    image: "https://images.unsplash.com/photo-1542272604-780c96856592?auto=format&fit=crop&w=500&q=80",
    badge: "60% OFF",
    inStock: true,
  },
  {
    id: "p13",
    name: "American Tourister Hard-Shell Cabin Trolley Luggage 55cm",
    category: "Men's Fashion",
    subcategory: "Luggage",
    brand: "Samsung",
    price: 3499,
    originalPrice: 6999,
    discount: 50,
    rating: 4.6,
    reviewsCount: 1850,
    image: "https://images.unsplash.com/photo-1565026057447-bc90a3dceb87?auto=format&fit=crop&w=500&q=80",
    badge: "Best Seller",
    inStock: true,
  },
  {
    id: "p14",
    name: "Safari Polycarbonate 4-Wheel Check-in Suitcase 65cm (Black)",
    category: "Men's Fashion",
    subcategory: "Luggage",
    brand: "Lenovo",
    price: 4299,
    originalPrice: 8500,
    discount: 49,
    rating: 4.5,
    reviewsCount: 920,
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=500&q=80",
    inStock: true,
  },
  {
    id: "p15",
    name: "Men's Classic Crew Neck Cotton T-Shirt (Jet Black)",
    category: "Men's Fashion",
    subcategory: "T-Shirts & Polos",
    brand: "Kotty",
    price: 499,
    originalPrice: 999,
    discount: 50,
    rating: 4.4,
    reviewsCount: 2310,
    image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=500&q=80",
    badge: "50% OFF",
    inStock: true,
  },
  {
    id: "p16",
    name: "Men's Lightweight Running & Casual Sneakers (Red/White)",
    category: "Men's Fashion",
    subcategory: "Footwear",
    brand: "Kotty",
    price: 1299,
    originalPrice: 2599,
    discount: 50,
    rating: 4.3,
    reviewsCount: 1120,
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=500&q=80",
    inStock: true,
  },
  {
    id: "p5",
    name: "Women's Floral Georgette Anarkali Kurta Set with Dupatta",
    category: "Women's Fashion",
    brand: "Kotty",
    price: 1199,
    originalPrice: 2499,
    discount: 52,
    rating: 4.4,
    reviewsCount: 980,
    image: "https://images.unsplash.com/photo-1583391733956-6c78276477e2?auto=format&fit=crop&w=500&q=80",
    badge: "Trending",
    inStock: true,
  },
  {
    id: "p6",
    name: "Vitamin C Glow Serum 30ml + Sunscreen SPF 50 Combo",
    category: "Beauty",
    brand: "Philips",
    price: 499,
    originalPrice: 899,
    discount: 44,
    rating: 4.5,
    reviewsCount: 640,
    image: "https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=500&q=80",
    inStock: true,
  },
  {
    id: "p7",
    name: "Premium California Almonds & Mixed Dry Fruits 1kg Value Pack",
    category: "Grocery",
    brand: "Nutraj",
    price: 699,
    originalPrice: 1199,
    discount: 42,
    rating: 4.6,
    reviewsCount: 3120,
    image: "https://images.unsplash.com/photo-1599599810769-bcde5a160d32?auto=format&fit=crop&w=500&q=80",
    badge: "Best Seller",
    inStock: true,
  },
  {
    id: "p8",
    name: "Executive Hardcover Notebook + Smooth Gel Pen Set (Pack of 3)",
    category: "Stationery & Office",
    brand: "Classmate",
    price: 349,
    originalPrice: 499,
    discount: 30,
    rating: 4.3,
    reviewsCount: 410,
    image: "https://images.unsplash.com/photo-1531346878377-a5be20888e57?auto=format&fit=crop&w=500&q=80",
    inStock: true,
  },
  {
    id: "p9",
    name: "Atomic Habits & Psychology of Money Bestseller Book Combo",
    category: "Books & Media",
    brand: "Penguin",
    price: 449,
    originalPrice: 798,
    discount: 44,
    rating: 4.8,
    reviewsCount: 6250,
    image: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=500&q=80",
    badge: "Hot Deal",
    inStock: true,
  },
  {
    id: "p10",
    name: "Fissman Frying Pan Space Stone Aluminum 26cm - Non-Stick",
    category: "Home & Kitchen",
    brand: "Fissman",
    price: 1299,
    originalPrice: 2199,
    discount: 41,
    rating: 4.5,
    reviewsCount: 510,
    image: "https://images.unsplash.com/photo-1584990347449-a2d4c2c044c9?auto=format&fit=crop&w=500&q=80",
    inStock: true,
  },
  {
    id: "p11",
    name: "Lenovo IdeaPad Slim 3 Intel Core i5 12th Gen (16GB/512GB SSD)",
    category: "Electronics",
    brand: "Lenovo",
    price: 46990,
    originalPrice: 62990,
    discount: 25,
    rating: 4.4,
    reviewsCount: 1290,
    image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=500&q=80",
    inStock: true,
  },
  {
    id: "p12",
    name: "Philips 9-in-1 Men's Trimmer | All-in-One Grooming Kit",
    category: "Beauty",
    brand: "Philips",
    price: 1499,
    originalPrice: 2295,
    discount: 35,
    rating: 4.6,
    reviewsCount: 4120,
    image: "https://images.unsplash.com/photo-1621607512214-68297480165e?auto=format&fit=crop&w=500&q=80",
    inStock: true,
  },
];

const SUBCATEGORY_FILTERS: Record<string, { title: string; options: string[] }[]> = {
  luggage: [
    { title: "Luggage Type", options: ["Cabin Trolley", "Check-in Suitcase", "Duffel Bags", "Backpacks", "Travel Combos"] },
    { title: "Shell Type", options: ["Hard Shell (Polycarbonate)", "Soft Shell (Nylon)", "ABS"] },
    { title: "Wheel Type", options: ["4-Wheel 360° Spinner", "2-Wheel"] },
    { title: "Lock Type", options: ["TSA Lock", "Combination Lock", "Zipper Lock"] },
    { title: "Color", options: ["Black", "Silver", "Navy Blue", "Red", "Grey"] },
  ],
  footwear: [
    { title: "Categories", options: ["Men", "Women", "Kids", "Accessories", "Combo"] },
    { title: "Sub Categories", options: ["Casual Shoes", "Formal Shoes", "Sports Shoes", "Sandals", "Slippers", "Clogs", "Slides"] },
    { title: "Color", options: ["White", "Black", "Blue", "Red", "Green"] },
    { title: "Size", options: ["41", "42", "43", "44", "45"] },
    { title: "Closure Type", options: ["Slip-On", "Lace-Up", "Velcro Strap"] },
  ],
  "t-shirts & polos": [
    { title: "Style", options: ["Crew Neck", "Polo Collar", "V-Neck", "Henley", "Oversized"] },
    { title: "Fabric", options: ["100% Cotton", "Cotton Blend", "Polyester Dry-Fit"] },
    { title: "Size", options: ["S", "M", "L", "XL", "XXL"] },
    { title: "Color", options: ["Black", "White", "Navy", "Olive", "Grey"] },
  ],
  pants: [
    { title: "Fit", options: ["Relaxed Fit", "Slim Fit", "Regular Fit", "Cargo"] },
    { title: "Fabric", options: ["Denim", "Cotton Chino", "Linen"] },
    { title: "Waist Size", options: ["28", "30", "32", "34", "36"] },
  ],
};

const SUBCATEGORIES_BY_CAT: Record<string, string[]> = {
  "Men's Fashion": ["T-Shirts & Polos", "Pants", "Luggage", "Footwear", "Sportswear", "Accessories", "Jackets"],
  "Women's Fashion": ["Tops", "Dresses", "Sportswear", "Pants", "Sandals", "Footwear", "Handbags"],
  Beauty: ["Makeup", "Skincare", "Hairstyling Tools", "Hair Care", "Men's Care", "Bath & Body"],
  Grocery: ["Beverages", "Laundry & Dishwashing", "Cooking Oils", "Snacks & Sweets", "Dry Fruits"],
  "Stationery & Office": ["Calculators", "Writing Supplies", "Notebooks", "Desk Accessories"],
  "Books & Media": ["Self-help books", "Children's books", "Fiction", "Academic books"],
  Electronics: ["Smartphones", "Laptops", "Audio", "Accessories"],
  "Home & Kitchen": ["Cookware & Dining", "Kitchen Appliances", "Home Decor", "Storage"],
};

const CATEGORIES = [
  "All",
  "Electronics",
  "Men's Fashion",
  "Women's Fashion",
  "Beauty",
  "Grocery",
  "Stationery & Office",
  "Books & Media",
  "Home & Kitchen",
];

const BRANDS = [
  "OnePlus",
  "Samsung",
  "Apple",
  "Lenovo",
  "Fissman",
  "Philips",
  "Kotty",
  "Nutraj",
  "Classmate",
  "Penguin",
];

function ProductsListingContent() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("category") || "All";
  const initialSub = searchParams.get("sub") || "";
  const initialBrand = searchParams.get("brand") || "";

  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [selectedSub, setSelectedSub] = useState<string>(initialSub);
  const [selectedBrands, setSelectedBrands] = useState<string[]>(
    initialBrand ? [initialBrand] : []
  );
  const [priceRange, setPriceRange] = useState<string>("all");
  const [minRating, setMinRating] = useState<number>(0);
  const [minDiscount, setMinDiscount] = useState<number>(0);
  const [sortBy, setSortBy] = useState<"popularity" | "price-asc" | "price-desc" | "discount">("popularity");
  const [mounted, setMounted] = useState(false);

  const { addToCart } = useCartStore();
  const { toggleWishlist, isInWishlist } = useWishlistStore();
  const [addedId, setAddedId] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const cat = searchParams.get("category");
    const sub = searchParams.get("sub");
    const br = searchParams.get("brand");
    if (cat) setSelectedCategory(cat);
    setSelectedSub(sub || "");
    if (br) setSelectedBrands([br]);
  }, [searchParams]);

  const toggleBrand = (brand: string) => {
    setSelectedBrands((prev) =>
      prev.includes(brand) ? prev.filter((b) => b !== brand) : [...prev, brand]
    );
  };

  const clearAll = () => {
    setSelectedCategory("All");
    setSelectedSub("");
    setSelectedBrands([]);
    setPriceRange("all");
    setMinRating(0);
    setMinDiscount(0);
  };

  const filtered = CATALOG_PRODUCTS.filter((p) => {
    if (selectedCategory !== "All" && p.category.toLowerCase() !== selectedCategory.toLowerCase()) {
      return false;
    }
    if (selectedSub && p.subcategory && p.subcategory.toLowerCase() !== selectedSub.toLowerCase()) {
      return false;
    }
    if (selectedBrands.length > 0 && !selectedBrands.includes(p.brand)) {
      return false;
    }
    if (priceRange === "under-500" && p.price >= 500) return false;
    if (priceRange === "500-2000" && (p.price < 500 || p.price > 2000)) return false;
    if (priceRange === "2000-10000" && (p.price < 2000 || p.price > 10000)) return false;
    if (priceRange === "over-10000" && p.price <= 10000) return false;
    if (minRating > 0 && p.rating < minRating) return false;
    if (minDiscount > 0 && p.discount < minDiscount) return false;
    return true;
  }).sort((a, b) => {
    if (sortBy === "price-asc") return a.price - b.price;
    if (sortBy === "price-desc") return b.price - a.price;
    if (sortBy === "discount") return b.discount - a.discount;
    return b.reviewsCount - a.reviewsCount;
  });

  const handleAddToCart = (p: CatalogProduct) => {
    addToCart(
      {
        id: p.id,
        title: p.name,
        name: p.name,
        description: p.name,
        price: p.price,
        originalPrice: p.originalPrice,
        discount: p.discount,
        rating: p.rating,
        reviewsCount: p.reviewsCount,
        imageUrl: p.image,
        image: p.image,
        category: p.category,
        inStock: p.inStock,
      },
      1
    );
    setAddedId(p.id);
    setTimeout(() => setAddedId(null), 1200);
  };

  return (
    <div className="w-full bg-[#f8fafc] min-h-[85vh] py-5 select-none">
      <div className="max-w-[1440px] mx-auto px-3 sm:px-6 space-y-4">
        {/* Breadcrumb */}
        <div className="text-xs text-gray-500 flex items-center gap-1.5">
          <Link href="/" className="hover:text-[#004aad]">Home</Link>
          <span>›</span>
          <button
            type="button"
            onClick={() => setSelectedSub("")}
            className="hover:text-[#004aad] cursor-pointer"
          >
            {selectedCategory !== "All" ? selectedCategory : "All Products"}
          </button>
          {selectedSub && (
            <>
              <span>›</span>
              <span className="text-[#004aad] font-bold">{selectedSub}</span>
            </>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Filter Sidebar (Amazon + Flipkart Style) */}
          <aside className="lg:col-span-3 bg-white rounded-2xl border border-gray-200 p-4 space-y-5 shadow-2xs">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-[#004aad]" />
                <h2 className="text-sm font-black text-gray-900">Filters</h2>
              </div>
              <button
                type="button"
                onClick={clearAll}
                className="text-[11px] font-bold text-[#004aad] hover:underline cursor-pointer"
              >
                CLEAR ALL
              </button>
            </div>

            {/* Categories / Sub Categories */}
            {selectedSub ? (
              <div className="space-y-4">
                <button
                  type="button"
                  onClick={() => setSelectedSub("")}
                  className="text-[11px] font-bold text-[#004aad] hover:underline cursor-pointer block"
                >
                  ‹ All {selectedCategory !== "All" ? selectedCategory : "Categories"}
                </button>
                {(
                  SUBCATEGORY_FILTERS[selectedSub.toLowerCase()] || [
                    { title: `${selectedSub} Type`, options: ["Popular", "Best Seller", "New Arrivals", "Value Packs"] },
                    { title: "Color / Variant", options: ["Black", "White", "Blue", "Silver"] },
                  ]
                ).map((group) => (
                  <div key={group.title} className="space-y-1.5 border-t border-gray-100 pt-3 first:border-t-0 first:pt-0">
                    <p className="text-[11px] font-black text-gray-500 uppercase tracking-wider mb-1.5">
                      {group.title}
                    </p>
                    {group.options.map((opt) => (
                      <label key={opt} className="flex items-center gap-2 text-xs text-gray-700 cursor-pointer">
                        <input type="checkbox" />
                        <span>{opt}</span>
                      </label>
                    ))}
                  </div>
                ))}
              </div>
            ) : selectedCategory !== "All" && SUBCATEGORIES_BY_CAT[selectedCategory] ? (
              <div className="space-y-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory("All");
                    setSelectedSub("");
                  }}
                  className="text-[11px] font-bold text-[#004aad] hover:underline mb-1 cursor-pointer block"
                >
                  ‹ All Categories
                </button>
                <p className="text-[11px] font-black text-gray-500 uppercase tracking-wider mb-2">
                  {selectedCategory} Sub Categories
                </p>
                <button
                  type="button"
                  onClick={() => setSelectedSub("")}
                  className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs transition cursor-pointer ${
                    !selectedSub
                      ? "bg-blue-50 text-[#004aad] font-bold"
                      : "text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  All {selectedCategory}
                </button>
                {SUBCATEGORIES_BY_CAT[selectedCategory].map((sub) => (
                  <button
                    key={sub}
                    type="button"
                    onClick={() => setSelectedSub(sub)}
                    className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs transition cursor-pointer ${
                      selectedSub.toLowerCase() === sub.toLowerCase()
                        ? "bg-blue-50 text-[#004aad] font-bold"
                        : "text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    {sub}
                  </button>
                ))}
              </div>
            ) : (
              <div className="space-y-1.5">
                <p className="text-[11px] font-black text-gray-500 uppercase tracking-wider mb-2">
                  Categories
                </p>
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setSelectedCategory(cat);
                      setSelectedSub("");
                    }}
                    className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs transition cursor-pointer ${
                      selectedCategory === cat
                        ? "bg-blue-50 text-[#004aad] font-bold"
                        : "text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}

            {/* Price */}
            <div className="space-y-1.5 border-t border-gray-100 pt-3">
              <p className="text-[11px] font-black text-gray-500 uppercase tracking-wider mb-1.5">
                Price
              </p>
              {[
                { id: "all", label: "All Prices" },
                { id: "under-500", label: "Under ₹500" },
                { id: "500-2000", label: "₹500 – ₹2,000" },
                { id: "2000-10000", label: "₹2,000 – ₹10,000" },
                { id: "over-10000", label: "Over ₹10,000" },
              ].map((pr) => (
                <label key={pr.id} className="flex items-center gap-2 text-xs text-gray-700 cursor-pointer">
                  <input
                    type="radio"
                    name="priceRange"
                    checked={priceRange === pr.id}
                    onChange={() => setPriceRange(pr.id)}
                  />
                  <span>{pr.label}</span>
                </label>
              ))}
            </div>

            {/* Brands */}
            <div className="space-y-1.5 border-t border-gray-100 pt-3">
              <p className="text-[11px] font-black text-gray-500 uppercase tracking-wider mb-1.5">
                Brands
              </p>
              <div className="max-h-40 overflow-y-auto space-y-1.5">
                {BRANDS.map((br) => (
                  <label key={br} className="flex items-center gap-2 text-xs text-gray-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedBrands.includes(br)}
                      onChange={() => toggleBrand(br)}
                    />
                    <span>{br}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Customer Ratings */}
            <div className="space-y-1.5 border-t border-gray-100 pt-3">
              <p className="text-[11px] font-black text-gray-500 uppercase tracking-wider mb-1.5">
                Customer Ratings
              </p>
              {[4, 3].map((r) => (
                <label key={r} className="flex items-center gap-2 text-xs text-gray-700 cursor-pointer">
                  <input
                    type="radio"
                    name="minRating"
                    checked={minRating === r}
                    onChange={() => setMinRating(r)}
                  />
                  <span>{r}★ &amp; above</span>
                </label>
              ))}
            </div>

            {/* Discount */}
            <div className="space-y-1.5 border-t border-gray-100 pt-3">
              <p className="text-[11px] font-black text-gray-500 uppercase tracking-wider mb-1.5">
                Discount
              </p>
              {[10, 30, 50].map((d) => (
                <label key={d} className="flex items-center gap-2 text-xs text-gray-700 cursor-pointer">
                  <input
                    type="radio"
                    name="minDiscount"
                    checked={minDiscount === d}
                    onChange={() => setMinDiscount(d)}
                  />
                  <span>{d}% off or more</span>
                </label>
              ))}
            </div>
          </aside>

          {/* Right Products Grid */}
          <main className="lg:col-span-9 space-y-4">
            {/* Top Sort Bar */}
            <div className="bg-white rounded-2xl border border-gray-200 px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-2xs">
              <p className="text-xs sm:text-sm font-bold text-gray-800">
                Showing {filtered.length} products
                {selectedCategory !== "All" ? ` in ${selectedCategory}` : ""}
              </p>
              <div className="flex items-center gap-2 text-xs overflow-x-auto">
                <span className="font-bold text-gray-500">Sort By:</span>
                {[
                  { id: "popularity", label: "Popularity" },
                  { id: "price-asc", label: "Price: Low to High" },
                  { id: "price-desc", label: "Price: High to Low" },
                  { id: "discount", label: "Biggest Discount" },
                ].map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSortBy(s.id as typeof sortBy)}
                    className={`px-3 py-1 rounded-full font-bold transition cursor-pointer whitespace-nowrap ${
                      sortBy === s.id
                        ? "bg-[#004aad] text-white"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Grid */}
            {filtered.length === 0 ? (
              <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center space-y-3">
                <p className="text-sm font-bold text-gray-800">No products match your filters</p>
                <button
                  type="button"
                  onClick={clearAll}
                  className="px-5 py-2 rounded-full bg-[#004aad] text-white text-xs font-bold cursor-pointer"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
                {filtered.map((p) => {
                  const wishlisted = mounted && isInWishlist(p.id);
                  const isAdded = addedId === p.id;
                  return (
                    <div
                      key={p.id}
                      className="bg-white rounded-2xl border border-gray-200 p-3.5 flex flex-col justify-between shadow-2xs hover:shadow-md transition relative group"
                    >
                      {/* Wishlist Heart */}
                      <button
                        type="button"
                        onClick={() =>
                          toggleWishlist({
                            id: p.id,
                            title: p.name,
                            name: p.name,
                            description: p.name,
                            price: p.price,
                            originalPrice: p.originalPrice,
                            discount: p.discount,
                            rating: p.rating,
                            reviewsCount: p.reviewsCount,
                            imageUrl: p.image,
                            image: p.image,
                            category: p.category,
                            inStock: p.inStock,
                          })
                        }
                        aria-label="Toggle wishlist"
                        className={`absolute top-3 right-3 z-10 w-7 h-7 rounded-full bg-white/90 border border-gray-200 flex items-center justify-center cursor-pointer transition ${
                          wishlisted ? "text-red-500" : "text-gray-400 hover:text-red-500"
                        }`}
                      >
                        <Heart className={`w-4 h-4 ${wishlisted ? "fill-red-500" : ""}`} />
                      </button>

                      {/* Image */}
                      <Link
                        href={`/products/${p.id}`}
                        className="w-full h-40 rounded-xl bg-gray-50 flex items-center justify-center p-2 mb-2.5 overflow-hidden"
                      >
                        <img
                          src={p.image}
                          alt={p.name}
                          className="max-w-full max-h-full object-contain group-hover:scale-105 transition-transform duration-300"
                        />
                      </Link>

                      {/* Info */}
                      <div className="space-y-1.5 flex-1 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-600 text-white text-[10px] font-bold">
                              {p.rating} <Star className="w-2.5 h-2.5 fill-white" />
                            </span>
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#004aad]">
                              <ShieldCheck className="w-3 h-3" />
                              100% Genuine
                            </span>
                          </div>

                          <Link
                            href={`/products/${p.id}`}
                            className="text-xs font-bold text-gray-900 hover:text-[#004aad] line-clamp-2 leading-snug"
                          >
                            {p.name}
                          </Link>
                        </div>

                        <div className="pt-1 space-y-2">
                          <div className="flex items-baseline gap-2">
                            <span className="text-base font-black text-gray-950">
                              ₹{p.price.toLocaleString("en-IN")}
                            </span>
                            <span className="text-xs text-gray-400 line-through">
                              ₹{p.originalPrice.toLocaleString("en-IN")}
                            </span>
                            <span className="text-xs font-bold text-emerald-600">
                              {p.discount}% off
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleAddToCart(p)}
                            className={`w-full py-2 rounded-full text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                              isAdded
                                ? "bg-emerald-600 text-white"
                                : "bg-amber-400 hover:bg-amber-500 text-gray-900"
                            }`}
                          >
                            {isAdded ? (
                              <>
                                <Check className="w-3.5 h-3.5" />
                                <span>Added to Cart</span>
                              </>
                            ) : (
                              <>
                                <ShoppingCart className="w-3.5 h-3.5" />
                                <span>Add to Cart</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<div className="min-h-[60vh] flex items-center justify-center text-sm text-gray-500">Loading products...</div>}>
      <ProductsListingContent />
    </Suspense>
  );
}

