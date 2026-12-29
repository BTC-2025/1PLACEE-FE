"use client";
import { accountName, localProfile, logoutVersion, logout, startLogin } from "@/lib/localProfile";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import {
  Search,
  MapPin,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Heart,
  ShoppingCart,
  User,
  Bell,
  Headset,
  Settings,
  Camera,
  LocateFixed,
  X
} from "lucide-react";
import { useCartStore } from "@/stores/cartStore";
import { useWishlistStore } from "@/stores/wishlistStore";
import { useQuickSidebarStore } from "@/stores/quickSidebarStore";
import { sellerCatalogUrl } from "@/lib/sellerListing";

// Subnav categories & links from second image with scroll navigation
const SUB_NAV_LINKS = [
  { label: "Bestsellers", href: "#" },
  { label: "Today Deals", href: "#" },
  { label: "Coupons", href: "#" },
  { label: "New Release", href: "#" },
  { label: "Buy Again", href: "#" },
  { label: "Electronics", href: "/categories" },
  { label: "Mobiles & Accessories", href: "/categories" },
  { label: "Home & Kitchen", href: "/categories" },
  { label: "Grocery", href: "/categories" },
  { label: "Men's Fashion", href: "/categories" },
  { label: "Women's Fashion", href: "/categories" },
  { label: "Kids & Baby", href: "/categories" },
  { label: "Toys", href: "/categories" },
  { label: "Sports & Outdoors", href: "/categories" },
  { label: "Books", href: "/categories" },
  { label: "Beauty & Personal Care", href: "/categories" },
  { label: "Computers & Laptops", href: "/categories" },
  { label: "Home Improvement", href: "/categories" },
  { label: "Pet Supplies", href: "/categories" },
];

