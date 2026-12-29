import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SellerListingDetail } from "@/components/SellerListingDetail";
import { getSellerListing, sellerListingPrefix } from "@/lib/sellerListing";
import { cache, Suspense } from "react";
import { ALL_PRODUCTS } from "@/data/allProductsData";
import { DynamicProductClient } from "./DynamicProductClient";

export const dynamicParams = true;

export async function generateStaticParams() {
  return Object.keys(ALL_PRODUCTS).map((slug) => ({
    slug,
  }));
}

const readSellerListing = cache(getSellerListing);

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  if (!slug.startsWith(sellerListingPrefix)) return {};
  const listing = await readSellerListing(slug.slice(sellerListingPrefix.length));
  return listing ? { title: listing.title, description: listing.description.slice(0, 160) } : {};
}

export default async function DynamicProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (slug.startsWith(sellerListingPrefix)) {
    const listing = await readSellerListing(slug.slice(sellerListingPrefix.length));
    if (!listing) notFound();
    return <SellerListingDetail key={listing.id} listing={listing} />;
  }
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <DynamicProductClient slug={slug} />
    </Suspense>
  );
}


