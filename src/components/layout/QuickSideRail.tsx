"use client";

import React, { useState } from "react";
import { createPortal } from "react-dom";
import {
  Calendar,
  Calculator,
  Users,
  ClipboardPenLine,
  Keyboard,
  Clock,
  CheckSquare,
  Cloud,
  Plus,
  Pen,
  SlidersHorizontal,
  Lock,
  Unlock,
  Eye,
  EyeOff,
  X,
  Check,
  Pin,
  PinOff,
  Star,
} from "lucide-react";
import { useQuickSidebarStore } from "@/stores/quickSidebarStore";
import {
  useRailCustomizationStore,
  RailWidgetId,
} from "@/stores/railCustomizationStore";

interface WidgetConfig {
  id: RailWidgetId;
  label: string;
  icon: React.ReactNode;
  activeBg: string;
  activeBorder: string;
  defaultBg: string;
  editBorder: string;
  editActiveBg: string;
  iconColor: string;
}

const WIDGET_LOOKUP: Record<RailWidgetId, WidgetConfig> = {
  calendar: {
    id: "calendar",
    label: "Calendar",
    icon: <Calendar className="w-5 h-5 text-[#f59e0b] stroke-[2.2]" />,
    activeBg: "bg-[#fff6e6]",
    activeBorder: "border-[#f59e0b]",
    defaultBg: "bg-[#fff6e6] hover:bg-[#ffeed0]",
    editBorder: "border-[#f59e0b]",
    editActiveBg: "bg-[#fff6e6]",
    iconColor: "text-[#f59e0b]",
  },
  calculator: {
    id: "calculator",
    label: "Calculator",
    icon: <Calculator className="w-5 h-5 text-[#10b981] stroke-[2.2]" />,
    activeBg: "bg-[#eafaf1]",
    activeBorder: "border-[#10b981]",
    defaultBg: "bg-[#eafaf1] hover:bg-[#d8f5e5]",
    editBorder: "border-[#10b981]",
    editActiveBg: "bg-[#eafaf1]",
    iconColor: "text-[#10b981]",
  },
  users: {
    id: "users",
    label: "Contacts",
    icon: <Users className="w-5 h-5 text-[#2563eb] stroke-[2.2]" />,
    activeBg: "bg-[#edf5ff]",
    activeBorder: "border-[#2563eb]",
    defaultBg: "bg-[#edf5ff] hover:bg-[#dbeafe]",
    editBorder: "border-[#2563eb]",
    editActiveBg: "bg-[#edf5ff]",
    iconColor: "text-[#2563eb]",
  },
  notes: {
    id: "notes",
    label: "Notes",
    icon: <ClipboardPenLine className="w-5 h-5 text-[#ca8a04] stroke-[2.2]" />,
    activeBg: "bg-[#fffbe6]",
    activeBorder: "border-[#eab308]",
    defaultBg: "bg-[#fffbe6] hover:bg-[#fef9c3]",
    editBorder: "border-[#eab308]",
    editActiveBg: "bg-[#fffbe6]",
    iconColor: "text-[#ca8a04]",
  },
  shortcuts: {
    id: "shortcuts",
    label: "Keyboard",
    icon: <Keyboard className="w-5 h-5 text-[#6366f1] stroke-[2.2]" />,
    activeBg: "bg-[#f1edff]",
    activeBorder: "border-[#6366f1]",
    defaultBg: "bg-[#f1edff] hover:bg-[#e0e7ff]",
    editBorder: "border-[#6366f1]",
    editActiveBg: "bg-[#f1edff]",
    iconColor: "text-[#6366f1]",
  },
  tasks: {
    id: "tasks",
    label: "Tasks & Team",
    icon: <CheckSquare className="w-5 h-5 text-[#004aad] stroke-[2.2]" />,
    activeBg: "bg-[#eff6ff]",
    activeBorder: "border-[#004aad]",
    defaultBg: "bg-[#eff6ff] hover:bg-[#dbeafe]",
    editBorder: "border-[#004aad]",
    editActiveBg: "bg-[#eff6ff]",
    iconColor: "text-[#004aad]",
  },
  clock: {
    id: "clock",
    label: "Time & Clocks",
    icon: <Clock className="w-5 h-5 text-[#004aad] stroke-[2.2]" />,
    activeBg: "bg-[#dbeafe]",
    activeBorder: "border-[#004aad]",
    defaultBg: "bg-[#eff6ff] hover:bg-[#dbeafe]",
    editBorder: "border-[#004aad]",
    editActiveBg: "bg-[#dbeafe]",
    iconColor: "text-[#004aad]",
  },
};

