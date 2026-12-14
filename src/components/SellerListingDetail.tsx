"use client";

import Link from "next/link";
import { Choices, Feedback, PurchaseInfo } from "./ShoppingInfo";
import { ArrowLeft, Share2, Check, ChevronLeft, ChevronRight, Images, Minus, Package, Plus, X, ZoomIn } from "lucide-react";
import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { SimilarProducts } from "@/components/SimilarProducts";
import { ListingActions } from "@/components/ListingActions";
import { formatPrice, listingImage, type SellerListingDetails } from "@/lib/sellerListing";

function ProductGallery({ listing }: { listing: SellerListingDetails }) {
  const [selected, setSelected] = useState(0);
  const zoom = useRef<HTMLDialogElement>(null);
  const touchStart = useRef<number | null>(null);
  const count = listing.imageCount;
  const move = (step: number) => {
    setSelected((current) => (current + step + count) % count);
  };

  if (!count) {
    return <div className="grid min-h-64 place-content-center justify-items-center gap-3 rounded-3xl bg-slate-100 text-sm text-slate-600">
      <Images className="h-7 w-7" aria-hidden="true" /> No product images available
    </div>;
  }

  const source = listingImage(listing.id, selected);
  function enlarge(index: number) {
    setSelected(index);
    zoom.current?.showModal();
  }
  return (
    <section aria-label="Product gallery" className="min-w-0 rounded-2xl bg-slate-50 p-2 sm:p-4">
      <div className={"hidden gap-4 lg:grid " + (count > 1 ? "grid-cols-[4.5rem_minmax(0,1fr)]" : "")}>
        {count > 1 && <div aria-label="Choose product photo" className="flex max-h-[32rem] flex-col gap-2 overflow-y-auto p-0.5">
          {Array.from({ length: count }, (_, index) => (
            <button key={index} type="button" onClick={() => setSelected(index)} aria-pressed={selected === index}
              aria-label={"Select photo " + (index + 1)}
              className={"h-16 w-16 shrink-0 rounded-xl border p-1.5 focus-visible:outline-2 focus-visible:outline-blue-700 " +
                (selected === index ? "border-[#2249c7] bg-white ring-1 ring-[#2249c7]" : "border-[#e2e7f1] bg-white hover:border-slate-400")}>
              <img src={listingImage(listing.id, index)} alt="" loading={index ? "lazy" : "eager"} className="h-full w-full object-contain" />
            </button>
          ))}
        </div>}
        <button type="button" aria-label="Enlarge product image" onClick={() => enlarge(selected)}
          className="group relative grid min-w-0 place-items-center cursor-zoom-in rounded-xl bg-slate-50 px-4 py-12 focus-visible:outline-2 focus-visible:outline-blue-700">
          <img src={source} alt={listing.title} fetchPriority="high" className="h-[clamp(19rem,29vw,26rem)] w-full object-contain mix-blend-multiply" />
          {count > 1 && <span aria-live="polite" className="absolute bottom-3 left-3 rounded-full bg-[#eef2fb] px-3 py-1.5 text-xs font-bold text-[#283e72]">{selected + 1} / {count}</span>}
          <span className="absolute bottom-3 right-3 flex items-center gap-1.5 rounded-full bg-[#eef2fb] px-3 py-1.5 text-xs font-bold text-[#283e72] group-hover:bg-[#e0e8fc]">
            <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" /> Zoom
          </span>
        </button>
      </div>
      <div className="lg:hidden">
      <div
        className="relative min-w-0 overflow-hidden rounded-[1.6rem] bg-white"
        onTouchStart={(event) => { touchStart.current = event.changedTouches[0]?.clientX ?? null; }}
        onTouchEnd={(event) => {
          const end = event.changedTouches[0]?.clientX;
          if (count > 1 && end !== undefined && touchStart.current !== null) {
            const distance = end - touchStart.current;
            if (Math.abs(distance) > 45) move(distance > 0 ? -1 : 1);
          }
          touchStart.current = null;
        }}
      >
        <button
          type="button"
          onClick={() => zoom.current?.showModal()}
          aria-label="Enlarge product image"
          className="group relative block w-full cursor-zoom-in touch-pan-y px-6 pb-14 pt-5 sm:px-10 sm:pb-16"
        >
          <img src={source} alt={listing.title} className="h-[clamp(11rem,34vw,27rem)] w-full object-contain" />
          <span className="absolute bottom-3 right-3 flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-800 group-hover:bg-slate-200">
            <ZoomIn className="h-4 w-4" aria-hidden="true" /> Zoom
          </span>
        </button>
        {count > 1 && <>
          <button type="button" aria-label="Previous image" onClick={() => move(-1)} className="absolute left-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full border border-slate-200 bg-white shadow-sm hover:bg-slate-100">
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <button type="button" aria-label="Next image" onClick={() => move(1)} className="absolute right-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full border border-slate-200 bg-white shadow-sm hover:bg-slate-100">
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
          <span className="absolute bottom-3 left-3 rounded-full bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700" aria-live="polite">{selected + 1} / {count}</span>
        </>}
      </div>
      {count > 1 && (
        <div className="mt-3 flex min-w-0 gap-2 overflow-x-auto pb-1">
          {Array.from({ length: count }, (_, index) => (
            <button
              key={index}
              type="button"
              aria-pressed={selected === index}
              aria-label={"Show image " + (index + 1)}
              onClick={() => setSelected(index)}
              className={"h-16 w-16 shrink-0 rounded-xl border-2 bg-white p-1.5 " + (selected === index ? "border-[#2249c7]" : "border-transparent opacity-75 hover:opacity-100")}
            >
              <img src={listingImage(listing.id, index)} alt="" loading="lazy" className="h-full w-full object-contain" />
            </button>
          ))}
        </div>
      )}
      </div>
      <dialog ref={zoom} aria-label="Enlarged product image" className="fixed inset-0 m-auto w-[94vw] max-w-5xl rounded-2xl bg-white p-4 shadow-2xl backdrop:bg-slate-950/75 sm:p-6">
        <form method="dialog" className="mb-3 flex justify-end">
          <button type="submit" aria-label="Close enlarged image" className="grid h-10 w-10 place-items-center rounded-full bg-slate-100 hover:bg-slate-200">
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </form>
        <div className="relative">
          <img src={source} alt={listing.title} className="max-h-[70dvh] w-full object-contain" />
          {count > 1 && <>
            <button type="button" aria-label="Previous photo" onClick={() => move(-1)} className="absolute left-1 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-slate-200 bg-white"><ChevronLeft aria-hidden="true" /></button>
            <button type="button" aria-label="Next photo" onClick={() => move(1)} className="absolute right-1 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-slate-200 bg-white"><ChevronRight aria-hidden="true" /></button>
            <p className="mt-2 text-center text-sm font-semibold" aria-live="polite">Photo {selected + 1} of {count}</p>
          </>}
        </div>
      </dialog>
    </section>
  );
}