export const AmazonNavbar: React.FC = () => {
  const topBar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const bar = topBar.current;
    if (!bar) return;
    const root = document.documentElement;
    const observer = new ResizeObserver(() => {
      root.style.setProperty("--retail-bar-height", bar.offsetHeight + "px");
    });
    observer.observe(bar);
    return () => {
      observer.disconnect();
      root.style.removeProperty("--retail-bar-height");
    };
  }, []);
  const router = useRouter();
  const pathname = usePathname();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [displayName, setDisplayName] = useState("");
  const [displayEmail, setDisplayEmail] = useState("");
  useEffect(() => {
    const checkLogout = () => {
      if (logoutVersion() !== (localStorage.getItem("last-logout") || "")) logout();
    };
    checkLogout();
    window.addEventListener("focus", checkLogout);
    setDisplayName(accountName());
    setDisplayEmail(localStorage.getItem("account-email-" + localProfile()) || "");
    const sync = (event: StorageEvent) => {
      if (event.key === "1placee_logged_in" || event.key === "local-profile") location.reload();
    };
    window.addEventListener("storage", sync);
    return () => { window.removeEventListener("storage", sync); window.removeEventListener("focus", checkLogout); };
  }, []);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isLocationOpen, setIsLocationOpen] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState("Chennai, TN");
  const [locationSearch, setLocationSearch] = useState("");
  const [notifFilter, setNotifFilter] = useState<"all" | "unread">("all");
  const [notifications, setNotifications] = useState<Array<{
    id: string; title: string; desc: string; time: string; unread: boolean; href: string;
  }>>([]);

  useEffect(() => {
    const base = sellerCatalogUrl.replace(/\/b2c$/, "");
    fetch(`${base}/notifications/local`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Local-Profile": localProfile() },
      body: JSON.stringify({ action: "list" }),
    })
      .then((r) => (r.ok ? r.json() : []))
      .then((rows) => {
        if (Array.isArray(rows)) {
          setNotifications(
            rows.map((n: { id: string; title: string; body: string; createdAt?: string; readAt?: string | null; href?: string | null }) => ({
              id: n.id,
              title: n.title,
              desc: n.body,
              time: n.createdAt ? new Date(n.createdAt).toLocaleDateString("en-IN") : "",
              unread: !n.readAt,
              href: n.href || "/orders",
            })),
          );
        }
      })
      .catch(() => {});
  }, []);
  const [mounted, setMounted] = useState(false);
  const items = useCartStore((state) => state.items);
  const toggleCart = useCartStore((state) => state.toggleCart);
  const wishlistItems = useWishlistStore((state) => state.items);
  const { isSidebarOpen: isQuickBarOpen, toggleSidebar: toggleQuickSidebar, activePanel } = useQuickSidebarStore();
  const subnavScrollRef = useRef<HTMLDivElement>(null);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const profileMenuRef = useRef<HTMLDivElement>(null);
  const notifMenuRef = useRef<HTMLDivElement>(null);
  const locationMenuRef = useRef<HTMLDivElement>(null);

  const INDIAN_CITIES = [
    "All Cities",
    "Chennai, TN",
    "Vellore",
    "Trichy",
    "Madurai",
    "Coimbatore",
    "Bangalore",
    "Hyderabad",
    "Mumbai",
    "Delhi",
    "Pune",
    "Kolkata",
    "Ahmedabad",
    "Jaipur",
    "Kochi",
    "Agra",
    "Surat",
    "Lucknow",
    "Chandigarh",
    "Indore",
  ];

  const unreadNotifCount = notifications.filter((n) => n.unread).length;

  const totalItems = mounted ? items.reduce((total, item) => total + item.quantity, 0) : 0;
  const totalWishlistCount = mounted ? wishlistItems.length : 0;

  useEffect(() => {
    setMounted(true);
  }, []);

  // Click outside search container to automatically hide search bar
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      // Don't close if clicking virtual keyboard or any of its keys
      const target = event.target as HTMLElement | null;
      if (target?.closest('[data-virtual-keyboard="true"]')) {
        return;
      }

      if (
        (event.target as HTMLElement | null)?.closest?.("[data-virtual-keyboard='true']")
      ) {
        return;
      }

      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target as Node)
      ) {
        setIsSearchOpen(false);
      }
    };

    if (isSearchOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isSearchOpen]);

  // Click outside profile menu to close it
  useEffect(() => {
    const handleProfileClickOutside = (event: MouseEvent) => {
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(event.target as Node)
      ) {
        setIsProfileMenuOpen(false);
      }
    };

    if (isProfileMenuOpen) {
      document.addEventListener("mousedown", handleProfileClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleProfileClickOutside);
    };
  }, [isProfileMenuOpen]);

  // Click outside notifications menu to close it
  useEffect(() => {
    const handleNotifClickOutside = (event: MouseEvent) => {
      if (
        notifMenuRef.current &&
        !notifMenuRef.current.contains(event.target as Node)
      ) {
        setIsNotifOpen(false);
      }
    };

    if (isNotifOpen) {
      document.addEventListener("mousedown", handleNotifClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleNotifClickOutside);
    };
  }, [isNotifOpen]);

  // Click outside location menu to close it
  useEffect(() => {
    const handleLocationClickOutside = (event: MouseEvent) => {
      if (
        locationMenuRef.current &&
        !locationMenuRef.current.contains(event.target as Node)
      ) {
        setIsLocationOpen(false);
      }
    };

    if (isLocationOpen) {
      document.addEventListener("mousedown", handleLocationClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleLocationClickOutside);
    };
  }, [isLocationOpen]);

  // Universal search handler
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setIsSearchOpen(false);
    }
  };

  const scrollSubnav = (direction: "left" | "right") => {
    if (subnavScrollRef.current) {
      const scrollAmount = direction === "left" ? -280 : 280;
      subnavScrollRef.current.scrollBy({ left: scrollAmount, behavior: "smooth" });
    }
  };


  return (
    <>
      <header className="sticky top-0 z-50 w-full max-w-full overflow-x-clip select-none text-xs font-sans shadow-xs">
        {/* Tier 1: Top Navbar (64px height, #004aad, glassmorphism) */}
        <div ref={topBar} className="bg-[#004aad] pl-4 sm:pl-4 pr-2 sm:pr-2 py-2 flex items-center justify-between max-lg:flex-wrap max-lg:gap-y-1 lg:h-[64px] border-b border-[#0a0b6e] relative">
          {/* Left Group: 1PLACEE Logo + Location with Name */}
          <div className="flex items-center gap-1 sm:gap-4 max-lg:w-full max-lg:justify-between lg:shrink-0 z-10">
            {/* 1PLACEE Logo - increased height */}
            <Link
              href="/"
              className="flex items-center  transition select-none py-0.5"
            >
              <img
                src="/logo.png?v=2"
                alt="1Placee"
                className="px-2 py-1 h-10 sm:h-10 w-auto bg-white rounded-3xl object-contain drop-shadow-xs"
              />
            </Link>

            {/* Location with Icon and Name + Drop Arrow + Dropdown */}
            <div ref={locationMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setIsLocationOpen((prev) => !prev)}
                aria-label="Location"
                style={{
                  height: "33.6px",
                }}
                className={`topnav-glass-btn group flex items-center gap-2 px-3 py-1 rounded-full border shadow-sm cursor-pointer select-none ${isLocationOpen ? "is-active" : ""
                  }`}
              >
                <MapPin className="w-5 h-5 text-white stroke-[2] shrink-0" />
                <div className="flex flex-col text-left leading-tight">
                  <span className="font-bold text-sm sm:text-[15px] text-white truncate max-w-[130px]">
                    {selectedLocation}
                  </span>
                </div>
                <ChevronDown className="w-4 h-4 text-white shrink-0 ml-0.5" />
              </button>

              {isLocationOpen && (
                <div className="absolute left-0 mt-2 w-64 bg-white rounded-2xl shadow-2xl border border-gray-200 z-50 text-gray-800 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
                  {/* Top Search City or Pincode */}
                  <div className="p-2.5 border-b border-gray-100">
                    <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-xl px-2.5 py-1.5 focus-within:border-[#004aad] focus-within:bg-white transition">
                      <Search className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                      <input
                        type="text"
                        value={locationSearch}
                        onChange={(e) => setLocationSearch(e.target.value)}
                        placeholder="Search city or pincode..."
                        className="w-full bg-transparent text-xs text-gray-800 placeholder-gray-400 outline-none"
                      />
                    </div>
                  </div>

                  {/* Use my current location */}
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedLocation("Chennai, TN");
                      setLocationSearch("");
                      setIsLocationOpen(false);
                    }}
                    className="w-full px-3.5 py-2.5 text-left text-xs font-bold text-[#004aad] hover:bg-blue-50/70 flex items-center gap-2 border-b border-gray-100 cursor-pointer transition"
                  >
                    <LocateFixed className="w-4 h-4 shrink-0" />
                    <span>Use my current location</span>
                  </button>

                  {/* Scrollable Cities in India */}
                  <div className="max-h-56 overflow-y-auto show-scrollbar py-1">
                    {INDIAN_CITIES.filter((city) =>
                      city.toLowerCase().includes(locationSearch.toLowerCase())
                    ).map((city) => {
                      const isSelected = selectedLocation === city;
                      return (
                        <button
                          key={city}
                          type="button"
                          onClick={() => {
                            setSelectedLocation(city);
                            setLocationSearch("");
                            setIsLocationOpen(false);
                          }}
                          className={`w-full px-4 py-2 text-left text-xs flex items-center justify-between transition cursor-pointer ${isSelected
                            ? "bg-blue-50/60 text-[#004aad] font-bold"
                            : "text-gray-700 hover:bg-gray-50 font-medium"
                            }`}
                        >
                          <span>{city}</span>
                          {isSelected && (
                            <span className="w-2 h-2 rounded-full bg-[#004aad] shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
          {/* Center Group: Eclipse Container with Three Buttons: Home, Categories, Orders */}
          {(() => {
            const isCategoriesActive = pathname.startsWith("/categories");
            const isHomeActive = pathname === "/" && !isCategoriesActive;

            return (
              <div
                style={{
                  backgroundColor: "rgba(1, 1, 10, 0.14)",
                  backdropFilter: "blur(8px)",
                  WebkitBackdropFilter: "blur(8px)",
                  borderColor: "rgba(255, 255, 255, 0.28)",
                }}
                className="hidden md:flex items-center absolute left-1/2 -translate-x-1/2 p-1 rounded-full border shadow-sm z-10 pointer-events-auto"
              >
                <Link
                  href="/"
                  style={
                    isHomeActive
                      ? {
                        backgroundColor: "rgba(255, 255, 255, 0.13)",
                        backdropFilter: "blur(8px)",
                        WebkitBackdropFilter: "blur(8px)",
                        border: "1px solid rgba(255, 255, 255, 0.35)",
                        color: "#ffffff",
                      }
                      : undefined
                  }
                  className={`px-4 sm:px-5 py-1.5 rounded-full font-bold text-[13px] sm:text-sm transition duration-200 cursor-pointer ${isHomeActive
                    ? "shadow-sm"
                    : "center-nav-inactive"
                    }`}
                >
                  Home
                </Link>
                <Link
                  href="/categories"
                  style={
                    isCategoriesActive
                      ? {
                        backgroundColor: "rgba(255, 255, 255, 0.13)",
                        backdropFilter: "blur(8px)",
                        WebkitBackdropFilter: "blur(8px)",
                        border: "1px solid rgba(255, 255, 255, 0.35)",
                        color: "#ffffff",
                      }
                      : undefined
                  }
                  className={`px-4 sm:px-5 py-1.5 rounded-full font-bold text-[13px] sm:text-sm transition duration-200 cursor-pointer ${isCategoriesActive
                    ? "shadow-sm"
                    : "center-nav-inactive"
                    }`}
                >
                  Categories
                </Link>
                <Link
                  href="/orders"
                  style={
                    pathname.startsWith("/orders")
                      ? {
                        backgroundColor: "rgba(255, 255, 255, 0.13)",
                        backdropFilter: "blur(8px)",
                        WebkitBackdropFilter: "blur(8px)",
                        border: "1px solid rgba(255, 255, 255, 0.35)",
                        color: "#ffffff",
                      }
                      : undefined
                  }
                  className={`px-4 sm:px-5 py-1.5 rounded-full font-bold text-[13px] sm:text-sm transition duration-200 cursor-pointer ${pathname.startsWith("/orders")
                    ? "shadow-sm"
                    : "center-nav-inactive"
                    }`}
                >
                  Orders
                </Link>
              </div>
            );
          })()}

          {/* Right Group: Search Box + Bell Notification + Wishlist + Orders + Cart + Profile - compact width, icons intact */}
          <div className="flex items-center gap-1 sm:gap-1.5 max-lg:w-full max-lg:justify-between lg:shrink-0 z-20">
            {/* Search Box: Expands slightly leftwards, no close icon, click outside to hide, form submit for universal search */}
            <div ref={searchContainerRef} className="relative flex items-center">
              {isSearchOpen ? (
                <form
                  onSubmit={handleSearchSubmit}
                  className="flex items-center bg-white rounded-full px-3.5 py-1.5 shadow-md w-48 sm:w-64 md:w-66 max-w-[249px] border border-[#b8dcfa] animate-in fade-in zoom-in-95 duration-200"
                >
                  <Search className="w-3.5 h-3.5 text-[#1559ac] mr-2 shrink-0 stroke-[2.2]" />
                  <input
                    id="main-search-input"
                    type="text"
                    placeholder="Search 1PLACE..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    autoFocus
                    className="w-full text-xs sm:text-[13px] text-gray-900 outline-none placeholder:text-gray-400 bg-transparent"
                  />
                </form>
              ) : (
                <button
                  onClick={() => setIsSearchOpen(true)}
                  aria-label="Open Search"
                  title="Search 1PLACE..."
                  style={{ height: "33.6px", width: "33.6px" }}
                  className="topnav-glass-btn rounded-full flex items-center justify-center border shadow-sm cursor-pointer"
                >
                  <Search className="w-5 h-5 text-white stroke-[2]" />
                </button>
              )}
            </div>

            {/* Notification Bell Icon + Dropdown */}
            <div ref={notifMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setIsNotifOpen((prev) => !prev)}
                aria-label="Notifications"
                title="Notifications"
                style={{ height: "33.6px", width: "33.6px" }}
                className={`topnav-glass-btn rounded-full flex items-center justify-center border shadow-sm cursor-pointer relative ${isNotifOpen ? "is-active" : ""}`}
              >
                <Bell className="w-5 h-5 text-white stroke-[2]" />
                {unreadNotifCount > 0 && (
                  <span
                    style={{
                      backgroundColor: "rgba(255, 255, 255, 0.35)",
                      backdropFilter: "blur(8px)",
                      WebkitBackdropFilter: "blur(8px)",
                      border: "1px solid rgba(255, 255, 255, 0.45)",
                      color: "#ffffff",
                    }}
                    className="absolute -top-1 -right-1 font-black text-[10px] w-3.5 h-3.5 rounded-full flex items-center justify-center shadow"
                  >
                    {unreadNotifCount}
                  </span>
                )}
              </button>

              {isNotifOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-gray-200 z-50 text-gray-800 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
                  <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between bg-gray-50/70">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-black text-gray-900">Notifications</span>
                      {unreadNotifCount > 0 && (
                        <span className="px-2 py-0.5 rounded-full bg-[#004aad] text-white text-[10px] font-bold">
                          {unreadNotifCount} Unread
                        </span>
                      )}
                    </div>
                    {unreadNotifCount > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
                          const base = sellerCatalogUrl.replace(/\/b2c$/, "");
                          void fetch(`${base}/notifications/local`, {
                            method: "POST",
                            headers: { "Content-Type": "application/json", "X-Local-Profile": localProfile() },
                            body: JSON.stringify({ action: "read_all" }),
                          }).catch(() => {});
                        }}
                        className="text-[11px] font-bold text-[#004aad] hover:underline cursor-pointer"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>

                  <div className="px-4 py-2 border-b border-gray-100 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setNotifFilter("all")}
                      className={`px-3 py-1 rounded-full text-[11px] font-bold cursor-pointer transition ${notifFilter === "all"
                        ? "bg-[#004aad] text-white"
                        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                        }`}
                    >
                      All ({notifications.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setNotifFilter("unread")}
                      className={`px-3 py-1 rounded-full text-[11px] font-bold cursor-pointer transition ${notifFilter === "unread"
                        ? "bg-[#004aad] text-white"
                        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                        }`}
                    >
                      Unread ({unreadNotifCount})
                    </button>
                  </div>

                  <div className="max-h-64 overflow-y-auto show-scrollbar divide-y divide-gray-100">
                    {notifications
                      .filter((n) => (notifFilter === "unread" ? n.unread : true))
                      .map((n) => (
                        <Link
                          key={n.id}
                          href={n.href}
                          onClick={() => {
                            setNotifications((prev) =>
                              prev.map((item) =>
                                item.id === n.id ? { ...item, unread: false } : item
                              )
                            );
                            const base = sellerCatalogUrl.replace(/\/b2c$/, "");
                            void fetch(`${base}/notifications/local`, {
                              method: "POST",
                              headers: { "Content-Type": "application/json", "X-Local-Profile": localProfile() },
                              body: JSON.stringify({ action: "read", id: n.id }),
                            }).catch(() => {});
                            setIsNotifOpen(false);
                          }}
                          className={`block px-4 py-3 transition hover:bg-gray-50 ${n.unread ? "bg-blue-50/50" : "bg-white"
                            }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-xs font-bold text-gray-900 flex items-center gap-1.5">
                              {n.unread && (
                                <span className="w-2 h-2 rounded-full bg-[#004aad] shrink-0" />
                              )}
                              <span>{n.title}</span>
                            </p>
                            <span className="text-[10px] text-gray-400 shrink-0">{n.time}</span>
                          </div>
                          <p className="text-[11px] text-gray-600 mt-0.5 leading-snug">{n.desc}</p>
                        </Link>
                      ))}
                    {notifFilter === "unread" && unreadNotifCount === 0 && (
                      <div className="py-8 text-center text-xs text-gray-500">
                        You&apos;re all caught up! No unread notifications.
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Wishlist Link Button with Live Counter Badge */}
            <Link
              href="/wishlist"
              aria-label="Wishlist"
              title="Wishlist"
              style={{ height: "33.6px", width: "33.6px" }}
              className="topnav-glass-btn rounded-full flex items-center justify-center border shadow-sm cursor-pointer relative"
            >
              <Heart className="w-5 h-5 text-white stroke-[2]" />
              {mounted && totalWishlistCount > 0 && (
                <span style={{
                  backgroundColor: "rgba(255, 255, 255, 0.25)",
                  backdropFilter: "blur(8px)",
                  WebkitBackdropFilter: "blur(8px)",
                  border: "1px solid rgba(255, 255, 255, 0.45)",
                  color: "#ffffff",
                }} className="absolute -top-1 -right-1 text-[10px] w-3.5 h-3.5 rounded-full flex items-center justify-center shadow">
                  {totalWishlistCount}
                </span>
              )}
            </Link>

            {/* Cart Link Button with Live Counter Badge */}
            <Link
              href="/cart"
              aria-label="Cart"
              title="Cart"
              style={{ height: "33.6px", width: "33.6px" }}
              className="topnav-glass-btn rounded-full flex items-center justify-center border shadow-sm cursor-pointer relative"
            >
              <svg
                viewBox="0 0 24 24"
                className="w-5 h-5 text-white"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M1 2h3.2l2.4 11.5a1.8 1.8 0 0 0 1.8 1.5h10.4a1.8 1.8 0 0 0 1.8-1.4l1.6-7.6H5" />
                <line x1="9.5" y1="7" x2="9.5" y2="12" strokeWidth="2" />
                <line x1="13" y1="7" x2="13" y2="12" strokeWidth="2" />
                <line x1="16.5" y1="7" x2="16.5" y2="12" strokeWidth="2" />
                <circle cx="8.5" cy="19.5" r="1.5" fill="currentColor" stroke="none" />
                <circle cx="17.5" cy="19.5" r="1.5" fill="currentColor" stroke="none" />
              </svg>
              {mounted && totalItems > 0 && (
                <span style={{
                  backgroundColor: "rgba(255, 255, 255, 0.35)",
                  backdropFilter: "blur(8px)",
                  WebkitBackdropFilter: "blur(8px)",
                  border: "1px solid rgba(255, 255, 255, 0.45)",
                  color: "#ffffff",
                }} className="absolute -top-1 -right-1  text-[10px] w-3.5 h-3.5 rounded-full flex items-center justify-center shadow">
                  {totalItems}
                </span>
              )}
            </Link>

            {/* Profile with Icon + Name + Dropdown - compact padding */}
            <div ref={profileMenuRef} className="relative">
              <button
                onClick={() => displayName === "Sign in" ? startLogin() : setIsProfileMenuOpen(!isProfileMenuOpen)}
                aria-label="Profile"
                style={{ height: "33.6px" }}
                className={`topnav-glass-btn group flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full border shadow-sm cursor-pointer select-none ${isProfileMenuOpen ? "is-active" : ""}`}
              >
                <div className="w-6 h-6 rounded-full bg-white/20 text-white flex items-center justify-center font-bold text-xs shadow-xs">
                  <User className="w-3.5 h-3.5" />
                </div>
                <div className="flex flex-col text-left leading-tight  sm:flex">
                  <span className="font-bold text-sm sm:text-sm text-white max-w-[85px] max-lg:hidden">{displayName}</span>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-white transition-all duration-200" />
              </button>

              {/* Profile Dropdown Menu */}
              {isProfileMenuOpen && (
                <div
                  style={{ width: "280px" }}
                  className="absolute right-0 mt-2 bg-white rounded-3xl shadow-2xl border border-slate-200 z-50 text-slate-800 overflow-hidden animate-in fade-in zoom-in-95 duration-150"
                >
                  {/* Top Avatar + Name + Email + Manage your account */}
                  <div className="px-5 pt-6 pb-5 flex flex-col items-center text-center border-b border-slate-100">
                    <div className="relative mb-3">
                      <div
                        style={{ backgroundColor: "#1a73e8", color: "#ffffff" }}
                        className="w-16 h-16 rounded-full flex items-center justify-center text-2xl font-black shadow-sm"
                      >
                        V
                      </div>
                      <span
                        style={{ top: "-2px", right: "-2px" }}
                        className="absolute w-6 h-6 rounded-full bg-white border border-slate-200 shadow-xs flex items-center justify-center text-slate-600"
                      >
                        <Camera className="w-3.5 h-3.5" />
                      </span>
                    </div>

                    <p className="text-base font-black text-slate-900 leading-tight">
                      {displayName}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {displayEmail}
                    </p>

                    <Link
                      href="/settings"
                      onClick={() => setIsProfileMenuOpen(false)}
                      className="mt-4 px-5 py-2 rounded-full border border-slate-300 hover:bg-slate-50 text-xs font-bold text-slate-800 flex items-center gap-2 transition"
                    >
                      <User className="w-3.5 h-3.5 text-slate-600" />
                      <span>Manage your account</span>
                    </Link>
                  </div>

                  {/* Middle Actions */}
                  <div className="py-2 border-b border-slate-100">
                    <button
                      type="button"
                      onClick={startLogin}
                      className="w-full px-5 py-2.5 text-left text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-3 cursor-pointer transition"
                    >
                      <svg className="w-4 h-4 text-slate-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                        <circle cx="8.5" cy="7" r="4" />
                        <line x1="20" y1="8" x2="20" y2="14" />
                        <line x1="23" y1="11" x2="17" y2="11" />
                      </svg>
                      <span>Add another account</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => logout(true)}
                      className="w-full px-5 py-2.5 text-left text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-3 cursor-pointer transition"
                    >
                      <svg className="w-4 h-4 text-slate-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                        <polyline points="16 17 21 12 16 7" />
                        <line x1="21" y1="12" x2="9" y2="12" />
                      </svg>
                      <span>Sign out of all accounts</span>
                    </button>
                  </div>

                  {/* Bottom Sign Out */}
                  <div className="py-2">
                    <button
                      type="button"
                      onClick={() => logout()}
                      className="w-full px-5 py-2.5 text-center text-xs font-black text-rose-600 hover:bg-rose-50 flex items-center justify-center gap-2 cursor-pointer transition"
                    >
                      <svg className="w-4 h-4 text-rose-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                        <polyline points="16 17 21 12 16 7" />
                        <line x1="21" y1="12" x2="9" y2="12" />
                      </svg>
                      <span>Sign out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Vertical Divider Line */}
            <div className="h-7 w-[1.5px] bg-white/30 ml-0 mr-2" />

            {/* Equalizer / Control Sliders Icon Button */}
            <button
              onClick={toggleQuickSidebar}
              aria-label="Preferences & Quick Settings"
              title="Preferences & Quick Filters"
              style={{ height: "33.6px", width: "33.6px" }}
              className={`topnav-glass-btn rounded-full flex items-center justify-center border shadow-sm cursor-pointer overflow-hidden mr-1.5 ${isQuickBarOpen ? "is-active" : ""}`}
            >
              <img
                src="/equalizer-icon.png"
                alt="Quick Settings"
                style={{ filter: "brightness(0) invert(1)" }}
                className="w-5 h-5 object-contain"
              />
            </button>
          </div>
        </div>

        {/* Tier 2: Subnav Ribbon - White background, grey text, seamlessly meets the top nav with no vertical gap */}
        <div
          className={`bg-white pl-3  pr-2 sm:pl-4 py-1 flex items-center justify-between text-[13px] h-[48px] border-b border-gray-200/80 shadow-2xs relative select-none transition-all duration-300 ease-in-out ${!isQuickBarOpen
            ? "mr-0"
            : activePanel === "calendar" || activePanel === "calculator" || activePanel === "beta" || activePanel === "users" || activePanel === "notes" || activePanel === "customize" || activePanel === "clock" || activePanel === "tasks" || activePanel === "locker"
              ? "mr-[410px] sm:mr-[422px]"
              : "mr-[60px] sm:mr-[62px]"
            }`}
        >
          {/* Middle Scrollable Container with Left & Right Arrow Buttons - sized to show 9 items default */}
          <div className="flex-1 flex items-center min-w-0 mr-2 sm:mr-1 relative overflow-hidden">
            {/* Scroll Left Arrow Button */}
            <button
              onClick={() => scrollSubnav("left")}
              aria-label="Scroll left"
              className="w-6.5 h-6.5 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 hover:text-gray-900 flex items-center justify-center shrink-0 shadow-xs transition cursor-pointer z-10 mr-1.5"
            >
              <ChevronLeft className="w-4 h-4 stroke-[2.5]" />
            </button>

            {/* Scrollable Links Track without bottom scrollbar - constrained to 9 items visible width */}
            <div className="flex-1 overflow-hidden min-w-0 max-w-[925px]">
              <div
                ref={subnavScrollRef}
                className="flex items-center gap-0.5 sm:gap-1 overflow-x-auto whitespace-nowrap no-scrollbar scroll-smooth h-full py-0"
              >
                {SUB_NAV_LINKS.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    className="relative flex items-center h-[42px] px-2.5 text-gray-600 font-semibold text-[13.5px] hover:text-gray-900 transition-colors shrink-0 select-none group"
                  >
                    <span className="text-gray-600 group-hover:text-[#1559ac] font-medium transition-colors">{link.label}</span>
                    {/* Clean bottom line indicator on hover */}
                    <span className="absolute bottom-0 left-2 right-2 h-[2.5px] bg-[#1559ac] rounded-full scale-x-0 group-hover:scale-x-100 transition-transform duration-200 origin-center" />
                  </a>
                ))}
              </div>
            </div>

            {/* Scroll Right Arrow Button */}
            <button
              onClick={() => scrollSubnav("right")}
              aria-label="Scroll right"
              className="w-6.5 h-6.5 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 hover:text-gray-900 flex items-center justify-center shrink-0 shadow-xs transition cursor-pointer z-10 ml-1.5"
            >
              <ChevronRight className="w-4 h-4 stroke-[2.5]" />
            </button>
          </div>

          {/* Right Fixed Group: Help & Support + Settings */}
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0 pl-1 z-10">
            {/* Help & Support Link */}
            <Link
              href="/help-support"
              aria-label="Help & Support"
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs sm:text-[13px] font-medium transition cursor-pointer select-none group ${pathname.startsWith("/help-support")
                ? "bg-[#004aad] text-white"
                : "bg-white text-gray-600 hover:text-white hover:bg-[#004aad]"
                }`}
            >
              <Headset
                className={`w-4 h-4 stroke-[2.2] ${pathname.startsWith("/help-support")
                  ? "text-white"
                  : "text-gray-600 group-hover:text-white"
                  }`}
              />
              <span className="hidden sm:inline">Help&amp;Support</span>
            </Link>

            {/* Settings Link */}
            <Link
              href="/settings"
              aria-label="Settings"
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs sm:text-[13px] font-medium transition cursor-pointer select-none group ${pathname.startsWith("/settings")
                ? "bg-[#004aad] text-white"
                : "bg-white text-gray-600 hover:text-white hover:bg-[#004aad]"
                }`}
            >
              <Settings
                className={`w-4 h-4 stroke-[2.2] ${pathname.startsWith("/settings")
                  ? "text-white"
                  : "text-gray-600 group-hover:text-[#feffff]"
                  }`}
              />
              <span className="hidden sm:inline">Settings</span>
            </Link>
          </div>
        </div>
      </header >

      {/* Slide-in Hamburger Sidebar Drawer */}
      {
        isSidebarOpen && (
          <div className="fixed inset-0 z-50 flex">
            <div
              onClick={() => setIsSidebarOpen(false)}
              className="fixed inset-0 bg-black/70 backdrop-blur-xs transition-opacity"
            />
            <div className="relative w-80 max-w-[85vw] bg-white h-full shadow-2xl flex flex-col z-10 text-gray-900 overflow-y-auto">
              {/* User Greeting */}
              <div className="bg-[#1559ac] text-white p-4 flex items-center gap-3">
                <User className="w-7 h-7 bg-white/20 p-1 rounded-full" />
                <span className="font-bold text-base">Hello, {displayName}</span>
              </div>

              <div className="p-4 space-y-4 text-xs font-semibold">
                {/* 1. TRENDING */}
                <div>
                  <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-2">
                    Trending
                  </h4>
                  <div className="space-y-2 text-gray-700">
                    <p className="hover:bg-gray-100 p-1.5 rounded cursor-pointer">Bestsellers</p>
                    <p className="hover:bg-gray-100 p-1.5 rounded cursor-pointer">New Releases</p>
                    <p className="hover:bg-gray-100 p-1.5 rounded cursor-pointer">Movers and Shakers</p>
                  </div>
                </div>

                <hr className="border-gray-200" />

                {/* 2. YOUR VIEWS (5 Category Names) */}
                <div>
                  <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-2">
                    Your Views
                  </h4>
                  <div className="space-y-2 text-gray-700">
                    <p className="hover:bg-gray-100 p-1.5 rounded cursor-pointer">Recently Viewed Products</p>
                    <Link
                      href="/products/kotty-mens-jeans"
                      onClick={() => setIsSidebarOpen(false)}
                      className="hover:bg-blue-50 text-[#1559ac] font-bold p-1.5 rounded cursor-pointer block"
                    >
                      Men&apos;s Apparel, Chinos & Jeans →
                    </Link>
                    <p className="hover:bg-gray-100 p-1.5 rounded cursor-pointer">Wireless Headphones & Audio</p>
                    <p className="hover:bg-gray-100 p-1.5 rounded cursor-pointer">Laptops & Smart Electronics</p>
                    <p className="hover:bg-gray-100 p-1.5 rounded cursor-pointer">Haircare & Herbal Products</p>
                  </div>
                </div>

                <hr className="border-gray-200" />

                {/* 3. SHOP BY DEPARTMENT (7 Departments) */}
                <div>
                  <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-2">
                    Shop by Department
                  </h4>
                  <div className="space-y-2 text-gray-700">
                    <Link
                      href="/categories"
                      onClick={() => setIsSidebarOpen(false)}
                      className="hover:bg-emerald-50 text-emerald-800 font-bold p-1.5 rounded cursor-pointer block"
                    >
                      Fresh & Grocery (Blinkit 8-Mins) →
                    </Link>
                    <p className="hover:bg-gray-100 p-1.5 rounded cursor-pointer">Mobiles & Computers</p>
                    <p className="hover:bg-gray-100 p-1.5 rounded cursor-pointer">TV, Appliances, Electronics</p>
                    <Link
                      href="/products/kotty-mens-jeans"
                      onClick={() => setIsSidebarOpen(false)}
                      className="hover:bg-blue-50 text-[#1559ac] font-bold p-1.5 rounded cursor-pointer block"
                    >
                      Men&apos;s Fashion & Trousers →
                    </Link>
                    <p className="hover:bg-gray-100 p-1.5 rounded cursor-pointer">Women&apos;s Fashion</p>
                    <p className="hover:bg-gray-100 p-1.5 rounded cursor-pointer">Home, Kitchen, Pets</p>
                    <p className="hover:bg-gray-100 p-1.5 rounded cursor-pointer">Beauty, Health & Personal Care</p>
                  </div>
                </div>
              </div>

              <button
                onClick={() => setIsSidebarOpen(false)}
                className="absolute top-3 -right-10 text-white hover:text-[#febd69]"
              >
                <X className="w-8 h-8" />
              </button>
            </div>
          </div>
        )
      }
    </>
  );
};
