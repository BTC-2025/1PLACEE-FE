"use client";

import Link from "next/link";
import { Check, GitCompareArrows, X } from "lucide-react";
import { useRef, useState } from "react";
import { ListingActions } from "@/components/ListingActions";
import { formatPrice, getSellerListing, listingHref, listingImage, type SellerListing, type SellerListingDetails } from "@/lib/sellerListing";

function specifications(products: SellerListingDetails[]) {
  const rows = new Map<string, { label: string; group: string; values: Map<string, string> }>();
  for (const product of products) {
    for (const spec of product.presentation?.specifications ?? []) {
      const group = spec.group?.trim() || "General";
      const label = spec.label.trim();
      const key = (group + "/" + label).toLowerCase();
      const row = rows.get(key) ?? { group, label, values: new Map<string, string>() };
      row.values.set(product.id, spec.value);
      rows.set(key, row);
    }
  }
  return [...rows.values()];
}

export function SimilarProducts({ current, products }: { current: SellerListingDetails; products: SellerListing[] }) {
  const [selected, setSelected] = useState<string[]>([]);
  const [comparison, setComparison] = useState<SellerListingDetails[]>([]);
  const [unavailable, setUnavailable] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const selectedProducts = products.filter((product) => selected.includes(product.id));

  function toggle(id: string) {
    setSelected((choices) => choices.includes(id)
      ? choices.filter((choice) => choice !== id)
      : choices.length < 2 ? [...choices, id] : choices);
  }

  async function openComparison() {
    if (!selectedProducts.length || loading) return;
    dialog.current?.showModal();
    setLoading(true);
    setUnavailable([]);
    setComparison([]);
    const results = await Promise.allSettled(selectedProducts.map((item) => getSellerListing(item.id)));
    const loaded: SellerListingDetails[] = [current];
    const missing: string[] = [];
    results.forEach((result, index) => {
      if (result.status === "fulfilled" && result.value) loaded.push(result.value);
      else missing.push(selectedProducts[index].title);
    });
    setComparison(loaded);
    setUnavailable(missing);
    setLoading(false);
  }

  const rows: Array<{ label: string; values: Array<string | null | undefined> }> = [
    { label: "Price incl. GST", values: comparison.map((item) => formatPrice(item.inclusivePaise)) },

    { label: "Availability", values: comparison.map((item) => item.stock > 0 ? "In stock" : "Out of stock") },
    { label: "Brand", values: comparison.map((item) => item.brand) },
    { label: "Model", values: comparison.map((item) => item.model) },
    ...specifications(comparison).map((row) => ({
      label: row.group + " / " + row.label,
      values: comparison.map((item) => row.values.get(item.id)),
    })),
    { label: "Compatibility", values: comparison.map((item) => item.presentation?.compatibility) },
    { label: "Warranty", values: comparison.map((item) => item.presentation?.warranty) },
  ];

  return (
    <section id="related-products" aria-labelledby="related-products-title" className="mt-8 scroll-mt-28 rounded-3xl border border-slate-200 bg-white p-4 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="related-products-title" className="text-2xl font-bold tracking-tight">Similar products</h2>
          <p className="mt-1 text-sm text-slate-600">Select up to two alternatives to compare with this product.</p>
        </div>
        <button type="button" disabled={!selectedProducts.length || loading} onClick={openComparison}
          className="inline-flex items-center gap-2 rounded-xl bg-[#155a60] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-45">
          <GitCompareArrows className="h-4 w-4" aria-hidden="true" /> Compare{selectedProducts.length ? " (" + (selectedProducts.length + 1) + ")" : ""}
        </button>
      </div>

      <div className="flex snap-x gap-3 overflow-x-auto pb-2 lg:grid lg:grid-cols-4 xl:grid-cols-6">
        {products.map((item) => {
          const checked = selected.includes(item.id);
          return <article key={item.id} className="relative flex w-44 shrink-0 snap-start flex-col rounded-2xl border border-slate-200 bg-white p-3 transition hover:shadow-sm sm:w-52 lg:w-auto lg:min-w-0">
            <Link href={listingHref(item.id)} className="flex-1 rounded-lg hover:text-teal-800 focus-visible:outline-2 focus-visible:outline-teal-800">
              {item.imageCount > 0 && <img src={listingImage(item.id)} alt="" loading="lazy" className="h-32 w-full object-contain px-1 pt-4 sm:h-36" />}
              <h3 className="mt-2 line-clamp-2 min-h-10 text-sm font-semibold leading-5">{item.title}</h3>
              <p className="mt-2 text-base font-bold">{formatPrice(item.inclusivePaise)} <span className="text-[10px] font-medium">incl. GST</span></p>
              
              {item.originalPaise && <p className="mt-1 text-xs text-slate-600">MRP <del>{formatPrice(item.originalPaise)}</del></p>}
            </Link>
            <div className="mt-2 flex items-center justify-between gap-1">
              <button type="button" aria-pressed={checked} aria-label={(checked ? "Remove from comparison: " : "Compare ") + item.title}
                disabled={!checked && selected.length >= 2} onClick={() => toggle(item.id)}
                className={"inline-flex items-center gap-1 rounded-lg border px-2 py-1.5 text-xs font-semibold disabled:opacity-40 " + (checked ? "border-teal-600 bg-teal-50 text-teal-900" : "border-slate-200 text-slate-700 hover:bg-slate-50")}>
                {checked && <Check className="h-3 w-3" aria-hidden="true" />}{checked ? "Selected" : "Compare"}
              </button>
              <ListingActions listing={item} compact />
            </div>
          </article>;
        })}
      </div>

      <dialog ref={dialog} aria-labelledby="comparison-title" className="fixed inset-0 m-auto max-h-[88dvh] w-[calc(100%-1.5rem)] max-w-5xl overflow-auto rounded-2xl bg-white p-0 text-slate-900 shadow-2xl backdrop:bg-slate-950/60">
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3 sm:px-6">
          <h2 id="comparison-title" className="text-lg font-bold">Product comparison</h2>
          <form method="dialog">
            <button type="submit" aria-label="Close comparison" className="grid h-9 w-9 place-items-center rounded-full bg-slate-100 hover:bg-slate-200"><X className="h-5 w-5" /></button>
          </form>
        </div>
        <div className="p-4 sm:p-6">
          {loading ? <p role="status" className="text-sm text-slate-700">Loading product details?</p> : (
            <>
              {unavailable.length > 0 && <p role="status" className="mb-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-950">Could not load {unavailable.join(", ")}.</p>}
              {comparison.length > 1 && (
                <div className="overflow-x-auto" tabIndex={0} aria-label="Scrollable comparison table">
                  <table className="w-full min-w-[30rem] table-fixed border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-200">
                        <th scope="col" className="w-32 bg-slate-50 p-3 align-bottom sm:w-44">Product details</th>
                        {comparison.map((item) => (
                          <th scope="col" key={item.id} className="p-3 align-top">
                            {item.imageCount > 0 && <img src={listingImage(item.id)} alt="" className="mb-2 h-20 w-full object-contain" />}
                            <Link href={listingHref(item.id)} className="block break-words font-semibold text-teal-800 hover:underline">{item.title}</Link>
                            {item.id === current.id && <p className="mt-1 text-xs font-normal text-slate-600">Current product</p>}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {rows.filter((row) => row.values.some(Boolean)).map((row) => (
                        <tr key={row.label} className="border-b border-slate-200 odd:bg-slate-50">
                          <th scope="row" className="break-words p-3 font-semibold">{row.label}</th>
                          {row.values.map((value, index) => <td key={comparison[index].id} className="break-words p-3 align-top">{value || <span className="text-slate-500">Not provided</span>}</td>)}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
        </div>
      </dialog>
    </section>
  );
}
