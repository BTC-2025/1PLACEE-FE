"use client";

import { Fulfillment } from "@/components/Fulfillment";
import React, { useState } from "react";
import Link from "next/link";
import {
  Search,
  Package,
  RotateCcw,
  Star,
  CheckCircle2,
  Truck,
  XCircle,
  FileText,
} from "lucide-react";

type OrderStatus = "Confirmed" | "Ready for pickup" | "Delivered" | "On the way" | "Cancelled" | "Returned";
type OrderTab = "orders" | "buy-again" | "not-shipped" | "returns";

interface OrderItem {
  id: string;
  orderNumber: string;
  placedDate: string;
  deliveryText: string;
  status: OrderStatus;
  total: string;
  shipTo: string;
  title: string;
  variant: string;
  image: string;
  year: string;
  href: string;
}

const SAMPLE_ORDERS: OrderItem[] = [
  {
    id: "ord-1",
    orderNumber: "407-4301096-6929950",
    placedDate: "18 November 2026",
    deliveryText: "Delivered on Nov 21, 2026",
    status: "Delivered",
    total: "₹19,999.00",
    shipTo: "Vinothkumar M",
    title: "OnePlus Nord CE4 Lite 5G (Super Silver, 8GB RAM, 128GB Storage)",
    variant: "Color: Super Silver • 8GB / 128GB",
    image: "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=300&q=80",
    year: "2026",
    href: "/products/oneplus-ce6-lite",
  },
  {
    id: "ord-2",
    orderNumber: "407-8821904-1102843",
    placedDate: "28 November 2026",
    deliveryText: "Arriving Tomorrow by 8 PM",
    status: "On the way",
    total: "₹1,299.00",
    shipTo: "Vinothkumar M",
    title: "Fissman Frying Pan Space Stone Aluminum 26cm - Non-Stick",
    variant: "Size: 26cm • Black",
    image: "https://images.unsplash.com/photo-1584990347449-a2d4c2c044c9?auto=format&fit=crop&w=300&q=80",
    year: "2026",
    href: "/categories",
  },
  {
    id: "ord-3",
    orderNumber: "407-1193847-5501928",
    placedDate: "09 October 2026",
    deliveryText: "Return complete • Refund credited to UPI",
    status: "Returned",
    total: "₹1,004.00",
    shipTo: "Vinothkumar M",
    title: "Philips 9-in-1 Men's Trimmer | All-in-One Grooming Kit",
    variant: "Color: Matte Black",
    image: "https://images.unsplash.com/photo-1621607512214-68297480165e?auto=format&fit=crop&w=300&q=80",
    year: "2026",
    href: "/categories",
  },
  {
    id: "ord-4",
    orderNumber: "407-5540192-8837102",
    placedDate: "14 August 2025",
    deliveryText: "Delivered on Aug 17, 2025",
    status: "Delivered",
    total: "₹799.00",
    shipTo: "Vinothkumar M",
    title: "Kotty Men's Relaxed Fit Light Blue Cotton Blend Denim Jeans",
    variant: "Size: 32 • Light Blue",
    image: "https://images.unsplash.com/photo-1542272604-780c96856592?auto=format&fit=crop&w=300&q=80",
    year: "2025",
    href: "/categories",
  },
];

