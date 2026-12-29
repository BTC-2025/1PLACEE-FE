"use client";
import { accountName, localProfile } from "@/lib/localProfile";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Package, Truck, Check, ChevronDown } from "lucide-react";
import { listingImage, sellerCatalogUrl } from "@/lib/sellerListing";
import { orderKeys } from "@/lib/orderHistory";

type Item = { id?: string; title: string; quantity: number; sku?: string };
type Shipment = {
  paymentMode?: string;
  deliveryDate?: string;
  collectedAt?: string;
  shipmentEvents?: Array<{status: string; note: string; at: string}>;
};

function ShipmentDetails({order, buyer}: {order: Order; buyer: boolean}) {
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState("");
  async function download() {
    setDownloading(true);
    setError("");
    try {
      const {text} = await request("invoice", order.orderId);
      if (typeof text !== "string") throw Error();
      const url = URL.createObjectURL(new Blob([text], {type:"text/plain;charset=utf-8"}));
      const link = document.createElement("a");
      link.href = url;
      link.download = "1placee-" + order.orderId + ".txt";
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setError("Invoice unavailable. Refresh orders and retry.");
    } finally {
      setDownloading(false);
    }
  }
  return <section aria-label="Shipment details" className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <strong>{order.carrier || "Shipment"}</strong>
      {order.paymentMode === "DEMO_COD" && order.status !== "CANCELLED" && <span className="text-xs font-semibold text-blue-900">
        {order.collectedAt ? "COD collected (sandbox)" : "COD collection pending"}
      </span>}
    </div>
    {order.deliveryDate && !["DELIVERED","CANCELLED"].includes(order.status) && <p>Estimated delivery <strong>{new Date(order.deliveryDate).toLocaleDateString("en-IN",{dateStyle:"medium",timeZone:"Asia/Kolkata"})}</strong></p>}
    {!!order.shipmentEvents?.length && <ol className="space-y-1">{order.shipmentEvents.map((event,i) =>
      <li key={event.at+i} className="flex flex-wrap justify-between gap-x-3 border-l-2 border-blue-700 pl-2">
        <span>{event.note}</span><time dateTime={event.at} className="text-xs text-slate-600">{new Date(event.at).toLocaleString("en-IN",{dateStyle:"medium",timeStyle:"short",timeZone:"Asia/Kolkata"})} IST</time>
      </li>)}</ol>}
    {buyer && ["PACKED","SHIPPED","DELIVERED"].includes(order.status) &&
      <button type="button" disabled={downloading} onClick={download} className="py-1 text-sm font-semibold text-blue-800 underline">Download sandbox invoice (.txt)</button>}
    {error && <p role="alert">{error}</p>}
  </section>;
}

type Order = Shipment & { storefront?: string; orderId: string; createdAt: string; status: string; items: Item[]; afterSales?: { type:string; status:string }; total?: number; estimatedDays?: number[]; gst?: number; paymentMode?: string; awb?: string; carrier?: string };
type Row = Shipment & { total?: number; productId?: string; storefront?: string; id: string; createdAt: string; status: string; title: string; qty: number; sku?: string; awb?: string; carrier?: string };
type Props = { mode: "seller" | "pickup" | "track"; query?: string; tab?: string; year?: string; statuses?: string[] };
const statusDescriptions: Record<string, string> = {
  NEW_ORDER: "Your order is confirmed and awaiting packing.",
  SENT_TO_SELLER: "The seller is preparing your order.",
  PACKED: "Your package is ready for 1PLACEE pickup.",
  SHIPPED: "1PLACEE has picked up your package.",
  DELIVERED: "Your package has been delivered.",
  CANCELLED: "This order was cancelled.",
};
const money = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });
const orderDate = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" });
const deliveryDate = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: "Asia/Kolkata" });

function estimatedDelivery(order: Order) {
  if (["DELIVERED", "CANCELLED"].includes(order.status) || order.estimatedDays?.length !== 2) return null;
  const dates = order.estimatedDays.map(days => deliveryDate.format(new Date(order.createdAt).getTime() + days * 86_400_000));
  return Array.from(new Set(dates)).join(" to ");
}
const milestones = ["Confirmed", "Ready for pickup", "Picked up", "Delivered"];
const stage: Record<string, number> = { NEW_ORDER: 0, SENT_TO_SELLER: 0, PACKED: 1, SHIPPED: 2, DELIVERED: 3 };
const labels: Record<string,string> = { NEW_ORDER:"Confirmed", SENT_TO_SELLER:"Preparing your order", PACKED:"Ready for pickup", SHIPPED:"Picked up", DELIVERED:"Delivered", CANCELLED:"Cancelled" };

