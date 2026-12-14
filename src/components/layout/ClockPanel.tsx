"use client";

import React, { useState, useEffect } from "react";
import { AppPinLockOverlay } from "./AppPinLockOverlay";
import { X, Clock, Timer, AlarmClock, Watch, Globe, Play, Pause, RotateCcw, Plus, Trash2, Flag } from "lucide-react";
import { useQuickSidebarStore } from "@/stores/quickSidebarStore";

type ClockTab = "timers" | "alarm" | "stopwatch" | "world";

const WORLD_COUNTRIES = [
  { id: "india", country: "India", city: "New Delhi", tz: "Asia/Kolkata", code: "IST" },
  { id: "uae", country: "United Arab Emirates", city: "Dubai", tz: "Asia/Dubai", code: "GST" },
  { id: "saudi", country: "Saudi Arabia", city: "Riyadh", tz: "Asia/Riyadh", code: "AST" },
  { id: "qatar", country: "Qatar", city: "Doha", tz: "Asia/Qatar", code: "AST" },
  { id: "singapore", country: "Singapore", city: "Singapore", tz: "Asia/Singapore", code: "SGT" },
  { id: "malaysia", country: "Malaysia", city: "Kuala Lumpur", tz: "Asia/Kuala_Lumpur", code: "MYT" },
  { id: "japan", country: "Japan", city: "Tokyo", tz: "Asia/Tokyo", code: "JST" },
  { id: "south-korea", country: "South Korea", city: "Seoul", tz: "Asia/Seoul", code: "KST" },
  { id: "china", country: "China", city: "Beijing", tz: "Asia/Shanghai", code: "CST" },
  { id: "uk", country: "United Kingdom", city: "London", tz: "Europe/London", code: "GMT" },
  { id: "germany", country: "Germany", city: "Berlin", tz: "Europe/Berlin", code: "CET" },
  { id: "france", country: "France", city: "Paris", tz: "Europe/Paris", code: "CET" },
  { id: "netherlands", country: "Netherlands", city: "Amsterdam", tz: "Europe/Amsterdam", code: "CET" },
  { id: "usa", country: "United States", city: "New York", tz: "America/New_York", code: "EST" },
  { id: "canada", country: "Canada", city: "Toronto", tz: "America/Toronto", code: "EST" },
  { id: "australia", country: "Australia", city: "Sydney", tz: "Australia/Sydney", code: "AEST" },
  { id: "new-zealand", country: "New Zealand", city: "Auckland", tz: "Pacific/Auckland", code: "NZST" },
  { id: "south-africa", country: "South Africa", city: "Johannesburg", tz: "Africa/Johannesburg", code: "SAST" },
  { id: "brazil", country: "Brazil", city: "São Paulo", tz: "America/Sao_Paulo", code: "BRT" },
  { id: "russia", country: "Russia", city: "Moscow", tz: "Europe/Moscow", code: "MSK" },
];

function getTzMinutes(date: Date, timeZone: string): { totalMinutes: number; dayKey: number } {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(date);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value || 0);
  const year = get("year");
  const month = get("month");
  const day = get("day");
  const hour = get("hour") === 24 ? 0 : get("hour");
  const minute = get("minute");
  const totalMinutes = Math.floor(Date.UTC(year, month - 1, day, hour, minute) / 60000);
  const dayKey = Math.floor(Date.UTC(year, month - 1, day) / 86400000);
  return { totalMinutes, dayKey };
}

function getDiffLabel(date: Date, baseTz: string, targetTz: string): { diffText: string; dayLabel: string } {
  const base = getTzMinutes(date, baseTz);
  const target = getTzMinutes(date, targetTz);
  const diffMin = target.totalMinutes - base.totalMinutes;
  const dayDiff = target.dayKey - base.dayKey;

  const dayLabel = dayDiff > 0 ? "Tomorrow" : dayDiff < 0 ? "Yesterday" : "Today";
  if (diffMin === 0) return { diffText: "Same time", dayLabel };

  const sign = diffMin > 0 ? "+" : "-";
  const abs = Math.abs(diffMin);
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  const minStr = String(m).padStart(2, "0");
  const direction = diffMin > 0 ? "ahead" : "behind";
  const diffText = `${sign}${h}h ${minStr}m (${direction})`;
  return { diffText, dayLabel };
}

