const latest = "latest-checkout-key";
const historyKey = "checkout-history";
export function orderKeys() {
  const previous = sessionStorage.getItem(latest);
  const keys = sessionStorage.getItem(historyKey)?.split(",") ?? [];
  return Array.from(new Set([previous || "", ...keys].filter(Boolean)));
}
export function rememberOrder(key: string) {
  const keys = orderKeys().filter(existing => existing !== key);
  sessionStorage.setItem(latest, key);
  sessionStorage.setItem(historyKey, [key, ...keys].join(","));
}