export const QuickSideRail: React.FC = () => {
  const { isSidebarOpen, closeSidebar, activePanel, togglePanel } =
    useQuickSidebarStore();

  const {
    backgroundColor,
    widgetOrder,
    favoriteWidgets,
    pinnedWidgets,
    togglePinned,
  } = useRailCustomizationStore();

  // Edit Pins Mode (quick toggle on the rail via + icon)
  const [isEditPinsMode, setIsEditPinsMode] = useState(false);
  const [stagedPins, setStagedPins] = useState<RailWidgetId[]>([]);
  const [hoveredWidget, setHoveredWidget] = useState<
    RailWidgetId | "edit" | "save" | null
  >(null);

  // Side Rail App Locker state
  const [lockPin, setLockPin] = useState<string | null>(() => {
    if (typeof window === "undefined") return null;
    try {
      return localStorage.getItem("1placee_rail_lock_pin") || null;
    } catch {
      return null;
    }
  });
  const [isLocked, setIsLocked] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    try {
      return localStorage.getItem("1placee_rail_is_locked") === "true";
    } catch {
      return false;
    }
  });
  const [isLockModalOpen, setIsLockModalOpen] = useState(false);
  const [pendingWidget, setPendingWidget] = useState<
    "beta" | "calendar" | "calculator" | "users" | "notes" | "clock" | "tasks" | "locker" | "shortcuts" | "customize" | null
  >(null);
  const [pinInput, setPinInput] = useState("");
  const [newPinInput, setNewPinInput] = useState("");
  const [lockError, setLockError] = useState("");
  const [lockMode, setLockMode] = useState<"manage" | "change" | "delete" | "unlock">("manage");
  const [lockedApps, setLockedApps] = useState<string[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const saved = localStorage.getItem("1placee_rail_locked_apps");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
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

  const toggleAppLock = (id: string) => {
    setLockedApps((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem("1placee_rail_locked_apps", JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const toggleAppHidden = (id: string) => {
    setHiddenApps((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem("1placee_rail_hidden_apps", JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const saveLockState = (pin: string | null, locked: boolean) => {
    setLockPin(pin);
    setIsLocked(locked);
    try {
      if (pin) localStorage.setItem("1placee_rail_lock_pin", pin);
      else localStorage.removeItem("1placee_rail_lock_pin");
      localStorage.setItem("1placee_rail_is_locked", String(locked));
    } catch {
      // ignore
    }
  };

  const [appPins, setAppPins] = useState<Record<string, string>>(() => {
    if (typeof window === "undefined") return {};
    try {
      const saved = localStorage.getItem("1placee_rail_app_pins");
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  React.useEffect(() => {
    const sync = () => {
      try {
        setLockPin(localStorage.getItem("1placee_rail_lock_pin") || null);
        setIsLocked(localStorage.getItem("1placee_rail_is_locked") === "true");
        const ap = localStorage.getItem("1placee_rail_app_pins");
        setAppPins(ap ? JSON.parse(ap) : {});
        const ha = localStorage.getItem("1placee_rail_hidden_apps");
        setHiddenApps(ha ? JSON.parse(ha) : []);
      } catch {}
    };
    window.addEventListener("1placee-locker-updated", sync);
    return () => window.removeEventListener("1placee-locker-updated", sync);
  }, []);

  const handleWidgetClick = (
    id: "beta" | "calendar" | "calculator" | "users" | "notes" | "clock" | "tasks" | "locker" | "shortcuts" | "customize"
  ) => {
    const customOrMaster = appPins[id];
    const effectivePin =
      customOrMaster === "MASTER" ? lockPin : customOrMaster || (isLocked ? lockPin : null);

    if (effectivePin) {
      setPendingWidget(id);
      setLockMode("unlock");
      setPinInput("");
      setLockError("");
      setIsLockModalOpen(true);
      return;
    }
    togglePanel(id);
  };

  // Start edit pins
  const handleStartEditPins = () => {
    setStagedPins([...pinnedWidgets]);
    setIsEditPinsMode(true);
  };

  const handleToggleWidgetPin = (id: RailWidgetId) => {
    setStagedPins((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSavePins = () => {
    useRailCustomizationStore.setState({ pinnedWidgets: stagedPins });
    setIsEditPinsMode(false);
  };

  // Determine if rail is dark theme for text/borders
  const isDarkRail =
    backgroundColor === "#1e293b" || backgroundColor === "#0f172a";

  return (
    <aside
      aria-label="Quick Tools Sidebar"
      style={{ backgroundColor: backgroundColor || "#ffffff" }}
      className={`fixed right-0 top-[64px] bottom-0 w-[60px] sm:w-[62px] border-l ${isDarkRail ? "border-slate-800" : "border-[#d0e5fb]"
        } shadow-[-4px_0_15px_rgba(0,0,0,0.08)] z-50 flex flex-col items-center select-none transition-transform duration-300 ease-in-out ${isSidebarOpen ? "translate-x-0" : "translate-x-full pointer-events-none"
        }`}
    >
      {/* Top Section */}
      <div className="h-[48px] w-full flex items-center justify-center border-b border-gray-200/90 shrink-0">
          <button
            onClick={() => togglePanel("beta")}
            title="Beta Ecosystem Applications"
            aria-label="Beta Applications"
            className={`w-[33.6px] h-[33.6px] rounded-full border flex items-center justify-center p-0.5 shadow-2xs hover:scale-105 transition-all cursor-pointer ${activePanel === "beta"
              ? "border-[#004aad] bg-[#eff6ff] ring-2 ring-[#93c5fd]"
              : isDarkRail
                ? "border-slate-700 bg-slate-800/80"
                : "border-[#cbe1f7] bg-[#f8fbff]"
              }`}
          >
            <img
              src="/side-b-logo.png"
              alt="Brand B Logo"
              className="w-full h-full object-contain"
            />
          </button>
        </div>

      {/* Main Apps / Quick Tools Vertical List: Follows custom widgetOrder */}
      <div className="flex-1 flex flex-col items-center gap-3 w-full overflow-y-auto no-scrollbar py-3">
        {/* NORMAL MODE: Render only PINNED widgets in custom widgetOrder */}
        {!isEditPinsMode && (
          <>
            {widgetOrder
              .filter((id) => pinnedWidgets.includes(id) && !hiddenApps.includes(id))
              .map((id) => {
                const w = WIDGET_LOOKUP[id];
                if (!w) return null;
                const isActive = activePanel === w.id;
                const isFav = favoriteWidgets.includes(w.id);

                return (
                  <div key={w.id} className="relative flex flex-col items-center">
                    <button
                      onClick={() => handleWidgetClick(w.id)}
                      title={w.label}
                      aria-label={w.label}
                      className={`relative w-[33.6px] h-[33.6px] rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer shadow-2xs ${isActive
                        ? `${w.activeBg} border-2 ${w.activeBorder}`
                        : `${w.defaultBg} border-2 border-transparent`
                        }`}
                    >
                      {w.icon}

                      {/* Small Star Indicator for Favorites */}
                      {isFav && (
                        <span
                          title="Favorite Widget"
                          className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-amber-400 text-white flex items-center justify-center shadow-xs ring-1 ring-white"
                        >
                          <Star className="w-2 h-2 fill-current stroke-[2]" />
                        </span>
                      )}
                    </button>
                  </div>
                );
              })}

            {/* Dashed Plus (+) Button with 'Edit' Tooltip */}
            <div className="relative flex flex-col items-center">
              <button
                type="button"
                onClick={handleStartEditPins}
                onMouseEnter={() => setHoveredWidget("edit")}
                onMouseLeave={() => setHoveredWidget(null)}
                title="Edit Pins"
                aria-label="Edit Pins"
                className={`w-[33.6px] h-[33.6px] rounded-full border-2 border-dashed flex items-center justify-center transition-all duration-200 cursor-pointer hover:scale-105 ${isDarkRail
                  ? "border-slate-600 text-slate-300 hover:border-blue-400 hover:text-blue-400 hover:bg-slate-800"
                  : "border-[#52525b] hover:border-[#1559ac] text-[#52525b] hover:text-[#1559ac] hover:bg-[#f0f7ff]"
                  }`}
              >
                <Plus className="w-5 h-5 stroke-[2.2]" />
              </button>

              {/* Tooltip 'Edit' */}
              <div
                className={`absolute top-11.5 z-50 pointer-events-none transition-all duration-150 ${hoveredWidget === "edit"
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 -translate-y-1"
                  }`}
              >
                <div className="relative bg-[#181d27] text-white text-[12px] font-bold px-3 py-1 rounded-xl shadow-lg flex items-center justify-center whitespace-nowrap">
                  <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-[#181d27] rotate-45" />
                  Edit
                </div>
              </div>
            </div>
          </>
        )}

        {/* EDIT PINS MODE: Show EDIT PINS label above Calendar + all 6 items */}
        {isEditPinsMode && (
          <>
            <span
              className={`text-[9px] font-black tracking-wider text-center leading-none ${
                isDarkRail ? "text-slate-200" : "text-[#1e293b]"
              }`}
            >
              EDIT PINS
            </span>
            {widgetOrder.map((id) => {
              const w = WIDGET_LOOKUP[id];
              if (!w) return null;
              const isPinned = stagedPins.includes(w.id);

              return (
                <div
                  key={w.id}
                  className="relative flex flex-col items-center"
                  onMouseEnter={() => setHoveredWidget(w.id)}
                  onMouseLeave={() => setHoveredWidget(null)}
                >
                  <button
                    type="button"
                    onClick={() => handleToggleWidgetPin(w.id)}
                    aria-label={`Toggle pin ${w.label}`}
                    className={`relative w-[33.6px] h-[33.6px] rounded-full flex items-center justify-center transition-all duration-150 cursor-pointer ${isPinned
                      ? `${w.editActiveBg} border-2 ${w.editBorder} shadow-2xs hover:scale-105`
                      : "bg-transparent border-2 border-dashed border-[#cbd5e1] text-[#94a3b8] hover:border-gray-400 opacity-60 hover:opacity-100"
                      }`}
                  >
                    {isPinned ? (
                      w.icon
                    ) : (
                      <div className="text-gray-400 grayscale opacity-75">
                        {w.icon}
                      </div>
                    )}

                    {/* Small Badge on Top-Right Corner */}
                    <span
                      title={isPinned ? "Click to Unpin" : "Click to Pin"}
                      className={`absolute -top-1 -right-1 w-4 h-4 rounded-full flex items-center justify-center shadow-xs transition-transform duration-150 ${isPinned
                        ? "bg-red-500 text-white ring-1 ring-white"
                        : "bg-blue-500 text-white ring-1 ring-white"
                        }`}
                    >
                      {isPinned ? (
                        <PinOff className="w-2.5 h-2.5 stroke-[2.8]" />
                      ) : (
                        <Pin className="w-2.5 h-2.5 fill-current stroke-[2]" />
                      )}
                    </span>
                  </button>

                  {/* Dark Tooltip */}
                  {hoveredWidget === w.id && (
                    <div className="absolute right-12 top-1/2 -translate-y-1/2 z-[80] pointer-events-none whitespace-nowrap animate-in fade-in zoom-in-95 duration-150">
                      <div className="relative bg-[#181d27] text-white text-[12px] font-bold px-2.5 py-1 rounded-xl shadow-xl flex items-center justify-center">
                        <div className="absolute -right-1 top-1/2 -translate-y-1/2 w-2 h-2 bg-[#181d27] rotate-45" />
                        {isPinned ? `Unpin ${w.label}` : `Pin ${w.label}`}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            {/* Green Circular Save Button */}
            <div className="relative flex flex-col items-center mt-1">
              <button
                type="button"
                onClick={handleSavePins}
                onMouseEnter={() => setHoveredWidget("save")}
                onMouseLeave={() => setHoveredWidget(null)}
                title="Save Pin Configuration"
                aria-label="Save Pins"
                className="w-[33.6px] h-[33.6px] rounded-full bg-[#10b981] hover:bg-[#059669] active:bg-[#047857] text-white flex items-center justify-center shadow-md hover:scale-105 active:scale-95 transition-all cursor-pointer"
              >
                <Check className="w-5 h-5 stroke-[3]" />
              </button>

              <div
                className={`absolute top-11.5 z-50 pointer-events-none transition-all duration-150 ${hoveredWidget === "save"
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 -translate-y-1"
                  }`}
              >
                <div className="relative bg-[#181d27] text-white text-[12px] font-bold px-3 py-1 rounded-xl shadow-lg flex items-center justify-center whitespace-nowrap">
                  <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-[#181d27] rotate-45" />
                  Save
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Bottom Section Divider */}
      <div
        className={`w-8 h-[1px] my-2.5 ${isDarkRail ? "bg-slate-700" : "bg-gray-200"
          }`}
      />

      {/* Bottom Utility Icons */}
      <div className="flex flex-col items-center gap-2.5 pb-2">
        {/* Customize Bar Pencil Button: Toggles the CustomizeBarPanel */}
        <button
          onClick={() => togglePanel("customize")}
          title="Customize Bar (Colors, Order, Favorites)"
          aria-label="Customize"
          className={`w-[33.6px] h-[33.6px] rounded-full border flex items-center justify-center transition-all duration-200 cursor-pointer shadow-2xs hover:scale-105 ${activePanel === "customize"
            ? "border-[#1559ac] bg-blue-50 text-[#1559ac] ring-2 ring-blue-300"
            : isDarkRail
              ? "border-slate-700 text-slate-300 bg-slate-800/80 hover:bg-slate-700"
              : "border-gray-200 hover:border-[#1559ac] text-gray-500 hover:text-[#1559ac] bg-white hover:bg-gray-50"
            }`}
        >
          <Pen className="w-4 h-4 stroke-[2]" />
        </button>

        {/* Side Rail App Locker Button (Opens Locker Side Panel) */}
        <button
          onClick={() => togglePanel("locker")}
          title="Side Rail Locker & Privacy"
          aria-label="Side Rail Locker"
          className={`relative w-[33.6px] h-[33.6px] rounded-full border flex items-center justify-center transition-all duration-200 cursor-pointer shadow-2xs hover:scale-105 ${
            activePanel === "locker"
              ? "border-[#004aad] bg-blue-50 text-[#004aad]"
              : lockPin && isLocked
              ? "border-amber-500 bg-amber-50 text-amber-600"
              : isDarkRail
              ? "border-slate-700 text-slate-300 bg-slate-800/80 hover:bg-slate-700"
              : "border-gray-200 hover:border-[#1559ac] text-gray-500 hover:text-[#1559ac] bg-white hover:bg-gray-50"
          }`}
        >
          {lockPin && isLocked ? (
            <Lock className="w-4 h-4 stroke-[2.2]" />
          ) : (
            <Unlock className="w-4 h-4 stroke-[2]" />
          )}
          {hiddenApps.length > 0 && (
            <span
              title={`${hiddenApps.length} app(s) hidden`}
              className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#004aad] ring-2 ring-white"
            />
          )}
        </button>

        {/* Locker Modal (Rendered via Portal so it centers over full screen) */}
        {isLockModalOpen &&
          typeof document !== "undefined" &&
          createPortal(
            <div className="fixed inset-0 z-[9999] bg-black/50 backdrop-blur-[1px] flex items-center justify-center p-4">
              <div className="bg-white rounded-2xl shadow-2xl border border-gray-200 w-full max-w-sm p-5 space-y-4 text-left max-h-[85vh] overflow-y-auto">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-[#004aad]/10 text-[#004aad] flex items-center justify-center">
                      <Lock className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-black text-gray-900">
                        Side Rail Locker &amp; Privacy
                      </h3>
                      <p className="text-[11px] text-gray-500">
                        {lockMode === "unlock"
                          ? "Enter PIN to unlock this app"
                          : lockMode === "change"
                          ? "Change Master Lock PIN"
                          : lockMode === "delete"
                          ? "Delete Lock PIN"
                          : lockPin
                          ? isLocked
                            ? "All Apps: Locked"
                            : `Unlocked · ${lockedApps.length} individual app(s) locked`
                          : "Set a PIN to lock all or individual apps"}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsLockModalOpen(false)}
                    className="p-1.5 rounded-full hover:bg-gray-100 text-gray-400 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* 1. No PIN set yet -> Set New PIN */}
                {!lockPin && (
                  <div className="space-y-2.5">
                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength={6}
                      value={pinInput}
                      onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ""))}
                      placeholder="Enter 4-6 digit PIN"
                      className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm font-black tracking-widest text-center font-mono focus:border-[#004aad] focus:outline-none"
                    />
                    {lockError && <p className="text-[11px] font-bold text-red-600">{lockError}</p>}
                    <button
                      type="button"
                      onClick={() => {
                        if (pinInput.length < 4) {
                          setLockError("Enter at least 4 digits.");
                          return;
                        }
                        saveLockState(pinInput, true);
                      }}
                      className="w-full py-2.5 rounded-xl bg-[#004aad] text-white text-xs font-bold cursor-pointer"
                    >
                      Set Lock PIN &amp; Lock All Apps
                    </button>
                  </div>
                )}

                {/* 2. Unlocking a locked app */}
                {lockPin && lockMode === "unlock" && (
                  <div className="space-y-2.5">
                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength={6}
                      value={pinInput}
                      onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ""))}
                      placeholder="Enter PIN to unlock"
                      className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm font-black tracking-widest text-center font-mono focus:border-[#004aad] focus:outline-none"
                    />
                    {lockError && <p className="text-[11px] font-bold text-red-600">{lockError}</p>}
                    <button
                      type="button"
                      onClick={() => {
                        if (pinInput !== lockPin) {
                          setLockError("Incorrect PIN.");
                          return;
                        }
                        saveLockState(lockPin, false);
                        setIsLockModalOpen(false);
                        if (pendingWidget) togglePanel(pendingWidget);
                      }}
                      className="w-full py-2.5 rounded-xl bg-[#004aad] text-white text-xs font-bold cursor-pointer"
                    >
                      Unlock &amp; Open
                    </button>
                  </div>
                )}

                {/* 3. Manage existing PIN + Individual App Locks + Hide Apps */}
                {lockPin && lockMode === "manage" && (
                  <div className="space-y-3">
                    <div className="grid grid-cols-3 gap-1.5">
                      <button
                        type="button"
                        onClick={() => saveLockState(lockPin, !isLocked)}
                        className="py-2 px-2 rounded-xl bg-[#004aad] text-white text-[11px] font-bold cursor-pointer"
                      >
                        {isLocked ? "Unlock All" : "Lock All"}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setLockMode("change");
                          setPinInput("");
                          setNewPinInput("");
                          setLockError("");
                        }}
                        className="py-2 px-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 text-[11px] font-bold cursor-pointer"
                      >
                        Change PIN
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setLockMode("delete");
                          setPinInput("");
                          setLockError("");
                        }}
                        className="py-2 px-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 text-[11px] font-bold cursor-pointer"
                      >
                        Delete Lock
                      </button>
                    </div>

                    {/* Individual App Lock & Hide Controls */}
                    <div className="pt-2 border-t border-gray-100 space-y-1.5">
                      <p className="text-[10px] font-black uppercase tracking-wider text-gray-400">
                        Individual App Lock &amp; Visibility
                      </p>
                      <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
                        {widgetOrder.map((wId) => {
                          const meta = WIDGET_LOOKUP[wId];
                          if (!meta) return null;
                          const isAppLocked = lockedApps.includes(wId);
                          const isAppHidden = hiddenApps.includes(wId);
                          return (
                            <div
                              key={wId}
                              className="px-2.5 py-2 rounded-xl bg-gray-50 border border-gray-200 flex items-center justify-between gap-2"
                            >
                              <span className="text-xs font-bold text-gray-800 truncate">
                                {meta.label}
                              </span>
                              <div className="flex items-center gap-1.5 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => toggleAppLock(wId)}
                                  title={isAppLocked ? "Unlock this app" : "Lock this app"}
                                  className={`px-2 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 cursor-pointer ${
                                    isAppLocked
                                      ? "bg-amber-100 text-amber-800"
                                      : "bg-white border border-gray-200 text-gray-500"
                                  }`}
                                >
                                  {isAppLocked ? (
                                    <Lock className="w-3 h-3" />
                                  ) : (
                                    <Unlock className="w-3 h-3" />
                                  )}
                                  <span>{isAppLocked ? "Locked" : "Open"}</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => toggleAppHidden(wId)}
                                  title={isAppHidden ? "Show on rail" : "Hide from rail"}
                                  className={`p-1.5 rounded-lg cursor-pointer ${
                                    isAppHidden
                                      ? "bg-red-100 text-red-600"
                                      : "bg-white border border-gray-200 text-gray-500"
                                  }`}
                                >
                                  {isAppHidden ? (
                                    <EyeOff className="w-3.5 h-3.5" />
                                  ) : (
                                    <Eye className="w-3.5 h-3.5" />
                                  )}
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {/* 4. Change PIN */}
                {lockPin && lockMode === "change" && (
                  <div className="space-y-2">
                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength={6}
                      value={pinInput}
                      onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ""))}
                      placeholder="Current PIN"
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs font-bold text-center font-mono"
                    />
                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength={6}
                      value={newPinInput}
                      onChange={(e) => setNewPinInput(e.target.value.replace(/\D/g, ""))}
                      placeholder="New 4-6 digit PIN"
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs font-bold text-center font-mono"
                    />
                    {lockError && <p className="text-[11px] font-bold text-red-600">{lockError}</p>}
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setLockMode("manage")}
                        className="px-3 py-2 rounded-xl bg-gray-100 text-gray-700 text-xs font-bold cursor-pointer"
                      >
                        Back
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (pinInput !== lockPin) {
                            setLockError("Current PIN is incorrect.");
                            return;
                          }
                          if (newPinInput.length < 4) {
                            setLockError("New PIN must be at least 4 digits.");
                            return;
                          }
                          saveLockState(newPinInput, isLocked);
                          setLockMode("manage");
                        }}
                        className="flex-1 py-2 rounded-xl bg-[#004aad] text-white text-xs font-bold cursor-pointer"
                      >
                        Save New PIN
                      </button>
                    </div>
                  </div>
                )}

                {/* 5. Delete Lock */}
                {lockPin && lockMode === "delete" && (
                  <div className="space-y-2">
                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength={6}
                      value={pinInput}
                      onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ""))}
                      placeholder="Enter Current PIN to Delete"
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs font-bold text-center font-mono"
                    />
                    {lockError && <p className="text-[11px] font-bold text-red-600">{lockError}</p>}
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setLockMode("manage")}
                        className="px-3 py-2 rounded-xl bg-gray-100 text-gray-700 text-xs font-bold cursor-pointer"
                      >
                        Back
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (pinInput !== lockPin) {
                            setLockError("Incorrect PIN.");
                            return;
                          }
                          saveLockState(null, false);
                          setIsLockModalOpen(false);
                        }}
                        className="flex-1 py-2 rounded-xl bg-red-600 text-white text-xs font-bold cursor-pointer"
                      >
                        Confirm Delete
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>,
            document.body
          )}

        {/* Close Button */}
        <button
          onClick={closeSidebar}
          title="Close Sidebar"
          aria-label="Close Sidebar"
          className={`w-[33.6px] h-[33.6px]rounded-full flex items-center justify-center transition-colors cursor-pointer mt-1 ${isDarkRail
            ? "text-slate-400 hover:text-white hover:bg-slate-800"
            : "text-gray-400 hover:text-gray-700 hover:bg-gray-100"
            }`}
        >
          <X className="w-4 h-4 stroke-[2]" />
        </button>
      </div>
    </aside>
  );
};
