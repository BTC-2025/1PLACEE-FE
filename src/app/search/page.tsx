"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { formatPrice, getCatalogCms, getRecommendations, listingHref, listingImage, searchSellerListings } from "@/lib/sellerListing";

type SearchItem = { id: string; title: string; category: string; stock: number; brand?: string; inclusivePaise?: number };
type CategoryOption = { id: string; name: string; slug: string };

export default function SearchPage() {
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState("relevance");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [items, setItems] = useState<SearchItem[]>([]);
  const [recommended, setRecommended] = useState<SearchItem[]>([]);
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const initialQ = params.get("q");
    const initialCat = params.get("category");
    if (initialQ) setQ(initialQ);
    if (initialCat) setCategory(initialCat);
    setReady(true);
    getCatalogCms("B2C").then((d) => setCategories(Array.isArray(d?.categories) ? d.categories : [])).catch(() => {});
    getRecommendations(8).then((r) => setRecommended(Array.isArray(r) ? r : [])).catch(() => {});
  }, []);

  useEffect(() => {
    if (!ready) return;
    setFailed(false);
    let active = true;
    setLoading(true);
    const timer = window.setTimeout(() => searchSellerListings(q, category, 24, sort, inStockOnly)
      .then((res) => { if (active) setItems(Array.isArray(res) ? res : []); })
      .catch(() => { if (active) setFailed(true); })
      .finally(() => { if (active) setLoading(false); }), 180);
    return () => { active = false; clearTimeout(timer); };
  }, [ready, q, category, sort, inStockOnly]);

  return (
    <main className="mx-auto max-w-7xl px-4 py-6 space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
        <h1 className="text-lg font-extrabold text-slate-900">Search 1PLACEE Catalog</h1>
        <div className="flex flex-wrap gap-3">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search products, brands, categories..."
            className="min-w-[220px] flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
          <select aria-label="Filter catalog by category" value={category} onChange={(e) => setCategory(e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 text-sm">
            <option value="">All Categories</option>
            {category && !categories.some(c => c.name === category) && <option value={category}>{category}</option>}
            {categories.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
          </select>
          <select value={sort} onChange={(e) => setSort(e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 text-sm">
            <option value="relevance">Relevance</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="newest">Newest</option>
          </select>
          <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
            <input type="checkbox" checked={inStockOnly} onChange={(e) => setInStockOnly(e.target.checked)} />
            In Stock Only
          </label>
        </div>
      </div>

      {loading ? (
        <p className="text-sm text-slate-500">Searching verified listings...</p>
      ) : failed ? (
        <p role="alert">Catalog search is temporarily unavailable. Please try again.</p>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-600">
          No matching approved listings found.
        </div>
      ) : (
        <div className="grid gap-4 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
          {items.map((item) => (
            <Link key={item.id} href={listingHref(item.id)} className="rounded-2xl border border-slate-200 bg-white p-3 hover:border-[#004aad] transition-colors space-y-2">
              <img src={listingImage(item.id, 0)} alt={item.title} className="h-36 w-full rounded-xl object-contain bg-slate-50" />
              <p className="text-xs font-bold text-slate-900 line-clamp-2">{item.title}</p>
              <p className="text-[11px] text-slate-500">{item.category}{item.brand ? ` · ${item.brand}` : ""}</p>
              <div className="flex items-center justify-between">
                <span className="text-sm font-black text-[#004aad]">{typeof item.inclusivePaise === "number" ? formatPrice(item.inclusivePaise) : ""}</span>
                <span className="text-[10px] font-semibold text-slate-500">{item.stock > 0 ? "In stock" : "Out of stock"}</span>
              </div>
            </Link>
          ))}
        </div>
      )}

      {recommended.length > 0 && (
        <section className="space-y-3 pt-4 border-t border-slate-200">
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-700">Recommended Verified Products</h2>
          <div className="grid gap-4 grid-cols-2 sm:grid-cols-4">
            {recommended.map((item) => (
              <Link key={item.id} href={listingHref(item.id)} className="rounded-xl border border-slate-200 bg-white p-3 hover:border-[#004aad] space-y-1">
                <p className="text-xs font-bold text-slate-900 line-clamp-2">{item.title}</p>
                <p className="text-[11px] text-slate-500">{item.category}</p>
                {typeof item.inclusivePaise === "number" && <p className="text-xs font-black text-[#004aad]">{formatPrice(item.inclusivePaise)}</p>}
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

