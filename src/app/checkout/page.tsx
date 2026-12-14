"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { formatPrice, listingHref, sellerCatalogUrl } from "@/lib/sellerListing";
import { useCartStore } from "@/stores/cartStore";

type Item = { id: string; quantity: number };
type Quote = {
  items: Array<Item & { title: string; price: number }>;
  total: number;
  net: number;
  gst: number;
  delivery: number;
  orderId?: string;
};

async function request(data: object): Promise<Quote> {
  const response = await fetch(sellerCatalogUrl + "/checkout/local", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data),
  });
  const result = await response.json();
  if (!response.ok) throw Error(result.message || "Checkout unavailable");
  return result;
}

export default function Checkout() {
  const [items, setItems] = useState<Item[]>([]);
  const [quote, setQuote] = useState<Quote>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(true);
  const [key, setKey] = useState("");
  const [fromCart, setFromCart] = useState(false);

  async function refresh(lines: Item[], requestKey = key, clearPurchased = fromCart) {
    setBusy(true);
    setError("");
    try {
      const result = await request({ items: lines, key: requestKey });
      setQuote(result);
      if (result.orderId) {
        if (clearPurchased) for (const item of lines) useCartStore.getState().removeFromCart("seller-listing-" + item.id);
        sessionStorage.removeItem("checkout-request:" + location.search);
      }
    }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Checkout unavailable"); }
    finally { setBusy(false); }
  }

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    try {
      const lines = JSON.parse(params.get("items") || "[]") as Item[];
      if (!Array.isArray(lines) || !lines.length) throw Error("Select a published seller listing to check out.");
      const storageKey = "checkout-request:" + location.search;
      const existing = sessionStorage.getItem(storageKey);
      const requestKey = existing || crypto.randomUUID();
      sessionStorage.setItem(storageKey, requestKey);
      setKey(requestKey);
      setItems(lines);
      setFromCart(params.get("cart") === "1");
      void refresh(lines, requestKey, params.get("cart") === "1");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Invalid checkout");
      setBusy(false);
    }
  }, []);

  const panel = "rounded-3xl bg-white p-5 shadow-sm sm:p-8";
  if (quote?.orderId) return <main className="mx-auto max-w-2xl px-4 py-12">
    <div className={panel}>
      <p className="font-semibold text-emerald-700">Demo order confirmed</p>
      <h1 className="mt-2 text-3xl font-bold">Thank you for your order</h1>
      <p className="mt-4 break-all text-slate-600">Order reference {quote.orderId}</p>
      <p className="my-4">{formatPrice(quote.total)} due on delivery in this demo.</p>
      <Link href="/" className="font-semibold text-blue-700 underline">Continue shopping</Link>
    </div>
  </main>;

  return <main className="bg-slate-50 px-4 py-8 text-slate-900">
    <div className="mx-auto max-w-5xl">
      <Link href="/cart" className="text-sm font-semibold text-blue-700">Back to cart</Link>
      <h1 className="mb-5 mt-3 text-3xl font-bold">Checkout</h1>
      {error && <p role="alert" className="mb-4 rounded-xl bg-red-50 p-3 text-red-800">{error}</p>}
      {!quote && busy && <p role="status">Checking price and stock…</p>}
      {quote && <div className="grid items-start gap-5 md:grid-cols-[1.3fr_1fr]">
        <form className={panel} onSubmit={async event => {
          event.preventDefault();
          const address = Object.fromEntries(new FormData(event.currentTarget));
          setBusy(true);
          setError("");
          try {
            const receipt = await request({ items, address, key, place:true, expected:quote.total });
            setQuote(receipt);
            if (fromCart) for (const item of items) useCartStore.getState().removeFromCart("seller-listing-" + item.id);
            sessionStorage.removeItem("checkout-request:" + location.search);
          } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not place order"); }
          finally { setBusy(false); }
        }}>
          <h2 className="text-xl font-bold">Delivery address</h2>
          <p className="mt-1 text-sm text-slate-600">Use sample address details for this local demo.</p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {[
              ["name","Full name","name","text",""],
              ["phone","Phone number","tel-national","tel","[0-9]{10}"],
              ["street","Street and house number","street-address","text",""],
              ["city","City","address-level2","text",""],
              ["pin","PIN code","postal-code","numeric","[1-9][0-9]{5}"],
            ].map(([name,label,auto,mode,pattern]) => <label key={name} className={name==="street"?"sm:col-span-2":""}>
              <span className="text-sm font-semibold">{label}</span>
              <input className="mt-1 w-full rounded-xl border border-slate-300 p-3" required name={name}
                autoComplete={auto} inputMode={mode as "text" | "tel" | "numeric"} pattern={pattern || undefined}
                maxLength={name==="pin"?6:name==="phone"?10:180} />
            </label>)}
          </div>
          <p className="my-5 rounded-xl bg-blue-50 p-3 text-sm">Cash on Delivery (demo)</p>
          <button disabled={busy || !key} className="w-full rounded-xl bg-blue-700 p-3 font-semibold text-white disabled:opacity-60">
            {busy ? "Please wait…" : "Place demo order"}
          </button>
        </form>
        <aside className={panel} aria-label="Order summary">
          <h2 className="text-xl font-bold">Order summary</h2>
          {quote.items.map(item => <div key={item.id} className="my-3 border-b pb-3 text-sm">
            <Link href={listingHref(item.id)} className="font-medium hover:underline">{item.title}</Link>
            <div className="mt-1 flex justify-between"><span>Qty {item.quantity}</span><strong>{formatPrice(item.quantity * item.price)}</strong></div>
          </div>)}
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between"><dt>Subtotal excl. GST</dt><dd>{formatPrice(quote.net)}</dd></div>
            <div className="flex justify-between"><dt>GST</dt><dd>{formatPrice(quote.gst)}</dd></div>
            <div className="flex justify-between"><dt>Demo delivery</dt><dd>{formatPrice(quote.delivery)}</dd></div>
            <div className="flex justify-between border-t pt-3 text-base font-bold"><dt>Total incl. GST</dt><dd>{formatPrice(quote.total)}</dd></div>
          </dl>
          <button type="button" disabled={busy} onClick={() => refresh(items)} className="mt-4 text-sm font-semibold text-blue-700">Refresh price and stock</button>
        </aside>
      </div>}
    </div>
  </main>;
}
