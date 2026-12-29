"use client";

import { useEffect, useState } from "react";
import { localProfile, logout, shopperAuthApi, syncShopperSession, type ShopperUser } from "@/lib/localProfile";
import { sellerCatalogUrl } from "@/lib/sellerListing";

type Address = {
  id: string;
  label: string;
  recipient: string;
  phone: string;
  line1: string;
  line2: string;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
};

type MyOrder = {
  orderId: string;
  status: string;
  channel: string;
  storefront: string | null;
  total: number | null;
  createdAt: string;
  awb: string | null;
};

export function ShopperAccountPanel() {
  const [user, setUser] = useState<ShopperUser | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [defaultStorefront, setDefaultStorefront] = useState<"B2C" | "B2B">("B2C");
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [orders, setOrders] = useState<MyOrder[]>([]);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [addrForm, setAddrForm] = useState({ label: "Home", recipient: "", phone: "", line1: "", line2: "", city: "", state: "Tamil Nadu", pincode: "", isDefault: true });
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  async function loadAll() {
    setError("");
    const session = await syncShopperSession();
    setUser(session);
    const headers = { "Content-Type": "application/json", "X-Local-Profile": session?.profile || localProfile() };
    const [profRes, addrRes, ordRes] = await Promise.all([
      fetch(sellerCatalogUrl + "/profile/local", { method: "POST", credentials: "include", headers, body: JSON.stringify({ action: "get" }) }),
      fetch(sellerCatalogUrl + "/addresses/local", { method: "POST", credentials: "include", headers, body: JSON.stringify({ action: "list" }) }),
      fetch(sellerCatalogUrl + "/orders/mine", { method: "POST", credentials: "include", headers, body: JSON.stringify({}) }),
    ]);
    if (profRes.ok) {
      const p = await profRes.json();
      setName(p.name || "");
      setPhone(p.phone || "");
      setDefaultStorefront(p.defaultStorefront === "B2B" ? "B2B" : "B2C");
    }
    if (addrRes.ok) setAddresses(await addrRes.json());
    if (ordRes.ok) setOrders(await ordRes.json());
  }

  useEffect(() => {
    void loadAll();
  }, []);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setNotice(""); setError("");
    const res = await fetch(sellerCatalogUrl + "/profile/local", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json", "X-Local-Profile": user?.profile || localProfile() },
      body: JSON.stringify({ action: "update", name, phone, defaultStorefront }),
    });
    if (!res.ok) return setError("Could not update profile.");
    setNotice("Profile saved to PostgreSQL.");
    await loadAll();
  }

  async function savePassword(e: React.FormEvent) {
    e.preventDefault();
    setNotice(""); setError("");
    try {
      await shopperAuthApi({ action: "set_password", currentPassword, newPassword });
      setCurrentPassword("");
      setNewPassword("");
      setNotice("Password saved. This account now uses password-protected HttpOnly sign-in.");
      await loadAll();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Password update failed.");
    }
  }

  async function addAddress(e: React.FormEvent) {
    e.preventDefault();
    setNotice(""); setError("");
    const res = await fetch(sellerCatalogUrl + "/addresses/local", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json", "X-Local-Profile": user?.profile || localProfile() },
      body: JSON.stringify({ action: "upsert", ...addrForm }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return setError((data as { message?: string }).message || "Address save failed.");
    setAddrForm({ label: "Home", recipient: "", phone: "", line1: "", line2: "", city: "", state: "Tamil Nadu", pincode: "", isDefault: false });
    setAddresses(Array.isArray(data) ? data : []);
    setNotice("Address saved to PostgreSQL.");
  }

  async function addressAction(action: "remove" | "set_default", id: string) {
    const res = await fetch(sellerCatalogUrl + "/addresses/local", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json", "X-Local-Profile": user?.profile || localProfile() },
      body: JSON.stringify({ action, id }),
    });
    if (res.ok) setAddresses(await res.json());
  }

  return (
    <div className="space-y-5 text-sm text-slate-800">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white p-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Account Session &amp; PostgreSQL Sync</h2>
          <p className="text-xs text-slate-500">
            {user
              ? `Signed in via HttpOnly cookie as ${user.name} (${user.displayEmail}) · Role: ${user.role}`
              : "No active HttpOnly shopper cookie yet. Sign in at /signin to upgrade your session."}
          </p>
        </div>
        {user && (
          <button
            type="button"
            onClick={() => void logout()}
            className="cursor-pointer rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
          >
            Sign out
          </button>
        )}
      </div>

      {notice && <p role="status" className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">{notice}</p>}
      {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">{error}</p>}

      <div className="grid gap-5 md:grid-cols-2">
        <form onSubmit={saveProfile} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
          <h3 className="font-bold text-slate-900">Profile Details</h3>
          <input required placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-lg border p-2.5 text-xs" />
          <input placeholder="Phone number" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full rounded-lg border p-2.5 text-xs" />
          <select value={defaultStorefront} onChange={(e) => setDefaultStorefront(e.target.value === "B2B" ? "B2B" : "B2C")} className="w-full rounded-lg border bg-white p-2.5 text-xs">
            <option value="B2C">Default: Retail / B2C</option>
            <option value="B2B">Default: Business / B2B</option>
          </select>
          <button className="cursor-pointer rounded-lg bg-[#004aad] px-4 py-2 text-xs font-bold text-white">Save Profile</button>
        </form>

        <form onSubmit={savePassword} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
          <h3 className="font-bold text-slate-900">{user?.hasPassword ? "Change Password" : "Set Account Password"}</h3>
          <p className="text-xs text-slate-500">
            {user?.hasPassword ? "Enter your current password to update." : "Optional for localhost demo accounts — setting a password locks out passwordless demo access."}
          </p>
          {user?.hasPassword && (
            <input required type="password" placeholder="Current password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className="w-full rounded-lg border p-2.5 text-xs" />
          )}
          <input required type="password" minLength={8} placeholder="New password (8+ characters)" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="w-full rounded-lg border p-2.5 text-xs" />
          <button disabled={!user} className="cursor-pointer rounded-lg bg-slate-900 px-4 py-2 text-xs font-bold text-white disabled:opacity-50">Save Password</button>
        </form>
      </div>

      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
        <h3 className="font-bold text-slate-900">Saved Delivery Addresses ({addresses.length})</h3>
        <form onSubmit={addAddress} className="grid gap-2 sm:grid-cols-4 text-xs">
          <input placeholder="Label (Home/Office)" value={addrForm.label} onChange={(e) => setAddrForm({ ...addrForm, label: e.target.value })} className="rounded-lg border p-2" />
          <input required placeholder="Recipient name" value={addrForm.recipient} onChange={(e) => setAddrForm({ ...addrForm, recipient: e.target.value })} className="rounded-lg border p-2" />
          <input required placeholder="Phone" value={addrForm.phone} onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value })} className="rounded-lg border p-2" />
          <input required pattern="\d{6}" placeholder="6-digit PIN" value={addrForm.pincode} onChange={(e) => setAddrForm({ ...addrForm, pincode: e.target.value })} className="rounded-lg border p-2" />
          <input required placeholder="Address line 1" value={addrForm.line1} onChange={(e) => setAddrForm({ ...addrForm, line1: e.target.value })} className="rounded-lg border p-2 sm:col-span-2" />
          <input required placeholder="City" value={addrForm.city} onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })} className="rounded-lg border p-2" />
          <input required placeholder="State" value={addrForm.state} onChange={(e) => setAddrForm({ ...addrForm, state: e.target.value })} className="rounded-lg border p-2" />
          <button className="cursor-pointer rounded-lg bg-[#004aad] px-3 py-2 font-bold text-white sm:col-span-4">Add Address</button>
        </form>
        <div className="divide-y divide-slate-100 text-xs">
          {!addresses.length && <p className="py-2 text-slate-500">No saved addresses yet.</p>}
          {addresses.map((a) => (
            <div key={a.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
              <div>
                <strong>{a.label}</strong> {a.isDefault && <span className="ml-1 rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-bold text-blue-700">Default</span>}
                <p className="text-slate-600">{a.recipient} · {a.line1}, {a.city}, {a.state} - {a.pincode} · {a.phone}</p>
              </div>
              <div className="flex gap-2">
                {!a.isDefault && <button type="button" onClick={() => void addressAction("set_default", a.id)} className="cursor-pointer text-blue-700 font-semibold">Set default</button>}
                <button type="button" onClick={() => void addressAction("remove", a.id)} className="cursor-pointer text-red-700 font-semibold">Remove</button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
        <h3 className="font-bold text-slate-900">PostgreSQL Order History ({orders.length})</h3>
        {!orders.length ? (
          <p className="text-xs text-slate-500">No orders placed by this account yet.</p>
        ) : (
          <div className="divide-y divide-slate-100 text-xs">
            {orders.map((o) => (
              <div key={o.orderId} className="flex flex-wrap justify-between gap-2 py-2">
                <span className="font-mono font-bold text-blue-800">{o.orderId} · {o.storefront || o.channel}</span>
                <span>{o.awb ? `AWB ${o.awb} · ` : ""}<strong>{o.status}</strong></span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

