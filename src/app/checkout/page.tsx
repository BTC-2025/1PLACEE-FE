"use client";
import { localProfile, startLogin } from "@/lib/localProfile";
import { rememberOrder } from "@/lib/orderHistory";

import { Check, MapPin, Truck, Banknote, Smartphone, CreditCard, Landmark } from "lucide-react";
import { listingImage } from "@/lib/sellerListing";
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
  gateway?: string;
  gatewayOrder?: string;
  paymentMode?: string;
};

const methods = [
  { id: "cod", label: "Cash on delivery", icon: Banknote },
  { id: "upi", label: "UPI", icon: Smartphone },
  { id: "card", label: "Credit or debit card", icon: CreditCard },
  { id: "netbanking", label: "Net banking", icon: Landmark },
];

type Proof = Record<string, string>;
async function openGateway(order: Quote, method: string): Promise<Proof> {
  type Checkout = new (options: object) => { open(): void };
  const host = window as Window & { Razorpay?: Checkout };
  if (!host.Razorpay) await new Promise<void>((resolve,reject) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve();
    script.onerror = () => reject(Error("Could not load Razorpay. Please retry."));
    document.head.appendChild(script);
  });
  const Razorpay = host.Razorpay;
  if (!Razorpay || !order.gatewayOrder) throw Error("Test gateway unavailable.");
  return new Promise((resolve,reject) => {
    new Razorpay({
      key: order.gateway, order_id: order.gatewayOrder, currency: "INR", amount: order.total,
      name: "1PLACEE", handler: resolve, theme: { color: "#004aad" },
      config: { display: { blocks: { chosen: { name: "Payment method", instruments: [{ method }] } },
        sequence: ["block.chosen"], preferences: { show_default_blocks: false } } },
      modal: { ondismiss: () => reject(Error("Payment cancelled. Choose a method to continue.")) },
    }).open();
  });
}

