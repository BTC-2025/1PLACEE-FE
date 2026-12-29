"use client";
import { useEffect } from "react";

import React, { useState } from "react";
import Link from "next/link";
import {
  Search,
  Package,
  RotateCcw,
  CreditCard,
  UserCheck,
  Tag,
  ShieldCheck,
  ChevronDown,
  Send,
  CheckCircle2,
  Phone,
  Mail,
  MessageSquare,
} from "lucide-react";

const HELP_CATEGORIES = [
  {
    id: "orders",
    title: "Your Orders & Tracking",
    desc: "Track live delivery status, reschedule or cancel orders",
    icon: <Package className="w-5 h-5 text-[#004aad]" />,
  },
  {
    id: "returns",
    title: "Returns & Refunds",
    desc: "7-day easy returns, pickup schedule & instant refund status",
    icon: <RotateCcw className="w-5 h-5 text-[#004aad]" />,
  },
  {
    id: "payments",
    title: "Payments, UPI & EMI",
    desc: "Card, UPI, NetBanking & failed transaction refunds",
    icon: <CreditCard className="w-5 h-5 text-[#004aad]" />,
  },
  {
    id: "account",
    title: "Account & Addresses",
    desc: "Manage profile, saved delivery addresses & security",
    icon: <UserCheck className="w-5 h-5 text-[#004aad]" />,
  },
  {
    id: "deals",
    title: "Deals, Coupons & Wishlist",
    desc: "Promo codes, flash offers & saved wishlist items",
    icon: <Tag className="w-5 h-5 text-[#004aad]" />,
  },
  {
    id: "warranty",
    title: "Warranty & 100% Genuine",
    desc: "100% purchase protection & brand warranty claims",
    icon: <ShieldCheck className="w-5 h-5 text-[#004aad]" />,
  },
];

const FAQS = [
  {
    cat: "orders",
    q: "How can I track my 1PLACEE order?",
    a: "Go to Orders in the top navigation bar, select your order, and view real-time shipping updates and expected delivery date.",
  },
  {
    cat: "returns",
    q: "How do I return an item and get my refund?",
    a: "Open Orders, click 'Return / Replace' within 7 days of delivery, choose a pickup slot, and your refund will be credited within 2–4 business days after pickup.",
  },
  {
    cat: "payments",
    q: "My UPI/Card payment failed, but money was debited. What should I do?",
    a: "Don't worry—debited amounts for failed orders are automatically refunded to your original payment method within 3–5 business days.",
  },
  {
    cat: "account",
    q: "How do I update my delivery address or phone number?",
    a: "Click your Profile -> Manage your account (or Settings -> Address) to add, edit, or set a default delivery address.",
  },
  {
    cat: "warranty",
    q: "Are all products on 1PLACEE 100% genuine?",
    a: "Yes. Every product is covered by 1PLACEE 100% Purchase Protection and official brand warranty.",
  },
];

