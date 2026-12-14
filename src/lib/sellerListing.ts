export const sellerCatalogUrl = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1") + "/catalog/b2c";

export type SellerListing = {
  id: string;
  title: string;
  category: string;
  brand: string | null;
  description: string;
  imageCount: number;
  stock: number;
  inclusivePaise: number;
  exclusivePaise: number;
  originalPaise: number | null;
};

export type SellerListingDetails = SellerListing & {
  variants?: Array<{id: string; colour: string; stock: number}>;
  seller?: {name: string; rating: number | null; total: number};
  reviews?: Array<{stars: number; comment: string; rating: number; total: number}>;
  offers?: Array<{label: string; terms: string; expires: string}>;
  sponsored?: SellerListing | null;
  model?: string | null;
  related?: SellerListing[];
  highlights?: string[];
  dimensions?: Record<string, string>;
  presentation?: {
    buyerSummary?: string;
    questions?: Array<{ question: string; answer: string }>;
    specifications: Array<{ group?: string; label: string; value: string }>;
    features: Array<{ title: string; description: string; imageIndex: number | null }>;
    warranty: string;
    manufacturer?: string;
    origin?: string;
    care?: string;
    compatibility?: string;
    videoUrl?: string;
    boxContents: string;
  };
};

export const sellerListingPrefix = "seller-listing-";
const currency = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: 0 });
export const formatPrice = (paise: number) => currency.format(paise / 100);
export const listingSlug = (id: string) => sellerListingPrefix + id;
export const listingHref = (id: string) => "/products/" + listingSlug(id);
export const listingImage = (id: string, index = 0) => sellerCatalogUrl + "/" + encodeURIComponent(id) + "/image?index=" + index;

export async function getSellerListing(id: string): Promise<SellerListingDetails | null> {
  const response = await fetch(sellerCatalogUrl + "/" + encodeURIComponent(id), {
    cache: "no-store",
    signal: AbortSignal.timeout(5000),
  });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error("Seller listing unavailable");
  return response.json();
}
