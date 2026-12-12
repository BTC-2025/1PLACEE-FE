"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  X,
  Keyboard as KeyboardIcon,
  Search,
  VolumeX,
  Volume1,
  Volume2,
  SunMedium,
  Sun,
  LayoutGrid,
  Mic,
  Moon,
  Rewind,
  Play,
  FastForward,
  Settings,
} from "lucide-react";
import { useQuickSidebarStore } from "@/stores/quickSidebarStore";

type UtilityDrawer = "none" | "emoji" | "symbols" | "clipboard" | "snippets" | "settings";

export const VirtualKeyboardModal: React.FC = () => {
  const { activePanel, closePanel } = useQuickSidebarStore();
  const [capsLock, setCapsLock] = useState(false);
  const [shift, setShift] = useState(false);
  const [ctrl, setCtrl] = useState(false);
  const [alt, setAlt] = useState(false);
  const [fnActive, setFnActive] = useState(false);
  const [fnLock, setFnLock] = useState(false);
  const [activeDrawer, setActiveDrawer] = useState<UtilityDrawer>("none");
  const [numpadMode, setNumpadMode] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const dragStartRef = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);
  const [clipboardHistory, setClipboardHistory] = useState<string[]>([
    "1PLACEE Business",
    "vinothkumar@1placee.com",
    "MOQ 100 Units",
  ]);
  const lastTargetRef = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);

  useEffect(() => {
    const onFocusIn = (e: FocusEvent) => {
      const el = e.target as HTMLElement | null;
      if (el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA")) {
        lastTargetRef.current = el as HTMLInputElement | HTMLTextAreaElement;
      }
    };
    document.addEventListener("focusin", onFocusIn);
    return () => document.removeEventListener("focusin", onFocusIn);
  }, []);

  if (activePanel !== "shortcuts") return null;

  const insertText = (text: string) => {
    const target = lastTargetRef.current;
    if (!target) {
      setClipboardHistory((prev) => [text, ...prev.slice(0, 7)]);
      return;
    }
    const start = target.selectionStart ?? target.value.length;
    const end = target.selectionEnd ?? target.value.length;
    const nextVal = target.value.slice(0, start) + text + target.value.slice(end);
    const nativeInputValueSetter = Object.getOwnPropertyDescriptor(
      target.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype,
      "value"
    )?.set;
    nativeInputValueSetter?.call(target, nextVal);
    target.dispatchEvent(new Event("input", { bubbles: true }));
    target.focus();
    const pos = start + text.length;
    target.setSelectionRange(pos, pos);
    if (shift) setShift(false);
  };

  const handleBackspace = () => {
    const target = lastTargetRef.current;
    if (!target) return;
    const start = target.selectionStart ?? target.value.length;
    const end = target.selectionEnd ?? target.value.length;
    if (start === 0 && end === 0) return;
    const nextVal =
      start === end
        ? target.value.slice(0, start - 1) + target.value.slice(end)
        : target.value.slice(0, start) + target.value.slice(end);
    const nativeInputValueSetter = Object.getOwnPropertyDescriptor(
      target.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype,
      "value"
    )?.set;
    nativeInputValueSetter?.call(target, nextVal);
    target.dispatchEvent(new Event("input", { bubbles: true }));
    target.focus();
    const pos = start === end ? start - 1 : start;
    target.setSelectionRange(pos, pos);
  };

  const handleDeleteForward = () => {
    const target = lastTargetRef.current;
    if (!target) return;
    const start = target.selectionStart ?? target.value.length;
    const end = target.selectionEnd ?? target.value.length;
    if (start === target.value.length && end === target.value.length) return;
    const nextVal =
      start === end
        ? target.value.slice(0, start) + target.value.slice(start + 1)
        : target.value.slice(0, start) + target.value.slice(end);
    const nativeInputValueSetter = Object.getOwnPropertyDescriptor(
      target.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype,
      "value"
    )?.set;
    nativeInputValueSetter?.call(target, nextVal);
    target.dispatchEvent(new Event("input", { bubbles: true }));
    target.focus();
    target.setSelectionRange(start, start);
  };

  const handleEscClick = () => {
    if (fnLock) {
      setFnLock(false);
      setFnActive(false);
      return;
    }
    if (fnActive) {
      setFnLock(true);
      setFnActive(false);
    }
  };

  const showToast = (msg: string) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(null), 1800);
  };

  const keyBase =
    "bg-white hover:bg-slate-50 active:translate-y-[1px] text-slate-800 rounded-xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.06)] flex flex-col items-center justify-center select-none cursor-pointer transition font-sans";

  const fnKeys = [
    { f: "F1", icon: <SunMedium className="w-3.5 h-3.5" />, label: "Brightness -" },
    { f: "F2", icon: <Sun className="w-3.5 h-3.5" />, label: "Brightness +" },
    { f: "F3", icon: <LayoutGrid className="w-3.5 h-3.5" />, label: "Task View" },
    { f: "F4", icon: <Search className="w-3.5 h-3.5" />, label: "Search" },
    { f: "F5", icon: <Mic className="w-3.5 h-3.5" />, label: "Dictation" },
    { f: "F6", icon: <Moon className="w-3.5 h-3.5" />, label: "DND" },
    { f: "F7", icon: <Rewind className="w-3.5 h-3.5" />, label: "Rewind" },
    { f: "F8", icon: <Play className="w-3.5 h-3.5" />, label: "Play/Pause" },
    { f: "F9", icon: <FastForward className="w-3.5 h-3.5" />, label: "Forward" },
    { f: "F10", icon: <VolumeX className="w-3.5 h-3.5" />, label: "Mute" },
    { f: "F11", icon: <Volume1 className="w-3.5 h-3.5" />, label: "Vol -" },
    { f: "F12", icon: <Volume2 className="w-3.5 h-3.5" />, label: "Vol +" },
  ];

  const numRow = [
    { top: "~", bot: "`" },
    { top: "!", bot: "1" },
    { top: "@", bot: "2" },
    { top: "#", bot: "3" },
    { top: "$", bot: "4" },
    { top: "%", bot: "5" },
    { top: "^", bot: "6" },
    { top: "&", bot: "7" },
    { top: "*", bot: "8" },
    { top: "(", bot: "9" },
    { top: ")", bot: "0" },
    { top: "_", bot: "-" },
    { top: "+", bot: "=" },
  ];

  const row3 = ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"];
  const row4 = ["a", "s", "d", "f", "g", "h", "j", "k", "l"];
  const row5 = ["z", "x", "c", "v", "b", "n", "m"];

  const formatChar = (ch: string) => (capsLock !== shift ? ch.toUpperCase() : ch.toLowerCase());

  const moveCursor = (delta: number) => {
    const target = lastTargetRef.current;
    if (!target) return;
    const pos = Math.max(0, Math.min(target.value.length, (target.selectionStart ?? 0) + delta));
    target.focus();
    target.setSelectionRange(pos, pos);
  };

  const handleHeaderMouseDown = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest("button")) return;
    dragStartRef.current = { x: e.clientX, y: e.clientY, ox: dragOffset.x, oy: dragOffset.y };
    const onMove = (ev: MouseEvent) => {
      if (!dragStartRef.current) return;
      setDragOffset({
        x: dragStartRef.current.ox + (ev.clientX - dragStartRef.current.x),
        y: dragStartRef.current.oy + (ev.clientY - dragStartRef.current.y),
      });
    };
    const onUp = () => {
      dragStartRef.current = null;
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  };

  return (
    <div
      data-virtual-keyboard="true"
      onMouseDown={(e) => e.preventDefault()}
      style={{ transform: `translate(calc(-50% + ${dragOffset.x}px), ${dragOffset.y}px)` }}
      className="fixed bottom-4 left-1/2 z-[90] w-[96vw] max-w-[920px] bg-[#f1f5f9] rounded-[20px] border border-slate-200/90 shadow-2xl p-3.5 space-y-2.5"
    >
      {/* Top Header Bar (No OS Toggle, Draggable, True-Centered Utility Dock) */}
      <div
        onMouseDown={handleHeaderMouseDown}
        className="relative flex items-center justify-between gap-3 px-1 cursor-grab active:cursor-grabbing"
      >
        {/* Left: Blue keyboard icon badge + bold title */}
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-[#2563EB] text-white flex items-center justify-center shadow-sm">
            <KeyboardIcon className="w-4 h-4" />
          </div>
          <span className="text-sm font-black text-slate-900 tracking-tight">Virtual Keyboard</span>
          {statusMsg && (
            <span className="px-2 py-0.5 rounded-full bg-blue-100 text-[#2563EB] text-[10px] font-bold">
              {statusMsg}
            </span>
          )}
        </div>

        {/* Center Utility Dock (dead-center across full keyboard width) */}
        <div className="absolute left-1/2 -translate-x-1/2 flex items-center gap-1 bg-white px-2 py-1 rounded-full border border-slate-200 shadow-xs">
          {[
            { id: "emoji" as const, icon: "\u{1F600}", title: "Emoji Picker" },
            { id: "symbols" as const, icon: "\u03A9", title: "Symbol & Currency" },
            { id: "clipboard" as const, icon: "\u{1F4CB}", title: "Clipboard History" },
            { id: "snippets" as const, icon: "\u26A1", title: "Quick Snippets" },
          ].map((u) => (
            <button
              key={u.id}
              type="button"
              onClick={() => setActiveDrawer((prev) => (prev === u.id ? "none" : u.id))}
              title={u.title}
              className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold cursor-pointer transition ${activeDrawer === u.id
                ? "bg-[#2563EB] text-white"
                : "hover:bg-slate-100 text-slate-700"
                }`}
            >
              {u.icon}
            </button>
          ))}
          <button
            type="button"
            onClick={() => showToast("Snip & Screenshot ready")}
            title="Screenshot / Snip"
            className="w-7 h-7 rounded-full hover:bg-slate-100 flex items-center justify-center text-xs cursor-pointer"
          >
            {"\u2702\uFE0F"}
          </button>
          <button
            type="button"
            onClick={() => setActiveDrawer((prev) => (prev === "settings" ? "none" : "settings"))}
            title="Settings"
            className={`w-7 h-7 rounded-full flex items-center justify-center cursor-pointer transition ${activeDrawer === "settings"
              ? "bg-[#2563EB] text-white"
              : "hover:bg-slate-100 text-slate-600"
              }`}
          >
            <Settings className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Right: Minimal close */}
        <button
          type="button"
          onClick={closePanel}
          className="w-7 h-7 rounded-full hover:bg-slate-200/70 text-slate-500 hover:text-slate-900 flex items-center justify-center cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Utility Drawer */}
      {activeDrawer !== "none" && (
        <div className="bg-white rounded-xl border border-slate-200 p-2.5 flex flex-wrap items-center gap-1.5">
          {activeDrawer === "emoji" &&
            [
              "\u{1F600}", "\u{1F602}", "\u{1F60D}", "\u{1F44D}", "\u{1F525}", "\u2705",
              "\u{1F389}", "\u2B50", "\u{1F4BC}", "\u{1F4E6}", "\u{1F680}", "\u2764\uFE0F",
              "\u{1F4CB}", "\u{1F4A1}", "\u{1F4DE}", "\u{1F4E7}",
            ].map((em) => (
              <button
                key={em}
                type="button"
                onClick={() => insertText(em)}
                className="w-8 h-8 rounded-lg hover:bg-blue-50 text-base flex items-center justify-center cursor-pointer"
              >
                {em}
              </button>
            ))}

          {activeDrawer === "symbols" &&
            ["\u20B9", "$", "\u20AC", "\u00A3", "\u00A5", "\u00A9", "\u00AE", "\u2122", "\u00B0", "\u00B1", "\u00D7", "\u00F7", "\u2260", "\u2264", "\u2265", "\u221E"].map(
              (sym) => (
                <button
                  key={sym}
                  type="button"
                  onClick={() => insertText(sym)}
                  className="px-2.5 py-1 rounded-lg bg-slate-50 hover:bg-blue-50 text-xs font-bold text-slate-800 cursor-pointer"
                >
                  {sym}
                </button>
              )
            )}

          {activeDrawer === "clipboard" &&
            clipboardHistory.map((clip, i) => (
              <button
                key={i}
                type="button"
                onClick={() => insertText(clip)}
                className="px-2.5 py-1 rounded-lg bg-slate-50 hover:bg-blue-50 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                {clip}
              </button>
            ))}

          {activeDrawer === "snippets" &&
            ["Best regards,", "Please share your quotation.", "Thank you!", "MOQ 100 Units"].map(
              (snip) => (
                <button
                  key={snip}
                  type="button"
                  onClick={() => insertText(snip)}
                  className="px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-xs font-semibold text-[#2563EB] cursor-pointer"
                >
                  {snip}
                </button>
              )
            )}

          {activeDrawer === "settings" && (
            <div className="flex items-center gap-3 text-xs font-semibold text-slate-700">
              <span>Unified Hybrid Layout (macOS + Windows)</span>
              <button
                type="button"
                onClick={() => setNumpadMode((p) => !p)}
                className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-blue-50 text-[#2563EB] font-bold cursor-pointer"
              >
                {numpadMode ? "Switch to Emoji Toggle" : "Switch to 123 Numpad"}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Row 1: Function & Action Bar */}
      <div className="grid grid-cols-[1.2fr_repeat(12,1fr)_1.1fr_1.1fr_1.2fr] gap-1.5">
        <button
          type="button"
          onClick={handleEscClick}
          className={`${keyBase} h-10 text-[10px] font-bold ${fnLock ? "ring-2 ring-[#2563EB] text-[#2563EB]" : ""
            }`}
        >
          <span>Esc</span>
          <span className="text-[8px] text-slate-400">FnLock</span>
        </button>

        {fnKeys.map((fk) => (
          <button
            key={fk.f}
            type="button"
            onClick={() => showToast(fk.label)}
            className={`${keyBase} h-10`}
          >
            <span className="text-slate-700">{fk.icon}</span>
            <span className="text-[9px] font-bold text-slate-400 mt-0.5">{fk.f}</span>
          </button>
        ))}

        <button type="button" onClick={() => showToast("Print Screen")} className={`${keyBase} h-10 text-[10px] font-bold`}>
          PrtSc
        </button>
        <button type="button" onClick={() => showToast("Insert")} className={`${keyBase} h-10 text-[10px] font-bold`}>
          Insert
        </button>
        <button type="button" onClick={handleDeleteForward} className={`${keyBase} h-10 text-[10px] font-bold`}>
          Delete ⌦
        </button>
      </div>

      {/* Row 2: Numbers */}
      <div className="grid grid-cols-[repeat(13,1fr)_1.8fr] gap-1.5">
        {numRow.map((k) => (
          <button
            key={k.bot}
            type="button"
            onClick={() => insertText(shift ? k.top : k.bot)}
            className={`${keyBase} h-11 text-xs`}
          >
            <span className="text-[10px] text-slate-400 leading-none">{k.top}</span>
            <span className="font-bold text-slate-800 mt-0.5 leading-none">{k.bot}</span>
          </button>
        ))}
        <button type="button" onClick={handleBackspace} className={`${keyBase} h-11 text-xs font-bold`}>
          ⌫
        </button>
      </div>

      {/* Row 3: QWERTY */}
      <div className="grid grid-cols-[1.5fr_repeat(10,1fr)_1fr_1fr_1.3fr] gap-1.5">
        <button type="button" onClick={() => insertText("  ")} className={`${keyBase} h-11 text-xs font-bold`}>
          Tab ⇥
        </button>
        {row3.map((ch) => (
          <button key={ch} type="button" onClick={() => insertText(formatChar(ch))} className={`${keyBase} h-11 text-sm font-bold`}>
            {formatChar(ch)}
          </button>
        ))}
        <button type="button" onClick={() => insertText(shift ? "{" : "[")} className={`${keyBase} h-11 text-xs`}>
          <span className="text-[10px] text-slate-400">{"{"}</span>
          <span className="font-bold">[</span>
        </button>
        <button type="button" onClick={() => insertText(shift ? "}" : "]")} className={`${keyBase} h-11 text-xs`}>
          <span className="text-[10px] text-slate-400">{"}"}</span>
          <span className="font-bold">]</span>
        </button>
        <button type="button" onClick={() => insertText(shift ? "|" : "\\")} className={`${keyBase} h-11 text-xs`}>
          <span className="text-[10px] text-slate-400">|</span>
          <span className="font-bold">\</span>
        </button>
      </div>

      {/* Row 4: Home Row */}
      <div className="grid grid-cols-[1.8fr_repeat(9,1fr)_1fr_1fr_2fr] gap-1.5">
        <button
          type="button"
          onClick={() => setCapsLock((p) => !p)}
          className={`${keyBase} h-11 text-xs font-bold ${capsLock ? "ring-2 ring-[#2563EB] text-[#2563EB]" : ""}`}
        >
          Caps Lock ⇪
        </button>
        {row4.map((ch) => (
          <button key={ch} type="button" onClick={() => insertText(formatChar(ch))} className={`${keyBase} h-11 text-sm font-bold`}>
            {formatChar(ch)}
          </button>
        ))}
        <button type="button" onClick={() => insertText(shift ? ":" : ";")} className={`${keyBase} h-11 text-xs`}>
          <span className="text-[10px] text-slate-400">:</span>
          <span className="font-bold">;</span>
        </button>
        <button type="button" onClick={() => insertText(shift ? '"' : "'")} className={`${keyBase} h-11 text-xs`}>
          <span className="text-[10px] text-slate-400">&quot;</span>
          <span className="font-bold">&apos;</span>
        </button>
        <button type="button" onClick={() => insertText("\n")} className={`${keyBase} h-11 text-xs font-bold`}>
          Enter / Return ↵
        </button>
      </div>

      {/* Row 5: Bottom Letters */}
      <div className="grid grid-cols-[2.2fr_repeat(7,1fr)_1fr_1fr_1fr_2.2fr] gap-1.5">
        <button
          type="button"
          onClick={() => setShift((p) => !p)}
          className={`${keyBase} h-11 text-xs font-bold ${shift ? "ring-2 ring-[#2563EB] text-[#2563EB]" : ""}`}
        >
          ⇧ Shift
        </button>
        {row5.map((ch) => (
          <button key={ch} type="button" onClick={() => insertText(formatChar(ch))} className={`${keyBase} h-11 text-sm font-bold`}>
            {formatChar(ch)}
          </button>
        ))}
        <button type="button" onClick={() => insertText(shift ? "<" : ",")} className={`${keyBase} h-11 text-xs`}>
          <span className="text-[10px] text-slate-400">&lt;</span>
          <span className="font-bold">,</span>
        </button>
        <button type="button" onClick={() => insertText(shift ? ">" : ".")} className={`${keyBase} h-11 text-xs`}>
          <span className="text-[10px] text-slate-400">&gt;</span>
          <span className="font-bold">.</span>
        </button>
        <button type="button" onClick={() => insertText(shift ? "?" : "/")} className={`${keyBase} h-11 text-xs`}>
          <span className="text-[10px] text-slate-400">?</span>
          <span className="font-bold">/</span>
        </button>
        <button
          type="button"
          onClick={() => setShift((p) => !p)}
          className={`${keyBase} h-11 text-xs font-bold ${shift ? "ring-2 ring-[#2563EB] text-[#2563EB]" : ""}`}
        >
          ⇧ Shift
        </button>
      </div>

      {/* Row 6: Unified Hybrid Modifier Row */}
      <div className="grid grid-cols-[1.1fr_1.1fr_1.1fr_1.1fr_4.8fr_1.1fr_1.1fr_1.1fr_2.2fr] gap-1.5">
        <button
          type="button"
          onClick={() => setCtrl((p) => !p)}
          className={`${keyBase} h-11 text-[10px] font-bold ${ctrl ? "ring-2 ring-[#2563EB] text-[#2563EB]" : ""}`}
        >
          Ctrl / ⌃
        </button>
        <button
          type="button"
          onClick={() => setFnActive((p) => !p)}
          className={`${keyBase} h-11 text-[10px] font-bold ${fnActive ? "ring-2 ring-[#2563EB] text-[#2563EB]" : ""}`}
        >
          Fn / 🌐
        </button>
        <button type="button" onClick={() => showToast("Win / Command")} className={`${keyBase} h-11 text-[10px] font-bold`}>
          Win / ⌘
        </button>
        <button
          type="button"
          onClick={() => setAlt((p) => !p)}
          className={`${keyBase} h-11 text-[10px] font-bold ${alt ? "ring-2 ring-[#2563EB] text-[#2563EB]" : ""}`}
        >
          Alt / ⌥
        </button>
        <button type="button" onClick={() => insertText(" ")} className={`${keyBase} h-11 text-xs font-bold`}>
          Space
        </button>
        <button
          type="button"
          onClick={() => setAlt((p) => !p)}
          className={`${keyBase} h-11 text-[10px] font-bold ${alt ? "ring-2 ring-[#2563EB] text-[#2563EB]" : ""}`}
        >
          Alt / ⌥
        </button>
        <button type="button" onClick={() => showToast("Win / Command")} className={`${keyBase} h-11 text-[10px] font-bold`}>
          Win / ⌘
        </button>
        <button
          type="button"
          onClick={() => setActiveDrawer((prev) => (prev === "emoji" ? "none" : "emoji"))}
          className={`${keyBase} h-11 text-[10px] font-bold`}
        >
          123 / 😀
        </button>

        {/* Compact inverted-T Arrow keys */}
        <div className="grid grid-cols-3 gap-1 h-11">
          <button type="button" onClick={() => moveCursor(-1)} className={`${keyBase} h-full text-[10px]`}>
            ◀
          </button>
          <div className="grid grid-rows-2 gap-1 h-full">
            <button type="button" onClick={() => showToast("Up")} className={`${keyBase} h-full text-[8px]`}>
              ▲
            </button>
            <button type="button" onClick={() => showToast("Down")} className={`${keyBase} h-full text-[8px]`}>
              ▼
            </button>
          </div>
          <button type="button" onClick={() => moveCursor(1)} className={`${keyBase} h-full text-[10px]`}>
            ▶
          </button>
        </div>
      </div>
    </div>
  );
};