export const ClockPanel: React.FC = () => {
  const { activePanel, closePanel } = useQuickSidebarStore();
  const [tab, setTab] = useState<ClockTab>("timers");
  const [baseCountryId, setBaseCountryId] = useState<string>("india");

  // 1. Timer state (multiple timers)
  const [timerTitle, setTimerTitle] = useState("");
  const [editingTimerId, setEditingTimerId] = useState<string | null>(null);
  const [editingTimerTitle, setEditingTimerTitle] = useState("");
  const [timerHours, setTimerHours] = useState("0");
  const [timerMinutes, setTimerMinutes] = useState("5");
  const [timerSecInput, setTimerSecInput] = useState("0");
  const [timers, setTimers] = useState<
    { id: string; title: string; initialSeconds: number; remainingSeconds: number; running: boolean }[]
  >([
    { id: "t1", title: "Focus Timer", initialSeconds: 300, remainingSeconds: 300, running: false },
  ]);

  useEffect(() => {
    const anyRunning = timers.some((t) => t.running);
    if (!anyRunning) return;
    const id = setInterval(() => {
      setTimers((prev) =>
        prev.map((t) => {
          if (!t.running) return t;
          if (t.remainingSeconds <= 1) {
            return { ...t, remainingSeconds: 0, running: false };
          }
          return { ...t, remainingSeconds: t.remainingSeconds - 1 };
        })
      );
    }, 1000);
    return () => clearInterval(id);
  }, [timers]);

  // 2. Alarm state
  const [alarms, setAlarms] = useState<
    { id: string; time: string; label: string; enabled: boolean; repeat: string; snoozeMin: number }[]
  >([
    { id: "a1", time: "07:00", label: "Morning Standup", enabled: true, repeat: "Weekdays", snoozeMin: 5 },
    { id: "a2", time: "18:30", label: "Evening Deals Check", enabled: false, repeat: "Daily", snoozeMin: 10 },
  ]);
  const [newAlarmTime, setNewAlarmTime] = useState("09:00");
  const [newAlarmLabel, setNewAlarmLabel] = useState("");
  const [newAlarmRepeat, setNewAlarmRepeat] = useState("Once");
  const [newAlarmDays, setNewAlarmDays] = useState<string[]>([]);
  const [editingAlarmId, setEditingAlarmId] = useState<string | null>(null);
  const [newAlarmSnooze, setNewAlarmSnooze] = useState(5);
  const [ringingAlarm, setRingingAlarm] = useState<{ id: string; label: string; time: string; snoozeMin: number } | null>(null);

  const format12h = (hhmm: string) => {
    const [hStr, mStr] = hhmm.split(":");
    const h = Number(hStr) || 0;
    const period = h >= 12 ? "PM" : "AM";
    const h12 = h % 12 === 0 ? 12 : h % 12;
    return `${String(h12).padStart(2, "0")}:${mStr || "00"} ${period}`;
  };

  useEffect(() => {
    const iv = setInterval(() => {
      const now = new Date();
      if (now.getSeconds() !== 0) return;
      const cur = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
      const match = alarms.find((a) => a.enabled && a.time === cur);
      if (match) {
        setRingingAlarm({ id: match.id, label: match.label, time: match.time, snoozeMin: match.snoozeMin });
      }
    }, 1000);
    return () => clearInterval(iv);
  }, [alarms]);

  // 3. Stopwatch state
  const [swTitle, setSwTitle] = useState("Stopwatch");
  const [swMs, setSwMs] = useState(0);
  const [swRunning, setSwRunning] = useState(false);
  const [laps, setLaps] = useState<{ id: string; ms: number; label: string }[]>([]);

  useEffect(() => {
    if (!swRunning) return;
    const id = setInterval(() => {
      setSwMs((prev) => prev + 50);
    }, 50);
    return () => clearInterval(id);
  }, [swRunning]);

  // 4. World clock tick
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  if (activePanel !== "clock") return null;

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  const formatSw = (ms: number) => {
    const mins = Math.floor(ms / 60000);
    const secs = Math.floor((ms % 60000) / 1000);
    const cs = Math.floor((ms % 1000) / 10);
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}.${String(cs).padStart(2, "0")}`;
  };

  return (
    <aside
      aria-label="Time & Clocks"
      className="fixed right-[60px] sm:right-[62px] top-[64px] bottom-0 w-[350px] sm:w-[360px] bg-white border-l border-[#d0e5fb] shadow-[-6px_0_20px_rgba(0,0,0,0.06)] z-[60] flex flex-col select-none overflow-hidden animate-in slide-in-from-right duration-200"
    >
      <AppPinLockOverlay appId="clock" appName="Time & Clocks" />
      {/* Header */}
      <div className="h-[48px] px-5 flex items-center justify-between border-b border-gray-100 shrink-0">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-[#004aad]" />
          <h2 className="text-[16px] font-black text-[#111827]">Time &amp; Clocks</h2>
        </div>
        <button
          type="button"
          onClick={closePanel}
          title="Close"
          className="w-7 h-7 rounded-full flex items-center justify-center text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition cursor-pointer"
        >
          <X className="w-4 h-4 stroke-[2.4]" />
        </button>
      </div>

      {/* 4 Tabs: Timers, Alarm, Stopwatch, World Clocks */}
      <div className="grid grid-cols-4 gap-1 p-2 border-b border-gray-100 bg-gray-50/70 shrink-0">
        {[
          { id: "timers", label: "Timers", icon: <Timer className="w-3.5 h-3.5" /> },
          { id: "alarm", label: "Alarm", icon: <AlarmClock className="w-3.5 h-3.5" /> },
          { id: "stopwatch", label: "Stopwatch", icon: <Watch className="w-3.5 h-3.5" /> },
          { id: "world", label: "World", icon: <Globe className="w-3.5 h-3.5" /> },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as ClockTab)}
            className={`py-1.5 px-1 rounded-xl text-[11px] font-bold flex flex-col items-center gap-0.5 transition cursor-pointer ${
              tab === t.id
                ? "bg-[#004aad] text-white shadow-xs"
                : "text-gray-600 hover:bg-white"
            }`}
          >
            {t.icon}
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {tab === "timers" && (
          <div className="space-y-4">
            {/* Add New Timer */}
            <div className="p-3 rounded-xl bg-gray-50 border border-gray-200 space-y-2.5">
              <input
                type="text"
                value={timerTitle}
                onChange={(e) => setTimerTitle(e.target.value)}
                placeholder="Timer title (optional)..."
                className="w-full px-2.5 py-1.5 rounded-lg border border-gray-200 text-xs font-semibold text-gray-800 bg-white focus:border-[#004aad] focus:outline-none"
              />
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 mb-0.5">Hours</label>
                  <input
                    type="number"
                    min={0}
                    max={99}
                    value={timerHours}
                    onChange={(e) => setTimerHours(e.target.value)}
                    className="w-full px-2 py-1 rounded-lg border border-gray-200 text-xs font-bold bg-white text-center"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 mb-0.5">Min</label>
                  <input
                    type="number"
                    min={0}
                    max={59}
                    value={timerMinutes}
                    onChange={(e) => setTimerMinutes(e.target.value)}
                    className="w-full px-2 py-1 rounded-lg border border-gray-200 text-xs font-bold bg-white text-center"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 mb-0.5">Sec</label>
                  <input
                    type="number"
                    min={0}
                    max={59}
                    value={timerSecInput}
                    onChange={(e) => setTimerSecInput(e.target.value)}
                    className="w-full px-2 py-1 rounded-lg border border-gray-200 text-xs font-bold bg-white text-center"
                  />
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[60, 300, 600, 900].map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => {
                      setTimerHours("0");
                      setTimerMinutes(String(sec / 60));
                      setTimerSecInput("0");
                    }}
                    className="px-2.5 py-1 rounded-full bg-white border border-gray-200 hover:border-[#004aad] text-[11px] font-bold text-gray-700 cursor-pointer"
                  >
                    {sec / 60}m
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  const h = Math.max(0, Number(timerHours) || 0);
                  const m = Math.max(0, Math.min(59, Number(timerMinutes) || 0));
                  const s = Math.max(0, Math.min(59, Number(timerSecInput) || 0));
                  const total = h * 3600 + m * 60 + s;
                  if (total <= 0) return;
                  setTimers((prev) => [
                    {
                      id: `t-${Date.now()}`,
                      title: timerTitle.trim() || `Timer ${prev.length + 1}`,
                      initialSeconds: total,
                      remainingSeconds: total,
                      running: false,
                    },
                    ...prev,
                  ]);
                  setTimerTitle("");
                }}
                className="w-full py-2 rounded-lg bg-[#004aad] hover:bg-[#003a8c] text-white text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Timer</span>
              </button>
            </div>

            {/* Added Timers List */}
            <div className="space-y-2.5">
              {timers.map((t) => {
                const hh = String(Math.floor(t.remainingSeconds / 3600)).padStart(2, "0");
                const mm = String(Math.floor((t.remainingSeconds % 3600) / 60)).padStart(2, "0");
                const ss = String(t.remainingSeconds % 60).padStart(2, "0");
                return (
                  <div
                    key={t.id}
                    className="p-3 rounded-xl bg-blue-50/50 border border-blue-100 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        {editingTimerId === t.id ? (
                          <form
                            onSubmit={(e) => {
                              e.preventDefault();
                              setTimers((prev) =>
                                prev.map((item) =>
                                  item.id === t.id
                                    ? { ...item, title: editingTimerTitle.trim() || item.title }
                                    : item
                                )
                              );
                              setEditingTimerId(null);
                            }}
                            className="flex items-center gap-1 mb-1"
                          >
                            <input
                              type="text"
                              value={editingTimerTitle}
                              onChange={(e) => setEditingTimerTitle(e.target.value)}
                              className="flex-1 min-w-0 px-2 py-0.5 rounded border border-blue-200 bg-white text-xs font-bold text-gray-800 focus:outline-none"
                              autoFocus
                            />
                            <button
                              type="submit"
                              className="px-2 py-0.5 rounded bg-[#004aad] text-white text-[10px] font-bold cursor-pointer"
                            >
                              Save
                            </button>
                          </form>
                        ) : (
                          <div className="flex items-center gap-1.5">
                            <p className="text-xs font-bold text-gray-800 truncate">
                              {t.title || "Timer"}
                            </p>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingTimerId(t.id);
                                setEditingTimerTitle(t.title || "");
                              }}
                              title="Edit timer title"
                              className="text-[10px] font-bold text-[#004aad] hover:underline cursor-pointer shrink-0"
                            >
                              Edit
                            </button>
                          </div>
                        )}
                        <p className="text-2xl font-black text-[#004aad] tracking-wider font-mono">
                          {`${hh}:${mm}:${ss}`}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            setTimers((prev) =>
                              prev.map((item) =>
                                item.id === t.id ? { ...item, running: !item.running } : item
                              )
                            )
                          }
                          className="p-2 rounded-full bg-[#004aad] hover:bg-[#003a8c] text-white cursor-pointer"
                          title={t.running ? "Pause" : "Start"}
                        >
                          {t.running ? (
                            <Pause className="w-3.5 h-3.5" />
                          ) : (
                            <Play className="w-3.5 h-3.5" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setTimers((prev) =>
                              prev.map((item) =>
                                item.id === t.id
                                  ? { ...item, running: false, remainingSeconds: item.initialSeconds }
                                  : item
                              )
                            )
                          }
                          className="p-2 rounded-full bg-white border border-gray-200 hover:bg-gray-100 text-gray-700 cursor-pointer"
                          title="Reset"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setTimers((prev) => prev.filter((item) => item.id !== t.id))
                          }
                          className="p-2 rounded-full bg-white border border-gray-200 hover:text-red-500 text-gray-400 cursor-pointer"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {tab === "alarm" && (
          <div className="space-y-4">
            {ringingAlarm && (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-300 space-y-2 animate-pulse">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-amber-900">
                    Alarm Ringing: {ringingAlarm.label} ({format12h(ringingAlarm.time)})
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const [h, m] = ringingAlarm.time.split(":").map(Number);
                      const d = new Date();
                      d.setHours(h, m + ringingAlarm.snoozeMin, 0, 0);
                      const nextTime = `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
                      setAlarms((prev) =>
                        prev.map((x) => (x.id === ringingAlarm.id ? { ...x, time: nextTime } : x))
                      );
                      setRingingAlarm(null);
                    }}
                    className="flex-1 py-1.5 rounded-lg bg-amber-500 text-white text-xs font-bold cursor-pointer"
                  >
                    Snooze (+{ringingAlarm.snoozeMin}m)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAlarms((prev) =>
                        prev.map((x) =>
                          x.id === ringingAlarm.id && x.repeat === "Once" ? { ...x, enabled: false } : x
                        )
                      );
                      setRingingAlarm(null);
                    }}
                    className="flex-1 py-1.5 rounded-lg bg-gray-800 text-white text-xs font-bold cursor-pointer"
                  >
                    Dismiss / Off
                  </button>
                </div>
              </div>
            )}

            <div className="p-3 rounded-xl bg-gray-50 border border-gray-200 space-y-2">
              <div className="flex items-center gap-2">
                <input
                  type="time"
                  value={newAlarmTime}
                  onChange={(e) => setNewAlarmTime(e.target.value)}
                  className="px-2.5 py-1.5 rounded-lg border border-gray-200 text-xs font-bold bg-white"
                />
                <input
                  type="text"
                  value={newAlarmLabel}
                  onChange={(e) => setNewAlarmLabel(e.target.value)}
                  placeholder="Alarm label..."
                  className="flex-1 px-2.5 py-1.5 rounded-lg border border-gray-200 text-xs bg-white"
                />
                <button
                  type="button"
                  onClick={() => {
                    setAlarms((prev) => [
                      ...prev,
                      {
                        id: `a-${Date.now()}`,
                        time: newAlarmTime,
                        label: newAlarmLabel.trim() || "Alarm",
                        enabled: true,
                        repeat: newAlarmRepeat === "Custom" && newAlarmDays.length > 0 ? newAlarmDays.join(", ") : newAlarmRepeat,
                        snoozeMin: newAlarmSnooze,
                      },
                    ]);
                    setNewAlarmLabel("");
                  }}
                  className="p-2 rounded-lg bg-[#004aad] text-white cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={newAlarmRepeat}
                  onChange={(e) => setNewAlarmRepeat(e.target.value)}
                  className="px-2 py-1 rounded-lg border border-gray-200 text-[11px] font-semibold bg-white"
                >
                  <option value="Once">Repeat: Once</option>
                  <option value="Daily">Repeat: Daily</option>
                  <option value="Weekdays">Repeat: Mon - Fri</option>
                  <option value="Weekends">Repeat: Sat - Sun</option>
                  <option value="Custom">Repeat: Custom Days</option>
                </select>
                <select
                  value={newAlarmSnooze}
                  onChange={(e) => setNewAlarmSnooze(Number(e.target.value))}
                  className="px-2 py-1 rounded-lg border border-gray-200 text-[11px] font-semibold bg-white"
                >
                  <option value={5}>Snooze: 5 min</option>
                  <option value={10}>Snooze: 10 min</option>
                  <option value={15}>Snooze: 15 min</option>
                </select>
              </div>
              {newAlarmRepeat === "Custom" && (
                <div className="flex flex-wrap gap-1 pt-1">
                  {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => {
                    const checked = newAlarmDays.includes(day);
                    return (
                      <label
                        key={day}
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold cursor-pointer flex items-center gap-1 border ${
                          checked
                            ? "bg-[#004aad] text-white border-[#004aad]"
                            : "bg-white text-gray-600 border-gray-200"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setNewAlarmDays((prev) =>
                              prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
                            )
                          }
                          className="hidden"
                        />
                        <span>{day}</span>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="space-y-2">
              {alarms.map((a) => (
                <div
                  key={a.id}
                  className="p-3 rounded-xl border border-gray-200 flex flex-wrap items-center justify-between"
                >
                  <div>
                    <p className="text-base font-black text-gray-900">{format12h(a.time)}</p>
                    <p className="text-xs text-gray-500">
                      {a.label} · {a.repeat} · Snooze {a.snoozeMin}m
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingAlarmId((prev) => (prev === a.id ? null : a.id))}
                      className="text-[11px] font-bold text-[#004aad] hover:underline cursor-pointer"
                    >
                      {editingAlarmId === a.id ? "Done" : "Edit"}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setAlarms((prev) =>
                          prev.map((x) => (x.id === a.id ? { ...x, enabled: !x.enabled } : x))
                        )
                      }
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold cursor-pointer ${
                        a.enabled ? "bg-[#004aad] text-white" : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      {a.enabled ? "ON" : "OFF"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setAlarms((prev) => prev.filter((x) => x.id !== a.id))}
                      className="text-gray-400 hover:text-red-500 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  {editingAlarmId === a.id && (
                    <div className="w-full pt-2 mt-2 border-t border-gray-100 flex items-center gap-2">
                      <input
                        type="time"
                        value={a.time}
                        onChange={(e) =>
                          setAlarms((prev) => prev.map((x) => (x.id === a.id ? { ...x, time: e.target.value } : x)))
                        }
                        className="px-2 py-1 rounded-lg border border-gray-200 text-xs font-bold"
                      />
                      <input
                        type="text"
                        value={a.label}
                        onChange={(e) =>
                          setAlarms((prev) => prev.map((x) => (x.id === a.id ? { ...x, label: e.target.value } : x)))
                        }
                        className="flex-1 px-2 py-1 rounded-lg border border-gray-200 text-xs"
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "stopwatch" && (
          <div className="space-y-4 text-center">
            <input
              type="text"
              value={swTitle}
              onChange={(e) => setSwTitle(e.target.value)}
              placeholder="Stopwatch title..."
              className="w-full px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-bold text-gray-800 text-center bg-gray-50 focus:bg-white focus:border-[#004aad] focus:outline-none"
            />
            <div className="py-5 rounded-2xl bg-blue-50/60 border border-blue-100">
              <p className="text-xs font-bold text-blue-600/80 mb-1 truncate px-3">
                {swTitle || "Stopwatch"}
              </p>
              <p className="text-3xl font-black text-[#004aad] tracking-wider font-mono">
                {formatSw(swMs)}
              </p>
            </div>
            <div className="flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => setSwRunning((p) => !p)}
                className="px-4 py-2 rounded-full bg-[#004aad] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                {swRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{swRunning ? "Pause" : "Start"}</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  setLaps((prev) => [
                    {
                      id: `lap-${Date.now()}-${prev.length}`,
                      ms: swMs,
                      label: `Lap ${prev.length + 1}`,
                    },
                    ...prev,
                  ])
                }
                disabled={!swRunning}
                className="px-3.5 py-2 rounded-full bg-gray-100 text-gray-700 text-xs font-bold flex items-center gap-1 cursor-pointer disabled:opacity-50"
              >
                <Flag className="w-3.5 h-3.5" />
                <span>Lap</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setSwRunning(false);
                  setSwMs(0);
                  setLaps([]);
                }}
                className="px-3.5 py-2 rounded-full bg-gray-100 text-gray-700 text-xs font-bold cursor-pointer"
              >
                Reset
              </button>
            </div>
            {laps.length > 0 && (
              <div className="space-y-1.5 text-left max-h-48 overflow-y-auto">
                {laps.map((l) => (
                  <div
                    key={l.id}
                    className="px-2.5 py-1.5 rounded-lg bg-gray-50 border border-gray-100 flex items-center justify-between gap-2 text-xs"
                  >
                    <input
                      type="text"
                      value={l.label}
                      onChange={(e) =>
                        setLaps((prev) =>
                          prev.map((item) =>
                            item.id === l.id ? { ...item, label: e.target.value } : item
                          )
                        )
                      }
                      className="flex-1 min-w-0 bg-transparent text-gray-700 font-semibold px-1.5 py-0.5 rounded border border-transparent hover:border-gray-200 focus:border-[#004aad] focus:bg-white focus:outline-none"
                    />
                    <span className="font-bold text-gray-900 font-mono shrink-0">
                      {formatSw(l.ms)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === "world" && (() => {
          const baseCountry =
            WORLD_COUNTRIES.find((c) => c.id === baseCountryId) || WORLD_COUNTRIES[0];
          const baseTimeStr = now.toLocaleTimeString("en-IN", {
            timeZone: baseCountry.tz,
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
          });
          const baseDateStr = now.toLocaleDateString("en-IN", {
            timeZone: baseCountry.tz,
            weekday: "short",
            day: "numeric",
            month: "short",
            year: "numeric",
          });

          return (
            <div className="space-y-3">
              {/* Top: Choose Your Country */}
              <div className="p-3.5 rounded-xl bg-gradient-to-br from-[#004aad] to-[#003380] text-white shadow-sm">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-blue-100 mb-1.5">
                  Choose Your Country
                </label>
                <select
                  value={baseCountryId}
                  onChange={(e) => setBaseCountryId(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-white/15 border border-white/25 text-xs font-bold text-white focus:outline-none focus:bg-white/20 cursor-pointer"
                >
                  {WORLD_COUNTRIES.map((c) => (
                    <option key={c.id} value={c.id} className="text-gray-900 bg-white">
                      {c.country} ({c.city} - {c.code})
                    </option>
                  ))}
                </select>
                <div className="mt-2.5 flex items-baseline justify-between">
                  <div>
                    <p className="text-xs font-bold">{baseCountry.country}</p>
                    <p className="text-[11px] text-blue-100">{baseDateStr}</p>
                  </div>
                  <p className="text-lg font-black font-mono tracking-tight">{baseTimeStr}</p>
                </div>
              </div>

              {/* All 20 Countries */}
              <div className="space-y-2">
                {WORLD_COUNTRIES.map((wc) => {
                  const isBase = wc.id === baseCountry.id;
                  const { diffText, dayLabel } = getDiffLabel(now, baseCountry.tz, wc.tz);
                  const timeStr = now.toLocaleTimeString("en-IN", {
                    timeZone: wc.tz,
                    hour: "2-digit",
                    minute: "2-digit",
                    second: "2-digit",
                  });
                  const dateStr = now.toLocaleDateString("en-IN", {
                    timeZone: wc.tz,
                    weekday: "short",
                    day: "numeric",
                    month: "short",
                  });

                  return (
                    <div
                      key={wc.id}
                      onClick={() => setBaseCountryId(wc.id)}
                      className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-colors ${
                        isBase
                          ? "border-[#004aad] bg-blue-50/70"
                          : "border-gray-200 hover:border-blue-300 bg-white"
                      }`}
                    >
                      <div className="min-w-0 pr-2">
                        <div className="flex items-center gap-1.5">
                          <p className="text-xs font-bold text-gray-900 truncate">{wc.country}</p>
                          {isBase && (
                            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-[#004aad] text-white">
                              YOURS
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] text-gray-500">
                          {wc.city} · {wc.code}
                        </p>
                        <p className="text-[10px] font-semibold text-gray-600 mt-0.5">
                          {dayLabel} · <span className="text-[#004aad]">{diffText}</span>
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-sm font-black text-[#004aad] font-mono">{timeStr}</p>
                        <p className="text-[10px] text-gray-500">{dateStr}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })()}
      </div>
    </aside>
  );
};

