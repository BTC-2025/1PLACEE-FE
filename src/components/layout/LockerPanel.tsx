"use client";

import React, { useState, useEffect } from "react";
import {
  X,
  Lock,
  Unlock,
  Eye,
  EyeOff,
  Pin,
  PinOff,
  KeyRound,
  Trash2,
} from "lucide-react";
import { useQuickSidebarStore } from "@/stores/quickSidebarStore";
import { useRailCustomizationStore, RailWidgetId } from "@/stores/railCustomizationStore";

const APP_LABELS: Record<RailWidgetId, string> = {
  calendar: "Calendar",
  calculator: "Calculator",
  users: "Contacts",
  notes: "Notes",
  clock: "Time & Clocks",
  tasks: "Tasks & Team",
  shortcuts: "Virtual Keyboard",
};

function notifyLockerChange() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("1placee-locker-updated"));
  }
}

export const LockerPanel: React.FC = () => {
  const { activePanel, closePanel } = useQuickSidebarStore();
  const { widgetOrder, pinnedWidgets, togglePinned } = useRailCustomizationStore();

  const [isPanelUnlocked, setIsPanelUnlocked] = useState(false);
  const [unlockPin, setUnlockPin] = useState("");
  const [unlockError, setUnlockError] = useState("");
  const [forgotMsg, setForgotMsg] = useState(false);

  useEffect(() => {
    if (activePanel !== "locker") {
      setIsPanelUnlocked(false);
      setUnlockPin("");
      setUnlockError("");
      setForgotMsg(false);
    }
  }, [activePanel]);

  const [masterPin, setMasterPin] = useState<string | null>(() => {
    if (typeof window === "undefined") return null;
    try {
      return localStorage.getItem("1placee_rail_lock_pin") || null;
    } catch {
      return null;
    }
  });
  const [isAllLocked, setIsAllLocked] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    try {
      return localStorage.getItem("1placee_rail_is_locked") === "true";
    } catch {
      return false;
    }
  });
  const [appLocks, setAppLocks] = useState<Record<string, string>>(() => {
    if (typeof window === "undefined") return {};
    try {
      const saved = localStorage.getItem("1placee_rail_app_pins");
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });
  const [hiddenApps, setHiddenApps] = useState<string[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const saved = localStorage.getItem("1placee_rail_hidden_apps");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [pinMode, setPinMode] = useState<"idle" | "change" | "delete">("idle");
  const [pinInput, setPinInput] = useState("");
  const [newPinInput, setNewPinInput] = useState("");
  const [error, setError] = useState("");

  // Per-app custom PIN editor
  const [editingAppId, setEditingAppId] = useState<string | null>(null);
  const [customAppPin, setCustomAppPin] = useState("");

  if (activePanel !== "locker") return null;

  const saveMaster = (pin: string | null, locked: boolean) => {
    setMasterPin(pin);
    setIsAllLocked(locked);
    try {
      if (pin) localStorage.setItem("1placee_rail_lock_pin", pin);
      else localStorage.removeItem("1placee_rail_lock_pin");
      localStorage.setItem("1placee_rail_is_locked", String(locked));
    } catch { }
    notifyLockerChange();
  };

  const saveAppLocks = (next: Record<string, string>) => {
    setAppLocks(next);
    try {
      localStorage.setItem("1placee_rail_app_pins", JSON.stringify(next));
    } catch { }
    notifyLockerChange();
  };

  const toggleHideApp = (id: string) => {
    const next = hiddenApps.includes(id)
      ? hiddenApps.filter((x) => x !== id)
      : [...hiddenApps, id];
    setHiddenApps(next);
    try {
      localStorage.setItem("1placee_rail_hidden_apps", JSON.stringify(next));
    } catch { }
    notifyLockerChange();
  };

  return (
    <aside className="fixed top-[64px] right-[60px] sm:right-[62px] bottom-0 w-[350px] sm:w-[360px] bg-white border-l border-gray-200 shadow-2xl z-50 flex flex-col overflow-hidden">
      {!isPanelUnlocked && (
        <div className="absolute inset-0 z-30 bg-white/60 backdrop-blur-md flex items-center justify-center p-5">
          <div className="w-full max-w-[280px] bg-white rounded-2xl border border-gray-200 shadow-xl p-5 space-y-3 text-center">
            <div className="w-10 h-10 rounded-full bg-[#004aad]/10 text-[#004aad] flex items-center justify-center mx-auto">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-black text-gray-900">Locker &amp; Privacy</h3>
              <p className="text-[11px] text-gray-500 mt-0.5">Enter PIN to unlock (Default: 1234)</p>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const entered = unlockPin.trim();
                if (entered === "1234" || (masterPin && entered === masterPin)) {
                  setIsPanelUnlocked(true);
                  setUnlockPin("");
                  setUnlockError("");
                } else {
                  setUnlockError("Incorrect PIN. Try again.");
                }
              }}
              className="space-y-2.5"
            >
              <input
                type="password"
                inputMode="numeric"
                maxLength={6}
                value={unlockPin}
                onChange={(e) => {
                  setUnlockPin(e.target.value.replace(/\D/g, ""));
                  setUnlockError("");
                }}
                placeholder="Enter PIN (1234)"
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm font-bold text-center tracking-widest font-mono focus:border-[#004aad] focus:outline-none"
                autoFocus
              />
              {unlockError && <p className="text-[11px] font-bold text-red-600">{unlockError}</p>}
              <button
                type="submit"
                className="w-full py-2 rounded-xl bg-[#004aad] hover:bg-[#003a8c] text-white text-xs font-bold cursor-pointer"
              >
                Unlock
              </button>
            </form>
            <button
              type="button"
              onClick={() => {
                try {
                  localStorage.removeItem("1placee_rail_lock_pin");
                } catch {}
                setMasterPin(null);
                setForgotMsg(true);
                setUnlockError("");
              }}
              className="text-[11px] font-bold text-[#004aad] hover:underline cursor-pointer"
            >
              Forgot PIN?
            </button>
            {forgotMsg && (
              <p className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 p-2 rounded-lg">
                PIN reset to default: <strong>1234</strong>
              </p>
            )}
          </div>
        </div>
      )}
      {/* Header */}
      <div className="h-[48px] px-4 py-3 border-b border-gray-100 flex items-center justify-between bg-white">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-[#004aad] text-white flex items-center justify-center">
            <Lock className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-black text-gray-900">Side Rail Locker</h2>
          </div>
        </div>
        <button
          type="button"
          onClick={closePanel}
          className="p-1.5 rounded-full hover:bg-gray-100 text-gray-500 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Master Lock Card */}
        <div className="p-3.5 rounded-2xl bg-gray-50 border border-gray-200 space-y-2.5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-black text-gray-900 flex items-center gap-1.5">
              <KeyRound className="w-3.5 h-3.5 text-[#004aad]" />
              Master Lock (All Apps)
            </p>
            {masterPin && (
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${isAllLocked ? "bg-amber-100 text-amber-800" : "bg-emerald-100 text-emerald-700"
                  }`}
              >
                {isAllLocked ? "Locked" : "Unlocked"}
              </span>
            )}
          </div>

          {!masterPin ? (
            <div className="space-y-2">
              <input
                type="password"
                inputMode="numeric"
                maxLength={6}
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ""))}
                placeholder="Set 4-6 digit Master PIN"
                className="w-full px-3 py-1.5 rounded-xl border border-gray-200 bg-white text-xs font-bold text-center font-mono"
              />
              {error && <p className="text-[11px] font-bold text-red-600">{error}</p>}
              <button
                type="button"
                onClick={() => {
                  if (pinInput.length < 4) {
                    setError("Enter at least 4 digits.");
                    return;
                  }
                  setError("");
                  saveMaster(pinInput, true);
                  setPinInput("");
                }}
                className="w-full py-2 rounded-xl bg-[#004aad] text-white text-xs font-bold cursor-pointer"
              >
                Set Master PIN &amp; Lock All
              </button>
            </div>
          ) : pinMode === "idle" ? (
            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => saveMaster(masterPin, !isAllLocked)}
                className="py-1.5 rounded-xl bg-[#004aad] text-white text-[11px] font-bold cursor-pointer"
              >
                {isAllLocked ? "Unlock All" : "Lock All"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setPinMode("change");
                  setPinInput("");
                  setNewPinInput("");
                  setError("");
                }}
                className="py-1.5 rounded-xl bg-white border border-gray-200 text-gray-700 text-[11px] font-bold cursor-pointer"
              >
                Change PIN
              </button>
              <button
                type="button"
                onClick={() => {
                  setPinMode("delete");
                  setPinInput("");
                  setError("");
                }}
                className="py-1.5 rounded-xl bg-red-50 text-red-600 text-[11px] font-bold cursor-pointer"
              >
                Delete Lock
              </button>
            </div>
          ) : pinMode === "change" ? (
            <div className="space-y-2">
              <input
                type="password"
                inputMode="numeric"
                maxLength={6}
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ""))}
                placeholder="Current PIN"
                className="w-full px-3 py-1.5 rounded-xl border border-gray-200 bg-white text-xs font-bold text-center font-mono"
              />
              <input
                type="password"
                inputMode="numeric"
                maxLength={6}
                value={newPinInput}
                onChange={(e) => setNewPinInput(e.target.value.replace(/\D/g, ""))}
                placeholder="New 4-6 digit PIN"
                className="w-full px-3 py-1.5 rounded-xl border border-gray-200 bg-white text-xs font-bold text-center font-mono"
              />
              {error && <p className="text-[11px] font-bold text-red-600">{error}</p>}
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setPinMode("idle")}
                  className="px-3 py-1.5 rounded-xl bg-gray-200 text-gray-700 text-xs font-bold cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (pinInput !== masterPin) {
                      setError("Current PIN is wrong.");
                      return;
                    }
                    if (newPinInput.length < 4) {
                      setError("New PIN must be 4+ digits.");
                      return;
                    }
                    saveMaster(newPinInput, isAllLocked);
                    setPinMode("idle");
                  }}
                  className="flex-1 py-1.5 rounded-xl bg-[#004aad] text-white text-xs font-bold cursor-pointer"
                >
                  Save PIN
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <input
                type="password"
                inputMode="numeric"
                maxLength={6}
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ""))}
                placeholder="Enter Current PIN to Delete"
                className="w-full px-3 py-1.5 rounded-xl border border-gray-200 bg-white text-xs font-bold text-center font-mono"
              />
              {error && <p className="text-[11px] font-bold text-red-600">{error}</p>}
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setPinMode("idle")}
                  className="px-3 py-1.5 rounded-xl bg-gray-200 text-gray-700 text-xs font-bold cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (pinInput !== masterPin) {
                      setError("Incorrect PIN.");
                      return;
                    }
                    saveMaster(null, false);
                    setPinMode("idle");
                  }}
                  className="flex-1 py-1.5 rounded-xl bg-red-600 text-white text-xs font-bold cursor-pointer"
                >
                  Confirm Delete
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Individual Apps: Custom/Same Lock + Pin/Unpin + Hide/Show */}
        <div className="space-y-2">
          <p className="text-[10px] font-black uppercase tracking-wider text-gray-400">
            Individual App Lock, Pin &amp; Hide
          </p>
          {widgetOrder.map((wId) => {
            const label = APP_LABELS[wId] || wId;
            const appPin = appLocks[wId];
            const isPinned = pinnedWidgets.includes(wId);
            const isHidden = hiddenApps.includes(wId);

            return (
              <div
                key={wId}
                className="p-3 rounded-xl border border-gray-200 bg-white space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-gray-900 truncate">{label}</p>
                    <p className="text-[10px] text-gray-500">
                      {appPin === "MASTER"
                        ? "Locked (Master PIN)"
                        : appPin
                          ? "Locked (Custom PIN)"
                          : "No individual lock"}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {/* Lock / Custom PIN */}
                    <button
                      type="button"
                      onClick={() => {
                        setEditingAppId(editingAppId === wId ? null : wId);
                        setCustomAppPin("");
                      }}
                      title="Set individual or master lock"
                      className={`px-2 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 cursor-pointer ${appPin
                        ? "bg-amber-100 text-amber-800"
                        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                        }`}
                    >
                      {appPin ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                      <span>{appPin ? "Locked" : "Lock"}</span>
                    </button>

                    {/* Hide / Show */}
                    <button
                      type="button"
                      onClick={() => toggleHideApp(wId)}
                      title={isHidden ? "Show on rail" : "Hide from rail"}
                      className={`p-1.5 rounded-lg cursor-pointer ${isHidden
                        ? "bg-red-100 text-red-600"
                        : "bg-gray-100 text-gray-600"
                        }`}
                    >
                      {isHidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                {/* Inline Individual Lock Editor */}
                {editingAppId === wId && (
                  <div className="pt-2 border-t border-gray-100 space-y-2">
                    <div className="flex gap-1.5">
                      {masterPin && (
                        <button
                          type="button"
                          onClick={() => {
                            saveAppLocks({ ...appLocks, [wId]: "MASTER" });
                            setEditingAppId(null);
                          }}
                          className="flex-1 py-1.5 rounded-lg bg-blue-50 text-[#004aad] text-[10px] font-bold cursor-pointer"
                        >
                          Use Master PIN
                        </button>
                      )}
                      {appPin && (
                        <button
                          type="button"
                          onClick={() => {
                            const next = { ...appLocks };
                            delete next[wId];
                            saveAppLocks(next);
                            setEditingAppId(null);
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-red-50 text-red-600 text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Remove Lock</span>
                        </button>
                      )}
                    </div>
                    <div className="flex gap-1.5">
                      <input
                        type="password"
                        inputMode="numeric"
                        maxLength={6}
                        value={customAppPin}
                        onChange={(e) => setCustomAppPin(e.target.value.replace(/\D/g, ""))}
                        placeholder="Custom 4-6 digit PIN"
                        className="flex-1 px-2.5 py-1 rounded-lg border border-gray-200 text-xs font-mono text-center"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (customAppPin.length < 4) return;
                          saveAppLocks({ ...appLocks, [wId]: customAppPin });
                          setEditingAppId(null);
                          setCustomAppPin("");
                        }}
                        className="px-3 py-1 rounded-lg bg-[#004aad] text-white text-[10px] font-bold cursor-pointer"
                      >
                        Set PIN
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </aside>
  );
};

