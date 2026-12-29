"use client";

import { useState } from "react";
import Link from "next/link";
import { MapPin, Store, BadgePercent, Star } from "lucide-react";
import { listingHref, listingImage, formatPrice, sellerCatalogUrl, type SellerListingDetails } from "@/lib/sellerListing";

type Props = { listing: SellerListingDetails };

export function Choices({ listing }: Props) {
  const summary = listing.reviews?.[0];
  return <>
    {summary && <a href="#reviews" className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-blue-700">
      <span className="rounded-md bg-emerald-700 px-2 py-1 text-white">{summary.rating} ★</span>
      {summary.total} verified ratings
    </a>}
    {!!listing.variants?.length && <section className="mt-4">
      <h2 className="text-sm font-semibold">Colour &middot; {listing.variants.find(v => v.id === listing.id)?.colour ?? "Select"}</h2>
      <div className="mt-2 flex flex-wrap gap-2">
        {[...listing.variants].sort((a, b) => a.colour.localeCompare(b.colour)).map(v => <Link key={v.id} scroll={false} onClick={event => { if (!event.ctrlKey && !event.metaKey && !event.shiftKey && window.matchMedia("(max-width: 1023px)").matches) window.scrollTo({ top: 0, behavior: "instant" }); }} href={listingHref(v.id)} aria-current={v.id === listing.id ? "page" : undefined}
          className="flex max-w-full items-center gap-2 rounded-xl border border-slate-200 p-2 text-sm hover:border-blue-400 aria-[current=page]:border-blue-700 aria-[current=page]:bg-blue-50">
          <img alt="" src={listingImage(v.id)} className="size-12 rounded-lg bg-white object-contain" />
          <span className="min-w-0 break-words">{v.colour}{!v.stock && " (sold out)"}
              {v.inclusivePaise != null && <strong className="block text-xs">{formatPrice(v.inclusivePaise)}</strong>}</span>
        </Link>)}
      </div>
    </section>}
  </>;
}

export function DeliveryCheck({ listing }: Props) {
  const [result, setResult] = useState("");
  const [busy, setBusy] = useState(false);
  async function check(pin: string) {
    setBusy(true);
    setResult("");
    try {
      const response = await fetch(sellerCatalogUrl + "/" + listing.id + "/delivery?pin=" + encodeURIComponent(pin));
      if (!response.ok) throw Error();
      const { days } = await response.json();
      const date = (offset: number) => new Date(Date.now() + offset * 86400000).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short" });
      setResult(days ? "Estimated delivery " + [...new Set(days.map(date))].join(" – ") : "No delivery estimate available for this PIN.");
    } catch {
      setResult("Could not check delivery. Please retry.");
    } finally { setBusy(false); }
  }
  return <div className="mt-4 space-y-4 text-sm">
    {listing.stock > 0 && <form onSubmit={event => {
      event.preventDefault();
      void check(String(new FormData(event.currentTarget).get("pin")));
    }}>
      <label className="flex items-center gap-2 font-semibold" htmlFor="delivery-pin"><MapPin size={17} />Delivery estimate</label>
      <div className="mt-2 flex max-w-sm rounded-xl border border-slate-300 focus-within:border-blue-600">
        <input id="delivery-pin" name="pin" required disabled={busy} onChange={() => setResult("")} inputMode="numeric" maxLength={6} pattern="[1-9][0-9]{5}" placeholder="Enter 6-digit PIN code" className="min-w-0 flex-1 bg-transparent px-3 py-3 outline-none" />
        <button disabled={busy} className="px-4 font-bold text-blue-700">{busy ? "Checking…" : "Check"}</button>
      </div>
      <p role="status" className="mt-1 text-slate-600">{result}</p>
    </form>}
  </div>;
}