export default function HelpSupportPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCat, setSelectedCat] = useState<string>("all");
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const [subject, setSubject] = useState("");
  const [topic, setTopic] = useState("Your Orders & Tracking");
  const [orderId, setOrderId] = useState("");
  const [message, setMessage] = useState("");
  const [ticketId, setTicketId] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const order = params.get("order");
    if (!order) return;
    setOrderId(order);
    if (params.get("intent") === "return") setSubject("Return or replacement request");
    if (window.location.hash === "#contact-support") document.getElementById("contact-support")?.scrollIntoView();
  }, []);

  const filteredFaqs = FAQS.filter((f) => {
    const matchesCat = selectedCat === "all" || f.cat === selectedCat;
    const q = searchQuery.toLowerCase();
    const matchesQuery =
      !q || f.q.toLowerCase().includes(q) || f.a.toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });

  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) return;
    setSubmitError(null);
    setTicketId(null);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1";
      const res = await fetch(`${apiUrl}/admin/tickets`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "Vinothkumar",
          email: "vinothkumar@1placee.com",
          platform: "B2C",
          subject: `${subject.trim()} — ${message.trim()}`,
          category: topic,
          referenceId: orderId.trim() || undefined,
          priority: "Medium",
        }),
      });
      if (!res.ok) throw new Error(`Server returned ${res.status}`);
      const ticket = await res.json();
      setTicketId(ticket.referenceId || ticket.id);
      setSubject("");
      setOrderId("");
      setMessage("");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Could not submit. Please try again.";
      setSubmitError(msg);
    }
  };

  return (
    <div className="w-full bg-[#f8fafc] min-h-[85vh] pb-12 select-none">
      {/* Hero Banner */}
      <div className="bg-[#004aad] text-white py-10 px-4 sm:px-6">
        <div className="max-w-[1100px] mx-auto text-center space-y-4">
          <span className="inline-block px-3 py-1 rounded-full bg-white/15 text-xs font-bold tracking-wide">
            1PLACEE CUSTOMER HELP CENTER
          </span>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
            Hi Vinothkumar, how can we help you?
          </h1>
          <div className="max-w-xl mx-auto flex items-center gap-3 bg-white rounded-full px-4 py-3 shadow-md">
            <Search className="w-4 h-4 text-gray-400 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search orders, returns, refunds, payments..."
              className="w-full bg-transparent text-gray-900 text-sm outline-none"
            />
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            <Link
              href="/orders"
              className="px-4 py-1.5 rounded-full bg-white/15 hover:bg-white/25 text-xs font-bold transition"
            >
              Track Orders
            </Link>
            <Link
              href="/settings"
              className="px-4 py-1.5 rounded-full bg-white/15 hover:bg-white/25 text-xs font-bold transition"
            >
              Manage Addresses
            </Link>
            <Link
              href="/wishlist"
              className="px-4 py-1.5 rounded-full bg-white/15 hover:bg-white/25 text-xs font-bold transition"
            >
              My Wishlist
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-[1280px] mx-auto px-3 sm:px-6 mt-8 space-y-8">
        {/* 6 Consumer Help Categories */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {HELP_CATEGORIES.map((cat) => {
            const active = selectedCat === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCat(active ? "all" : cat.id)}
                className={`text-left p-5 rounded-2xl border transition cursor-pointer flex items-start gap-3.5 ${
                  active
                    ? "bg-blue-50/70 border-[#004aad] shadow-sm"
                    : "bg-white border-gray-200 hover:border-[#004aad]/50 hover:shadow-xs"
                }`}
              >
                <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
                  {cat.icon}
                </div>
                <div>
                  <h2 className="text-sm font-black text-gray-900">{cat.title}</h2>
                  <p className="text-xs text-gray-500 mt-1 leading-relaxed">{cat.desc}</p>
                </div>
              </button>
            );
          })}
        </div>

        {/* FAQ + Contact Customer Support */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          {/* Left: FAQs */}
          <div className="w-full bg-white rounded-2xl border border-gray-200 p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h2 className="text-lg font-black text-gray-900">Frequently Asked Questions</h2>
              {selectedCat !== "all" && (
                <button
                  type="button"
                  onClick={() => setSelectedCat("all")}
                  className="text-xs font-bold text-[#004aad] hover:underline cursor-pointer"
                >
                  Show All
                </button>
              )}
            </div>

            <div className="space-y-2.5">
              {filteredFaqs.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={idx} className="border border-gray-200 rounded-xl overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="w-full px-4 py-3 text-left flex items-center justify-between gap-3 bg-gray-50/60 hover:bg-gray-50 cursor-pointer"
                    >
                      <span className="text-xs sm:text-sm font-bold text-gray-900">{faq.q}</span>
                      <ChevronDown
                        className={`w-4 h-4 text-gray-500 shrink-0 transition-transform ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-4 py-3 text-xs sm:text-[13px] text-gray-600 leading-relaxed bg-white border-t border-gray-100">
                        {faq.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Contact 1PLACEE Support */}
          <div className="w-full bg-white rounded-2xl border border-gray-200 p-5 sm:p-6 shadow-xs space-y-4">
            <div className="border-b border-gray-100 pb-3">
              <h2 className="text-lg font-black text-gray-900">Contact 1PLACEE Support</h2>
              <p className="text-xs text-gray-500 mt-0.5">
                Need help with an order or refund? Message our support team
              </p>
            </div>

            {ticketId && (
              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-start gap-2.5 text-xs text-emerald-900">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Support Request Submitted!</p>
                  <p className="mt-0.5">
                    Ticket ID: <strong>{ticketId}</strong>. We will get back to you shortly.
                  </p>
                </div>
              </div>
            )}

            <form id="contact-support" onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Topic *</label>
                <select
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs sm:text-sm text-gray-800 bg-white focus:outline-none focus:border-[#004aad]"
                >
                  {HELP_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.title}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Subject *</label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g. Where is my order?"
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs sm:text-sm text-gray-800 focus:outline-none focus:border-[#004aad]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Order ID <span className="font-normal text-gray-400">(Optional)</span>
                </label>
                <input
                  type="text"
                  value={orderId}
                  onChange={(e) => setOrderId(e.target.value)}
                  placeholder="ORD-2026-..."
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs text-gray-800 focus:outline-none focus:border-[#004aad]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Message *</label>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us how we can help..."
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs sm:text-sm text-gray-800 focus:outline-none focus:border-[#004aad]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#004aad] hover:bg-[#003a8c] text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>Submit Request</span>
              </button>
            </form>

            {/* Direct Channels */}
            <div className="pt-3 border-t border-gray-100 grid grid-cols-1 gap-2 text-xs text-gray-600">
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[#004aad]" />
                <span>support@1place.in</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-[#004aad]" />
                <span>+91 98765 43210 (Mon–Sat, 9am–6pm)</span>
              </div>
              <div className="flex items-center gap-2">
                <MessageSquare className="w-3.5 h-3.5 text-[#004aad]" />
                <span>WhatsApp Support: +91 98765 43210</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