async function request(data: object): Promise<Quote> {
  const response = await fetch(sellerCatalogUrl + "/checkout/local", {
    credentials: "include",
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...data, profile: localProfile() }),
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
  const [step, setStep] = useState(0);
  const payment = step === 2;
  const [method, setMethod] = useState("cod");
  const [simulation, setSimulation] = useState("success");
  const [pending, setPending] = useState<Proof>();
  const [destination, setDestination] = useState<Record<string, string>>({});
  const [estimates, setEstimates] = useState<Record<string, string>>({});
  const stages = ["Address", "Review order", "Payment"];
  const [signedIn, setSignedIn] = useState(false);
  const [fromCart, setFromCart] = useState(false);

  async function refresh(lines: Item[], requestKey = key, clearPurchased = fromCart) {
    setBusy(true);
    setError("");
    try {
      const result = await request({ items: lines, key: requestKey });
      setQuote(result);
      if (result.orderId) {
        rememberOrder(requestKey);
        if (clearPurchased) for (const item of lines) useCartStore.getState().removeFromCart("seller-listing-" + item.id);
        sessionStorage.removeItem("checkout-request:" + location.search);
      }
    }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Checkout unavailable"); }
    finally { setBusy(false); }
  }

  useEffect(() => {
    const syncLogin = () => setSignedIn(localStorage.getItem("1placee_logged_in") !== "false");
    syncLogin();
    window.addEventListener("1placee-auth-change", syncLogin);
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
    return () => window.removeEventListener("1placee-auth-change", syncLogin);
  }, []);

  const panel = "rounded-3xl bg-white p-5 shadow-sm sm:p-8";
  if (quote?.orderId) return <main className="mx-auto max-w-2xl px-4 py-12">
    <div className={panel}>
      <p className="font-semibold text-emerald-700">Demo order confirmed</p>
      <h1 className="mt-2 text-3xl font-bold">Thank you for your order</h1>
      <p className="mt-4 break-all text-slate-600">Order reference {quote.orderId}</p>
      <p className="my-4">{formatPrice(quote.total)} &middot; {quote.paymentMode === "DEMO_COD" || !quote.paymentMode
        ? "Due on delivery (demo)" : quote.paymentMode.replaceAll("_", " ").toLowerCase() + " payment completed"}</p>
      <div className="flex flex-wrap gap-4">
        <Link href="/orders" className="font-semibold text-blue-700 underline">View your order</Link>
        <Link href="/" className="font-semibold text-blue-700 underline">Continue shopping</Link>
      </div>
    </div>
  </main>;

  return <main className="min-h-screen bg-[#f3f6fb] px-4 py-6 text-[#132747] [overflow-wrap:anywhere]">
    <div className="mx-auto max-w-6xl">
      <Link href="/cart" className="text-sm font-semibold text-blue-700">Back to cart</Link>
      <div className="my-6 flex flex-wrap items-center justify-between gap-5">
        <h1 className="text-3xl font-bold tracking-tight">{stages[step]}</h1>
        <nav aria-label="Checkout progress" className="flex items-center gap-2 text-xs font-semibold sm:gap-4 sm:text-sm">
          {stages.map((label,index) => <button key={label} disabled={busy || !!pending || index >= step}
            type="button" onClick={() => setStep(index)} aria-current={index === step ? "step" : undefined}
            className={"flex items-center gap-1.5 " + (index <= step ? "text-blue-700" : "text-slate-500")}>
            <span className={"grid size-6 shrink-0 place-items-center rounded-full " + (index <= step ? "bg-blue-700 text-white" : "bg-slate-200")}>
              {index < step ? <Check size={15} /> : index+1}
            </span>{label}
          </button>)}
        </nav>
      </div>
      {error && <p role="alert" className="mb-4 rounded-xl bg-red-50 p-3 text-red-800">{error}</p>}
      {!quote && busy && <p role="status">Checking price and stock…</p>}
      {quote && <div className="grid items-start gap-5 md:grid-cols-[1.3fr_1fr]">
        <form className={panel} onSubmit={async event => {
          event.preventDefault();
          if (busy) return;
          if (step === 0) {
            const fields = new FormData(event.currentTarget);
            const value = (name: string) => String(fields.get(name) ?? "").trim();
            const street = [value("street"), value("area")].filter(Boolean).join(", ");
            const city = [value("city"), value("region")].filter(Boolean).join(", ");
            const next = { name: value("name"), phone: value("phone"), street, city, pin: value("pin") };
            if (Object.values(next).some(value => !value)) {
              setError("Complete all delivery fields.");
              return;
            }
            setDestination(next);
            setBusy(true);
            setError("");
            const dates = await Promise.all(quote.items.map(async item => {
              try {
                const response = await fetch(sellerCatalogUrl + "/" + item.id + "/delivery?pin=" + next.pin, { signal: AbortSignal.timeout(6000) });
                if (!response.ok) throw Error();
                const { days } = await response.json();
                const dates = days?.map((day:number) => new Date(Date.now()+day*86400000).toLocaleDateString("en-IN", {day:"numeric",month:"short",timeZone:"Asia/Kolkata"}));
                return [item.id, dates ? "Estimated delivery " + [...new Set(dates)].join(" to ") : "No estimate for this PIN"];
              } catch { return [item.id, "Delivery estimate unavailable"]; }
            }));
            setEstimates(Object.fromEntries(dates));
            setBusy(false);
            setStep(1);
            window.scrollTo(0, 0);
            return;
          }
          if (step === 1) {
            setStep(2);
            window.scrollTo(0, 0);
            return;
          }
          if (localStorage.getItem("1placee_logged_in") === "false") {
            setSignedIn(false);
            return;
          }
          const address = destination;
          setBusy(true);
          setError("");
          try {
            const payload = { items, address, key, place:true, expected:quote.total, method };
            let proof = pending;
            let receipt: Quote | undefined;
            if (quote.gateway && method !== "cod" && !proof) {
              const prepared = await request({ ...payload, prepare:true });
              if (prepared.orderId) receipt = prepared;
              else {
                proof = await openGateway(prepared,method);
                setPending(proof);
              }
            }
            receipt ??= await request({ ...payload, proof, simulation });
            if (!receipt.orderId) throw Error("Order confirmation unavailable.");
            rememberOrder(key);
            setQuote(receipt);
            if (fromCart) for (const item of items) useCartStore.getState().removeFromCart("seller-listing-" + item.id);
            sessionStorage.removeItem("checkout-request:" + location.search);
          } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not place order"); }
          finally { setBusy(false); }
        }}>
          <div hidden={step !== 0}>
            <div className="mb-5 flex items-start gap-3 border-b border-slate-100 pb-5">
              <span className="rounded-xl bg-blue-50 p-3 text-blue-800"><MapPin size={22} /></span>
              <div><h2 className="text-xl font-bold">Where should we deliver?</h2>
                <p className="mt-1 text-sm text-slate-600">Enter a sample address for this demo checkout.</p>
              </div>
              <span className="ml-auto rounded-full border border-slate-200 px-3 py-1 text-xs font-semibold">India</span>
            </div>
            <fieldset disabled={busy} className="grid gap-4 sm:grid-cols-2">
              <legend className="mb-3 font-semibold">Contact details</legend>
              <label className="text-sm font-semibold">Full name
                <input name="name" required autoComplete="shipping name" maxLength={180} placeholder="Recipient's full name" className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 font-normal focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-700" />
              </label>
              <label className="text-sm font-semibold">Mobile number
                <span className="mt-1.5 flex items-center rounded-lg border border-slate-300 focus-within:outline focus-within:outline-2 focus-within:outline-blue-700">
                  <span className="border-r border-slate-200 px-3 text-slate-600">+91</span>
                  <input name="phone" required type="tel" inputMode="tel" autoComplete="shipping tel-national" pattern="[0-9]{10}" maxLength={10} title="Enter a 10-digit mobile number" placeholder="10-digit number" className="min-w-0 flex-1 rounded-r-lg px-3 py-2.5 font-normal outline-none" />
                </span>
              </label>
            </fieldset>
            <fieldset disabled={busy} className="mt-6 grid gap-4 sm:grid-cols-2">
              <legend className="mb-3 font-semibold">Shipping address</legend>
              {[
                { name: "pin", label: "PIN code", auto: "postal-code", placeholder: "6-digit PIN code", limit: 6, required: true },
                { name: "city", label: "City or district", auto: "address-level2", placeholder: "City or district", limit: 100, required: true },
                { name: "street", label: "House, flat or building and street", auto: "address-line1", placeholder: "House number, building and street", limit: 118, required: true, wide: true },
                { name: "area", label: "Area or landmark", auto: "address-line2", placeholder: "Optional", limit: 60, wide: true },
                { name: "region", label: "State or union territory", auto: "address-level1", placeholder: "Optional", limit: 78 },
              ].map(field => <label key={field.name} className={field.wide ? "text-sm font-semibold sm:col-span-2" : "text-sm font-semibold"}>
                {field.label}
                <input name={field.name} required={field.required} autoComplete={"shipping " + field.auto} maxLength={field.limit}
                  inputMode={field.name === "pin" ? "numeric" : "text"} pattern={field.name === "pin" ? "[1-9][0-9]{5}" : undefined}
                  title={field.name === "pin" ? "Enter a valid 6-digit PIN code" : undefined} placeholder={field.placeholder}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 font-normal focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-700" />
              </label>)}
            </fieldset>
            <p className="mt-4 flex items-start gap-2 rounded-lg bg-slate-50 px-3 py-2.5 text-sm text-slate-600"><Truck size={17} className="mt-0.5 shrink-0" /> We check delivery estimates for your PIN code when you continue.</p>
          </div>
          {step > 0 && <section className="mb-5 rounded-2xl border border-blue-100 bg-blue-50/60 p-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 font-bold"><MapPin size={18} />Deliver to {destination.name}</h2>
              <button type="button" disabled={busy || !!pending} onClick={() => setStep(0)} className="font-semibold text-blue-700">Edit</button>
            </div>
            <p className="mt-2 text-sm leading-6">{destination.street}, {destination.city} - {destination.pin}</p>
            <p className="text-sm">{destination.phone}</p>
          </section>}
          {step === 1 && <h2 className="text-lg font-bold">Confirm your items</h2>}
          {step > 0 && quote.items.map(item => <article key={item.id} className="mb-4 flex gap-4 border-b border-slate-200 py-4">
            <img src={listingImage(item.id)} alt="" className="size-20 rounded-xl bg-slate-50 object-contain sm:size-24" />
            <div className="min-w-0">
              <Link href={listingHref(item.id)} className="font-semibold hover:underline">{item.title}</Link>
              <p className="my-2 text-sm">Qty {item.quantity} &middot; {formatPrice(item.price * item.quantity)}</p>
              <p className="flex items-center gap-2 text-sm font-semibold text-teal-800"><Truck size={17} />{estimates[item.id]}</p>
            </div>
          </article>)}
          {payment && <>
            <h2 className="text-xl font-bold">Payment method</h2>
            <fieldset disabled={busy || !!pending} className="my-4 space-y-2">
              <legend className="mb-3 text-sm text-slate-600">{quote.gateway ? "Razorpay test mode" : "Local simulation"} · No real charges</legend>
              {methods.map(({id,label,icon:Icon}) => <label key={id} className={"flex cursor-pointer items-center gap-3 rounded-xl border p-4 font-semibold " +
                (method === id ? "border-blue-600 bg-blue-50 text-blue-900" : "border-slate-200 hover:bg-slate-50")}>
                <Icon size={21} />{label}
                <input type="radio" name="paymentMethod" className="ml-auto size-4 accent-blue-700" checked={method===id}
                  value={id} onChange={() => {setMethod(id); setError("");}} />
              </label>)}
              {method !== "cod" && !quote.gateway && <label className="flex flex-wrap items-center justify-between gap-2 pt-2 text-sm">Demo outcome
                <select className="rounded-lg border p-2" value={simulation} onChange={event => setSimulation(event.target.value)}>
                  <option value="success">Success</option><option value="failure">Declined</option>
                </select>
              </label>}
            </fieldset>
            <button type="button" disabled={busy || !!pending} className="mb-4 text-sm font-semibold text-blue-700" onClick={() => setStep(1)}>Back to review</button>
          </>}
          {payment && !signedIn ? <button type="button" className="w-full rounded-xl bg-blue-700 p-3 font-semibold text-white" onClick={startLogin}>Sign in to continue</button> :
            <button type="submit" disabled={busy || !key} className="mt-4 w-full rounded-xl bg-blue-700 p-3 font-semibold text-white disabled:opacity-60">
              {busy ? "Please wait..." : pending ? "Retry verification" : payment ?
                (method === "cod" ? "Place demo order" : quote.gateway ? "Pay in test mode" : "Simulate payment") + " - " + formatPrice(quote.total)
                : step === 0 ? "Deliver to this address" : "Continue to payment"}
            </button>}
        </form>
        <aside className={panel + " md:sticky md:top-32"} aria-label="Order summary">
          <h2 className="text-xl font-bold">{step ? "Price details" : "Order summary"}</h2>
          {step === 0 && quote.items.map(item => <div key={item.id} className="my-3 flow-root border-b pb-3 text-sm">
            <img src={listingImage(item.id)} alt="" className="float-left mr-3 size-16 rounded-lg object-contain" />
            <Link href={listingHref(item.id)} className="font-medium hover:underline">{item.title}</Link>
            <div className="mt-1 flex justify-between"><span>Qty {item.quantity}</span><strong>{formatPrice(item.quantity * item.price)}</strong></div>
          </div>)}
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between"><dt>Subtotal excl. GST</dt><dd>{formatPrice(quote.net)}</dd></div>
            <div className="flex justify-between"><dt>GST</dt><dd>{formatPrice(quote.gst)}</dd></div>
            <div className="flex justify-between"><dt>Demo delivery</dt><dd>{formatPrice(quote.delivery)}</dd></div>
            <div className="flex justify-between rounded-xl bg-blue-50 p-3 text-base font-bold text-blue-900"><dt>Total incl. GST</dt><dd>{formatPrice(quote.total)}</dd></div>
          </dl>
          <button type="button" disabled={busy || !!pending} onClick={() => refresh(items)} className="mt-4 text-sm font-semibold text-blue-700">Refresh price and stock</button>
        </aside>
      </div>}
    </div>
  </main>;
}
