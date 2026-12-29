"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ListingActions } from "@/components/ListingActions";
import { formatPrice, listingHref, listingImage, sellerCatalogUrl, type SellerListing } from "@/lib/sellerListing";

export function SellerCatalog() {
  const [products, setProducts] = useState<SellerListing[]>([]);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const request = new AbortController();
    fetch(sellerCatalogUrl, { cache: "no-store", signal: request.signal })
      .then((response) => {
        if (!response.ok) throw new Error("Catalog unavailable");
        return response.json() as Promise<SellerListing[]>;
      })
      .then(setProducts)
      .catch(() => {
        if (!request.signal.aborted) setFailed(true);
      });
    return () => request.abort();
  }, []);

  useEffect(() => {
    if (products.length && location.hash.startsWith("#listing-")) {
      document.getElementById(location.hash.slice(1))?.scrollIntoView();
    }
  }, [products]);

  if (failed) return <p role="status" className="rounded-xl bg-slate-100 p-4 text-sm">Seller listings are temporarily unavailable.</p>;
  if (!products.length) return null;

  return (
    <section aria-label="New seller listings" className="rounded-2xl bg-slate-100 p-3 sm:p-5">
      <h2 className="mb-4 text-xl font-bold text-slate-900">New seller listings</h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6">
        {products.map((product) => <SellerCard key={product.id} product={product} anchor />)}
      </div>
    </section>
  );
}

export function SellerCard({ product, anchor = false }: { product: SellerListing; anchor?: boolean }) {
  const savings = product.originalPaise ? product.originalPaise - product.inclusivePaise : 0;
  const discount = product.originalPaise ? Math.round(savings * 100 / product.originalPaise) : 0;
  return (
    <article id={anchor ? "listing-" + product.id : undefined} className="group relative flex h-full min-w-0 scroll-mt-28 flex-col rounded-2xl border border-slate-100 bg-white p-3 shadow-sm transition hover:shadow-md">
      <Link href={listingHref(product.id)} className="block flex-1 rounded-lg focus-visible:outline-2 focus-visible:outline-blue-700">
        <div className="flex h-32 items-center justify-center px-2 pt-5 sm:h-40">
          {product.imageCount > 0 && <img src={listingImage(product.id)} alt={product.title} loading="lazy" decoding="async"
            className="max-h-full max-w-full object-contain transition group-hover:scale-105" />}
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs font-semibold text-blue-800">{product.brand && <span className="rounded-md bg-blue-50 px-2 py-1">{product.brand}</span>}<span className="line-clamp-1 text-slate-500">{product.category.split(">").pop()?.trim()}</span></div>
        <h3 className="mt-2 line-clamp-2 min-h-10 text-sm font-semibold leading-5 text-slate-900">{product.title}</h3>
        <p className="mt-1 line-clamp-2 text-xs leading-4 text-slate-600">{product.description}</p>
        <p className="mt-2 text-lg font-black leading-tight text-slate-950">{formatPrice(product.inclusivePaise)}
          <span className="ml-1 text-[10px] font-medium text-slate-600">incl. GST</span>
        </p>
        {product.originalPaise && <p className="mt-1 flex flex-wrap items-center gap-1.5 text-xs">
          <del className="text-slate-500">{formatPrice(product.originalPaise)}</del>
          {discount > 0 && <span className="font-bold text-emerald-700">{discount}% OFF</span>}
        </p>}
      </Link>
      <div className="mt-2 flex min-h-9 items-center justify-between gap-1.5">
        <span className={savings > 0 ? "rounded-md bg-emerald-100 px-1.5 py-1 text-[10px] font-bold text-emerald-900" : "text-[10px] font-semibold text-slate-500"}>
          {product.stock ? (savings > 0 ? "You save " + formatPrice(savings) : "") : "Out of stock"}
        </span>
        <ListingActions listing={product} compact />
      </div>
    </article>
  );
}
