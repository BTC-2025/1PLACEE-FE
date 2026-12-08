"use client";

import React, { useState, useRef } from "react";
import { createPortal } from "react-dom";
import {
  X,
  CheckSquare,
  Plus,
  Mic,
  MicOff,
  Image as ImageIcon,
  Calendar,
  Flag,
  Users,
  Trash2,
  Check,
  Bell,
  Repeat,
  Tag,
  CalendarClock,
  Pencil,
  ChevronDown,
  ChevronRight,
  Search,
  LayoutGrid,
  FolderPlus,
} from "lucide-react";
import { useQuickSidebarStore } from "@/stores/quickSidebarStore";
import { useTasksStore, TaskPriority, RepeatRule } from "@/stores/tasksStore";

const TEAM_MEMBERS = ["You", "Divya (Ops)", "Senthil (Catalog)", "Anitha (Support)"];
const AVAILABLE_LABELS = ["Urgent", "Work", "Shopping", "Follow-up", "B2B", "Design"];
const WEEK_DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export const TasksPanel: React.FC = () => {
  const { activePanel, closePanel, setActivePanel } = useQuickSidebarStore();
  const { projects, tasks, addProject, addTask, updateTask, toggleTask, rescheduleTask, deleteTask } =
    useTasksStore();

  // Top "My Plan" / "My Projects" & Todoist-style Add Project Modal
  const [activeProjectId, setActiveProjectId] = useState<string>("all");
  const [activeView, setActiveView] = useState<
    "all" | "today" | "upcoming" | "filters" | "labels" | "completed" | "reporting"
  >("all");
  const [reportingTab, setReportingTab] = useState<string>("Completed Tasks");
  const [activeLabelFilter, setActiveLabelFilter] = useState<string | null>(null);
  const [isAllTasksMenuOpen, setIsAllTasksMenuOpen] = useState(false);
  const [isReportingHover, setIsReportingHover] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [newPlanName, setNewPlanName] = useState("");
  const [newPlanDesc, setNewPlanDesc] = useState("");
  const [parentPlan, setParentPlan] = useState("No Parent");
  const [projectLayout, setProjectLayout] = useState<"List" | "Board" | "Calendar" | "Table">("List");

  // Board / Sections (Title + Description)
  const [sections, setSections] = useState<{ id: string; title: string; description: string }[]>([
    { id: "sec-1", title: "Today's Focus", description: "Priority tasks & team items" },
  ]);
  const [showAddSection, setShowAddSection] = useState(false);
  const [sectionTitle, setSectionTitle] = useState("");
  const [sectionDesc, setSectionDesc] = useState("");

  // Collapsible Task Composer (so the list stays clean!)
  const [showTaskComposer, setShowTaskComposer] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<TaskPriority>("P2");
  const [dueDate, setDueDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [dueTime, setDueTime] = useState("10:00");
  const [reminder, setReminder] = useState("10 mins before");
  const [repeat, setRepeat] = useState<RepeatRule>("None");
  const [repeatDays, setRepeatDays] = useState<string[]>(["Mon", "Wed", "Fri"]);
  const [selectedLabels, setSelectedLabels] = useState<string[]>([]);
  const [projectId, setProjectId] = useState<string>("personal");
  const [assignee, setAssignee] = useState("You");
  const [imagePreview, setImagePreview] = useState<string | undefined>(undefined);
  const [isListening, setIsListening] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (activePanel !== "tasks") return null;

  const activePlanLabel =
    activeProjectId === "all"
      ? "My Plan"
      : projects.find((p) => p.id === activeProjectId)?.name || "My Plan";

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImagePreview(URL.createObjectURL(file));
  };

  const handleVoiceRecord = () => {
    const SpeechRecognition =
      (window as unknown as { SpeechRecognition?: new () => any; webkitSpeechRecognition?: new () => any })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => any }).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setTitle((prev) => (prev ? `${prev} (Voice note)` : "Follow up with supplier on dispatch"));
      return;
    }
    if (isListening) {
      setIsListening(false);
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = "en-IN";
    recognition.interimResults = false;
    setIsListening(true);
    recognition.onresult = (event: any) => {
      const transcript = event.results?.[0]?.[0]?.transcript || "";
      if (transcript) setTitle((prev) => (prev ? `${prev} ${transcript}` : transcript));
      setIsListening(false);
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
    recognition.start();
  };

  const handleSaveTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const proj = projects.find((p) => p.id === projectId);
    const payload = {
      title: title.trim(),
      description: description.trim() || undefined,
      priority,
      dueDate,
      dueTime,
      reminder,
      repeat,
      repeatDays: repeat === "Weekly" ? repeatDays : undefined,
      labels: selectedLabels,
      projectId,
      assignee: proj?.name.startsWith("Team:") ? assignee : undefined,
      imageUrl: imagePreview,
    };
    if (editingTaskId) {
      updateTask(editingTaskId, payload);
      setEditingTaskId(null);
    } else {
      addTask({ ...payload, completed: false });
    }
    setTitle("");
    setDescription("");
    setSelectedLabels([]);
    setImagePreview(undefined);
    setShowTaskComposer(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleCreatePlan = () => {
    if (!newPlanName.trim()) return;
    const fullName =
      parentPlan && parentPlan !== "No Parent"
        ? `${parentPlan} / ${newPlanName.trim()}`
        : newPlanName.trim();
    addProject(fullName, "#FF6347");
    setNewPlanName("");
    setNewPlanDesc("");
    setIsProjectModalOpen(false);
  };

  const handleAddSection = () => {
    if (!sectionTitle.trim()) return;
    setSections((prev) => [
      ...prev,
      { id: `sec-${Date.now()}`, title: sectionTitle.trim(), description: sectionDesc.trim() },
    ]);
    setSectionTitle("");
    setSectionDesc("");
    setShowAddSection(false);
  };

  const filteredTasks = tasks.filter((t) =>
    activeProjectId === "all" ? true : t.projectId === activeProjectId
  );

  const tomorrowDate = new Date(Date.now() + 86400000).toISOString().slice(0, 10);

  return (
    <aside className="fixed top-[68px] right-[60px] sm:right-[62px] bottom-0 w-[350px] sm:w-[360px] bg-white border-l border-gray-200 shadow-2xl z-50 flex flex-col">
      {/* Header matching Time & Clocks (clean white subnav height) */}
      <div className="px-4 h-[44px] border-b border-gray-100 flex items-center justify-between bg-white shrink-0">
        <div className="flex items-center gap-2">
          <CheckSquare className="w-4 h-4 text-[#FF6347] stroke-[2.2]" />
          <h2 className="text-sm font-black text-gray-900">Tasks</h2>
        </div>
        <button
          type="button"
          onClick={closePanel}
          className="p-1.5 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-700 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Top Bar: All tasks ▾ | My Plan | Search */}
      <div className="px-3 py-2 border-b border-gray-100 relative z-20">
        <div className="flex items-center justify-between gap-1.5">
          {/* 1. All tasks ▾ dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsAllTasksMenuOpen((p) => !p)}
              className="px-2.5 py-1.5 rounded-lg bg-[#fff1ee] text-[#FF6347] text-xs font-bold flex items-center gap-1 cursor-pointer"
            >
              <span>
                {activeView === "all"
                  ? "All tasks"
                  : activeView.charAt(0).toUpperCase() + activeView.slice(1)}
              </span>
              <ChevronDown className="w-3.5 h-3.5" />
            </button>

            {isAllTasksMenuOpen && (
              <div className="absolute left-0 top-full mt-1 w-44 bg-white rounded-xl shadow-xl border border-gray-200 py-1 z-50">
                {(
                  [
                    { id: "all", label: "All tasks" },
                    { id: "today", label: "Today" },
                    { id: "upcoming", label: "Upcoming" },
                    { id: "filters", label: "Filters" },
                    { id: "labels", label: "Labels" },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveView(item.id);
                      setIsAllTasksMenuOpen(false);
                    }}
                    className={`w-full text-left px-3 py-1.5 text-xs font-semibold hover:bg-[#fff1ee] hover:text-[#FF6347] cursor-pointer ${activeView === item.id ? "text-[#FF6347] bg-[#fff1ee]/60" : "text-gray-700"
                      }`}
                  >
                    {item.label}
                  </button>
                ))}

                {/* Reporting ▸ with right-side hover submenu */}
                <div
                  className="relative"
                  onMouseEnter={() => setIsReportingHover(true)}
                  onMouseLeave={() => setIsReportingHover(false)}
                >
                  <button
                    type="button"
                    className="w-full text-left px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-[#fff1ee] hover:text-[#FF6347] flex items-center justify-between cursor-pointer"
                  >
                    <span>Reporting</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                  {isReportingHover && (
                    <div className="absolute left-full top-0 ml-1 w-40 bg-white rounded-xl shadow-xl border border-gray-200 py-1 z-50">
                      {[
                        "Workspaces",
                        "All Projects",
                        "Everyone",
                        "Completed Tasks",
                        "Any date",
                      ].map((sub) => (
                        <button
                          key={sub}
                          type="button"
                          onClick={() => {
                            setReportingTab(sub);
                            setActiveView("reporting");
                            setIsAllTasksMenuOpen(false);
                            setIsReportingHover(false);
                          }}
                          className="w-full text-left px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-[#fff1ee] hover:text-[#FF6347] cursor-pointer"
                        >
                          {sub}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* 2. My Plan button */}
          <button
            type="button"
            onClick={() => setIsProjectModalOpen(true)}
            className="px-2.5 py-1.5 rounded-lg border border-gray-200 hover:border-[#FF6347] text-xs font-bold text-gray-700 hover:text-[#FF6347] cursor-pointer"
          >
            My Plan
          </button>

          {/* 3. Search button */}
          <button
            type="button"
            onClick={() => setIsSearchOpen((p) => !p)}
            title="Search tasks"
            className={`p-1.5 rounded-lg border cursor-pointer ${isSearchOpen
              ? "border-[#FF6347] bg-[#fff1ee] text-[#FF6347]"
              : "border-gray-200 text-gray-600 hover:border-[#FF6347]"
              }`}
          >
            <Search className="w-3.5 h-3.5" />
          </button>
        </div>

        {isSearchOpen && (
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search tasks..."
            className="mt-2 w-full px-2.5 py-1.5 rounded-lg border border-gray-200 text-xs focus:border-[#FF6347] focus:outline-none"
          />
        )}
      </div>

      {/* Todoist-style Add Project Modal (via Portal) */}
      {isProjectModalOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div className="fixed inset-0 z-[9999] bg-black/40 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl border border-gray-200 w-full max-w-md overflow-hidden">
              <div className="px-5 py-3.5 border-b border-gray-100 flex items-center justify-between">
                <h3 className="text-base font-black text-gray-900">Add project</h3>
                <button
                  type="button"
                  onClick={() => setIsProjectModalOpen(false)}
                  className="p-1 rounded-full hover:bg-gray-100 text-gray-400 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-5 space-y-4">
                <div>
                  <div className="flex justify-between text-xs font-bold text-gray-700 mb-1">
                    <span>Name</span>
                    <span className="text-gray-400">{newPlanName.length}/120</span>
                  </div>
                  <div className="flex items-center px-3 py-2 rounded-xl border border-gray-300 focus-within:border-[#004aad]">
                    <span className="text-gray-400 font-bold mr-2">#</span>
                    <input
                      type="text"
                      maxLength={120}
                      value={newPlanName}
                      onChange={(e) => setNewPlanName(e.target.value)}
                      placeholder="Project name"
                      className="flex-1 text-xs font-semibold focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Description
                  </label>
                  <textarea
                    rows={2}
                    value={newPlanDesc}
                    onChange={(e) => setNewPlanDesc(e.target.value)}
                    placeholder="Add a description"
                    className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs focus:border-[#004aad] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Parent project
                  </label>
                  <select
                    value={parentPlan}
                    onChange={(e) => setParentPlan(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs font-semibold bg-white"
                  >
                    <option value="No Parent">No Parent</option>
                    {projects.map((p) => (
                      <option key={p.id} value={p.name}>
                        # {p.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Layout</label>
                  <div className="grid grid-cols-4 gap-1.5 p-1 rounded-xl bg-gray-100">
                    {(["List", "Board", "Calendar", "Table"] as const).map((ly) => (
                      <button
                        key={ly}
                        type="button"
                        onClick={() => setProjectLayout(ly)}
                        className={`py-1.5 rounded-lg text-xs font-bold cursor-pointer ${projectLayout === ly
                          ? "bg-white text-gray-900 shadow-xs"
                          : "text-gray-500"
                          }`}
                      >
                        {ly}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="px-5 py-3 border-t border-gray-100 flex justify-end gap-2 bg-gray-50">
                <button
                  type="button"
                  onClick={() => setIsProjectModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-gray-200 hover:bg-gray-300 text-gray-700 text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleCreatePlan}
                  disabled={!newPlanName.trim()}
                  className="px-5 py-2 rounded-xl bg-[#FF6347] hover:bg-[#e55338] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                >
                  Add
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* Compact Todoist-style Action Taskbar: Left (+) More Options | Right Close/Cancel */}
      <div className="px-3 py-2 border-b border-gray-100 bg-gray-50 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 flex-1">
          <button
            type="button"
            onClick={() => {
              setShowTaskComposer((p) => !p);
              setShowAddSection(false);
            }}
            className="py-1.5 px-3 rounded-xl bg-[#FF6347] hover:bg-[#e55338] text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{editingTaskId ? "Edit Task" : "Add Task"}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setShowAddSection((p) => !p);
              setShowTaskComposer(false);
            }}
            className="py-1.5 px-2.5 rounded-xl bg-white border border-gray-200 hover:border-[#FF6347] text-gray-700 text-xs font-bold flex items-center gap-1 cursor-pointer"
          >
            <LayoutGrid className="w-3.5 h-3.5 text-[#FF6347]" />
            <span>Board</span>
          </button>
        </div>
        {(showTaskComposer || showAddSection) && (
          <button
            type="button"
            onClick={() => {
              setShowTaskComposer(false);
              setShowAddSection(false);
              setEditingTaskId(null);
            }}
            title="Cancel"
            className="p-1.5 rounded-full hover:bg-gray-200 text-gray-500 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Add Board / Section Form */}
      {showAddSection && (
        <div className="p-3 bg-gray-50 border-b border-gray-200 space-y-2">
          <p className="text-[10px] font-black uppercase text-gray-500">New Board / Section</p>
          <input
            type="text"
            value={sectionTitle}
            onChange={(e) => setSectionTitle(e.target.value)}
            placeholder="Section title (e.g. In Progress)..."
            className="w-full px-2.5 py-1.5 rounded-lg border border-gray-200 bg-white text-xs font-semibold"
          />
          <input
            type="text"
            value={sectionDesc}
            onChange={(e) => setSectionDesc(e.target.value)}
            placeholder="Section description..."
            className="w-full px-2.5 py-1 rounded-lg border border-gray-200 bg-white text-[11px]"
          />
          <div className="flex justify-end gap-1.5">
            <button
              type="button"
              onClick={() => setShowAddSection(false)}
              className="px-3 py-1 rounded-lg bg-gray-200 text-gray-700 text-xs font-bold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleAddSection}
              className="px-3 py-1 rounded-lg bg-[#FF6347] text-white text-xs font-bold cursor-pointer"
            >
              Add Section
            </button>
          </div>
        </div>
      )}

      {/* Collapsible Task Composer */}
      {showTaskComposer && (
        <form onSubmit={handleSaveTask} className="p-3 border-b border-gray-200 bg-gray-50/90 space-y-2">
          <div className="flex items-center gap-1.5">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Task title or use mic..."
              className="flex-1 px-3 py-1.5 rounded-xl border border-gray-200 bg-white text-xs font-semibold focus:border-[#FF6347] focus:outline-none"
            />
            <button
              type="button"
              onClick={handleVoiceRecord}
              className={`p-2 rounded-xl border cursor-pointer ${isListening ? "bg-red-500 text-white animate-pulse" : "bg-white border-gray-200 text-gray-600"
                }`}
            >
              {isListening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="p-2 rounded-xl bg-white border border-gray-200 text-gray-600 cursor-pointer"
            >
              <ImageIcon className="w-3.5 h-3.5" />
            </button>
            <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageSelect} className="hidden" />
          </div>

          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Description..."
            className="w-full px-3 py-1 rounded-lg border border-gray-200 bg-white text-[11px]"
          />

          <div className="grid grid-cols-3 gap-1.5">
            <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="px-1.5 py-1 rounded-lg border border-gray-200 bg-white text-[10px] font-bold" />
            <input type="time" value={dueTime} onChange={(e) => setDueTime(e.target.value)} className="px-1.5 py-1 rounded-lg border border-gray-200 bg-white text-[10px] font-bold" />
            <select value={priority} onChange={(e) => setPriority(e.target.value as TaskPriority)} className="px-1.5 py-1 rounded-lg border border-gray-200 bg-white text-[10px] font-bold">
              <option value="P1">P1 High</option>
              <option value="P2">P2 Medium</option>
              <option value="P3">P3 Low</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            <div className="flex items-center gap-1 px-2 py-1 rounded-lg border border-gray-200 bg-white">
              <Bell className="w-3 h-3 text-[#FF6347]" />
              <select value={reminder} onChange={(e) => setReminder(e.target.value)} className="w-full text-[10px] font-bold bg-transparent">
                <option value="At time">At time</option>
                <option value="10 mins before">10m before</option>
                <option value="30 mins before">30m before</option>
                <option value="1 hour before">1h before</option>
              </select>
            </div>
            <div className="flex items-center gap-1 px-2 py-1 rounded-lg border border-gray-200 bg-white">
              <Repeat className="w-3 h-3 text-[#FF6347]" />
              <select value={repeat} onChange={(e) => setRepeat(e.target.value as RepeatRule)} className="w-full text-[10px] font-bold bg-transparent">
                <option value="None">No Repeat</option>
                <option value="Daily">Daily</option>
                <option value="Weekdays">Mon–Fri</option>
                <option value="Weekly">Weekly Days</option>
              </select>
            </div>
          </div>

          {repeat === "Weekly" && (
            <div className="flex justify-between gap-1">
              {WEEK_DAYS.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() =>
                    setRepeatDays((prev) =>
                      prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]
                    )
                  }
                  className={`px-1.5 py-0.5 rounded text-[9px] font-bold cursor-pointer ${repeatDays.includes(d) ? "bg-[#FF6347] text-white" : "bg-white border border-gray-200 text-gray-500"
                    }`}
                >
                  {d}
                </button>
              ))}
            </div>
          )}

          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
            <Tag className="w-3 h-3 text-gray-400 shrink-0" />
            {AVAILABLE_LABELS.map((lbl) => (
              <button
                key={lbl}
                type="button"
                onClick={() =>
                  setSelectedLabels((prev) =>
                    prev.includes(lbl) ? prev.filter((x) => x !== lbl) : [...prev, lbl]
                  )
                }
                className={`px-2 py-0.5 rounded-full text-[9px] font-bold shrink-0 cursor-pointer ${selectedLabels.includes(lbl) ? "bg-[#FF6347] text-white" : "bg-white border border-gray-200 text-gray-600"
                  }`}
              >
                {lbl}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between gap-2">
            <select value={projectId} onChange={(e) => setProjectId(e.target.value)} className="px-2 py-1 rounded-lg border border-gray-200 bg-white text-[10px] font-bold max-w-[130px]">
              {projects.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
            <div className="flex gap-1.5">
              <button type="button" onClick={() => { setShowTaskComposer(false); setEditingTaskId(null); }} className="px-2.5 py-1 rounded-lg bg-gray-200 text-gray-700 text-xs font-bold cursor-pointer">
                Cancel
              </button>
              <button type="submit" className="px-3 py-1 rounded-lg bg-[#FF6347] text-white text-xs font-bold cursor-pointer">
                {editingTaskId ? "Save" : "Add"}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Clean Task & View List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {/* UPCOMING VIEW (Image 1) */}
        {activeView === "upcoming" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-gray-900">Upcoming</h3>
              <span className="text-[11px] font-bold text-[#FF6347]">
                {new Date().toLocaleDateString("en-IN", { month: "long", year: "numeric" })}
              </span>
            </div>
            {/* 7-day strip */}
            <div className="grid grid-cols-7 gap-1 text-center pb-2 border-b border-gray-100">
              {Array.from({ length: 7 }).map((_, idx) => {
                const d = new Date(Date.now() + idx * 86400000);
                const dayName = d.toLocaleDateString("en-US", { weekday: "short" });
                const dayNum = d.getDate();
                return (
                  <div key={idx} className="space-y-0.5">
                    <p className="text-[9px] text-gray-400 font-bold">{dayName}</p>
                    <p
                      className={`text-[11px] font-black mx-auto w-6 h-6 rounded-md flex items-center justify-center ${idx === 0 ? "bg-[#FF6347] text-white" : "text-gray-700"
                        }`}
                    >
                      {dayNum}
                    </p>
                  </div>
                );
              })}
            </div>
            {/* Day-by-day sections */}
            {Array.from({ length: 5 }).map((_, idx) => {
              const d = new Date(Date.now() + idx * 86400000);
              const dateKey = d.toISOString().slice(0, 10);
              const label =
                idx === 0
                  ? "Today"
                  : idx === 1
                    ? "Tomorrow"
                    : d.toLocaleDateString("en-US", { weekday: "long" });
              const dayTasks = tasks.filter((t) => t.dueDate === dateKey);

              return (
                <div key={dateKey} className="space-y-1.5 pt-1 border-b border-gray-100 pb-2">
                  <p className="text-xs font-black text-gray-800">
                    {d.getDate()} {d.toLocaleDateString("en-US", { month: "short" })} · {label}
                  </p>
                  {dayTasks.map((t) => (
                    <div key={t.id} className="flex items-center justify-between text-xs py-1">
                      <span className="font-semibold text-gray-800 truncate">{t.title}</span>
                      <span className="text-[10px] text-gray-400 shrink-0">{t.dueTime}</span>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      setDueDate(dateKey);
                      setShowTaskComposer(true);
                    }}
                    className="text-[11px] font-bold text-[#FF6347] flex items-center gap-1 cursor-pointer hover:underline"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Add task</span>
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* FILTERS & LABELS VIEW (Image 2) */}
        {(activeView === "filters" || activeView === "labels") && (
          <div className="space-y-4">
            <h3 className="text-sm font-black text-gray-900">Filters &amp; Labels</h3>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between border-b border-gray-100 pb-1">
                <span className="text-xs font-black text-gray-800">My Filters</span>
                <button
                  type="button"
                  onClick={() => setActiveView("all")}
                  className="text-gray-400 hover:text-[#FF6347] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {["P1 High Priority", "Today's Tasks", "Team Tasks"].map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setActiveView(f === "Today's Tasks" ? "today" : "all")}
                    className="px-2.5 py-1 rounded-lg bg-gray-100 hover:bg-[#fff1ee] hover:text-[#FF6347] text-[11px] font-bold text-gray-700 cursor-pointer"
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between border-b border-gray-100 pb-1">
                <span className="text-xs font-black text-gray-800">Labels</span>
                <button
                  type="button"
                  onClick={() => setActiveLabelFilter(null)}
                  className="text-[10px] font-bold text-[#FF6347] cursor-pointer"
                >
                  Clear
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {AVAILABLE_LABELS.map((lbl) => (
                  <button
                    key={lbl}
                    type="button"
                    onClick={() => {
                      setActiveLabelFilter(lbl === activeLabelFilter ? null : lbl);
                      setActiveView("all");
                    }}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold cursor-pointer ${activeLabelFilter === lbl
                      ? "bg-[#FF6347] text-white"
                      : "bg-gray-100 text-gray-700 hover:bg-[#fff1ee]"
                      }`}
                  >
                    #{lbl}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* REPORTING VIEW */}
        {activeView === "reporting" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-gray-100 pb-2">
              <h3 className="text-sm font-black text-gray-900">Reporting · {reportingTab}</h3>
              <button
                type="button"
                onClick={() => setActiveView("all")}
                className="text-[11px] font-bold text-[#FF6347] cursor-pointer"
              >
                Back
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2 text-center">
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
                <p className="text-lg font-black text-emerald-700">
                  {tasks.filter((t) => t.completed).length}
                </p>
                <p className="text-[10px] font-bold text-emerald-700">Completed</p>
              </div>
              <div className="p-3 rounded-xl bg-[#fff1ee] border border-[#FF6347]/20">
                <p className="text-lg font-black text-[#FF6347]">
                  {tasks.filter((t) => !t.completed).length}
                </p>
                <p className="text-[10px] font-bold text-[#FF6347]">Active Tasks</p>
              </div>
            </div>
            <div className="space-y-1.5">
              {(reportingTab === "Completed Tasks"
                ? tasks.filter((t) => t.completed)
                : tasks
              ).map((t) => (
                <div key={t.id} className="p-2.5 rounded-xl bg-gray-50 border border-gray-200 text-xs">
                  <p className="font-bold text-gray-900">{t.title}</p>
                  <p className="text-[10px] text-gray-500">
                    {t.dueDate} · {t.priority} {t.assignee ? `· @${t.assignee}` : ""}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* DEFAULT / ALL / TODAY / COMPLETED LIST */}
        {activeView !== "upcoming" &&
          activeView !== "filters" &&
          activeView !== "labels" &&
          activeView !== "reporting" && (
            <>
              {sections.map((sec) => (
                <div key={sec.id} className="space-y-1">
                  <div className="px-1">
                    <p className="text-xs font-black text-gray-800">{sec.title}</p>
                    {sec.description && <p className="text-[10px] text-gray-400">{sec.description}</p>}
                  </div>
                </div>
              ))}

              {filteredTasks
                .filter((t) =>
                  activeLabelFilter ? t.labels.includes(activeLabelFilter) : true
                )
                .filter((t) =>
                  searchQuery.trim()
                    ? t.title.toLowerCase().includes(searchQuery.toLowerCase())
                    : true
                )
                .map((t) => (
                  <div
                    key={t.id}
                    className={`p-3 rounded-xl border transition space-y-1.5 ${t.completed
                      ? "bg-gray-50 border-gray-100 opacity-65"
                      : "bg-white border-gray-200 hover:border-[#FF6347]/50"
                      }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <button
                        type="button"
                        onClick={() => toggleTask(t.id)}
                        className={`mt-0.5 w-4 h-4 rounded-full border flex items-center justify-center shrink-0 cursor-pointer ${t.completed ? "bg-emerald-500 border-emerald-500 text-white" : "border-gray-300 hover:border-[#FF6347]"
                          }`}
                      >
                        {t.completed && <Check className="w-3 h-3" />}
                      </button>
                      <div className="flex-1 min-w-0">
                        <p className={`text-xs font-bold ${t.completed ? "line-through text-gray-400" : "text-gray-900"}`}>
                          {t.title}
                        </p>
                        {t.description && <p className="text-[11px] text-gray-500 mt-0.5">{t.description}</p>}
                        <div className="flex flex-wrap items-center gap-1 mt-1.5 text-[10px] font-bold">
                          <span className="px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 flex items-center gap-0.5">
                            <Flag className="w-2.5 h-2.5" /> {t.priority}
                          </span>
                          <span className="px-1.5 py-0.5 rounded bg-[#fff1ee] text-[#FF6347] flex items-center gap-0.5">
                            <Calendar className="w-2.5 h-2.5" /> {t.dueDate} {t.dueTime || ""}
                          </span>
                          <button
                            type="button"
                            onClick={() => rescheduleTask(t.id, tomorrowDate)}
                            className="px-1.5 py-0.5 rounded bg-blue-50 text-[#004aad] flex items-center gap-0.5 cursor-pointer"
                          >
                            <CalendarClock className="w-2.5 h-2.5" /> +1d
                          </button>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingTaskId(t.id);
                            setTitle(t.title);
                            setDescription(t.description || "");
                            setPriority(t.priority);
                            setDueDate(t.dueDate);
                            setDueTime(t.dueTime || "10:00");
                            setReminder(t.reminder || "10 mins before");
                            setRepeat(t.repeat);
                            if (t.repeatDays) setRepeatDays(t.repeatDays);
                            setSelectedLabels(t.labels || []);
                            setProjectId(t.projectId);
                            setImagePreview(t.imageUrl);
                            setShowTaskComposer(true);
                          }}
                          className="text-gray-300 hover:text-[#FF6347] cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteTask(t.id)}
                          className="text-gray-300 hover:text-red-500 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
            </>
          )}
      </div>
    </aside>
  );
};