const specificationFields = [
  ["Length", "length", "unit"],
  ["Width", "width", "unit"],
  ["Height", "height", "unit"],
  ["Item weight", "itemWeight", "weightUnit"],
  ["Package weight", "packageWeight", "weightUnit"],
] as const;

function DetailTabs({ tabs }: { tabs: Array<{ id: string; title: string; content: ReactNode }> }) {
  const [selection, setSelection] = useState(tabs[0].id);
  const active = tabs.find((tab) => tab.id === selection) ?? tabs[0];
  function navigate(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const count = tabs.length;
    const next = event.key === "ArrowRight" ? (index + 1) % count
      : event.key === "ArrowLeft" ? (index - 1 + count) % count
      : event.key === "Home" ? 0 : event.key === "End" ? count - 1 : null;
    if (next === null) return;
    event.preventDefault();
    setSelection(tabs[next].id);
    document.getElementById("detail-tab-" + tabs[next].id)?.focus();
  }
  return (
    <section className="min-w-0" aria-labelledby="listing-details-heading">
      <h2 id="listing-details-heading" className="text-2xl font-bold tracking-tight">Product details</h2>
      <div role="tablist" aria-labelledby="listing-details-heading" className="mt-4 flex flex-wrap gap-2">
        {tabs.map((tab, index) => (
          <button key={tab.id} id={"detail-tab-" + tab.id} type="button" role="tab"
            aria-controls="listing-detail-panel" aria-selected={active.id === tab.id} tabIndex={active.id === tab.id ? 0 : -1}
            onClick={() => setSelection(tab.id)} onKeyDown={(event) => navigate(event, index)}
            className={"rounded-full px-4 py-2.5 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-blue-700 " +
              (active.id === tab.id ? "bg-[#142c59] text-white" : "bg-slate-100 text-slate-700 hover:text-[#244ab7]")}>{tab.title}</button>
        ))}
      </div>
      <div id="listing-detail-panel" role="tabpanel" tabIndex={0} aria-labelledby={"detail-tab-" + active.id} className="mt-4 min-w-0">
        {active.content}
      </div>
    </section>
  );
}