async function request(action: string, id?: string, key?: string, reason?: string) {
  const response = await fetch(sellerCatalogUrl + "/fulfillment/local", {
    method: "POST",
    credentials: "include",
    headers: {"Content-Type":"application/json"},
    body: JSON.stringify({action,id,key,reason,profile:action === "pickup" || action === "collect" || action === "deliver" ? "catalog" : localProfile()}),
  });
  if (!response.ok) throw Error("Could not update orders. Refresh to check the latest status.");
  return response.json();
}

function groupOrders(rows: Row[]) {
  const orders = new Map<string,Order>();
  for (const row of rows) {
    const order: Order = orders.get(row.id) ?? {orderId:row.id, storefront:row.storefront, createdAt:row.createdAt, status:row.status, items:[]};
    order.items.push({ id:row.productId, title:row.title, quantity:row.qty, sku:row.sku });
    orders.set(row.id,order);
  }
  return Array.from(orders.values());
}

export function Fulfillment({ mode, query, tab, year, statuses }: Props) {
  const buyer = mode === "track";
  const [orders,setOrders] = useState<Order[]>([]);
  const [busy,setBusy] = useState(true);
  const [error,setError] = useState("");
  const [search,setSearch] = useState("");
  const [storefront, setStorefront] = useState("");
  const [filter,setFilter] = useState("");
  const inFlight = useRef(false);
  const generation = useRef(0);
  async function load(action: string, id?: string, reason?: string, quiet = false) {
    const version = ++generation.current;
    inFlight.current = true;
    if (!quiet) { setBusy(true); setError(""); }
    try {
      if (buyer) {
        if (localStorage.getItem("1placee_logged_in") === "false") {
          setOrders([]);
          setError("Sign in to view your purchases.");
          return;
        }
        const history: Order[] = await request(action === "track" ? "history" : action, id, undefined, reason);
        const previous = await Promise.allSettled(orderKeys().map(key => request("track", undefined, key)));
        const known = new Set(history.map(order => order.orderId));
        for (const result of previous) {
          if (result.status === "fulfilled" && !known.has(result.value.orderId)) history.push(result.value);
        }
        if (generation.current === version) setOrders(history);
      } else {
        const rows = await request(action,id);
        if (generation.current === version) setOrders(groupOrders(rows));
      }
    } catch (cause) {
      if (generation.current === version && !quiet) setError(cause instanceof Error ? cause.message : "Request failed");
    } finally { if (generation.current === version) { inFlight.current = false; setBusy(false); } }
  }
  useEffect(() => {
    void load(mode);
    let profile = localProfile();
    const sync = () => {
      const next = localProfile();
      if (profile === next) return;
      profile = next;
      setOrders([]);
      void load(mode);
    };
    const refresh = () => {
      if (document.visibilityState === "visible" && !inFlight.current)
        void load(mode, undefined, undefined, true);
    };
    window.addEventListener("1placee-auth-change", sync);
    window.addEventListener("focus", refresh);
    return () => {
      generation.current++;
      window.removeEventListener("1placee-auth-change", sync);
      window.removeEventListener("focus", refresh);
    };
  }, [mode]);

  const visible = orders.filter(order => {
    if (storefront && (order.storefront ?? "Unknown") !== storefront) return false;
    if (filter && filter !== order.status) return false;
    if (year && year !== "all" && String(new Date(order.createdAt).getFullYear()) !== year) return false;
    if (tab === "not-shipped" && !["NEW_ORDER","SENT_TO_SELLER","PACKED"].includes(order.status)) return false;
    if (tab === "returns" && order.status !== "CANCELLED" && !order.afterSales) return false;
    if (tab === "buy-again" && order.status !== "DELIVERED") return false;
    const label = order.status === "SHIPPED" ? "On the way" : labels[order.status];
    if (statuses?.length && !statuses.includes(order.status === "SENT_TO_SELLER" ? "Confirmed" : label)) return false;
    const term = (query ?? search).trim().toLowerCase();
    return [order.orderId,...order.items.flatMap(item => [item.title,item.sku])].some(value => value?.toLowerCase().includes(term));
  });
  return <section className={buyer ? "space-y-4" : "space-y-4 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5"}>
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 className="font-bold text-slate-900">{buyer ? "Recent purchases" : mode === "seller" ? "B2C seller orders" : "1PLACEE pickup queue"}</h2>

      <button disabled={busy} onClick={() => load(mode)} className="rounded-lg border px-3 py-2 text-sm font-semibold text-blue-700">{busy?"Loading...":"Refresh"}</button>
    </div>
    {(query === undefined || !buyer) && <div className="flex flex-wrap gap-2 text-sm">
      {query === undefined && <input type="search" aria-label="Search orders" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search order ID or product" className="min-w-0 flex-1 rounded-lg border px-3 py-2" />}
      {!buyer && <select value={filter} onChange={e=>setFilter(e.target.value)} aria-label="Order status" className="rounded-lg border px-3 py-2">
        <option value="">All statuses</option>
        {(mode==="seller"?["NEW_ORDER","PACKED","SHIPPED"]:["PACKED","SHIPPED"]).map(key=><option key={key} value={key}>{labels[key]}</option>)}
      </select>}
    </div>}
    {mode === "seller" && <select aria-label="Storefront" value={storefront} onChange={e => setStorefront(e.target.value)} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
      <option value="">All storefronts</option>
      <option value="Retail">1PLACEE Retail</option>
      <option value="Business B2C">1PLACEE Business B2C</option>
      <option value="Unknown">Storefront not recorded</option>
    </select>}
    {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
    {!busy && !error && !visible.length && <p className="text-sm text-slate-500">{orders.length ? "No matching orders." : buyer ? <>No Retail purchases for {accountName()}. <Link className="font-semibold text-blue-800 underline" href="/signin?next=/orders">Switch buyer account</Link></> : "No orders in this queue."}</p>}
    {visible.map(order => {
      const estimate = order.deliveryDate ? null : estimatedDelivery(order);
      const reorder = order.items.length > 0 && order.items.every(item => item.id);
      const support = "/help-support?order=" + encodeURIComponent(order.orderId);
      const action = mode==="seller" && order.status==="NEW_ORDER" ? "pack" : mode==="pickup" && order.status==="PACKED" ? "collect" : null;
      return <article key={order.orderId} className="overflow-hidden rounded-2xl border border-slate-200 bg-white text-sm shadow-sm">
        <header className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 px-4 py-3">
          <dl className="flex flex-wrap items-start gap-x-7 gap-y-2">
            <div><dt className="text-[11px] font-bold uppercase text-slate-500">Order placed</dt><dd className="font-semibold">{orderDate.format(new Date(order.createdAt)) + " IST"}</dd></div>
            {order.total != null && <div><dt className="text-[11px] font-bold uppercase text-slate-500">Total</dt><dd className="font-semibold">{new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(order.total / 100)}</dd></div>}
            <div><dt className="text-[11px] font-bold uppercase text-slate-500">Order ID</dt><dd className="break-all text-slate-700">#{order.orderId}</dd></div>
            {!buyer && <div><dt className="text-[11px] font-bold uppercase text-slate-500">Storefront</dt><dd className="font-semibold">{order.storefront ? "1PLACEE " + order.storefront : "Not recorded"}</dd></div>}
            {order.awb && <div><dt className="text-[11px] font-bold uppercase text-slate-500">AWB</dt><dd className="font-mono font-semibold text-[#004aad]">{order.awb}</dd></div>}
          </dl>
          <strong className="rounded-full bg-blue-100 px-3 py-1 text-xs text-blue-900">{labels[order.status] ?? order.status}</strong>
        </header>
        <div className="space-y-3 px-4 py-4 sm:px-5">
          {order.items.map((item,index) => <div key={index} className="flex items-center gap-4">
            <div className="relative grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-xl bg-slate-100">
              <Package className="h-6 w-6 text-slate-400" />
              {item.id && <img src={listingImage(item.id)} alt="" loading="lazy" className="absolute inset-0 h-full w-full bg-slate-100 object-contain" onError={event => { event.currentTarget.hidden = true; }} />}
            </div>
            <div className="min-w-0 flex-1 break-words font-semibold">{item.title}{item.sku && <p className="text-xs font-normal text-slate-500">SKU {item.sku}</p>}</div>
            <span className="shrink-0">Qty {item.quantity}</span>
          </div>)}
          {(order.awb || order.paymentMode || order.deliveryDate) && <ShipmentDetails order={order} buyer={buyer} />}
          {buyer && <div className="flex flex-wrap items-start gap-2 border-t border-slate-100 pt-3">
          {estimate && <p className="basis-full text-sm font-medium text-slate-700">Estimated delivery {estimate}</p>}
          <details className="group rounded-lg border border-blue-100 bg-blue-50/60 open:basis-full">
            <summary className="flex cursor-pointer list-none items-center gap-2 px-3 py-2 font-semibold text-[#004aad] [&::-webkit-details-marker]:hidden">
              <Truck size={18} /> Track package <ChevronDown size={16} className="ml-auto group-open:rotate-180" />
            </summary>
            <div className="border-t border-blue-100 px-4 py-4">
              {statusDescriptions[order.status] && <p className="mb-3 text-slate-600">{statusDescriptions[order.status]}</p>}
              {!estimate && !order.deliveryDate && order.status !== "DELIVERED" && order.status !== "CANCELLED" && <p className="mb-3 text-slate-600">Delivery estimate unavailable</p>}
              {stage[order.status] !== undefined ? <ol aria-label="Delivery progress" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {milestones.map((label, index) => {
                  const current = index === stage[order.status];
                  const done = index < stage[order.status];
                  return <li key={label} aria-current={current ? "step" : undefined} className={current ? "flex items-center gap-2 rounded-lg bg-blue-100 p-2 font-semibold text-blue-950" : "flex items-center gap-2 p-2 text-slate-600"}>
                    <span className={done || current ? "grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#004aad] text-white" : "grid h-6 w-6 shrink-0 place-items-center rounded-full border border-slate-300 bg-white"}>{done ? <Check size={14} aria-label="Completed" /> : index + 1}</span>
                    {label}
                  </li>;
                })}
              </ol> : !statusDescriptions[order.status] && <p>Tracking is unavailable for this status.</p>}
              <Link href={support + "#contact-support"} className="mt-3 inline-block font-semibold text-[#004aad] hover:underline">Get help</Link>
            </div>
          </details>
            {reorder && <Link className="rounded-lg border border-slate-200 bg-white px-3 py-2 font-semibold text-[#004aad] hover:bg-slate-50" href={"/checkout?items=" + encodeURIComponent(JSON.stringify(order.items.map(item => ({ id: item.id, quantity: item.quantity }))))}>Buy it again</Link>}
            {(order.status === "NEW_ORDER" || order.status === "PACKED") && (
              <button
                type="button"
                disabled={busy}
                onClick={() => void load("cancel", order.orderId, "Cancelled by buyer")}
                className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
              >
                Cancel Order
              </button>
            )}

            <details className="rounded-lg border border-slate-200 open:basis-full">
              <summary className="cursor-pointer px-3 py-2 font-semibold text-[#004aad]">View order details</summary>
              <dl className="grid gap-3 border-t border-slate-100 p-3 sm:grid-cols-3">
                <div><dt className="text-slate-600">Items</dt><dd>{order.items.reduce((total, item) => total + item.quantity, 0)}</dd></div>
                {order.paymentMode && <div><dt className="text-slate-600">Payment method</dt><dd className="capitalize">{order.paymentMode === "DEMO_COD" ? "Cash on delivery" : order.paymentMode.replace(/^(TEST|SIMULATED)_/, "").toLowerCase()}</dd></div>}
                {order.gst != null && <div><dt className="text-slate-600">GST included</dt><dd>{money.format(order.gst / 100)}</dd></div>}
              </dl>
            </details>
          </div>}
          {buyer && order.status === "DELIVERED" && (order.afterSales
            ? <p className="rounded-lg bg-blue-50 p-3 font-semibold capitalize">{order.afterSales.type} &middot; {order.afterSales.status}</p>
            : <details className="rounded-lg border p-3">
              <summary className="cursor-pointer font-semibold text-blue-800">Return or replace this order</summary>
              <form className="mt-3 grid gap-3" onSubmit={event => {
                event.preventDefault();
                const data = new FormData(event.currentTarget);
                void load(String(data.get("type")), order.orderId, String(data.get("reason")));
              }}>
                <select name="type" aria-label="Request type" className="rounded-lg border p-2">
                  <option value="return">Return</option><option value="replacement">Replacement</option>
                </select>
                <textarea name="reason" aria-label="Reason" placeholder="What went wrong?" required maxLength={300} className="rounded-lg border p-2" />
                <button disabled={busy} className="rounded-lg bg-blue-700 p-2 text-white">Submit request</button>
              </form>
            </details>)}
          {action && <button disabled={busy || !!error} onClick={() => load(action,order.orderId)} className="rounded-lg bg-blue-700 px-4 py-2 font-semibold text-white disabled:opacity-50">{action==="pack"?"Mark ready for pickup":"Confirm pickup"}</button>}
        </div>
      </article>;
    })}
  </section>;
}
