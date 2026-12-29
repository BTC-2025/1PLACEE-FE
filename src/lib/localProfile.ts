
const API_ROOT = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1";

export type ShopperUser = {
  email: string;
  displayEmail: string;
  name: string;
  role: string;
  profile: string;
  hasPassword: boolean;
};

export function logoutVersion() {
  if (typeof document === "undefined") return "";
  return document.cookie.split("; ").find((value) => value.startsWith("placeeLogout=")) || "";
}

export function localProfile() {
  if (typeof localStorage === "undefined") return "guest";
  if (localStorage.getItem("1placee_logged_in") === "false") return "guest";
  return localStorage.getItem("local-profile") || "vinoth";
}

export function startLogin() {
  location.assign("/signin?next=" + encodeURIComponent(location.pathname + location.search + location.hash));
}

export async function shopperAuthApi<T = Record<string, unknown>>(body: Record<string, unknown>): Promise<T> {
  const res = await fetch(`${API_ROOT}/catalog/auth/shopper`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((data as { message?: string }).message || "Authentication failed.");
  return data as T;
}

export function persistDisplayIdentity(user: ShopperUser) {
  // Session hydration also listens for this event. Never echo an unchanged identity.
  const identity: Record<string, string> = {
    "last-logout": logoutVersion(),
    "local-profile": user.profile,
    ["account-name-" + user.profile]: user.name,
    ["account-email-" + user.profile]: user.displayEmail || user.email,
    "1placee_logged_in": "true",
  };
  let changed = false;
  for (const [key, value] of Object.entries(identity)) {
    if (localStorage.getItem(key) === value) continue;
    localStorage.setItem(key, value);
    changed = true;
  }
  if (changed) window.dispatchEvent(new Event("1placee-auth-change"));
}

export async function syncShopperSession(): Promise<ShopperUser | null> {
  try {
    const res = await shopperAuthApi<{ user: ShopperUser | null }>({ action: "status" });
    if (res?.user) {
      persistDisplayIdentity(res.user);
      return res.user;
    }
    return null;
  } catch {
    return null;
  }
}

export async function logout(all = false) {
  try {
    await shopperAuthApi({ action: "logout" });
  } catch {
    // Still clear client display state even if server is restarting
  }
  if (all) document.cookie = "placeeLogout=" + Date.now() + "; Path=/; SameSite=Lax";
  localStorage.setItem("last-logout", logoutVersion());
  localStorage.setItem("1placee_logged_in", "false");
  localStorage.removeItem("local-profile");
  localStorage.removeItem("1place-cart-storage");
  localStorage.removeItem("1place-wishlist-storage");
  sessionStorage.removeItem("checkout-history");
  sessionStorage.removeItem("latest-checkout-key");
  window.dispatchEvent(new Event("1placee-auth-change"));
  location.assign("/");
}

export function accountName() {
  const id = localProfile();
  if (id === "guest") return "Sign in";
  if (id === "catalog") return "Catalog seller";
  return localStorage.getItem("account-name-" + id) || "Vinothkumar";
}