export function SellerListingDetail({ listing }: { listing: SellerListingDetails }) {
  const [quantity, setQuantity] = useState(1);
  const [shareMessage, setShareMessage] = useState("");
  async function shareProduct() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setShareMessage("Link copied");
    } catch {
      setShareMessage("Copy the address from your browser");
    }
  }
  const savings = listing.originalPaise ? listing.originalPaise - listing.inclusivePaise : 0;
  const highlights = listing.highlights ?? [];
  const highlightList = highlights.length > 0 ? <section className="mt-5">
                <h2 className="text-base font-bold">Product highlights</h2>
                <ul className="mt-3 grid gap-2">
                  {highlights.map((highlight, index) => <li key={index} className="flex min-w-0 gap-2.5 text-sm leading-6 text-slate-700">
                    <Check className="mt-1 h-4 w-4 shrink-0 text-[#246953]" aria-hidden="true" /><span className="min-w-0 break-words">{highlight}</span>
                  </li>)}
                </ul>
              </section> : null;
  const dimensions = listing.dimensions ?? {};
  const presentation = listing.presentation;
  const features = presentation?.features ?? [];
  const questions = presentation?.questions ?? [];
  const keySpecs = (presentation?.specifications ?? []).slice(0, 3);
  const groups = new Map<string, Array<[string, string]>>();
  function addSpecification(group: string, label: string, value: string | null | undefined) {
    if (!value) return;
    const rows = groups.get(group) ?? [];
    rows.push([label, value]);
    groups.set(group, rows);
  }
  addSpecification("Item details", "Brand", listing.brand);
  addSpecification("Item details", "Model", listing.model);
  addSpecification("Item details", "Category", listing.category);
  addSpecification("Item details", "Manufacturer", presentation?.manufacturer);
  addSpecification("Item details", "Country of origin", presentation?.origin);
  for (const { group, label, value } of presentation?.specifications ?? []) addSpecification(group || "General", label, value);
  for (const [label, key, unit] of specificationFields) {
    if (dimensions[key]) addSpecification("Measurements", label, [dimensions[key], dimensions[unit]].filter(Boolean).join(" "));
  }
  const related = listing.related ?? [];
  const tabs: Array<{ id: string; title: string; content: ReactNode }> = [];
  if (features.length || presentation?.videoUrl) {
    tabs.push({
      id: "showcase", title: "Showcase",
      content: <div className="space-y-4">
        {features.length > 0 && <div className="grid gap-4 sm:grid-cols-2">
          {features.map((feature, index) => (
            <article key={index} className="flex min-w-0 flex-col overflow-hidden rounded-2xl bg-slate-50">

              <div className="flex flex-col p-4">
                <h3 className="text-base font-bold">{feature.title}</h3>
                <p className="mt-1.5 whitespace-pre-line break-words text-sm leading-6 text-slate-700">{feature.description}</p>
                {feature.imageIndex !== null && (
                  <img src={listingImage(listing.id, feature.imageIndex)} alt={feature.title} loading="lazy"
                    className="order-first mb-4 h-48 w-full rounded-xl bg-white object-contain" />
                )}
              </div>
            </article>
          ))}
        </div>}
        {presentation?.videoUrl && <video aria-label="Product video" controls playsInline preload="none"
          src={presentation.videoUrl} className="aspect-video w-full rounded-xl bg-slate-950" />}
      </div>,
    });
  }
  tabs.push({ id: "description", title: "Overview",
    content: <p aria-label="Product description" className="max-w-[70ch] whitespace-pre-line break-words text-base leading-7 text-slate-700">{listing.description}</p> });
  if (groups.size || presentation?.compatibility) {
    tabs.push({
      id: "specs", title: "Specifications",
      content: <div className="space-y-3">
        {Array.from(groups, ([group, rows]) => (
          <section key={group} className="overflow-hidden rounded-xl border border-[#e1e7e5]">
            <h3 className="bg-blue-50 px-4 py-2.5 text-sm font-bold text-blue-900">{group}</h3>
            <dl className="grid gap-x-5 px-4 sm:grid-cols-2">
              {rows.map(([label, value], index) => <div key={index} className="min-w-0 border-b border-[#edf0ee] py-2.5">
                <dt className="text-xs text-slate-600">{label}</dt>
                <dd className="mt-0.5 break-words text-sm font-semibold">{value}</dd>
              </div>)}
            </dl>
          </section>
        ))}
        {presentation?.compatibility && <div className="rounded-xl border border-[#e1e7e5] p-4">
          <h3 className="text-sm font-bold">Compatibility</h3>
          <p className="mt-1 whitespace-pre-line break-words text-sm leading-6 text-slate-700">{presentation.compatibility}</p>
        </div>}
      </div>,
    });
  }
  const support = [
    ["What's in the box", presentation?.boxContents], ["Care and usage", presentation?.care], ["Seller warranty", presentation?.warranty],
  ] as const;
  if (support.some(([, value]) => value)) {
    tabs.push({ id: "support", title: presentation?.warranty ? "Box & warranty" : "Box & care", content: (
      <dl className="divide-y divide-[#e1e7e5]">
        {support.map(([label, value]) => value && <div key={label} className="py-3 first:pt-0">
          <dt className="text-sm font-bold">{label}</dt><dd className="mt-1.5 break-words text-sm leading-6 text-slate-700">{value}</dd>
        </div>)}
      </dl>
    ) });
  }
  if (presentation?.manufacturer || presentation?.origin) {
    tabs.push({ id: "manufacturer", title: "Manufacturer", content: (
      <dl className="grid gap-3 sm:grid-cols-2">
        {presentation.manufacturer && <div><dt className="text-xs text-slate-600">Manufacturer</dt><dd className="mt-1 break-words text-sm font-semibold">{presentation.manufacturer}</dd></div>}
        {presentation.origin && <div><dt className="text-xs text-slate-600">Country of origin</dt><dd className="mt-1 break-words text-sm font-semibold">{presentation.origin}</dd></div>}
      </dl>
    ) });
  }



  return (
    <div className="w-full min-w-0 bg-[#f4f6fa] text-[#101c35]">
      <div className="mx-auto max-w-[1360px] px-4 pb-28 pt-5 sm:px-6 sm:pb-12 lg:px-8">
        <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-2 border-b border-[#e7ebf4] pb-4 text-sm text-slate-600">
          <Link href="/" className="inline-flex items-center gap-2 font-semibold text-[#254ab5] hover:underline">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Storefront
          </Link>
          <ChevronRight className="h-4 w-4 text-slate-400" aria-hidden="true" />
          <span className="break-words">{listing.category}</span>
          <button type="button" onClick={shareProduct} className="ml-auto inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 font-semibold text-blue-700 shadow-sm hover:bg-blue-50">
            <Share2 size={16} /> Copy link
          </button>
          <span role="status">{shareMessage}</span>
        </nav>

        <div className="grid items-start gap-6 rounded-3xl bg-white p-4 shadow-sm sm:p-7 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-12">
          <div className="min-w-0 lg:sticky lg:top-32 ">
            <ProductGallery key={listing.id} listing={listing} />
          </div>
          <section className="min-w-0 [overflow-wrap:anywhere]">
            {listing.brand && <p className="mb-2 text-sm font-bold text-[#244ab7]">{listing.brand}</p>}
            <h1 className="break-words text-[clamp(1.45rem,2vw,1.95rem)] font-bold leading-[1.23] tracking-tight">{listing.title}</h1>
            {listing.model && <p className="mt-2 text-sm text-slate-500">Model {listing.model}</p>}
            {presentation?.buyerSummary && <p className="mt-3 max-w-prose break-words text-base leading-7 text-slate-700">{presentation.buyerSummary}</p>}

            <Choices listing={listing} />
            <aside aria-label="Purchase options" className="mt-5 min-w-0 border-y border-slate-200 py-5">
            <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold">
              <Package className="h-4 w-4 text-[#155a60]" aria-hidden="true" />
              <span className={listing.stock > 0 ? "text-teal-800" : "text-slate-600"}>{listing.stock > 0 ? "In stock" : "Out of stock"}</span>
            </div>
            <p className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
              <strong className="text-4xl font-extrabold tracking-tight">{formatPrice(listing.inclusivePaise)}</strong>
              <span className="text-xs font-medium text-slate-600">incl. GST</span>
            </p>
            
            {listing.originalPaise && <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
              <span className="text-slate-600">MRP <del>{formatPrice(listing.originalPaise)}</del></span>
              {savings > 0 && <span className="rounded-md bg-[#e5f3ed] px-2 py-1 text-xs font-bold text-teal-900">{Math.round(savings * 100 / listing.originalPaise)}% off &middot; Save {formatPrice(savings)}</span>}
            </div>}
            {listing.stock > 0 && <div className="mt-5 flex items-center justify-between gap-3 ">
              <span className="text-sm font-semibold text-slate-700">Quantity</span>
              <div className="flex items-center gap-2 rounded-lg border border-[#dce3f0] bg-white p-0.5">
                <button type="button" aria-label="Decrease quantity" disabled={quantity <= 1} onClick={() => setQuantity((current) => current - 1)}
                  className="grid h-8 w-8 place-items-center rounded-md hover:bg-slate-100 disabled:opacity-30"><Minus className="h-4 w-4" /></button>
                <output aria-label="Quantity" aria-live="polite" className="min-w-5 text-center text-sm font-bold">{quantity}</output>
                <button type="button" aria-label="Increase quantity" disabled={quantity >= listing.stock} onClick={() => setQuantity((current) => Math.min(current + 1, listing.stock))}
                  className="grid h-8 w-8 place-items-center rounded-md hover:bg-slate-100 disabled:opacity-30"><Plus className="h-4 w-4" /></button>
              </div>
            </div>}
            {quantity > 1 && <p aria-live="polite" className="mt-3 flex justify-between text-sm">Subtotal <strong>{formatPrice(quantity * listing.inclusivePaise)}</strong></p>}
            <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-3 border-t border-slate-200 bg-white px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-lg sm:static sm:mt-4 sm:justify-stretch sm:border-0 sm:bg-transparent sm:p-0 sm:shadow-none">
              <span className="text-sm font-bold leading-tight sm:hidden">{formatPrice(quantity * listing.inclusivePaise)}<span className="block text-[10px] font-normal">incl. GST</span></span>
              <ListingActions key={listing.id} listing={listing} quantity={quantity} fullWidth />
            </div>
            {presentation?.warranty && <p className="mt-5 break-words border-t border-slate-200 pt-4 text-sm leading-5 text-slate-700"><strong className="block text-slate-900">Seller warranty</strong>{presentation.warranty}</p>}
            {listing.stock > 0 && <Link
              href={"/checkout?items=" + encodeURIComponent(JSON.stringify([{ id: listing.id, quantity }]))}
              className="mt-3 flex w-full justify-center rounded-xl border border-blue-700 px-4 py-2.5 font-semibold text-blue-700 hover:bg-blue-50">
              Buy now
            </Link>}
            <PurchaseInfo key={listing.id} listing={listing} />
          </aside>
            {keySpecs.length > 0 && <dl aria-label="Key specifications" className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
              {keySpecs.map((spec, index) => <div key={index} className="min-w-0 border-l-2 border-blue-200 pl-3">
                <dt className="text-xs font-semibold text-slate-600">{spec.label}</dt>
                <dd className="mt-0.5 break-words text-sm font-bold">{spec.value}</dd>
              </div>)}
            </dl>}

            {highlightList}
          </section>
        </div>

        <div className={"mt-6 grid items-start gap-8 rounded-3xl bg-white p-5 shadow-sm sm:p-8 " + (questions.length ? "lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]" : "")}>
          <DetailTabs key={listing.id} tabs={tabs} />
              {questions.length > 0 && <section id="product-questions" className="min-w-0 rounded-2xl bg-blue-50/70 p-4 sm:p-5">
                <h2 className="text-base font-bold">Buyer questions</h2>
                <div className="mt-2 divide-y divide-[#e5ece8]">
                  {questions.map(({ question, answer }, index) => <details key={index} className="py-2.5">
                    <summary className="cursor-pointer break-words text-sm font-semibold">{question}</summary>
                    <p className="mt-2 whitespace-pre-line break-words text-sm leading-6 text-slate-700">{answer}</p>
                  </details>)}
                </div>
              </section>}

        </div>
        <Feedback key={"feedback-" + listing.id} listing={listing} />
        {related.length > 0 && <SimilarProducts key={listing.id} current={listing} products={related} />}
      </div>
    </div>
  );
}
