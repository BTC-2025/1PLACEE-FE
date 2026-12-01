"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  User,
  Palette,
  MapPin,
  CreditCard,
  RotateCcw,
  ChevronRight,
  CheckCircle2,
  Plus,
} from "lucide-react";

type SettingsTab = "accounts" | "appearance" | "address" | "payment" | "returns";

const TABS: { id: SettingsTab; label: string; icon: React.ReactNode; desc: string }[] = [
  { id: "accounts", label: "Your Accounts", icon: <User className="w-4 h-4" />, desc: "Profile, email & security" },
  { id: "appearance", label: "Text & Appearance", icon: <Palette className="w-4 h-4" />, desc: "Font size & display theme" },
  { id: "address", label: "Address", icon: <MapPin className="w-4 h-4" />, desc: "Saved delivery addresses" },
  { id: "payment", label: "Your Payment", icon: <CreditCard className="w-4 h-4" />, desc: "Cards, UPI & wallets" },
  { id: "returns", label: "Returns", icon: <RotateCcw className="w-4 h-4" />, desc: "Return requests & refunds" },
];

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<SettingsTab>("accounts");
  const [fontSize, setFontSize] = useState<"small" | "medium" | "large">("medium");
  const [theme, setTheme] = useState<"light" | "system">("light");
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const triggerSave = (msg: string) => {
    setSavedNotice(msg);
    setTimeout(() => setSavedNotice(null), 2500);
  };

  return (
    <div className="w-full bg-[#f8fafc] min-h-[85vh] py-6 sm:py-8 select-none">
      <div className="max-w-[1280px] mx-auto px-3 sm:px-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-gray-200 pb-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-[#0f172a] tracking-tight">
              Account Settings
            </h1>
            <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
              Manage your 1PLACEE account, appearance, addresses, payments & returns
            </p>
          </div>
          {savedNotice && (
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
              <CheckCircle2 className="w-4 h-4" />
              <span>{savedNotice}</span>
            </div>
          )}
        </div>

        {/* Main 2-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Sidebar */}
          <aside className="lg:col-span-4 xl:col-span-3 bg-white rounded-2xl border border-gray-200 shadow-xs p-2.5 space-y-1">
            {TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-left transition cursor-pointer ${
                    active
                      ? "bg-[#004aad] text-white shadow-sm"
                      : "text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                        active ? "bg-white/15 text-white" : "bg-gray-100 text-[#004aad]"
                      }`}
                    >
                      {tab.icon}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-bold truncate">{tab.label}</p>
                      <p
                        className={`text-[11px] truncate ${
                          active ? "text-blue-100" : "text-gray-500"
                        }`}
                      >
                        {tab.desc}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className={`w-4 h-4 shrink-0 ${active ? "text-white" : "text-gray-400"}`} />
                </button>
              );
            })}
          </aside>

          {/* Right Content Panel */}
          <main className="lg:col-span-8 xl:col-span-9 bg-white rounded-2xl border border-gray-200 shadow-xs p-5 sm:p-7">
            {activeTab === "accounts" && (
              <div className="space-y-5">
                <div className="border-b border-gray-100 pb-3">
                  <h2 className="text-lg font-black text-gray-900">Your Accounts</h2>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Personal details and login credentials for your 1PLACEE account
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1">Full Name</label>
                    <input
                      type="text"
                      defaultValue="Vinothkumar"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-900 focus:outline-none focus:border-[#004aad]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1">Email Address</label>
                    <input
                      type="email"
                      defaultValue="vinothkumar@1place.in"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-900 focus:outline-none focus:border-[#004aad]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1">Mobile Number</label>
                    <input
                      type="tel"
                      defaultValue="+91 98765 43210"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-900 focus:outline-none focus:border-[#004aad]"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => triggerSave("Account details updated")}
                  className="px-5 py-2.5 rounded-xl bg-[#004aad] hover:bg-[#003a8c] text-white text-xs font-bold transition cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            )}

            {activeTab === "appearance" && (
              <div className="space-y-5">
                <div className="border-b border-gray-100 pb-3">
                  <h2 className="text-lg font-black text-gray-900">Text & Appearance</h2>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Customize text size and visual theme for comfortable browsing
                  </p>
                </div>

                <div className="space-y-3">
                  <p className="text-xs font-bold text-gray-700">Text Size</p>
                  <div className="flex flex-wrap gap-2.5">
                    {(["small", "medium", "large"] as const).map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => {
                          setFontSize(sz);
                          triggerSave(`Text size set to ${sz}`);
                        }}
                        className={`px-4 py-2 rounded-xl border text-xs font-bold capitalize cursor-pointer transition ${
                          fontSize === sz
                            ? "bg-[#004aad] text-white border-[#004aad]"
                            : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3 pt-2">
                  <p className="text-xs font-bold text-gray-700">Theme</p>
                  <div className="flex flex-wrap gap-2.5">
                    {(["light", "system"] as const).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => {
                          setTheme(t);
                          triggerSave(`Theme set to ${t}`);
                        }}
                        className={`px-4 py-2 rounded-xl border text-xs font-bold capitalize cursor-pointer transition ${
                          theme === t
                            ? "bg-[#004aad] text-white border-[#004aad]"
                            : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"
                        }`}
                      >
                        {t} Mode
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === "address" && (
              <div className="space-y-5">
                <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                  <div>
                    <h2 className="text-lg font-black text-gray-900">Address</h2>
                    <p className="text-xs text-gray-500 mt-0.5">Manage your saved delivery addresses</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => triggerSave("New address form ready")}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#004aad] text-white text-xs font-bold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Address
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl border border-[#004aad]/30 bg-blue-50/40 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-[#004aad] uppercase">Default</span>
                      <span className="text-[11px] font-bold text-gray-500">Home</span>
                    </div>
                    <p className="text-sm font-bold text-gray-900">Vinothkumar</p>
                    <p className="text-xs text-gray-600 leading-relaxed">
                      42, Anna Salai, Guindy, Chennai, Tamil Nadu - 600032
                    </p>
                    <p className="text-xs font-semibold text-gray-700 pt-1">+91 98765 43210</p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "payment" && (
              <div className="space-y-5">
                <div className="border-b border-gray-100 pb-3">
                  <h2 className="text-lg font-black text-gray-900">Your Payment</h2>
                  <p className="text-xs text-gray-500 mt-0.5">Saved cards, UPI IDs & payment methods</p>
                </div>

                <div className="space-y-3">
                  <div className="p-4 rounded-xl border border-gray-200 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-bold text-gray-900">HDFC Bank Visa •••• 4829</p>
                      <p className="text-xs text-gray-500">Expires 08/28 • Primary Card</p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold">
                      Verified
                    </span>
                  </div>
                  <div className="p-4 rounded-xl border border-gray-200 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-bold text-gray-900">vinothkumar@okicici</p>
                      <p className="text-xs text-gray-500">UPI Instant Pay</p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold">
                      Active
                    </span>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "returns" && (
              <div className="space-y-5">
                <div className="border-b border-gray-100 pb-3">
                  <h2 className="text-lg font-black text-gray-900">Returns</h2>
                  <p className="text-xs text-gray-500 mt-0.5">Track your return requests and refund status</p>
                </div>

                <div className="p-6 rounded-xl border border-dashed border-gray-300 text-center space-y-2">
                  <RotateCcw className="w-8 h-8 text-gray-400 mx-auto" />
                  <p className="text-sm font-bold text-gray-800">No active returns</p>
                  <p className="text-xs text-gray-500">
                    You can initiate a return from your Orders page within 7 days of delivery.
                  </p>
                  <Link
                    href="/orders"
                    className="inline-block mt-2 px-4 py-2 rounded-xl bg-[#004aad] text-white text-xs font-bold"
                  >
                    Go to Orders
                  </Link>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}

