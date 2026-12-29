import type { Metadata } from "next";
import "./globals.css";
import { ClientAppShell } from "@/components/layout/ClientAppShell";

export const metadata: Metadata = {
  title: "1Placee Online Shopping site in India: Shop Online for Mobiles, Books, Watches, Shoes and More...",
  description: "1PLACE.in: Online Shopping India - Buy mobiles, laptops, cameras, books, watches, apparel, shoes and e-Gift Cards. Free Shipping & Cash on Delivery Available.",
  icons: {
    icon: [
      { url: "/favicon.png", sizes: "any", type: "image/png" },
    ],
    shortcut: "/favicon.png",
    apple: "/favicon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {

  return (
    <html lang="en">
      <head>
        <link rel="icon" type="image/png" href="/favicon.png" />
        <link rel="shortcut icon" type="image/png" href="/favicon.png" />
        <link rel="apple-touch-icon" href="/icon-192.png" />
      </head>
      <body className="antialiased min-h-screen flex flex-col bg-[#fafafa] text-[#0F1111] overflow-x-clip relative">
        <ClientAppShell>
          {children}
        </ClientAppShell>
      </body>
    </html>
  );
}