export function PurchaseInfo({ listing }: Props) {
  const seller = listing.seller;
  if (!seller && !listing.offers?.length) return null;
  return <div className="mt-4 space-y-3 text-sm">
    {listing.offers?.map((offer, index) => <details key={index} className="rounded-xl bg-indigo-50 p-4">
      <summary className="cursor-pointer font-semibold text-indigo-900"><BadgePercent className="mr-2 inline size-5" />{offer.label}</summary>
      <p className="mt-2">{offer.terms}</p>
      <p className="mt-1 text-xs">Valid until {new Date(offer.expires).toLocaleString("en-IN")}</p>
    </details>)}
    {seller && <div className="flex flex-wrap items-center gap-2"><Store size={17} /> Sold by <strong>{seller.name}</strong>
      <span className="text-slate-600">{seller.total ? seller.rating + " ★ · " + seller.total + " seller ratings" : "No seller ratings yet"}</span>
    </div>}
  </div>;
}

export function Feedback({ listing }: Props) {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const reviews = listing.reviews ?? [];
  const ad = listing.sponsored;
  return <>
    <section id="reviews" className={"mt-6 scroll-mt-48 rounded-3xl bg-white p-5 shadow-sm " + (reviews.length ? "sm:p-8" : "sm:px-8")}>
      <h2 className="flex items-center gap-2 text-xl font-bold"><Star className="text-blue-700" />Ratings &amp; reviews</h2>
      <p className="mt-2 text-sm text-slate-600">{reviews.length ? reviews[0].rating + " out of 5 · " + reviews[0].total + " verified ratings" : "No verified reviews yet"}</p>
      <details className="my-4">
        <summary className="cursor-pointer font-semibold text-blue-700">Review a delivered order</summary>
        <form className="mt-4 grid max-w-xl gap-3 text-sm" onSubmit={async event => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          setBusy(true);
          setMessage("");
          try {
            const response = await fetch(sellerCatalogUrl + "/" + listing.id + "/reviews", {
              method: "POST", headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ ...Object.fromEntries(data), stars: Number(data.get("stars")), service: Number(data.get("service")) })
            });
            if (response.ok) window.location.reload();
            else setMessage("Check the review code for this product. Each code works once.");
          } catch { setMessage("Unable to submit. Please try again."); }
          finally { setBusy(false); }
        }}>
          <label>Order review code<input required name="code" maxLength={36} className="mt-1 block w-full rounded-lg border p-3" /></label>
          {["stars", "service"].map(name => <label key={name}>{name === "stars" ? "Product rating" : "Seller rating"}
            <select name={name} required defaultValue="" className="ml-3 rounded-lg border p-2">
              <option disabled value="">Choose rating</option>
              {[5,4,3,2,1].map(score => <option key={score} value={score}>{score} / 5</option>)}
            </select></label>)}
          <textarea required name="comment" maxLength={800} aria-label="Your review" placeholder="What worked well? What could be better?" className="rounded-lg border p-3" />
          <button disabled={busy} className="rounded-xl bg-blue-700 p-3 font-semibold text-white">Publish review</button>
          <p role="status">{message}</p>
        </form>
      </details>
      <div className="grid max-h-96 gap-4 overflow-y-auto sm:grid-cols-2">
        {reviews.map((r,i) => <article key={i} className="rounded-xl bg-slate-50 p-4 text-sm">
          <strong>{r.stars} ★ · Verified buyer</strong>
          <p className="mt-2 [overflow-wrap:anywhere]">{r.comment}</p>
        </article>)}
      </div>
    </section>
    {ad && <Link className="mt-6 flex items-center gap-5 rounded-2xl bg-white p-5" href={listingHref(ad.id)}>
      <img className="size-24 object-contain" src={listingImage(ad.id)} alt="" />
      <div className="min-w-0 break-words"><small>Sponsored</small><h3 className="font-bold">{ad.title}</h3>
        {formatPrice(ad.inclusivePaise)} incl. GST 
      </div>
    </Link>}
  </>;
}
