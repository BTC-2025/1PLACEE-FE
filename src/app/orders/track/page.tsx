"use client";
import { useEffect } from "react";
import { rememberOrder } from "@/lib/orderHistory";

export default function Page() {
  useEffect(() => {
    const key = location.hash.slice(1);
    if (/^[a-f0-9-]{36}$/i.test(key)) rememberOrder(key);
    location.replace("/orders");
  }, []);
  return <p>Opening your orders...</p>;
}
