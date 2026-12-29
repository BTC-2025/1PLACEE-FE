"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, RefreshCw, Sparkles, Zap } from "lucide-react";
import { formatPrice, getCatalogCms, listingHref, listingImage } from "@/lib/sellerListing";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1";
const API_ORIGIN = API_BASE.replace(/\/api\/v1\/?$/, "");

type CmsSection = {
  id: string;
  slot: string;
  title: string;
  subtitle: string;
  isSponsored?: boolean;
  endsAt?: string | null;
  config?: {
    imageUrl?: string;
    mobileImageUrl?: string;
    eyebrow?: string;
    deliveryBadge?: string;
    ctaLabel?: string;
    ctaHref?: string;
    secondaryLabel?: string;
    secondaryHref?: string;
  };
};

type PromoSlot = {
  productId: string;
  campaignId: string | null;
  sponsored: boolean;
  label: string;
  title: string;
  category: string;
  brand: string | null;
  stock: number;
  inclusivePaise: number | null;
  mrpPaise: number | null;
  rating: number | null;
  reviewCount: number;
  variantCount?: number;
  expires: string | null;
};

type HeroSlide = {
  id: string;
  eyebrow: string;
  deliveryBadge: string;
  title: string;
  subtitle: string;
  image: string;
  mobileImage?: string;
  primaryLabel: string;
  primaryHref: string;
  secondaryLabel: string;
  secondaryHref: string;
  counterLabel: string;
  isPreview: boolean;
};

type BentoCard = {
  key: string;
  topLabel: string;
  topLabelColor: string;
  rightTag: string;
  rightTagStyle: "mono" | "pill" | "rating" | "none";
  image: string;
  title: string;
  priceText: string;
  offerText: string;
  variantCount?: number;
  ctaLabel: string;
  ctaVariant: "coral" | "neutral" | "royal";
  href: string;
  campaignId?: string | null;
  isPreview: boolean;
};

/*
 * EXPLICIT DESIGN-PREVIEW FIXTURES (ONLY shown when URL includes ?preview=section1)
 * Never shown on normal customer homepage. Never triggers ad analytics or touches live DB/cart.
 */
const PREVIEW_HERO_SLIDES: HeroSlide[] = [
  {
    id: "preview-fragrance",
    eyebrow: "Design Preview · Signature Campaign",
    deliveryBadge: "Sample Delivery Pill",
    title: "Fragrances That Define You",
    subtitle: "Explicit preview mode only — live homepage renders PostgreSQL CMS campaigns.",
    image: "/section1/hero-fragrance.jpg",
    primaryLabel: "Shop Collection",
    primaryHref: "/search?category=Perfumes",
    secondaryLabel: "Explore Lookbook",
    secondaryHref: "/categories",
    counterLabel: "Preview Edit",
    isPreview: true,
  },
  {
    id: "preview-tech",
    eyebrow: "Design Preview · Tech Drop",
    deliveryBadge: "Sample Delivery Pill",
    title: "Chennai Express Tech Drops",
    subtitle: "Sample carousel slide for visual review only.",
    image: "/section1/hero-tech.jpg",
    primaryLabel: "Shop Tech",
    primaryHref: "/search?category=Mobiles",
    secondaryLabel: "Explore Deals",
    secondaryHref: "/search",
    counterLabel: "Preview Edit",
    isPreview: true,
  },
  {
    id: "preview-kitchen",
    eyebrow: "Design Preview · Home & Kitchen",
    deliveryBadge: "Sample Delivery Pill",
    title: "Chef-Grade Home & Kitchen",
    subtitle: "Sample carousel slide for visual review only.",
    image: "/section1/hero-kitchen.jpg",
    primaryLabel: "Shop Kitchen",
    primaryHref: "/search?category=Kitchen",
    secondaryLabel: "View Categories",
    secondaryHref: "/categories",
    counterLabel: "Preview Edit",
    isPreview: true,
  },
];

