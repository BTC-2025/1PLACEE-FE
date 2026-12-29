"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { formatPrice, getCatalogCms, listingHref } from "@/lib/sellerListing";

type CmsCategory = { id: string; name: string; slug: string; parentId?: string | null };
type CmsSection = { id: string; slot: string; title: string; subtitle: string; isSponsored: boolean; config?: { ctaHref?: string } };
type SponsoredAd = { campaignId: string; label: string; productId: string; title: string; category: string; inclusivePaise: number };
type Offer = { campaignId: string; label: string; terms: string; productId: string; title: string };

export function HomepageCmsBanner({ channel = "B2C" }: { channel?: "B2C" | "B2B" | "ALL" }) {
  const [categories, setCategories] = useState<CmsCategory[]>([]);
  const [sections, setSections] = useState<CmsSection[]>([]);
  const [ads, setAds] = useState<SponsoredAd[]>([]);
  const [offers, setOffers] = useState<Offer[]>([]);

  useEffect(() => {
    getCatalogCms(channel)
      .then((data) => {
        setCategories(Array.isArray(data?.categories) ? data.categories : []);
        // Section 1 already renders hero slides and the selected sponsored cards.
        setSections(Array.isArray(data?.sections) ? data.sections.filter((s: CmsSection) => !["hero", "hero-banner"].includes(s.slot)) : []);
        const featured = new Set((data?.promoSlots ?? []).map((p: { campaignId?: string }) => p.campaignId));
        setAds(Array.isArray(data?.sponsoredAds) ? data.sponsoredAds.filter((ad: SponsoredAd) => !featured.has(ad.campaignId)) : []);
        setOffers(Array.isArray(data?.offers) ? data.offers : []);
      })
      .catch(() => {});
  }, [channel]);

  if (!categories.length && !sections.length && !ads.length && !offers.length) {
    return null;
  }

  return (
    <section aria-label="Database Storefront & Sponsored Placements" className="mx-auto max-w-7xl px-4 py-4 space-y-5">
      {categories.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 mr-1">Categories:</span>
          {categories.slice(0, 14).map((c) => (
            <Link
              key={c.id}
              href={`/search?category=${encodeURIComponent(c.name)}`}
              className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700 hover:border-[#004aad] hover:text-[#004aad] transition"
            >
              {c.name}
            </Link>
          ))}
        </div>
      )}

      {sections.length > 0 && (
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {sections.map((s) => {
            const inner = (
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs hover:border-[#004aad] transition">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{s.slot}</span>
                  {s.isSponsored && (
                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                      Sponsored
                    </span>
                  )}
                </div>
                <h3 className="mt-1 text-sm font-extrabold text-slate-900">{s.title}</h3>
                {s.subtitle && <p className="mt-0.5 text-xs text-slate-600">{s.subtitle}</p>}
              </div>
            );
            return s.config?.ctaHref ? (
              <Link key={s.id} href={s.config.ctaHref}>{inner}</Link>
            ) : (
              <div key={s.id}>{inner}</div>
            );
          })}
        </div>
      )}

      {offers.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {offers.map((o) => (
            <Link
              key={o.campaignId}
              href={listingHref(o.productId)}
              className="rounded-xl border border-emerald-200 bg-emerald-50/60 px-3 py-2 text-xs text-emerald-900 hover:border-emerald-400"
            >
              <strong>{o.label}</strong> · {o.terms} ({o.title})
            </Link>
          ))}
        </div>
      )}

      {ads.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-600">Sponsored Products</h3>
            <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">Sponsored</span>
          </div>
          <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
            {ads.map((ad) => (
              <Link
                key={ad.campaignId}
                href={listingHref(ad.productId)}
                className="rounded-xl border border-amber-200/80 bg-white p-3 hover:border-[#004aad] transition-colors"
              >
                <span className="inline-block rounded bg-amber-50 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                  Sponsored · {ad.label}
                </span>
                <p className="mt-1 text-xs font-bold text-slate-900 line-clamp-2">{ad.title}</p>
                <p className="text-[11px] text-slate-500">{ad.category}</p>
                {typeof ad.inclusivePaise === "number" && (
                  <p className="mt-1 text-sm font-black text-[#004aad]">{formatPrice(ad.inclusivePaise)}</p>
                )}
              </Link>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
