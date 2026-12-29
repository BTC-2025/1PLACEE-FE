"use client";

import { useEffect, useRef } from "react";
import { syncShopperSession } from "@/lib/localProfile";
import { sellerCatalogUrl } from "@/lib/sellerListing";
import { useCartStore } from "@/stores/cartStore";
import { useWishlistStore } from "@/stores/wishlistStore";
import type { Product } from "@/types";

type DbCartRow = { productId: string; quantity: number; snapshot: Partial<Product> };
type DbWishRow = { productId: string; snapshot: Partial<Product> };
type VersionedPayload<T> = { items: T[]; revision: number };

function toProduct(id: string, snap: Partial<Product>): Product {
  return {
    id,
    title: snap.title || snap.name || id,
    name: snap.name || snap.title || id,
    description: snap.description || "",
    price: Number(snap.price || 0),
    imageUrl: snap.imageUrl || snap.image || "/favicon.png",
    image: snap.image || snap.imageUrl || "/favicon.png",
    rating: Number(snap.rating || 0),
    category: snap.category || "general",
    inStock: true,
  };
}

export function ShopperSync() {
  const readyRef = useRef(false);
  const syncingRef = useRef(false);
  const activeProfileRef = useRef<string | null>(null);
  const cartRevRef = useRef(0);
  const wishRevRef = useRef(0);
  const pendingCartRef = useRef(false);
  const pendingWishRef = useRef(false);
  const inFlightCartRef = useRef(false);
  const inFlightWishRef = useRef(false);

  useEffect(() => {
    let alive = true;
    let cartTimer: ReturnType<typeof setTimeout> | undefined;
    let wishTimer: ReturnType<typeof setTimeout> | undefined;

    async function hydrate() {
      const user = await syncShopperSession();
      if (!alive || !user) {
        readyRef.current = false;
        activeProfileRef.current = null;
        cartRevRef.current = 0;
        wishRevRef.current = 0;
        return;
      }
      const profile = user.profile;
      activeProfileRef.current = profile;
      const headers = { "Content-Type": "application/json", "X-Local-Profile": profile };
      try {
        const [cartRes, wishRes] = await Promise.all([
          fetch(sellerCatalogUrl + "/cart/local", {
            method: "POST",
            credentials: "include",
            headers,
            body: JSON.stringify({ action: "list", storefront: "B2C", versioned: true }),
          }),
          fetch(sellerCatalogUrl + "/wishlist/local", {
            method: "POST",
            credentials: "include",
            headers,
            body: JSON.stringify({ action: "list", storefront: "B2C", versioned: true }),
          }),
        ]);
        if (!alive || activeProfileRef.current !== profile) return;
        syncingRef.current = true;
        if (cartRes.ok) {
          const payload = (await cartRes.json()) as VersionedPayload<DbCartRow>;
          cartRevRef.current = Number(payload?.revision ?? 0);
          if (Array.isArray(payload?.items)) {
            useCartStore.setState({
              items: payload.items.map((r) => ({
                product: toProduct(r.productId, r.snapshot || {}),
                quantity: r.quantity,
              })),
            });
          }
        }
        if (wishRes.ok) {
          const payload = (await wishRes.json()) as VersionedPayload<DbWishRow>;
          wishRevRef.current = Number(payload?.revision ?? 0);
          if (Array.isArray(payload?.items)) {
            useWishlistStore.setState({
              items: payload.items.map((r) => toProduct(r.productId, r.snapshot || {})),
            });
          }
        }
      } catch {
        // Keep current local state on transient network failure; retry hooks stay ready
      } finally {
        syncingRef.current = false;
        readyRef.current = activeProfileRef.current === profile;
      }
    }

    async function pushCart(attempt = 0, keepalive = false): Promise<void> {
      const profile = activeProfileRef.current;
      if (!profile || !readyRef.current) return;
      if (inFlightCartRef.current) {
        pendingCartRef.current = true;
        return;
      }
      inFlightCartRef.current = true;
      pendingCartRef.current = false;
      const items = useCartStore.getState().items.map((i) => ({
        productId: i.product.id,
        quantity: i.quantity,
        snapshot: {
          id: i.product.id,
          title: i.product.title,
          name: i.product.name,
          price: i.product.price,
          imageUrl: i.product.imageUrl || i.product.image,
          rating: i.product.rating || 0,
          category: i.product.category,
        },
      }));
      try {
        const res = await fetch(sellerCatalogUrl + "/cart/local", {
          method: "POST",
          credentials: "include",
          keepalive,
          headers: { "Content-Type": "application/json", "X-Local-Profile": profile },
          body: JSON.stringify({
            action: "replace",
            storefront: "B2C",
            versioned: true,
            expectedRevision: cartRevRef.current,
            items,
          }),
        });
        if (!alive || activeProfileRef.current !== profile) return;
        if (res.status === 401) {
          readyRef.current = false;
          return;
        }
        if (res.status === 409) {
          await hydrate();
          return;
        }
        if (res.ok) {
          const payload = (await res.json()) as VersionedPayload<DbCartRow>;
          cartRevRef.current = Number(payload?.revision ?? cartRevRef.current + 1);
        } else if (res.status >= 500 && attempt < 3) {
          pendingCartRef.current = true;
          setTimeout(() => void pushCart(attempt + 1), 800 * 2 ** attempt);
        }
      } catch {
        if (alive && activeProfileRef.current === profile) {
          pendingCartRef.current = true;
          if (attempt < 3) {
            setTimeout(() => void pushCart(attempt + 1), 800 * 2 ** attempt);
          }
        }
      } finally {
        inFlightCartRef.current = false;
        if (pendingCartRef.current && alive && activeProfileRef.current === profile) {
          void pushCart(0);
        }
      }
    }

    async function pushWishlist(attempt = 0, keepalive = false): Promise<void> {
      const profile = activeProfileRef.current;
      if (!profile || !readyRef.current) return;
      if (inFlightWishRef.current) {
        pendingWishRef.current = true;
        return;
      }
      inFlightWishRef.current = true;
      pendingWishRef.current = false;
      const items = useWishlistStore.getState().items.map((p) => ({
        productId: p.id,
        snapshot: {
          id: p.id,
          title: p.title,
          name: p.name,
          price: p.price,
          imageUrl: p.imageUrl || p.image,
          rating: p.rating || 0,
          category: p.category,
        },
      }));
      try {
        const res = await fetch(sellerCatalogUrl + "/wishlist/local", {
          method: "POST",
          credentials: "include",
          keepalive,
          headers: { "Content-Type": "application/json", "X-Local-Profile": profile },
          body: JSON.stringify({
            action: "replace",
            storefront: "B2C",
            versioned: true,
            expectedRevision: wishRevRef.current,
            items,
          }),
        });
        if (!alive || activeProfileRef.current !== profile) return;
        if (res.status === 401) {
          readyRef.current = false;
          return;
        }
        if (res.status === 409) {
          await hydrate();
          return;
        }
        if (res.ok) {
          const payload = (await res.json()) as VersionedPayload<DbWishRow>;
          wishRevRef.current = Number(payload?.revision ?? wishRevRef.current + 1);
        } else if (res.status >= 500 && attempt < 3) {
          pendingWishRef.current = true;
          setTimeout(() => void pushWishlist(attempt + 1), 800 * 2 ** attempt);
        }
      } catch {
        if (alive && activeProfileRef.current === profile) {
          pendingWishRef.current = true;
          if (attempt < 3) {
            setTimeout(() => void pushWishlist(attempt + 1), 800 * 2 ** attempt);
          }
        }
      } finally {
        inFlightWishRef.current = false;
        if (pendingWishRef.current && alive && activeProfileRef.current === profile) {
          void pushWishlist(0);
        }
      }
    }

    void hydrate();

    const unsubCart = useCartStore.subscribe((state, prev) => {
      if (!readyRef.current || syncingRef.current || state.items === prev.items) return;
      if (cartTimer) clearTimeout(cartTimer);
      cartTimer = setTimeout(() => void pushCart(0), 300);
    });

    const unsubWish = useWishlistStore.subscribe((state, prev) => {
      if (!readyRef.current || syncingRef.current || state.items === prev.items) return;
      if (wishTimer) clearTimeout(wishTimer);
      wishTimer = setTimeout(() => void pushWishlist(0), 300);
    });

    const onOnline = () => {
      if (pendingCartRef.current) void pushCart(0);
      if (pendingWishRef.current) void pushWishlist(0);
    };
    const onPageHide = () => {
      if (pendingCartRef.current) void pushCart(0, true);
      if (pendingWishRef.current) void pushWishlist(0, true);
    };
    const onAuth = () => void hydrate();

    window.addEventListener("online", onOnline);
    window.addEventListener("pagehide", onPageHide);
    window.addEventListener("1placee-auth-change", onAuth);

    return () => {
      alive = false;
      if (cartTimer) clearTimeout(cartTimer);
      if (wishTimer) clearTimeout(wishTimer);
      unsubCart();
      unsubWish();
      window.removeEventListener("online", onOnline);
      window.removeEventListener("pagehide", onPageHide);
      window.removeEventListener("1placee-auth-change", onAuth);
    };
  }, []);

  return null;
}
