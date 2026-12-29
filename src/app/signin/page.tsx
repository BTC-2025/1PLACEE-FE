"use client";

import { useState } from "react";
import { persistDisplayIdentity, shopperAuthApi, ShopperUser } from "@/lib/localProfile";
import { sellerCatalogUrl } from "@/lib/sellerListing";
import { useCartStore } from "@/stores/cartStore";
import { useWishlistStore } from "@/stores/wishlistStore";

async function mergeGuestShopping(profile: string) {
  const cartItems = useCartStore.getState().items.map((i) => ({
    productId: i.product.id,
    quantity: i.quantity,
    snapshot: {
      id: i.product.id,
      title: i.product.title,
      name: i.product.name,
      price: i.product.price,
      imageUrl: i.product.imageUrl || i.product.image,
      image: i.product.image || i.product.imageUrl,
      category: i.product.category,
    },
  }));
  const wishItems = useWishlistStore.getState().items.map((p) => ({
    productId: p.id,
    snapshot: {
      id: p.id,
      title: p.title,
      name: p.name,
      price: p.price,
      imageUrl: p.imageUrl || p.image,
      image: p.image || p.imageUrl,
      category: p.category,
    },
  }));
  const headers = { "Content-Type": "application/json", "X-Local-Profile": profile };
  await Promise.all([
    cartItems.length
      ? fetch(sellerCatalogUrl + "/cart/local", {
          method: "POST",
          credentials: "include",
          headers,
          body: JSON.stringify({ action: "merge", storefront: "B2C", items: cartItems }),
        }).catch(() => {})
      : Promise.resolve(),
    wishItems.length
      ? fetch(sellerCatalogUrl + "/wishlist/local", {
          method: "POST",
          credentials: "include",
          headers,
          body: JSON.stringify({ action: "merge", storefront: "B2C", items: wishItems }),
        }).catch(() => {})
      : Promise.resolve(),
  ]);
}

export default function SignIn() {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function finish(user: ShopperUser) {
    persistDisplayIdentity(user);
    await mergeGuestShopping(user.profile);
    const next = new URLSearchParams(location.search).get("next");
    const target = new URL(next || "/", location.origin);
    location.replace(target.origin === location.origin ? target.href : "/");
  }

  async function enterDemo(profile: "vinoth" | "catalog") {
    setBusy(true);
    setError("");
    try {
      const res = await shopperAuthApi<{ user: ShopperUser }>({ action: "demo_enter", profile });
      await finish(res.user);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not enter demo profile.");
      setBusy(false);
    }
  }

  return (
    <main className="grid min-h-[75vh] place-items-center bg-slate-50 px-4 py-10">
      <section className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-9">
        <p className="font-bold text-blue-800">1PLACEE</p>
        <h1 className="mt-3 text-2xl font-bold text-slate-900">
          {mode === "register" ? "Create your account" : "Sign in"}
        </h1>
        <p className="mt-2 text-xs text-slate-600">
          Secured with server-side HttpOnly cookie sessions &amp; PostgreSQL sync for cart, wishlist, profile &amp; addresses.
        </p>

        <form
          className="mt-5 grid gap-4"
          onSubmit={async (event) => {
            event.preventDefault();
            const data = Object.fromEntries(new FormData(event.currentTarget));
            setBusy(true);
            setError("");
            try {
              const res = await shopperAuthApi<{ user: ShopperUser }>({
                action: mode === "register" ? "register" : "login",
                name: data.name,
                email: data.email,
                password: data.password,
              });
              await finish(res.user);
            } catch (cause) {
              setError(cause instanceof Error ? cause.message : "Sign in failed.");
              setBusy(false);
            }
          }}
        >
          {mode === "register" && (
            <label className="text-sm font-semibold">
              Full name
              <input
                required
                name="name"
                autoComplete="name"
                maxLength={80}
                className="mt-1 block w-full rounded-xl border border-slate-300 p-3 font-normal"
              />
            </label>
          )}
          <label className="text-sm font-semibold">
            Email
            <input
              required
              type="email"
              name="email"
              maxLength={180}
              autoComplete="email"
              className="mt-1 block w-full rounded-xl border border-slate-300 p-3 font-normal"
            />
          </label>
          <label className="text-sm font-semibold">
            Password
            <input
              required
              type="password"
              name="password"
              minLength={8}
              maxLength={128}
              autoComplete={mode === "register" ? "new-password" : "current-password"}
              className="mt-1 block w-full rounded-xl border border-slate-300 p-3 font-normal"
            />
          </label>
          {error && (
            <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              {error}
            </p>
          )}
          <button
            disabled={busy}
            className="cursor-pointer rounded-xl bg-[#004aad] p-3 font-bold text-white disabled:opacity-60"
          >
            {busy ? "Please wait..." : mode === "register" ? "Create account" : "Sign in"}
          </button>
        </form>

        <button
          type="button"
          className="mt-4 w-full cursor-pointer text-sm font-semibold text-blue-800"
          onClick={() => {
            setMode(mode === "register" ? "login" : "register");
            setError("");
          }}
        >
          {mode === "register" ? "Already have an account? Sign in" : "Create a new account"}
        </button>

        <div className="mt-6 grid gap-2 border-t pt-4 text-sm">
          <p className="text-xs font-semibold text-slate-500">Existing localhost accounts (preserved)</p>
          <button
            type="button"
            disabled={busy}
            className="cursor-pointer rounded-xl border border-slate-200 p-3 font-medium hover:bg-slate-50 disabled:opacity-60"
            onClick={() => void enterDemo("vinoth")}
          >
            Continue as Vinothkumar
          </button>
          <button
            type="button"
            disabled={busy}
            className="cursor-pointer rounded-xl border border-slate-200 p-3 font-medium hover:bg-slate-50 disabled:opacity-60"
            onClick={() => void enterDemo("catalog")}
          >
            Continue as catalog seller
          </button>
        </div>
      </section>
    </main>
  );
}