const PREVIEW_BENTO_CARDS: BentoCard[] = [
  {
    key: "preview-flash-1",
    topLabel: "Flash Drop",
    topLabelColor: "text-[#D83A18]",
    rightTag: "Sample",
    rightTagStyle: "mono",
    image: "/section1/card-iphone.jpg",
    title: "iPhone 16 Pro 5G",
    priceText: "₹1,29,900",
    offerText: "Preview",
    ctaLabel: "View Product",
    ctaVariant: "coral",
    href: "/search?q=iPhone",
    isPreview: true,
  },
  {
    key: "preview-spon-1",
    topLabel: "Teknum",
    topLabelColor: "text-[#0A47A9]",
    rightTag: "Sponsored",
    rightTagStyle: "pill",
    image: "/section1/card-stroller.jpg",
    title: "Nursery Stroller Pro",
    priceText: "₹8,499",
    offerText: "Preview",
    ctaLabel: "View Product",
    ctaVariant: "neutral",
    href: "/search?q=Stroller",
    isPreview: true,
  },
  {
    key: "preview-exp-1",
    topLabel: "Fashion",
    topLabelColor: "text-[#0E7A4B]",
    rightTag: "Sample",
    rightTagStyle: "mono",
    image: "/section1/card-linen.jpg",
    title: "Linen Summer Shirt",
    priceText: "₹1,199",
    offerText: "Preview",
    ctaLabel: "View Product",
    ctaVariant: "royal",
    href: "/search?q=Linen",
    isPreview: true,
  },
  {
    key: "preview-aud-1",
    topLabel: "Audio",
    topLabelColor: "text-[#0A47A9]",
    rightTag: "Sample",
    rightTagStyle: "mono",
    image: "/section1/card-earbuds.jpg",
    title: "ANC Earbuds Pro",
    priceText: "₹1,899",
    offerText: "Preview",
    ctaLabel: "View Product",
    ctaVariant: "royal",
    href: "/search?q=Earbuds",
    isPreview: true,
  },
];

function resolveMediaUrl(url?: string) {
  if (!url) return "";
  if (/^https?:\/\//i.test(url) || url.startsWith("data:")) return url;
  if (url.startsWith("/api/")) return `${API_ORIGIN}${url}`;
  return url;
}

function formatTimeRemaining(deadlineIso: string | null | undefined, nowMs: number): string {
  if (!deadlineIso) return "";
  const endMs = new Date(deadlineIso).getTime();
  if (Number.isNaN(endMs) || endMs <= nowMs) return "";
  const mins = Math.floor((endMs - nowMs) / 60000);
  if (mins < 60) return `${Math.max(1, mins)}m left`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 48) return `${hrs}h ${mins % 60}m left`;
  const days = Math.floor(hrs / 24);
  return `${days}d left`;
}

function getTabSessionId(): string {
  if (typeof window === "undefined") return "ssr";
  try {
    let sid = window.sessionStorage.getItem("1placee_ad_sid");
    if (!sid) {
      sid = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
      window.sessionStorage.setItem("1placee_ad_sid", sid);
    }
    return sid;
  } catch {
    return "anon";
  }
}

function trackAd(campaignId: string, event: "IMPRESSION" | "CLICK") {
  if (!campaignId || campaignId.startsWith("preview-")) return;
  const dedupKey = event === "IMPRESSION" ? `${campaignId}:${getTabSessionId()}` : undefined;
  fetch(`${API_BASE}/catalog/ads/event`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ campaignId, event, channel: "B2C", dedupKey }),
    keepalive: true,
  }).catch(() => { });
}

function SponsoredImpressionTracker({ campaignId }: { campaignId: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const firedRef = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || firedRef.current || !campaignId || campaignId.startsWith("preview-")) return;
    if (typeof IntersectionObserver === "undefined") return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting && e.intersectionRatio >= 0.5)) {
          if (!firedRef.current) {
            firedRef.current = true;
            trackAd(campaignId, "IMPRESSION");
          }
          obs.disconnect();
        }
      },
      { threshold: 0.5 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [campaignId]);

  return <span ref={ref} className="sr-only" aria-hidden="true" />;
}