export default function OrdersPage() {
  const [activeTab, setActiveTab] = useState<OrderTab>("orders");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatuses, setSelectedStatuses] = useState<OrderStatus[]>([]);
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [selectedYear, setSelectedYear] = useState<string>("all");
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [showSamplePreview, setShowSamplePreview] = useState(false);

  const toggleStatus = (status: OrderStatus) => {
    setSelectedStatuses((prev) =>
      prev.includes(status) ? prev.filter((s) => s !== status) : [...prev, status]
    );
  };

  const triggerNotice = (msg: string) => {
    setActionNotice(msg);
    setTimeout(() => setActionNotice(null), 2500);
  };

  const filteredOrders = SAMPLE_ORDERS.filter((ord) => {
    if (activeTab === "not-shipped" && !["Confirmed","Ready for pickup"].includes(ord.status)) return false;
    if (activeTab === "returns" && ord.status !== "Returned" && ord.status !== "Cancelled") return false;
    if (activeTab === "buy-again" && ord.status !== "Delivered") return false;

    if (selectedStatuses.length > 0 && !selectedStatuses.includes(ord.status)) return false;
    if (selectedYear !== "all" && ord.year !== selectedYear) return false;

    const q = searchQuery.toLowerCase();
    if (q && !ord.title.toLowerCase().includes(q) && !ord.orderNumber.toLowerCase().includes(q)) {
      return false;
    }
    return true;
  });

  const statusBadge = (status: OrderStatus) => {
    if (status === "Delivered") {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          Delivered
        </span>
      );
    }
    if (status === "On the way") {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#004aad]">
          <Truck className="w-4 h-4 text-[#004aad]" />
          On the way
        </span>
      );
    }
    if (status === "Returned") {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-700">
          <RotateCcw className="w-4 h-4 text-amber-600" />
          Returned
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-red-600">
        <XCircle className="w-4 h-4 text-red-500" />
        Cancelled
      </span>
    );
  };

  return (
    <div className="w-full bg-[#f8fafc] min-h-[85vh] py-6 select-none">
      <div className="max-w-[1320px] mx-auto px-3 sm:px-6 space-y-5">

        {/* Breadcrumb */}
        <div className="text-xs text-gray-500 flex items-center gap-1.5">
          <Link href="/" className="hover:text-[#004aad]">Home</Link>
          <span>›</span>
          <Link href="/settings" className="hover:text-[#004aad]">Your Account</Link>
          <span>›</span>
          <span className="text-[#004aad] font-bold">Your Orders</span>
        </div>

        {/* Title + Search Bar */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <h1 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
            Your Orders
          </h1>

          <div className="flex items-center gap-2 w-full md:w-auto">
            <div className="flex items-center gap-2 bg-white border border-gray-300 rounded-full px-3.5 py-2 w-full md:w-80 focus-within:border-[#004aad]">
              <Search className="w-4 h-4 text-gray-400 shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search all orders"
                className="w-full bg-transparent text-xs sm:text-sm text-gray-800 outline-none"
              />
            </div>
            <button
              type="button"
              className="px-4 py-2 rounded-full bg-[#004aad] hover:bg-[#003a8c] text-white text-xs font-bold shrink-0 cursor-pointer transition"
            >
              Search Orders
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-6 border-b border-gray-200 text-xs sm:text-sm font-bold overflow-x-auto">
          {[
            { id: "orders", label: "Orders" },
            { id: "buy-again", label: "Buy Again" },
            { id: "not-shipped", label: "Not Yet Shipped" },
            { id: "returns", label: "Cancelled & Returned" },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id as OrderTab)}
              className={`pb-2.5 border-b-2 transition whitespace-nowrap cursor-pointer ${
                activeTab === t.id
                  ? "border-[#004aad] text-[#004aad]"
                  : "border-transparent text-gray-500 hover:text-gray-900"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {actionNotice && (
          <div className="px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
            {actionNotice}
          </div>
        )}

        <button type="button" aria-expanded={showMobileFilters} aria-controls="order-filters" onClick={() => setShowMobileFilters(value => !value)} className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-[#004aad] lg:hidden">
          {showMobileFilters ? "Hide filters" : "Show filters"}{selectedStatuses.length + Number(selectedYear !== "all") > 0 && " (" + (selectedStatuses.length + Number(selectedYear !== "all")) + ")"}
        </button>

        {/* Main 2-Column Layout: Left Filters + Right Orders List */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Filters Sidebar */}
          <aside id="order-filters" className={(showMobileFilters ? "block" : "hidden") + " lg:block lg:col-span-3 rounded-2xl border border-gray-200 bg-white p-4 space-y-4"}>
            <div className="flex items-center justify-between border-b border-gray-100 pb-2.5">
              <h2 className="text-sm font-black text-gray-900">Filters</h2>
              {(selectedStatuses.length > 0 || selectedYear !== "all") && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedStatuses([]);
                    setSelectedYear("all");
                  }}
                  className="text-[11px] font-bold text-[#004aad] hover:underline cursor-pointer"
                >
                  Clear All
                </button>
              )}
            </div>

            <div className="space-y-2">
              <p className="text-[11px] font-black text-gray-500 uppercase tracking-wider">
                Order Status
              </p>
              {(["Confirmed", "Ready for pickup", "On the way", "Delivered", "Cancelled", "Returned"] as OrderStatus[]).map((st) => (
                <label key={st} className="flex items-center gap-2 text-xs text-gray-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedStatuses.includes(st)}
                    onChange={() => toggleStatus(st)}
                    className="rounded border-gray-300 text-[#004aad]"
                  />
                  <span>{st}</span>
                </label>
              ))}
            </div>

            <div className="space-y-2 border-t border-gray-100 pt-3">
              <p className="text-[11px] font-black text-gray-500 uppercase tracking-wider">
                Order Time
              </p>
              {[
                { id: "all", label: "All Orders" },
                ...Array.from(new Set([String(new Date().getFullYear()), String(new Date().getFullYear() - 1), ...SAMPLE_ORDERS.map(order => order.year)])).sort().reverse().map(year => ({ id: year, label: year })),

              ].map((yr) => (
                <label key={yr.id} className="flex items-center gap-2 text-xs text-gray-700 cursor-pointer">
                  <input
                    type="radio"
                    name="orderYear"
                    checked={selectedYear === yr.id}
                    onChange={() => setSelectedYear(yr.id)}
                    className="text-[#004aad]"
                  />
                  <span>{yr.label}</span>
                </label>
              ))}
            </div>
          </aside>

          {/* Right Orders List */}
          <div className="lg:col-span-9 space-y-4">
            <Fulfillment mode="track" query={searchQuery} tab={activeTab} year={selectedYear} statuses={selectedStatuses} />
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs text-slate-600">
              <span>Live database orders appear above. Sample preview orders are hidden by default.</span>
              <button
                type="button"
                onClick={() => setShowSamplePreview((v) => !v)}
                className="font-bold text-[#004aad] hover:underline cursor-pointer"
              >
                {showSamplePreview ? "Hide sample preview" : "Show sample UI preview"}
              </button>
            </div>
            {showSamplePreview && filteredOrders.length > 0 && <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">Sample orders (UI preview only)</h2>}
            {!showSamplePreview ? null : filteredOrders.length === 0 ? (
              <div className="bg-white rounded-2xl border border-gray-200 p-10 text-center space-y-3">
                <Package className="w-10 h-10 text-gray-300 mx-auto" />
                <p className="text-sm font-bold text-gray-800">No matching sample orders</p>
                <Link
                  href="/"
                  className="inline-block px-5 py-2 rounded-full bg-[#004aad] text-white text-xs font-bold"
                >
                  Continue Shopping
                </Link>
              </div>
            ) : (
              filteredOrders.map((ord) => (
                <div
                  key={ord.id}
                  className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-2xs hover:shadow-sm transition"
                >
                  {/* Order Card Header */}
                  <div className="bg-gray-50 px-4 sm:px-5 py-3 border-b border-gray-200 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div className="flex flex-wrap items-center gap-6">
                      <div>
                        <p className="text-[10px] font-bold text-gray-500 uppercase">Order Placed</p>
                        <p className="font-semibold text-gray-800">{ord.placedDate}</p>
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-gray-500 uppercase">Total</p>
                        <p className="font-bold text-gray-900">{ord.total}</p>
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-gray-500 uppercase">Ship To</p>
                        <p className="font-semibold text-[#004aad]">{ord.shipTo}</p>
                      </div>
                    </div>

                    <div className="text-right">
                      <p className="text-[10px] font-bold text-gray-500 uppercase">
                        Order # {ord.orderNumber}
                      </p>
                      <div className="flex items-center justify-end gap-3 mt-0.5 text-[#004aad] font-semibold">
                        <button
                          type="button"
                          onClick={() => triggerNotice(`Viewing details for ${ord.orderNumber}`)}
                          className="hover:underline cursor-pointer"
                        >
                          View order details
                        </button>
                        <span className="text-gray-300">|</span>
                        <button
                          type="button"
                          onClick={() => triggerNotice(`Downloading invoice for ${ord.orderNumber}`)}
                          className="hover:underline inline-flex items-center gap-1 cursor-pointer"
                        >
                          <FileText className="w-3 h-3" />
                          Invoice
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Order Card Body */}
                  <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-start gap-4 min-w-0">
                      <img
                        src={ord.image}
                        alt={ord.title}
                        className="w-20 h-20 rounded-xl object-cover border border-gray-100 shrink-0"
                      />
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2">
                          {statusBadge(ord.status)}
                          <span className="text-xs text-gray-500">• {ord.deliveryText}</span>
                        </div>
                        <Link
                          href={ord.href}
                          className="block text-sm font-bold text-gray-900 hover:text-[#004aad] line-clamp-2"
                        >
                          {ord.title}
                        </Link>
                        <p className="text-xs text-gray-500">{ord.variant}</p>
                        <div className="pt-1">
                          <Link
                            href={ord.href}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-amber-400 hover:bg-amber-500 text-gray-900 text-xs font-bold transition"
                          >
                            Buy It Again
                          </Link>
                        </div>
                      </div>
                    </div>

                    {/* Right Action Buttons */}
                    <div className="flex flex-col gap-2 sm:w-52 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          triggerNotice(
                            ord.status === "Returned"
                              ? `Refund status: Credited for ${ord.orderNumber}`
                              : `Tracking package ${ord.orderNumber}`
                          )
                        }
                        className="w-full py-2 px-3 rounded-full bg-[#004aad] hover:bg-[#003a8c] text-white text-xs font-bold cursor-pointer transition"
                      >
                        {ord.status === "Returned" ? "View Return/Refund Status" : "Track Package"}
                      </button>
                      <button
                        type="button"
                        onClick={() => triggerNotice(`Opening review form for ${ord.title}`)}
                        className="w-full py-2 px-3 rounded-full bg-white hover:bg-gray-50 border border-gray-300 text-gray-800 text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition"
                      >
                        <Star className="w-3.5 h-3.5 text-[#004aad]" />
                        Rate &amp; Review Product
                      </button>
                      {ord.status === "Delivered" && (
                        <button
                          type="button"
                          onClick={() => triggerNotice(`Return request initiated for ${ord.orderNumber}`)}
                          className="w-full py-2 px-3 rounded-full bg-white hover:bg-gray-50 border border-gray-300 text-gray-700 text-xs font-semibold cursor-pointer transition"
                        >
                          Return / Replace Item
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

