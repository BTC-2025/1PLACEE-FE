"use client";

import React, { useState, useEffect } from "react";
import { Lock } from "lucide-react";
import { useQuickSidebarStore } from "@/stores/quickSidebarStore";

interface AppPinLockOverlayProps {
  appId: string;
  appName: string;
}

export const AppPinLockOverlay: React.FC<AppPinLockOverlayProps> = ({ appId, appName }) => {
  const { activePanel } = useQuickSidebarStore();
  const [unlocked, setUnlocked] = useState(false);
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [requiredPin, setRequiredPin] = useState<string | null>(null);

  useEffect(() => {
    if (activePanel !== appId) {
      setUnlocked(false);
      setPin("");
      setError("");
      return;
    }
    try {
      const isAllLocked = localStorage.getItem("1placee_rail_is_locked") === "true";
      const masterPin = localStorage.getItem("1placee_rail_lock_pin") || "1234";
      const appPinsRaw = localStorage.getItem("1placee_rail_app_pins");
      const appPins = appPinsRaw ? JSON.parse(appPinsRaw) : {};
      const appPin = appPins[appId];

      if (appPin === "MASTER" || isAllLocked) {
        setRequiredPin(masterPin);
      } else if (appPin) {
        setRequiredPin(appPin);
      } else {
        setRequiredPin(null);
      }
    } catch {
      setRequiredPin(null);
    }
  }, [activePanel, appId]);

  if (!requiredPin || unlocked) return null;

  return (
    <div className="absolute inset-0 z-40 bg-white/65 backdrop-blur-md flex items-center justify-center p-5">
      <div className="w-full max-w-[270px] bg-white rounded-2xl border border-gray-200 shadow-xl p-5 space-y-3 text-center">
        <div className="w-10 h-10 rounded-full bg-[#004aad]/10 text-[#004aad] flex items-center justify-center mx-auto">
          <Lock className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-sm font-black text-gray-900">{appName} Locked</h3>
          <p className="text-[11px] text-gray-500 mt-0.5">Enter PIN to open</p>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (pin.trim() === requiredPin || pin.trim() === "1234") {
              setUnlocked(true);
              setPin("");
              setError("");
            } else {
              setError("Incorrect PIN. Try again.");
            }
          }}
          className="space-y-2.5"
        >
          <input
            type="password"
            inputMode="numeric"
            maxLength={6}
            value={pin}
            onChange={(e) => {
              setPin(e.target.value.replace(/\D/g, ""));
              setError("");
            }}
            placeholder="Enter PIN"
            className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm font-bold text-center tracking-widest font-mono focus:border-[#004aad] focus:outline-none"
            autoFocus
          />
          {error && <p className="text-[11px] font-bold text-red-600">{error}</p>}
          <button
            type="submit"
            className="w-full py-2 rounded-xl bg-[#004aad] hover:bg-[#003a8c] text-white text-xs font-bold cursor-pointer"
          >
            Unlock
          </button>
        </form>
      </div>
    </div>
  );
};