export function RetailSection1Preview() {
  const [explicitPreview, setExplicitPreview] = useState(false);
  const [sections, setSections] = useState<CmsSection[]>([]);
  const [promoSlots, setPromoSlots] = useState<PromoSlot[]>([]);
  const [serverNowMs, setServerNowMs] = useState<number>(() => Date.now());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [slideIndex, setSlideIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    setExplicitPreview(params.get("preview") === "section1");
    const mq = window.matchMedia("(max-width: 639px)");
    const sync = () => setIsMobile(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const loadLiveCms = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getCatalogCms("B2C");
      setSections(Array.isArray(data?.sections) ? data.sections : []);
      setPromoSlots(Array.isArray(data?.promoSlots) ? data.promoSlots : []);
      if (data?.serverTime) {
        const ms = new Date(data.serverTime).getTime();
        if (!Number.isNaN(ms)) setServerNowMs(ms);
      } else {
        setServerNowMs(Date.now());
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load live storefront campaigns.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (explicitPreview) {
      setLoading(false);
      return;
    }
    void loadLiveCms();
  }, [explicitPreview, loadLiveCms]);

  // Real hero slides from Admin CMS (NO automatic sample fallback!)
  const heroSlides = useMemo<HeroSlide[]>(() => {
    if (explicitPreview) return PREVIEW_HERO_SLIDES;
    const cmsHeroes = sections.filter((s) => s.slot === "hero" || s.slot === "hero-banner");
    return cmsHeroes.map((s) => ({
      id: s.id,
      eyebrow: s.config?.eyebrow || (s.isSponsored ? "Sponsored Campaign" : ""),
      deliveryBadge: s.config?.deliveryBadge || "",
      title: s.title,
      subtitle: s.subtitle || "",
      image: resolveMediaUrl(s.config?.imageUrl),
      mobileImage: resolveMediaUrl(s.config?.mobileImageUrl),
      primaryLabel: s.config?.ctaLabel || "Shop Collection",
      primaryHref: s.config?.ctaHref || "/search",
      secondaryLabel: s.config?.secondaryLabel || "",
      secondaryHref: s.config?.secondaryHref || "",
      counterLabel: s.isSponsored ? "Sponsored" : "Featured",
      isPreview: false,
    }));
  }, [explicitPreview, sections]);

  // Real promo cards from PostgreSQL promoSlots (NO automatic sample fallback!)
  const bentoCards = useMemo<BentoCard[]>(() => {
    if (explicitPreview) return PREVIEW_BENTO_CARDS;
    return promoSlots.slice(0, 4).map((slot, idx) => {
      const countdown = slot.sponsored ? formatTimeRemaining(slot.expires, serverNowMs) : "";
      const hasDiscount =
        typeof slot.mrpPaise === "number" &&
        typeof slot.inclusivePaise === "number" &&
        slot.mrpPaise > slot.inclusivePaise &&
        slot.mrpPaise > 0;
      const pctOff = hasDiscount ? Math.round(((slot.mrpPaise! - slot.inclusivePaise!) / slot.mrpPaise!) * 100) : 0;
      const offerText = pctOff > 0 ? `${pctOff}% Off` : slot.inclusivePaise !== null ? "Incl. GST" : "";

      let rightTag = "";
      let rightTagStyle: BentoCard["rightTagStyle"] = "none";
      if (slot.sponsored) {
        rightTag = "Sponsored";
        rightTagStyle = "pill";
      } else if (countdown) {
        rightTag = countdown;
        rightTagStyle = "mono";
      } else if (slot.reviewCount > 0 && typeof slot.rating === "number") {
        rightTag = `★ ${slot.rating.toFixed(1)}`;
        rightTagStyle = "rating";
      } else if (slot.stock > 0 && slot.stock <= 5) {
        rightTag = `Only ${slot.stock} left`;
        rightTagStyle = "mono";
      }

      return {
        key: slot.campaignId ? `ad-${slot.campaignId}` : `prod-${slot.productId}`,
        topLabel: slot.sponsored ? (slot.brand || slot.category) : (slot.brand || slot.category),
        topLabelColor: slot.sponsored ? "text-[#0A47A9]" : idx === 0 ? "text-[#D83A18]" : idx === 2 ? "text-[#0E7A4B]" : "text-[#0A47A9]",
        rightTag,
        rightTagStyle,
        image: listingImage(slot.productId, 0),
        title: slot.title,
        priceText: typeof slot.inclusivePaise === "number" ? formatPrice(slot.inclusivePaise) : "View Price",
        offerText,
        variantCount: slot.variantCount,
        ctaLabel: slot.sponsored ? "View Offer" : "View Product",
        ctaVariant: slot.sponsored ? "neutral" : idx === 0 ? "coral" : "royal",
        href: listingHref(slot.productId),
        campaignId: slot.campaignId,
        isPreview: false,
      };
    });
  }, [explicitPreview, promoSlots, serverNowMs]);

  useEffect(() => {
    if (paused || heroSlides.length <= 1) return;
    const t = setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % heroSlides.length);
    }, 6000);
    return () => clearInterval(t);
  }, [paused, heroSlides.length]);

  // Loading skeleton (prevents layout shift, zero fake offers)
  if (loading) {
    return (
      <section
        id="today-deals"
        data-cms-section="hero-bento"
        data-cms-position="1"
        aria-busy="true"
        className="w-full max-w-[1500px] mx-auto px-2.5 sm:px-4 lg:px-5 pt-3 pb-2"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch animate-pulse">
          <div className="lg:col-span-7 rounded-2xl bg-slate-200 min-h-[380px] sm:min-h-[430px]" />
          <div className="lg:col-span-5 grid grid-cols-2 gap-3.5">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="rounded-2xl bg-slate-200 min-h-[205px]" />
            ))}
          </div>
        </div>
      </section>
    );
  }

  // API Error state (honest retryable message — never substitutes sample offers)
  if (error) {
    return (
      <section
        id="today-deals"
        data-cms-section="hero-bento"
        data-cms-position="1"
        className="w-full max-w-[1500px] mx-auto px-2.5 sm:px-4 lg:px-5 pt-3 pb-2"
      >
        <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-5 flex flex-wrap items-center justify-between gap-3 text-sm text-red-800">
          <span>Unable to load live storefront campaigns: {error}</span>
          <button
            type="button"
            onClick={() => void loadLiveCms()}
            className="inline-flex items-center gap-1.5 rounded-full bg-red-700 px-4 py-1.5 text-xs font-semibold text-white hover:bg-red-800 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Retry
          </button>
        </div>
      </section>
    );
  }

  // Empty live state (neither active hero slide nor eligible DB product)
  if (!explicitPreview && heroSlides.length === 0 && bentoCards.length === 0) {
    return (
      <section
        id="today-deals"
        data-cms-section="hero-bento"
        data-cms-position="1"
        className="w-full max-w-[1500px] mx-auto px-2.5 sm:px-4 lg:px-5 pt-3 pb-2"
      >
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center space-y-2">
          <p className="text-base font-bold text-[#1A1B22]">No live campaigns published yet</p>
          <p className="text-xs text-slate-500">
            Configure hero carousel slides in Admin Content CMS or approve products in Admin Catalog to populate this showcase.
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-2">
            <Link href="/search" className="rounded-full bg-[#0A47A9] px-5 py-2 text-xs font-semibold text-white hover:bg-[#07347D]">
              Browse Catalog
            </Link>
            <Link href="/categories" className="rounded-full border border-slate-200 px-5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
              All Categories
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const safeIndex = heroSlides.length ? slideIndex % heroSlides.length : 0;
  const activeSlide = heroSlides[safeIndex];
  const heroBg = activeSlide ? (isMobile && activeSlide.mobileImage ? activeSlide.mobileImage : activeSlide.image) : "";
  const slideNum = String(safeIndex + 1).padStart(2, "0");
  const totalNum = String(heroSlides.length).padStart(2, "0");

  return (
    <section
      id="today-deals"
      data-cms-section="hero-bento"
      data-cms-position="1"
      aria-label="Featured campaigns and today's best deals"
      className="w-full max-w-[1500px] mx-auto px-2.5 sm:px-4 lg:px-5 pt-3 pb-2"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* ================= LEFT (~60%): Live Admin CMS Hero Carousel (when present) ================= */}
        {activeSlide ? (
          <div
            className={`${bentoCards.length > 0 ? "lg:col-span-7" : "lg:col-span-12"} relative rounded-2xl overflow-hidden bg-[#23112B] min-h-[380px] sm:min-h-[430px] flex flex-col justify-between p-6 sm:p-8 shadow-sm group`}
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
          >
            {heroBg && (
              <img
                src={heroBg}
                alt={activeSlide.title}
                className="absolute inset-0 w-full h-full object-cover object-right transition-opacity duration-500"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-r from-[#23112B] via-[#23112B]/80 to-transparent" />

            {/* Top badges row (only render configured pills!) */}
            <div className="relative z-10 flex items-center justify-between gap-2 flex-wrap">
              {activeSlide.eyebrow ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 backdrop-blur-sm text-white px-3.5 py-1 text-[11px] sm:text-xs font-medium">
                  <Sparkles className="w-3.5 h-3.5 text-[#F5DFAF]" />
                  <span>{activeSlide.eyebrow}</span>
                </span>
              ) : (
                <span />
              )}
              {activeSlide.deliveryBadge && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#0E7A4B] text-white px-3.5 py-1 text-[11px] sm:text-xs font-semibold">
                  <Zap className="w-3.5 h-3.5" />
                  <span>{activeSlide.deliveryBadge}</span>
                </span>
              )}
            </div>

            {/* Center-left editorial typography + CTAs */}
            <div className="relative z-10 max-w-md flex flex-col gap-3.5 my-auto py-4">
              <h1 className="font-serif text-[34px] sm:text-[46px] font-medium leading-[1.08] tracking-tight text-white">
                {activeSlide.title}
              </h1>
              {activeSlide.subtitle && (
                <p className="text-sm sm:text-[15px] text-white/90 leading-relaxed max-w-[400px]">
                  {activeSlide.subtitle}
                </p>
              )}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href={activeSlide.primaryHref}
                  className="inline-flex items-center justify-center rounded-full bg-[#D83A18] hover:bg-[#c23315] text-white px-6 py-2.5 text-sm font-semibold transition-colors shadow-xs"
                >
                  {activeSlide.primaryLabel}
                </Link>
                {activeSlide.secondaryLabel && activeSlide.secondaryHref && (
                  <Link
                    href={activeSlide.secondaryHref}
                    className="inline-flex items-center justify-center rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-sm text-white px-5 py-2.5 text-sm font-semibold transition-colors"
                  >
                    {activeSlide.secondaryLabel}
                  </Link>
                )}
              </div>
            </div>

            {/* Bottom carousel dots, arrows & counter */}
            <div className="relative z-10 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2" role="tablist" aria-label="Hero campaign slides">
                {heroSlides.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    role="tab"
                    aria-selected={safeIndex === idx}
                    aria-label={`Slide ${idx + 1}: ${s.title}`}
                    onClick={() => setSlideIndex(idx)}
                    className={`h-2 rounded-full transition-all cursor-pointer ${safeIndex === idx ? "w-7 bg-white" : "w-2 bg-white/40 hover:bg-white/75"
                      }`}
                  />
                ))}
                {heroSlides.length > 1 && (
                  <div className="ml-2 flex items-center gap-1 opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                    <button
                      type="button"
                      aria-label="Previous campaign slide"
                      onClick={() => setSlideIndex((prev) => (prev - 1 + heroSlides.length) % heroSlides.length)}
                      className="w-6 h-6 rounded-full bg-white/15 hover:bg-white/30 text-white flex items-center justify-center cursor-pointer"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      aria-label="Next campaign slide"
                      onClick={() => setSlideIndex((prev) => (prev + 1) % heroSlides.length)}
                      className="w-6 h-6 rounded-full bg-white/15 hover:bg-white/30 text-white flex items-center justify-center cursor-pointer"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>

              <span className="font-mono text-xs text-white/85 hidden sm:inline">
                {slideNum} / {totalNum} • {activeSlide.counterLabel}
              </span>
            </div>
          </div>
        ) : null}

        {/* ================= RIGHT (~40%): Adaptive 1–4 Live Promotional Cards (Zero Empty Space) ================= */}
        {bentoCards.length > 0 && !activeSlide && bentoCards.length === 1 && (
          <article
            key={bentoCards[0].key}
            data-sponsored={bentoCards[0].rightTag === "Sponsored" ? "true" : "false"}
            data-preview-isolated={bentoCards[0].isPreview ? "true" : "false"}
            className="lg:col-span-12 group rounded-2xl bg-white border border-slate-200/80 p-5 sm:p-6 flex flex-col sm:flex-row items-center gap-6 shadow-xs hover:shadow-md transition-shadow"
          >
            {bentoCards[0].campaignId && !bentoCards[0].isPreview && (
              <SponsoredImpressionTracker campaignId={bentoCards[0].campaignId} />
            )}
            <Link
              href={bentoCards[0].href}
              onClick={() => {
                if (bentoCards[0].campaignId && !bentoCards[0].isPreview) trackAd(bentoCards[0].campaignId, "CLICK");
              }}
              className="w-full sm:w-64 h-48 sm:h-44 shrink-0 rounded-xl bg-[#F4F6FA] overflow-hidden block"
            >
              <img
                src={bentoCards[0].image}
                alt={bentoCards[0].title}
                className={`w-full h-full ${bentoCards[0].isPreview ? "object-cover" : "object-contain p-3"} group-hover:scale-105 transition-transform duration-300`}
              />
            </Link>
            <div className="flex-1 w-full flex flex-col gap-2.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className={`text-xs font-semibold ${bentoCards[0].topLabelColor}`}>{bentoCards[0].topLabel}</span>
                {bentoCards[0].rightTag && (
                  <span className="rounded-full bg-[#F4F6FA] px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                    {bentoCards[0].rightTag}
                  </span>
                )}
                {typeof bentoCards[0].variantCount === "number" && bentoCards[0].variantCount > 1 && (
                  <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#0A47A9]">
                    {bentoCards[0].variantCount} colours
                  </span>
                )}
              </div>
              <Link
                href={bentoCards[0].href}
                onClick={() => {
                  if (bentoCards[0].campaignId && !bentoCards[0].isPreview) trackAd(bentoCards[0].campaignId, "CLICK");
                }}
                className="text-xl sm:text-2xl font-bold text-[#1A1B22] leading-snug hover:text-[#0A47A9] transition-colors"
              >
                {bentoCards[0].title}
              </Link>
              <div className="flex flex-wrap items-baseline gap-2.5">
                <span className="text-2xl font-extrabold text-[#1A1B22] tabular-nums">{bentoCards[0].priceText}</span>
                {bentoCards[0].offerText && (
                  <span className="rounded-full bg-[#E6F6EE] px-2.5 py-0.5 text-xs font-semibold text-[#0E7A4B]">
                    {bentoCards[0].offerText}
                  </span>
                )}
              </div>
              <div className="pt-1 flex flex-wrap gap-3">
                <Link
                  href={bentoCards[0].href}
                  onClick={() => {
                    if (bentoCards[0].campaignId && !bentoCards[0].isPreview) trackAd(bentoCards[0].campaignId, "CLICK");
                  }}
                  className="inline-flex items-center justify-center rounded-full bg-[#D83A18] hover:opacity-95 px-7 py-2.5 text-sm font-semibold text-white transition"
                >
                  {bentoCards[0].ctaLabel}
                </Link>
                <Link
                  href="/search"
                  className="inline-flex items-center justify-center rounded-full border border-slate-200 hover:bg-slate-50 px-6 py-2.5 text-sm font-semibold text-slate-700 transition"
                >
                  Browse All
                </Link>
              </div>
            </div>
          </article>
        )}

        {bentoCards.length > 0 && (activeSlide || bentoCards.length > 1) && (
          <div
            className={`${activeSlide
                ? bentoCards.length === 1
                  ? "lg:col-span-5 grid grid-cols-1 gap-3.5 h-full"
                  : bentoCards.length === 2
                    ? "lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3.5 h-full"
                    : "lg:col-span-5 grid grid-cols-2 gap-3.5 h-full"
                : bentoCards.length === 2
                  ? "lg:col-span-12 grid grid-cols-1 sm:grid-cols-2 gap-4"
                  : bentoCards.length === 3
                    ? "lg:col-span-12 grid grid-cols-1 sm:grid-cols-3 gap-4"
                    : "lg:col-span-12 grid grid-cols-2 lg:grid-cols-4 gap-4"
              }`}
          >
            {bentoCards.map((card, idx) => (
              <article
                key={card.key}
                data-sponsored={card.rightTag === "Sponsored" ? "true" : "false"}
                data-preview-isolated={card.isPreview ? "true" : "false"}
                className={`${activeSlide && bentoCards.length === 3 && idx === 2 ? "col-span-2" : ""} group rounded-2xl bg-white border border-slate-200/80 p-3.5 flex flex-col justify-between gap-2 shadow-xs hover:shadow-md transition-shadow`}
              >
                {card.campaignId && !card.isPreview && (
                  <SponsoredImpressionTracker campaignId={card.campaignId} />
                )}

                <div className="flex items-center justify-between gap-1 min-w-0">
                  <span className={`text-[11px] sm:text-xs font-semibold truncate ${card.topLabelColor}`}>
                    {card.topLabel}
                  </span>
                  {card.rightTagStyle === "pill" ? (
                    <span className="shrink-0 rounded-full bg-[#F4F6FA] px-2 py-0.5 text-[10px] font-medium text-slate-600">
                      {card.rightTag}
                    </span>
                  ) : card.rightTagStyle === "mono" ? (
                    <span className="shrink-0 font-mono text-[10px] sm:text-[11px] text-slate-500 tabular-nums">
                      {card.rightTag}
                    </span>
                  ) : card.rightTagStyle === "rating" ? (
                    <span className="shrink-0 text-[11px] font-medium text-slate-600">{card.rightTag}</span>
                  ) : null}
                </div>

                <Link
                  href={card.href}
                  onClick={() => {
                    if (card.campaignId && !card.isPreview) trackAd(card.campaignId, "CLICK");
                  }}
                  className={`rounded-xl bg-[#F4F6FA] overflow-hidden block ${activeSlide && bentoCards.length === 1 ? "h-56 sm:h-64" : "h-[108px] sm:h-[116px]"
                    }`}
                >
                  <img
                    src={card.image}
                    alt={card.title}
                    className={`w-full h-full ${card.isPreview ? "object-cover" : "object-contain p-1.5"} group-hover:scale-105 transition-transform duration-300`}
                  />
                </Link>

                <div className="flex flex-col gap-0.5 min-w-0">
                  <Link
                    href={card.href}
                    onClick={() => {
                      if (card.campaignId && !card.isPreview) trackAd(card.campaignId, "CLICK");
                    }}
                    className="text-[13px] sm:text-[14px] font-bold text-[#1A1B22] leading-tight truncate hover:text-[#0A47A9] transition-colors"
                  >
                    {card.title}
                  </Link>
                  <div className="flex items-baseline gap-1.5 min-w-0 flex-wrap">
                    <span className="text-[14px] sm:text-[15px] font-bold text-[#1A1B22] tabular-nums">
                      {card.priceText}
                    </span>
                    {card.offerText && (
                      <span className="text-[11px] font-semibold text-[#0E7A4B] truncate">
                        {card.offerText}
                      </span>
                    )}
                    {typeof card.variantCount === "number" && card.variantCount > 1 && (
                      <span className="text-[10px] font-semibold text-[#0A47A9]">
                        · {card.variantCount} colours
                      </span>
                    )}
                  </div>
                </div>

                <Link
                  href={card.href}
                  onClick={() => {
                    if (card.campaignId && !card.isPreview) trackAd(card.campaignId, "CLICK");
                  }}
                  className={`w-full rounded-full py-1.5 text-center text-[11px] sm:text-xs font-semibold transition-all ${card.ctaVariant === "coral"
                      ? "bg-[#D83A18] text-white hover:opacity-95"
                      : card.ctaVariant === "neutral"
                        ? "bg-[#F4F6FA] text-[#1A1B22] hover:bg-slate-200/70"
                        : "bg-[#0A47A9] text-white hover:bg-[#07347D]"
                    }`}
                >
                  {card.ctaLabel}
                </Link>
              </article>
            ))}
          </div>
        )}
      </div>

      {explicitPreview && (
        <div className="mt-2 flex items-center justify-end">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-3 py-0.5 text-[10px] font-semibold text-amber-900">
            Explicit Design Preview (?preview=section1) · Sample Data Only · Analytics Disabled
          </span>
        </div>
      )}
    </section>
  );
}
