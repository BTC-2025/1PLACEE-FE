"use client";

import React, { useState, useRef, useEffect } from "react";
import { AppPinLockOverlay } from "./AppPinLockOverlay";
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
  SmilePlus,
  Star,
  GripVertical,
} from "lucide-react";
import { useQuickSidebarStore } from "@/stores/quickSidebarStore";
import { useTasksStore, TaskPriority, RepeatRule } from "@/stores/tasksStore";

const TEAM_MEMBERS = ["You", "Divya (Ops)", "Senthil (Catalog)", "Anitha (Support)"];
const AVAILABLE_LABELS = ["Urgent", "Work", "Shopping", "Follow-up", "B2B", "Design"];
const WEEK_DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export const TasksPanel: React.FC = () => {
  const { activePanel, closePanel, setActivePanel } = useQuickSidebarStore();
  const { projects, tasks, addProject, addTask, updateTask, toggleTask, rescheduleTask, deleteTask, reorderTasks } =
    useTasksStore();

  const [activeProjectId, setActiveProjectId] = useState<string>("all");
  const [activeView, setActiveView] = useState<
    "all" | "today" | "upcoming" | "filters" | "labels" | "completed" | "reporting" | "list" | "favorite"
  >("all");
  const [workLists, setWorkLists] = useState<string[]>([]);
  const [reportingTab, setReportingTab] = useState<string>("Completed Tasks");
  const [activeLabelFilter, setActiveLabelFilter] = useState<string | null>(null);
  const [filterPriority, setFilterPriority] = useState<"ALL" | TaskPriority>("ALL");
  const [filterDateMode, setFilterDateMode] = useState<"ALL" | "TODAY">("ALL");
  const [isAllTasksMenuOpen, setIsAllTasksMenuOpen] = useState(false);
  const [isReportingHover, setIsReportingHover] = useState(false);
  const [isMyPlanListOpen, setIsMyPlanListOpen] = useState(false);
  const [isAddMenuOpen, setIsAddMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const [dragTaskId, setDragTaskId] = useState<string | null>(null);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [showSubtaskInput, setShowSubtaskInput] = useState(false);
  const [editingDetailMain, setEditingDetailMain] = useState(false);
  const [detailOptsOpen, setDetailOptsOpen] = useState(false);
  const [editingDetailTitle, setEditingDetailTitle] = useState("");
  const [editingSubtaskId, setEditingSubtaskId] = useState<string | null>(null);
  const [subtaskOptsOpen, setSubtaskOptsOpen] = useState(false);
  const [editingSubtaskText, setEditingSubtaskText] = useState("");
  const [subtaskInput, setSubtaskInput] = useState("");
  const [commentInput, setCommentInput] = useState("");
  const [showCollabInput, setShowCollabInput] = useState(false);
  const [collabEmailInput, setCollabEmailInput] = useState("");
  const [copiedNotice, setCopiedNotice] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [newPlanName, setNewPlanName] = useState("");
  const [newPlanDesc, setNewPlanDesc] = useState("");
  const [parentPlan, setParentPlan] = useState("No Parent");
  const [projectLayout, setProjectLayout] = useState<"List" | "Board" | "Calendar" | "Table">("List");
  const [workspaces, setWorkspaces] = useState<string[]>(["My Projects"]);
  const [selectedWorkspace, setSelectedWorkspace] = useState("My Projects");
  const [showAddTeamInput, setShowAddTeamInput] = useState(false);
  const [newTeamName, setNewTeamName] = useState("");
  const [projectAccess, setProjectAccess] = useState<"Restricted" | "Team">("Restricted");

  // Board / Sections (Title + Description)
  const [sections, setSections] = useState<{ id: string; title: string; description: string }[]>([
    { id: "sec-1", title: "Today's Focus", description: "Priority tasks & team items" },
  ]);
  const [showAddSection, setShowAddSection] = useState(false);
  const [sectionTitle, setSectionTitle] = useState("");
  const [sectionDesc, setSectionDesc] = useState("");

  // Collapsible Task Composer (so the list stays clean!)
  const [showTaskComposer, setShowTaskComposer] = useState(false);
  const [isMoreTaskOptsOpen, setIsMoreTaskOptsOpen] = useState(false);
  const [showDescField, setShowDescField] = useState(false);
  const [showPriorityField, setShowPriorityField] = useState(false);
  const [showReminderField, setShowReminderField] = useState(false);
  const [showLabelsField, setShowLabelsField] = useState(false);
  const [showDateField, setShowDateField] = useState(false);
  const [showDeadlineField, setShowDeadlineField] = useState(false);
  const [deadline, setDeadline] = useState("");
  const [showLocationField, setShowLocationField] = useState(false);
  const [location, setLocation] = useState("");
  const [customLabels, setCustomLabels] = useState<string[]>(AVAILABLE_LABELS);
  const [newLabelInput, setNewLabelInput] = useState("");
  const [isExtractMode, setIsExtractMode] = useState(false);
  const [extractText, setExtractText] = useState("");
  const [extractUrl, setExtractUrl] = useState("");
  const [showExtractAttach, setShowExtractAttach] = useState(false);
  const extractFileRef = useRef<HTMLInputElement | null>(null);
  const [upcomingWeekOffset, setUpcomingWeekOffset] = useState(0);
  const [upcomingAddingDate, setUpcomingAddingDate] = useState<string | null>(null);
  const [addingSectionId, setAddingSectionId] = useState<string | null>(null);
  const [showQuickListBar, setShowQuickListBar] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [quickListEmoji, setQuickListEmoji] = useState("");
  const [quickListName, setQuickListName] = useState("");
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<TaskPriority>("P2");
  const [dueDate, setDueDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [dueTime, setDueTime] = useState(() => {
    const now = new Date();
    return `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  });
  const [reminder, setReminder] = useState("10 mins before");
  const [repeat, setRepeat] = useState<RepeatRule>("None");
  const [repeatDays, setRepeatDays] = useState<string[]>(["Mon", "Wed", "Fri"]);
  const [selectedLabels, setSelectedLabels] = useState<string[]>([]);
  const [projectId, setProjectId] = useState<string>("personal");
  const [assignee, setAssignee] = useState("You");
  const [imagePreview, setImagePreview] = useState<string | undefined>(undefined);
  const [isListening, setIsListening] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest("[data-task-dropdown]")) return;
      setIsAllTasksMenuOpen(false);
      setIsMyPlanListOpen(false);
      setIsAddMenuOpen(false);
      setIsMoreTaskOptsOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  if (activePanel !== "tasks") return null;

  const activePlanLabel =
    activeProjectId === "all"
      ? "My Work"
      : projects.find((p) => p.id === activeProjectId)?.name || "My Work";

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
      favorite: isFavorite,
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
    setIsFavorite(false);
    setImagePreview(undefined);
    setShowTaskComposer(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleCreatePlan = () => {
    if (!newPlanName.trim()) return;
    const parentProj =
      parentPlan && parentPlan !== "No Parent"
        ? projects.find((p) => p.name === parentPlan)
        : undefined;
    addProject(newPlanName.trim(), "#FF6347", selectedWorkspace, parentProj?.id, newPlanDesc);
    setNewPlanName("");
    setNewPlanDesc("");
    setParentPlan("No Parent");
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

  const todayStr = new Date().toISOString().slice(0, 10);
  const filteredTasks = tasks
    .filter((t) => (activeProjectId === "all" ? true : t.projectId === activeProjectId))
    .filter((t) => (activeView === "today" ? t.dueDate === todayStr : true))
    .filter((t) =>
      activeView === "completed"
        ? t.completed
        : activeView === "favorite"
        ? !!t.favorite
        : true
    );

  const tomorrowDate = new Date(Date.now() + 86400000).toISOString().slice(0, 10);

  return (
    <aside className="fixed top-[64px] right-[60px] sm:right-[62px] bottom-0 w-[350px] sm:w-[360px] bg-white border-l border-gray-200 shadow-2xl z-50 flex flex-col">
      <AppPinLockOverlay appId="tasks" appName="Tasks & Team" />
      {/* Header matching Time & Clocks (clean white subnav height) */}
      <div className="px-4 h-[48px] border-b border-gray-100 flex items-center justify-between bg-white shrink-0">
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

            {/* Top Row 1: Full-width Search Bar (Image 2 style) */}
      <div className="px-3 pt-2.5 pb-1.5 relative z-30">
        <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl border border-gray-200 bg-gray-50 focus-within:bg-white focus-within:border-[#FF6347]">
          <Search className="w-3.5 h-3.5 text-gray-400 shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onFocus={() => setIsSearchOpen(true)}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setIsSearchOpen(true);
            }}
            placeholder="Search or type a command..."
            className="flex-1 min-w-0 bg-transparent text-xs font-medium text-gray-800 placeholder:text-gray-400 focus:outline-none"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setIsSearchOpen(false);
              }}
              className="text-gray-400 hover:text-gray-600 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          ) : (
            <span className="px-1.5 py-0.5 rounded bg-white border border-gray-200 text-[9px] font-bold text-gray-400 shrink-0">
              Ctrl K
            </span>
          )}
        </div>

        {isSearchOpen && (
          <div className="absolute left-3 right-3 top-full mt-1 bg-white rounded-xl shadow-xl border border-gray-200 py-1.5 z-50 max-h-56 overflow-y-auto">
            <div className="flex items-center justify-between px-3 py-1">
              <span className="text-[10px] font-bold text-gray-400 uppercase">Navigation</span>
              <button type="button" onClick={() => setIsSearchOpen(false)} className="text-[10px] font-bold text-[#FF6347] cursor-pointer">Close</button>
            </div>
            {(
              [
                { id: "all", label: "Go to All Tasks" },
                { id: "today", label: "Go to Today" },
                { id: "upcoming", label: "Go to Upcoming" },
                { id: "filters", label: "Go to Filters" },
                { id: "labels", label: "Go to Labels" },
                { id: "reporting", label: "Go to Reporting" },
              ] as const
            ).map((nav) => (
              <button
                key={nav.id}
                type="button"
                onClick={() => {
                  setActiveView(nav.id);
                  setIsSearchOpen(false);
                }}
                className="w-full text-left px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-[#fff1ee] hover:text-[#FF6347] cursor-pointer"
              >
                {nav.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Top Row 2: All tasks | My Work */}
      <div className="px-3 pb-2 border-b border-gray-100 relative z-20">
        <div className="flex items-center justify-between gap-2">
          {/* 1. All tasks  · dropdown */}
          <div className="relative" data-task-dropdown>
            <button
              type="button"
              onClick={() => setIsAllTasksMenuOpen((p) => !p)}
              className="px-2 py-1.5 rounded-lg bg-slate-100 text-slate-800 hover:bg-slate-200 text-[11px] font-bold flex items-center gap-1 whitespace-nowrap cursor-pointer"
            >
              <span>
                {activeView === "all"
                  ? `All tasks (${tasks.length})`
                  : activeView === "today"
                  ? `Today (${tasks.filter((t) => t.dueDate === todayStr).length})`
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
                    { id: "favorite", label: "Favourite" },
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

                {/* Reporting (Direct button, no side arrow) */}
                  <button
                    type="button"
                    onClick={() => {
                      setActiveView("reporting");
                      setIsAllTasksMenuOpen(false);
                    }}
                    className={`w-full text-left px-3 py-1.5 text-xs font-semibold hover:bg-[#fff1ee] hover:text-[#FF6347] cursor-pointer ${
                      activeView === "reporting" ? "text-[#FF6347] bg-[#fff1ee]/60" : "text-gray-700"
                    }`}
                  >
                    Reporting
                  </button>
              </div>
            )}
          </div>

          {/* 2. My Work (click = Add Project modal, down-arrow / right-click = Existing Projects list) */}
          <div className="relative flex items-center" data-task-dropdown>
            <div className="flex items-center rounded-lg border border-gray-200 hover:border-[#FF6347] overflow-hidden">
              <button
                type="button"
                onClick={() => setShowQuickListBar((p) => !p)}
                onContextMenu={(e) => {
                  e.preventDefault();
                  setIsMyPlanListOpen((p) => !p);
                }}
                className="px-2 py-1.5 text-[11px] font-bold text-gray-700 hover:text-[#FF6347] whitespace-nowrap cursor-pointer"
              >
                My Work
              </button>
              <button
                type="button"
                onClick={() => setIsMyPlanListOpen((p) => !p)}
                title="Show existing plans"
                className="px-1.5 py-1.5 border-l border-gray-200 text-gray-500 hover:text-[#FF6347] hover:bg-[#fff1ee] cursor-pointer"
              >
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
            </div>

            {isMyPlanListOpen && (
              <div className="absolute right-0 top-full mt-1 w-52 bg-white rounded-xl shadow-xl border border-gray-200 py-1 z-50">
                {workLists.length === 0 ? (
                  <p className="px-3 py-2 text-[11px] text-gray-400">
                    No lists yet. Click My Work to add one.
                  </p>
                ) : (
                  workLists.map((listName) => {
                    const listProjCount = projects.filter((p) => p.workspace === listName).length;
                    return (
                      <button
                        key={listName}
                        type="button"
                        onClick={() => {
                          setSelectedWorkspace(listName);
                          setActiveView("list");
                          setIsMyPlanListOpen(false);
                        }}
                        className={`w-full text-left px-3 py-1.5 text-xs font-semibold hover:bg-[#fff1ee] hover:text-[#FF6347] cursor-pointer flex items-center justify-between gap-2 ${
                          activeView === "list" && selectedWorkspace === listName
                            ? "text-[#FF6347] bg-[#fff1ee]/60"
                            : "text-gray-700"
                        }`}
                      >
                        <span className="truncate"># {listName}</span>
                        {listProjCount > 0 && (
                          <span className="text-[10px] text-gray-400 shrink-0">{listProjCount}</span>
                        )}
                      </button>
                    );
                  })
                )}
              </div>
            )}
          </div>

          {activeView !== "labels" && activeView !== "upcoming" && (
            <div className="relative flex items-center shrink-0" data-task-dropdown>
              <div className="flex items-center rounded-lg bg-[#FF6347] text-white overflow-hidden">
                <button
                  type="button"
                  onClick={() => {
                    setShowTaskComposer((p) => !p);
                    setShowQuickListBar(false);
                    setEditingDetailMain(false);
                    setEditingSubtaskId(null);
                    setShowAddSection(false);
                    setIsAddMenuOpen(false);
                  }}
                  className="py-1.5 pl-2 pr-1.5 hover:bg-[#e55338] text-[11px] font-bold flex items-center gap-1 whitespace-nowrap cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{showAddSection ? "Add Section" : editingTaskId ? "Edit" : "Add Task"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsAddMenuOpen((p) => !p)}
                  title="More add options"
                  className="py-1.5 px-1.5 border-l border-white/25 hover:bg-[#e55338] cursor-pointer"
                >
                  <ChevronDown className="w-3.5 h-3.5" />
                </button>
              </div>
              {isAddMenuOpen && (
                <div className="absolute left-0 right-0 top-full mt-1 bg-white rounded-xl shadow-xl border border-gray-200 py-1 z-50">
                  <button
                    type="button"
                    onClick={() => {
                      if (showAddSection) {
                        setShowAddSection(false);
                        setShowTaskComposer(true);
                      } else {
                        setShowAddSection(true);
                        setShowTaskComposer(false);
                      }
                      setIsAddMenuOpen(false);
                    }}
                    className="w-full text-center px-2 py-1.5 text-[11px] font-bold text-gray-700 hover:bg-[#fff1ee] hover:text-[#FF6347] whitespace-nowrap cursor-pointer"
                  >
                    {showAddSection ? "+ Add Task" : "+ Add Section"}
                  </button>
                </div>
              )}
            </div>
          )}

        </div>

        {/* Quick My Work List Creator Row (Full-width below All tasks | My Work | Add Task) */}
        {showQuickListBar && (
          <div className="mt-2 p-2 rounded-xl bg-gray-50 border border-gray-200 flex items-center gap-1.5">
            <div className="relative shrink-0">
              <button
                type="button"
                onClick={() => setShowEmojiPicker((p) => !p)}
                title="Choose emoji"
                className="w-8 h-8 rounded-lg border border-gray-200 bg-white text-[#FF6347] hover:bg-[#fff1ee] flex items-center justify-center cursor-pointer text-sm"
              >
                {quickListEmoji && quickListEmoji !== "*" && quickListEmoji !== "+" ? (
                  <span>{quickListEmoji}</span>
                ) : (
                  <SmilePlus className="w-4 h-4" />
                )}
              </button>
              {showEmojiPicker && (
                <div className="absolute left-0 top-full mt-1 p-2 bg-white rounded-xl shadow-xl border border-gray-200 grid grid-cols-6 gap-1 w-52 z-50">
                  {[
                    "\u{1F4CB}", "\u{1F4BC}", "\u{1F3E0}", "\u{1F6D2}", "\u{1F3AF}", "\u2B50",
                    "\u{1F680}", "\u{1F4C5}", "\u{1F4A1}", "\u{1F525}", "\u2705", "\u{1F4CC}",
                    "\u{1F4DD}", "\u{1F4DA}", "\u{1F4B0}", "\u{1F389}", "\u2764\uFE0F", "\u{1F3C6}",
                    "\u{1F6E0}\uFE0F", "\u{1F4E6}", "\u{1F310}", "\u{1F514}", "\u23F0", "\u{1F465}",
                  ].map((em) => (
                    <button
                      key={em}
                      type="button"
                      onClick={() => {
                        setQuickListEmoji(em);
                        setShowEmojiPicker(false);
                      }}
                      className="w-7 h-7 rounded-lg hover:bg-[#fff1ee] flex items-center justify-center text-sm cursor-pointer"
                    >
                      {em}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <input
              type="text"
              value={quickListName}
              onChange={(e) => setQuickListName(e.target.value)}
              placeholder="Untitled list / My Work..."
              className="flex-1 min-w-0 px-2.5 py-1 rounded-lg border border-gray-200 bg-white text-xs font-semibold focus:border-[#FF6347] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => {
                const clean = quickListName.trim();
                if (!clean) return;
                if (!workLists.includes(clean)) setWorkLists((prev) => [...prev, clean]);
                if (!workspaces.includes(clean)) setWorkspaces((prev) => [...prev, clean]);
                setSelectedWorkspace(clean);
                setActiveView("list");
                setQuickListName("");
                setShowQuickListBar(false);
              }}
              className="px-2.5 py-1 rounded-lg bg-[#FF6347] text-white text-[11px] font-bold shrink-0 cursor-pointer"
            >
              Add List
            </button>
          </div>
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
                  <label className="block text-xs font-bold text-gray-700 mb-1">Workspace</label>
                  <select
                    value={selectedWorkspace}
                    onChange={(e) => {
                      setSelectedWorkspace(e.target.value);
                      setParentPlan("No Parent");
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs font-semibold bg-white"
                  >
                    {workLists.map((ws) => (
                      <option key={ws} value={ws}>
                        {ws}
                      </option>
                    ))}
                  </select>
                  {showAddTeamInput && (
                    <div className="mt-1.5 flex gap-1.5">
                      <input
                        type="text"
                        value={newTeamName}
                        onChange={(e) => setNewTeamName(e.target.value)}
                        placeholder="Team workspace name..."
                        className="flex-1 px-2.5 py-1.5 rounded-lg border border-gray-300 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const clean = newTeamName.trim();
                          if (!clean) return;
                          if (!workspaces.includes(clean)) setWorkspaces((prev) => [...prev, clean]);
                          setSelectedWorkspace(clean);
                          setNewTeamName("");
                          setShowAddTeamInput(false);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[#FF6347] text-white text-xs font-bold cursor-pointer"
                      >
                        Add Team
                      </button>
                    </div>
                  )}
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
                    {projects
                      .filter((p) => p.workspace === selectedWorkspace)
                      .map((p) => (
                        <option key={p.id} value={p.name}>
                          # {p.name}
                        </option>
                      ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Access</label>
                  <button
                    type="button"
                    onClick={() =>
                      setProjectAccess((prev) => (prev === "Restricted" ? "Team" : "Restricted"))
                    }
                    className="w-full p-2.5 rounded-xl border border-gray-200 bg-gray-50 hover:border-gray-300 flex items-center gap-2.5 text-left cursor-pointer"
                  >
                    <Users className="w-4 h-4 text-gray-500 shrink-0" />
                    <div>
                      <p className="text-xs font-bold text-gray-800">{projectAccess}</p>
                      <p className="text-[10px] text-gray-500">
                        {projectAccess === "Restricted"
                          ? "Only invited people can edit"
                          : "Everyone in workspace can edit"}
                      </p>
                    </div>
                  </button>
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
      {/* Task Capture Assist (Extract Tasks Mode) */}
      {showTaskComposer && isExtractMode && (
        <div className="m-3 p-3 rounded-2xl border border-gray-200 bg-white shadow-sm space-y-2.5">
          <p className="text-xs font-bold text-gray-600">Task Capture Assist</p>
          <textarea
            rows={3}
            value={extractText}
            onChange={(e) => setExtractText(e.target.value)}
            placeholder="Paste notes, upload a doc, or dictate your thoughts..."
            className="w-full text-xs text-gray-800 placeholder:text-gray-400 focus:outline-none resize-none"
          />
          {showExtractAttach && (
            <div className="p-2 rounded-xl bg-gray-50 border border-gray-200 space-y-1.5">
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={extractUrl}
                  onChange={(e) => setExtractUrl(e.target.value)}
                  placeholder="Paste file/page URL..."
                  className="flex-1 px-2 py-1 rounded-lg border border-gray-200 bg-white text-[11px]"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!extractUrl.trim()) return;
                    setExtractText((prev) => `${prev ? prev + "\n" : ""}Review: ${extractUrl.trim()}`);
                    setExtractUrl("");
                    setShowExtractAttach(false);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-[#FF6347] text-white text-[10px] font-bold cursor-pointer"
                >
                  Add URL
                </button>
              </div>
              <button
                type="button"
                onClick={() => extractFileRef.current?.click()}
                className="w-full py-1.5 rounded-lg border border-dashed border-gray-300 bg-white text-[11px] font-bold text-gray-600 hover:border-[#FF6347] cursor-pointer"
              >
                Upload Local File (.txt, .md, .csv)
              </button>
              <input
                ref={extractFileRef}
                type="file"
                accept=".txt,.md,.csv,text/plain"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = () => {
                    if (typeof reader.result === "string") {
                      setExtractText((prev) => (prev ? `${prev}\n${reader.result}` : (reader.result as string)));
                    }
                  };
                  reader.readAsText(file);
                  setShowExtractAttach(false);
                }}
                className="hidden"
              />
            </div>
          )}
          <div className="pt-2 border-t border-gray-100 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setShowExtractAttach((p) => !p)}
              title="Attach local file or URL"
              className="w-7 h-7 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 flex items-center justify-center cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setIsExtractMode(false);
                  setShowExtractAttach(false);
                }}
                className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              {extractText.trim() ? (
                <button
                  type="button"
                  onClick={() => {
                    const lines = extractText
                      .split(/\r?\n/)
                      .map((l) => l.replace(/^[-*\d.)\s]+/, "").trim())
                      .filter(Boolean);
                    lines.forEach((line) => {
                      addTask({
                        title: line,
                        completed: false,
                        priority: "P2",
                        dueDate,
                        dueTime,
                        reminder,
                        repeat: "None",
                        labels: [],
                        projectId,
                      });
                    });
                    setExtractText("");
                    setIsExtractMode(false);
                    setShowTaskComposer(false);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-[#FF6347] hover:bg-[#e55338] text-white text-xs font-bold cursor-pointer"
                >
                  Extract
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleVoiceRecord}
                  className="w-7 h-7 rounded-lg bg-[#FF6347] text-white flex items-center justify-center cursor-pointer"
                >
                  <Mic className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {showTaskComposer && !isExtractMode && activeView !== "labels" && activeView !== "upcoming" && !addingSectionId && (
        <form onSubmit={handleSaveTask} className="m-3 p-2 rounded-2xl border border-gray-200 bg-white shadow-sm space-y-2 relative">
          {/* Single-line Image 2 Bar: [+] [Input...] [X] [Mic/Add] */}
          <div className="flex items-center gap-1.5 relative" data-task-dropdown>
            <button
              type="button"
              onClick={() => setIsMoreTaskOptsOpen((p) => !p)}
              title="Task options"
              className="w-7 h-7 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 flex items-center justify-center shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>

            {isMoreTaskOptsOpen && (
              <div className="absolute left-0 top-full mt-1.5 w-48 bg-white rounded-xl shadow-xl border border-gray-200 py-1 z-50 text-xs font-semibold text-gray-700">
                <button type="button" onClick={() => { setIsExtractMode(true); setIsMoreTaskOptsOpen(false); }} className="w-full text-left px-3 py-1.5 hover:bg-[#fff1ee] text-[#FF6347] font-bold border-b border-gray-100 cursor-pointer">Extract tasks...</button>
                <button type="button" onClick={() => { setShowDescField((p) => !p); setIsMoreTaskOptsOpen(false); }} className="w-full text-left px-3 py-1.5 hover:bg-gray-50 cursor-pointer">Description</button>
                <button type="button" onClick={() => { setShowDateField((p) => !p); setIsMoreTaskOptsOpen(false); }} className="w-full text-left px-3 py-1.5 hover:bg-gray-50 cursor-pointer">Date &amp; Time</button>
                <button type="button" onClick={() => { fileInputRef.current?.click(); setIsMoreTaskOptsOpen(false); }} className="w-full text-left px-3 py-1.5 hover:bg-gray-50 cursor-pointer">Attachment</button>
                <button type="button" onClick={() => { setShowPriorityField((p) => !p); setIsMoreTaskOptsOpen(false); }} className="w-full text-left px-3 py-1.5 hover:bg-gray-50 cursor-pointer">Priority</button>
                <button type="button" onClick={() => { setShowReminderField((p) => !p); setIsMoreTaskOptsOpen(false); }} className="w-full text-left px-3 py-1.5 hover:bg-gray-50 cursor-pointer">Reminders &amp; Repeat</button>
                <button type="button" onClick={() => { setShowLabelsField((p) => !p); setIsMoreTaskOptsOpen(false); }} className="w-full text-left px-3 py-1.5 hover:bg-gray-50 cursor-pointer">Labels</button>
                <button type="button" onClick={() => { setShowDeadlineField((p) => !p); setIsMoreTaskOptsOpen(false); }} className="w-full text-left px-3 py-1.5 hover:bg-gray-50 cursor-pointer">Deadline</button>
                <button type="button" onClick={() => { setShowLocationField((p) => !p); setIsMoreTaskOptsOpen(false); }} className="w-full text-left px-3 py-1.5 hover:bg-gray-50 cursor-pointer">Location</button>
                  <button type="button" onClick={() => { setIsFavorite((p) => !p); setIsMoreTaskOptsOpen(false); }} className={`w-full text-left px-3 py-1.5 hover:bg-amber-50 font-bold cursor-pointer ${isFavorite ? "text-amber-600" : "text-gray-700"}`}>{isFavorite ? "★ Favourited" : "☆ Add Favourite"}</button>
              </div>
            )}

            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Learn 5 local phrases daily at 8pm"
              className="flex-1 min-w-0 text-xs font-semibold text-gray-900 placeholder:text-gray-400 focus:outline-none px-1"
            />

            <button
              type="button"
              onClick={() => {
                setShowTaskComposer(false);
                setEditingTaskId(null);
                setIsMoreTaskOptsOpen(false);
              }}
              title="Close"
              className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-700 shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {title.trim() ? (
              <button
                type="submit"
                className="px-2.5 py-1.5 rounded-lg bg-[#FF6347] hover:bg-[#e55338] text-white text-xs font-bold shrink-0 cursor-pointer"
              >
                {editingTaskId ? "Save" : "Add"}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleVoiceRecord}
                title="Voice add task"
                className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 cursor-pointer ${
                  isListening ? "bg-red-600 text-white animate-pulse" : "bg-[#FF6347] text-white"
                }`}
              >
                {isListening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
              </button>
            )}
          </div>

          <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageSelect} className="hidden" />

          {showDescField && (
            <div className="flex items-center gap-1">
              <input type="text" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Description..." className="flex-1 px-2.5 py-1 rounded-lg border border-gray-200 text-[11px]" />
              <button type="button" onClick={() => setShowDescField(false)} className="p-1 text-gray-400 hover:text-gray-700 cursor-pointer"><X className="w-3.5 h-3.5" /></button>
            </div>
          )}
          {showDateField && (
            <div className="flex items-center gap-1">
              <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="flex-1 px-2 py-1 rounded-lg border border-gray-200 text-[10px] font-bold" />
              <input type="time" value={dueTime} onChange={(e) => setDueTime(e.target.value)} className="w-24 px-2 py-1 rounded-lg border border-gray-200 text-[10px] font-bold" />
              <button type="button" onClick={() => setShowDateField(false)} className="p-1 text-gray-400 hover:text-gray-700 cursor-pointer"><X className="w-3.5 h-3.5" /></button>
            </div>
          )}
          {showPriorityField && (
            <div className="flex items-center gap-1">
              <select value={priority} onChange={(e) => setPriority(e.target.value as TaskPriority)} className="flex-1 px-2 py-1 rounded-lg border border-gray-200 text-[10px] font-bold">
                <option value="P1">P1 High</option>
                <option value="P2">P2 Medium</option>
                <option value="P3">P3 Low</option>
              </select>
              <button type="button" onClick={() => setShowPriorityField(false)} className="p-1 text-gray-400 hover:text-gray-700 cursor-pointer"><X className="w-3.5 h-3.5" /></button>
            </div>
          )}
          {showReminderField && (
            <div className="flex items-center gap-1">
              <select value={reminder} onChange={(e) => setReminder(e.target.value)} className="flex-1 px-2 py-1 rounded-lg border border-gray-200 text-[10px] font-bold">
                <option value="At time">At time</option>
                <option value="10 mins before">10m before</option>
                <option value="30 mins before">30m before</option>
                <option value="1 hour before">1h before</option>
              </select>
              <select value={repeat} onChange={(e) => setRepeat(e.target.value as RepeatRule)} className="flex-1 px-2 py-1 rounded-lg border border-gray-200 text-[10px] font-bold">
                <option value="None">No Repeat</option>
                <option value="Daily">Daily</option>
                <option value="Weekdays">Mon · </option>
                <option value="Weekly">Weekly Days</option>
              </select>
              <button type="button" onClick={() => setShowReminderField(false)} className="p-1 text-gray-400 hover:text-gray-700 cursor-pointer"><X className="w-3.5 h-3.5" /></button>
            </div>
          )}
          {showLabelsField && (
            <div className="space-y-1.5">
              <div className="flex items-center gap-1">
                <div className="flex-1 flex items-center gap-1 overflow-x-auto no-scrollbar">
                  {customLabels.map((lbl) => (
                    <button
                      key={lbl}
                      type="button"
                      onClick={() => setSelectedLabels((prev) => prev.includes(lbl) ? prev.filter((x) => x !== lbl) : [...prev, lbl])}
                      className={`px-2 py-0.5 rounded-full text-[9px] font-bold shrink-0 cursor-pointer ${selectedLabels.includes(lbl) ? "bg-[#FF6347] text-white" : "bg-gray-100 text-gray-600"}`}
                    >
                      #{lbl}
                    </button>
                  ))}
                </div>
                <button type="button" onClick={() => setShowLabelsField(false)} className="p-1 text-gray-400 hover:text-gray-700 shrink-0 cursor-pointer"><X className="w-3.5 h-3.5" /></button>
              </div>
              <div className="flex items-center gap-1">
                <input
                  type="text"
                  value={newLabelInput}
                  onChange={(e) => setNewLabelInput(e.target.value)}
                  placeholder="Create custom label..."
                  className="flex-1 px-2 py-1 rounded-lg border border-gray-200 text-[10px]"
                />
                <button
                  type="button"
                  onClick={() => {
                    const clean = newLabelInput.trim().replace(/^#/, "");
                    if (!clean) return;
                    if (!customLabels.includes(clean)) setCustomLabels((prev) => [...prev, clean]);
                    if (!selectedLabels.includes(clean)) setSelectedLabels((prev) => [...prev, clean]);
                    setNewLabelInput("");
                  }}
                  className="px-2.5 py-1 rounded-lg bg-[#FF6347] text-white text-[10px] font-bold cursor-pointer"
                >
                  + Label
                </button>
              </div>
            </div>
          )}
          {showDeadlineField && (
            <div className="flex items-center gap-1">
              <input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} className="flex-1 px-2 py-1 rounded-lg border border-gray-200 text-[10px] font-bold" />
              <button type="button" onClick={() => setShowDeadlineField(false)} className="p-1 text-gray-400 hover:text-gray-700 cursor-pointer"><X className="w-3.5 h-3.5" /></button>
            </div>
          )}
          {showLocationField && (
            <div className="flex items-center gap-1">
              <input type="text" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Location (e.g. Chennai Office)..." className="flex-1 px-2.5 py-1 rounded-lg border border-gray-200 text-[11px]" />
              <button type="button" onClick={() => setShowLocationField(false)} className="p-1 text-gray-400 hover:text-gray-700 cursor-pointer"><X className="w-3.5 h-3.5" /></button>
            </div>
          )}
        </form>
      )}
      {/* Clean Task & View List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {/* UPCOMING VIEW (Image 1) */}
        {activeView === "upcoming" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-gray-900">Upcoming</h3>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setUpcomingWeekOffset((w) => w - 7)}
                  className="px-1.5 py-0.5 rounded border border-gray-200 text-xs font-bold text-gray-600 hover:border-[#FF6347] cursor-pointer"
                >
                  &lt;
                </button>
                <button
                  type="button"
                  onClick={() => setUpcomingWeekOffset(0)}
                  className="px-2 py-0.5 rounded border border-gray-200 text-[10px] font-bold text-[#FF6347] hover:bg-[#fff1ee] cursor-pointer"
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={() => setUpcomingWeekOffset((w) => w + 7)}
                  className="px-1.5 py-0.5 rounded border border-gray-200 text-xs font-bold text-gray-600 hover:border-[#FF6347] cursor-pointer"
                >
                  &gt;
                </button>
              </div>
            </div>
            {/* 7-day strip */}
            <div className="grid grid-cols-7 gap-1 text-center pb-2 border-b border-gray-100">
              {Array.from({ length: 7 }).map((_, idx) => {
                const d = new Date(Date.now() + (upcomingWeekOffset + idx) * 86400000);
                const dayName = d.toLocaleDateString("en-US", { weekday: "short" });
                const dayNum = d.getDate();
                const isToday = d.toISOString().slice(0, 10) === todayStr;
                return (
                  <div key={idx} className="space-y-0.5">
                    <p className="text-[9px] text-gray-400 font-bold">{dayName}</p>
                    <p
                      className={`text-[11px] font-black mx-auto w-6 h-6 rounded-md flex items-center justify-center ${
                        isToday ? "bg-[#FF6347] text-white" : "text-gray-700"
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
              const d = new Date(Date.now() + (upcomingWeekOffset + idx) * 86400000);
              const dateKey = d.toISOString().slice(0, 10);
              const label =
                dateKey === todayStr
                  ? "Today"
                  : dateKey === tomorrowDate
                  ? "Tomorrow"
                  : d.toLocaleDateString("en-US", { weekday: "long" });
              const dayTasks = tasks.filter((t) => t.dueDate === dateKey);

              return (
                <div key={dateKey} className="space-y-1.5 pt-1 border-b border-gray-100 pb-2">
                  <p className="text-xs font-black text-gray-800">
                    {d.getDate()} {d.toLocaleDateString("en-US", { month: "short" })}  · {label}
                  </p>
                  {dayTasks.map((t) => (
                    <div key={t.id} className="flex items-center justify-between text-xs py-1">
                      <span className="font-semibold text-gray-800 truncate">{t.title}</span>
                      <span className="text-[10px] text-gray-400 shrink-0">{t.dueTime}</span>
                    </div>
                  ))}
                  {upcomingAddingDate === dateKey ? (
                    <div className="space-y-2">
                    <form
                      onSubmit={(e) => {
                        handleSaveTask(e);
                        setUpcomingAddingDate(null);
                      }}
                      className="p-2 rounded-2xl border border-gray-200 bg-white shadow-sm flex items-center gap-1.5 relative"
                    >
                      <button
                        type="button"
                        onClick={() => setIsMoreTaskOptsOpen((p) => !p)}
                        className="w-7 h-7 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 flex items-center justify-center shrink-0 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                      {isMoreTaskOptsOpen && (
                        <div className="absolute left-0 top-full mt-1.5 w-48 bg-white rounded-xl shadow-xl border border-gray-200 py-1 z-50 text-xs font-semibold text-gray-700">
                          <button type="button" onClick={() => { setShowDescField((p) => !p); setIsMoreTaskOptsOpen(false); }} className="w-full text-left px-3 py-1.5 hover:bg-gray-50 cursor-pointer">Description</button>
                          <button type="button" onClick={() => { setShowDateField((p) => !p); setIsMoreTaskOptsOpen(false); }} className="w-full text-left px-3 py-1.5 hover:bg-gray-50 cursor-pointer">Date &amp; Time</button>
                          <button type="button" onClick={() => { fileInputRef.current?.click(); setIsMoreTaskOptsOpen(false); }} className="w-full text-left px-3 py-1.5 hover:bg-gray-50 cursor-pointer">Attachment</button>
                          <button type="button" onClick={() => { setShowPriorityField((p) => !p); setIsMoreTaskOptsOpen(false); }} className="w-full text-left px-3 py-1.5 hover:bg-gray-50 cursor-pointer">Priority</button>
                          <button type="button" onClick={() => { setShowReminderField((p) => !p); setIsMoreTaskOptsOpen(false); }} className="w-full text-left px-3 py-1.5 hover:bg-gray-50 cursor-pointer">Reminders &amp; Repeat</button>
                          <button type="button" onClick={() => { setShowLabelsField((p) => !p); setIsMoreTaskOptsOpen(false); }} className="w-full text-left px-3 py-1.5 hover:bg-gray-50 cursor-pointer">Labels</button>
                          <button type="button" onClick={() => { setShowDeadlineField((p) => !p); setIsMoreTaskOptsOpen(false); }} className="w-full text-left px-3 py-1.5 hover:bg-gray-50 cursor-pointer">Deadline</button>
                          <button type="button" onClick={() => { setShowLocationField((p) => !p); setIsMoreTaskOptsOpen(false); }} className="w-full text-left px-3 py-1.5 hover:bg-gray-50 cursor-pointer">Location</button>
                        </div>
                      )}
                      <input
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder={`Add task for ${d.getDate()} ${d.toLocaleDateString("en-US", { month: "short" })}...`}
                        className="flex-1 min-w-0 text-xs font-semibold text-gray-900 placeholder:text-gray-400 focus:outline-none px-1"
                        autoFocus
                      />
                      <button
                        type="button"
                        onClick={() => setUpcomingAddingDate(null)}
                        className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-700 cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                      {title.trim() ? (
                        <button type="submit" className="px-2.5 py-1.5 rounded-lg bg-[#FF6347] text-white text-xs font-bold cursor-pointer">
                          Add
                        </button>
                      ) : (
                        <button type="button" onClick={handleVoiceRecord} className="w-7 h-7 rounded-lg bg-[#FF6347] text-white flex items-center justify-center cursor-pointer">
                          <Mic className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </form>
                      {showDescField && (
                        <div className="flex items-center gap-1">
                          <input type="text" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Description..." className="flex-1 px-2.5 py-1 rounded-lg border border-gray-200 text-[11px]" />
                          <button type="button" onClick={() => setShowDescField(false)} className="p-1 text-gray-400 hover:text-gray-700 cursor-pointer"><X className="w-3.5 h-3.5" /></button>
                        </div>
                      )}
                      {showDateField && (
                        <div className="flex items-center gap-1">
                          <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="flex-1 px-2 py-1 rounded-lg border border-gray-200 text-[10px] font-bold" />
                          <input type="time" value={dueTime} onChange={(e) => setDueTime(e.target.value)} className="w-24 px-2 py-1 rounded-lg border border-gray-200 text-[10px] font-bold" />
                          <button type="button" onClick={() => setShowDateField(false)} className="p-1 text-gray-400 hover:text-gray-700 cursor-pointer"><X className="w-3.5 h-3.5" /></button>
                        </div>
                      )}
                      {showPriorityField && (
                        <div className="flex items-center gap-1">
                          <select value={priority} onChange={(e) => setPriority(e.target.value as TaskPriority)} className="flex-1 px-2 py-1 rounded-lg border border-gray-200 text-[10px] font-bold">
                            <option value="P1">P1 High</option>
                            <option value="P2">P2 Medium</option>
                            <option value="P3">P3 Low</option>
                          </select>
                          <button type="button" onClick={() => setShowPriorityField(false)} className="p-1 text-gray-400 hover:text-gray-700 cursor-pointer"><X className="w-3.5 h-3.5" /></button>
                        </div>
                      )}
                      {showReminderField && (
                        <div className="flex items-center gap-1">
                          <select value={reminder} onChange={(e) => setReminder(e.target.value)} className="flex-1 px-2 py-1 rounded-lg border border-gray-200 text-[10px] font-bold">
                            <option value="At time">At time</option>
                            <option value="10 mins before">10m before</option>
                            <option value="30 mins before">30m before</option>
                            <option value="1 hour before">1h before</option>
                          </select>
                          <select value={repeat} onChange={(e) => setRepeat(e.target.value as RepeatRule)} className="flex-1 px-2 py-1 rounded-lg border border-gray-200 text-[10px] font-bold">
                            <option value="None">No Repeat</option>
                            <option value="Daily">Daily</option>
                            <option value="Weekdays">Mon-Fri</option>
                            <option value="Weekly">Weekly Days</option>
                          </select>
                          <button type="button" onClick={() => setShowReminderField(false)} className="p-1 text-gray-400 hover:text-gray-700 cursor-pointer"><X className="w-3.5 h-3.5" /></button>
                        </div>
                      )}
                      {showLabelsField && (
                        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
                          {customLabels.map((lbl) => (
                            <button key={lbl} type="button" onClick={() => setSelectedLabels((prev) => prev.includes(lbl) ? prev.filter((x) => x !== lbl) : [...prev, lbl])} className={`px-2 py-0.5 rounded-full text-[9px] font-bold shrink-0 cursor-pointer ${selectedLabels.includes(lbl) ? "bg-[#FF6347] text-white" : "bg-gray-100 text-gray-600"}`}>
                              #{lbl}
                            </button>
                          ))}
                          <button type="button" onClick={() => setShowLabelsField(false)} className="p-1 text-gray-400 hover:text-gray-700 shrink-0 cursor-pointer"><X className="w-3.5 h-3.5" /></button>
                        </div>
                      )}
                      {showDeadlineField && (
                        <div className="flex items-center gap-1">
                          <input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} className="flex-1 px-2 py-1 rounded-lg border border-gray-200 text-[10px] font-bold" />
                          <button type="button" onClick={() => setShowDeadlineField(false)} className="p-1 text-gray-400 hover:text-gray-700 cursor-pointer"><X className="w-3.5 h-3.5" /></button>
                        </div>
                      )}
                      {showLocationField && (
                        <div className="flex items-center gap-1">
                          <input type="text" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Location..." className="flex-1 px-2.5 py-1 rounded-lg border border-gray-200 text-[11px]" />
                          <button type="button" onClick={() => setShowLocationField(false)} className="p-1 text-gray-400 hover:text-gray-700 cursor-pointer"><X className="w-3.5 h-3.5" /></button>
                        </div>
                      )}
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setDueDate(dateKey);
                        setUpcomingAddingDate(dateKey);
                      }}
                      className="text-[11px] font-bold text-[#FF6347] flex items-center gap-1 cursor-pointer hover:underline"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Add task</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}

                  {/* FILTERS PAGE ONLY */}
          {activeView === "filters" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-black text-gray-900">Filters</h3>
                <button
                  type="button"
                  onClick={() => setActiveView("all")}
                  className="text-[11px] font-bold text-[#FF6347] cursor-pointer"
                >
                  Back
                </button>
              </div>
              <div className="space-y-2">
                <p className="text-[10px] font-black uppercase text-gray-400">Priority</p>
                <div className="flex flex-wrap gap-1.5">
                  {(["ALL", "P1", "P2", "P3"] as const).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setFilterPriority(p)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                        filterPriority === p ? "bg-[#FF6347] text-white" : "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {p === "ALL" ? "All" : p}
                    </button>
                  ))}
                </div>
                <p className="text-[10px] font-black uppercase text-gray-400 pt-1">Project / List</p>
                <select
                  value={activeProjectId}
                  onChange={(e) => setActiveProjectId(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-gray-200 text-xs font-semibold bg-white"
                >
                  <option value="all">All Projects</option>
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      # {p.name}
                    </option>
                  ))}
                </select>
                <p className="text-[10px] font-black uppercase text-gray-400 pt-1">Date</p>
                <div className="flex gap-1.5">
                  {(["ALL", "TODAY"] as const).map((dm) => (
                    <button
                      key={dm}
                      type="button"
                      onClick={() => setFilterDateMode(dm)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                        filterDateMode === dm ? "bg-[#FF6347] text-white" : "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {dm === "ALL" ? "All Dates" : "Today"}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-1.5 pt-2 border-t border-gray-100">
                {activeLabelFilter && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedLabels([activeLabelFilter]);
                      setShowLabelsField(false);
                      setShowTaskComposer(true);
                    }}
                    className="w-full py-1.5 rounded-xl bg-[#fff1ee] border border-dashed border-[#FF6347] text-[#FF6347] text-xs font-bold flex items-center justify-center gap-1 cursor-pointer mb-2"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add task to #{activeLabelFilter}</span>
                  </button>
                )}
                {tasks
                  .filter((t) => (activeProjectId === "all" ? true : t.projectId === activeProjectId))
                  .filter((t) => (filterPriority === "ALL" ? true : t.priority === filterPriority))
                  .filter((t) => (filterDateMode === "TODAY" ? t.dueDate === todayStr : true))
                  .map((t) => (
                    <div key={t.id} className="p-2.5 rounded-xl bg-gray-50 border border-gray-200 text-xs flex items-center justify-between">
                      <span className="font-bold text-gray-800 truncate">{t.title}</span>
                      <span className="text-[10px] font-bold text-[#FF6347] shrink-0">{t.priority}  · {t.dueDate}</span>
                    </div>
                  ))}
              </div>
            </div>
          )}

                    {/* LABELS PAGE ONLY */}
          {activeView === "labels" && (
            <div className="space-y-3">
              {activeLabelFilter ? (
                <>
                  <button
                    type="button"
                    onClick={() => setActiveLabelFilter(null)}
                    className="text-[11px] font-bold text-gray-500 hover:text-[#FF6347] cursor-pointer"
                  >
                    Labels /
                  </button>
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-black text-gray-900 flex items-center gap-1.5">
                      <Tag className="w-4 h-4 text-[#FF6347]" />
                      <span>{activeLabelFilter}</span>
                    </h3>
                  </div>
                  <div className="space-y-1.5">
                    {tasks
                      .filter((t) => t.labels.includes(activeLabelFilter))
                      .map((t) => (
                        <div key={t.id} className="p-2.5 rounded-xl bg-gray-50 border border-gray-200 text-xs flex items-center justify-between">
                          <span className="font-bold text-gray-800 truncate">{t.title}</span>
                          <span className="text-[10px] text-gray-500 shrink-0">{t.dueDate}</span>
                        </div>
                      ))}
                  </div>
                  {!showTaskComposer ? (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedLabels([activeLabelFilter]);
                        setShowLabelsField(false);
                        setShowTaskComposer(true);
                      }}
                      className="w-full py-1.5 rounded-xl bg-[#fff1ee] border border-dashed border-[#FF6347] text-[#FF6347] text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add task to #{activeLabelFilter}</span>
                    </button>
                  ) : (
                    <div className="space-y-2">
                      <form onSubmit={handleSaveTask} className="p-2 rounded-2xl border border-gray-200 bg-white shadow-sm flex items-center gap-1.5 relative">
                      <button
                        type="button"
                        onClick={() => setIsMoreTaskOptsOpen((p) => !p)}
                        title="Task options"
                        className="w-7 h-7 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 flex items-center justify-center shrink-0 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                      {isMoreTaskOptsOpen && (
                        <div className="absolute left-0 top-full mt-1.5 w-48 bg-white rounded-xl shadow-xl border border-gray-200 py-1 z-50 text-xs font-semibold text-gray-700">
                          <button type="button" onClick={() => { setShowDescField((p) => !p); setIsMoreTaskOptsOpen(false); }} className="w-full text-left px-3 py-1.5 hover:bg-gray-50 cursor-pointer">Description</button>
                          <button type="button" onClick={() => { setShowDateField((p) => !p); setIsMoreTaskOptsOpen(false); }} className="w-full text-left px-3 py-1.5 hover:bg-gray-50 cursor-pointer">Date &amp; Time</button>
                          <button type="button" onClick={() => { fileInputRef.current?.click(); setIsMoreTaskOptsOpen(false); }} className="w-full text-left px-3 py-1.5 hover:bg-gray-50 cursor-pointer">Attachment</button>
                          <button type="button" onClick={() => { setShowPriorityField((p) => !p); setIsMoreTaskOptsOpen(false); }} className="w-full text-left px-3 py-1.5 hover:bg-gray-50 cursor-pointer">Priority</button>
                          <button type="button" onClick={() => { setShowReminderField((p) => !p); setIsMoreTaskOptsOpen(false); }} className="w-full text-left px-3 py-1.5 hover:bg-gray-50 cursor-pointer">Reminders &amp; Repeat</button>
                          <button type="button" onClick={() => { setShowDeadlineField((p) => !p); setIsMoreTaskOptsOpen(false); }} className="w-full text-left px-3 py-1.5 hover:bg-gray-50 cursor-pointer">Deadline</button>
                          <button type="button" onClick={() => { setShowLocationField((p) => !p); setIsMoreTaskOptsOpen(false); }} className="w-full text-left px-3 py-1.5 hover:bg-gray-50 cursor-pointer">Location</button>
                        </div>
                      )}
                      <input
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder={`Add task to #${activeLabelFilter}...`}
                        className="flex-1 min-w-0 text-xs font-semibold text-gray-900 placeholder:text-gray-400 focus:outline-none px-1.5"
                        autoFocus
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setShowTaskComposer(false);
                          setTitle("");
                        }}
                        className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-700 cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                      {title.trim() ? (
                        <button
                          type="submit"
                          className="px-2.5 py-1.5 rounded-lg bg-[#FF6347] hover:bg-[#e55338] text-white text-xs font-bold cursor-pointer"
                        >
                          Add
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={handleVoiceRecord}
                          className="w-7 h-7 rounded-lg bg-[#FF6347] text-white flex items-center justify-center cursor-pointer"
                        >
                          <Mic className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </form>
                      {showDescField && (
                        <div className="flex items-center gap-1">
                          <input type="text" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Description..." className="flex-1 px-2.5 py-1 rounded-lg border border-gray-200 text-[11px]" />
                          <button type="button" onClick={() => setShowDescField(false)} className="p-1 text-gray-400 hover:text-gray-700 cursor-pointer"><X className="w-3.5 h-3.5" /></button>
                        </div>
                      )}
                      {showDateField && (
                        <div className="flex items-center gap-1">
                          <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="flex-1 px-2 py-1 rounded-lg border border-gray-200 text-[10px] font-bold" />
                          <input type="time" value={dueTime} onChange={(e) => setDueTime(e.target.value)} className="w-24 px-2 py-1 rounded-lg border border-gray-200 text-[10px] font-bold" />
                          <button type="button" onClick={() => setShowDateField(false)} className="p-1 text-gray-400 hover:text-gray-700 cursor-pointer"><X className="w-3.5 h-3.5" /></button>
                        </div>
                      )}
                      {showPriorityField && (
                        <div className="flex items-center gap-1">
                          <select value={priority} onChange={(e) => setPriority(e.target.value as TaskPriority)} className="flex-1 px-2 py-1 rounded-lg border border-gray-200 text-[10px] font-bold">
                            <option value="P1">P1 High</option>
                            <option value="P2">P2 Medium</option>
                            <option value="P3">P3 Low</option>
                          </select>
                          <button type="button" onClick={() => setShowPriorityField(false)} className="p-1 text-gray-400 hover:text-gray-700 cursor-pointer"><X className="w-3.5 h-3.5" /></button>
                        </div>
                      )}
                      {showReminderField && (
                        <div className="flex items-center gap-1">
                          <select value={reminder} onChange={(e) => setReminder(e.target.value)} className="flex-1 px-2 py-1 rounded-lg border border-gray-200 text-[10px] font-bold">
                            <option value="At time">At time</option>
                            <option value="10 mins before">10m before</option>
                            <option value="30 mins before">30m before</option>
                            <option value="1 hour before">1h before</option>
                          </select>
                          <select value={repeat} onChange={(e) => setRepeat(e.target.value as RepeatRule)} className="flex-1 px-2 py-1 rounded-lg border border-gray-200 text-[10px] font-bold">
                            <option value="None">No Repeat</option>
                            <option value="Daily">Daily</option>
                            <option value="Weekdays">Mon-Fri</option>
                            <option value="Weekly">Weekly Days</option>
                          </select>
                          <button type="button" onClick={() => setShowReminderField(false)} className="p-1 text-gray-400 hover:text-gray-700 cursor-pointer"><X className="w-3.5 h-3.5" /></button>
                        </div>
                      )}
                      {showDeadlineField && (
                        <div className="flex items-center gap-1">
                          <input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} className="flex-1 px-2 py-1 rounded-lg border border-gray-200 text-[10px] font-bold" />
                          <button type="button" onClick={() => setShowDeadlineField(false)} className="p-1 text-gray-400 hover:text-gray-700 cursor-pointer"><X className="w-3.5 h-3.5" /></button>
                        </div>
                      )}
                      {showLocationField && (
                        <div className="flex items-center gap-1">
                          <input type="text" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Location (e.g. Chennai Office)..." className="flex-1 px-2.5 py-1 rounded-lg border border-gray-200 text-[11px]" />
                          <button type="button" onClick={() => setShowLocationField(false)} className="p-1 text-gray-400 hover:text-gray-700 cursor-pointer"><X className="w-3.5 h-3.5" /></button>
                        </div>
                      )}
                    </div>
                  )}
                </>
              ) : (
                <>
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-black text-gray-900">Labels</h3>
                    <button
                      type="button"
                      onClick={() => setActiveView("all")}
                      className="text-[11px] font-bold text-[#FF6347] cursor-pointer"
                    >
                      Back
                    </button>
                  </div>
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={newLabelInput}
                      onChange={(e) => setNewLabelInput(e.target.value)}
                      placeholder="Create new label..."
                      className="flex-1 px-2.5 py-1.5 rounded-lg border border-gray-200 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const clean = newLabelInput.trim().replace(/^#/, "");
                        if (!clean) return;
                        if (!customLabels.includes(clean)) setCustomLabels((prev) => [...prev, clean]);
                        setActiveLabelFilter(clean);
                        setNewLabelInput("");
                      }}
                      className="px-3 py-1.5 rounded-lg bg-[#FF6347] text-white text-xs font-bold cursor-pointer"
                    >
                      + Add
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {customLabels.map((lbl) => (
                      <button
                        key={lbl}
                        type="button"
                        onClick={() => setActiveLabelFilter(lbl)}
                        className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-gray-100 text-gray-700 hover:bg-[#fff1ee] hover:text-[#FF6347] cursor-pointer"
                      >
                        #{lbl}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}

          {/* REPORTING VIEW (Image 2: 5 top filter buttons + activity list) */}
          {activeView === "reporting" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-black text-gray-900">
                  Reporting: {reportingTab === "Completed tasks" ? "My completed tasks" : reportingTab}
                </h3>
                <button
                  type="button"
                  onClick={() => setActiveView("all")}
                  className="text-[11px] font-bold text-[#FF6347] cursor-pointer"
                >
                  Back
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5 pb-2 border-b border-gray-100">
                {["All workspaces", "All projects", "Everyone", "Completed tasks", "Any date"].map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setReportingTab(tab)}
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold cursor-pointer border ${
                      reportingTab === tab
                        ? "bg-[#fff1ee] border-[#FF6347] text-[#FF6347]"
                        : "bg-white border-gray-200 text-gray-600 hover:border-gray-300"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
              <div className="divide-y divide-gray-100">
                {(reportingTab === "Completed tasks"
                  ? tasks.filter((t) => t.completed)
                  : tasks
                ).map((t) => (
                  <div key={t.id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-[10px] font-black shrink-0">
                         · </span>
                      <span className="text-gray-600 shrink-0">
                        {t.completed ? "You completed" : "Active"}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-gray-100 text-gray-800 font-semibold truncate">
                        {t.title}
                      </span>
                    </div>
                    <span className="text-[10px] text-gray-400 shrink-0">{t.dueDate}</span>
                  </div>
                ))}
                {reportingTab === "Completed tasks" && tasks.filter((t) => t.completed).length === 0 && (
                  <p className="py-6 text-center text-xs text-gray-400">
                    No completed tasks yet.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* MY WORK LIST PAGE (e.g. # ll + Add project + nested sub-projects) */}
          {activeView === "list" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                <h3 className="text-sm font-black text-gray-900"># {selectedWorkspace}</h3>
                <button
                  type="button"
                  onClick={() => {
                    setNewPlanName("");
                    setNewPlanDesc("");
                    setParentPlan("No Parent");
                    setIsProjectModalOpen(true);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-[#FF6347] hover:bg-[#e55338] text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add project</span>
                </button>
              </div>

              {(() => {
                const listProjects = projects.filter((p) => p.workspace === selectedWorkspace);
                const topLevel = listProjects.filter((p) => !p.parentId);
                if (listProjects.length === 0) {
                  return (
                    <p className="text-xs text-gray-400 py-4 text-center">
                      No projects in {selectedWorkspace} yet. Click + Add project.
                    </p>
                  );
                }
                return (
                  <div className="space-y-1">
                    {topLevel.map((p) => {
                      const subProjects = listProjects.filter((sp) => sp.parentId === p.id);
                      const pCount = tasks.filter((t) => t.projectId === p.id).length;
                      return (
                        <div key={p.id} className="space-y-1">
                          <button
                            type="button"
                            onClick={() => {
                              setActiveProjectId(p.id);
                              setProjectId(p.id);
                              setActiveView("all");
                            }}
                            className="w-full text-left px-2.5 py-2 rounded-xl hover:bg-[#fff1ee] text-xs font-bold text-gray-800 hover:text-[#FF6347] flex items-center justify-between cursor-pointer"
                          >
                            <span># {p.name}</span>
                            {pCount > 0 && <span className="text-[10px] text-gray-400">{pCount}</span>}
                          </button>
                          {subProjects.map((sp) => {
                            const spCount = tasks.filter((t) => t.projectId === sp.id).length;
                            return (
                              <button
                                key={sp.id}
                                type="button"
                                onClick={() => {
                                  setActiveProjectId(sp.id);
                                  setProjectId(sp.id);
                                  setActiveView("all");
                                }}
                                className="w-full text-left pl-6 pr-2.5 py-1.5 rounded-xl hover:bg-[#fff1ee] text-xs font-semibold text-gray-600 hover:text-[#FF6347] flex items-center justify-between cursor-pointer"
                              >
                                <span># {sp.name}</span>
                                {spCount > 0 && <span className="text-[10px] text-gray-400">{spCount}</span>}
                              </button>
                            );
                          })}
                        </div>
                      );
                    })}
                  </div>
                );
              })()}
            </div>
          )}

          {/* 360px TASK DETAIL VIEW (Image 2 style: Sub-tasks, Comments, Copy, Duplicate, Collaborate, Delete) */}
          {selectedTaskId && (() => {
            const detailTask = tasks.find((tk) => tk.id === selectedTaskId);
            if (!detailTask) return null;
            const subtasks = detailTask.subtasks || [];
            const comments = detailTask.comments || [];
            const collaborators = detailTask.collaborators || [];
            return (
              <div className="p-3 rounded-2xl border border-gray-200 bg-white shadow-sm space-y-3">
                <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                  <button
                    type="button"
                    onClick={() => setSelectedTaskId(null)}
                    className="text-xs font-bold text-gray-600 hover:text-[#FF6347] cursor-pointer"
                  >
                    ← Back
                  </button>
                  <div className="flex items-center gap-1.5 text-[10px] font-bold">
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(detailTask.title);
                        setCopiedNotice(true);
                        setTimeout(() => setCopiedNotice(false), 1500);
                      }}
                      className="px-2 py-1 rounded bg-gray-100 hover:bg-gray-200 text-gray-700 cursor-pointer"
                    >
                      {copiedNotice ? "Copied" : "Copy"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        addTask({
                          ...detailTask,
                          title: `${detailTask.title} (Copy)`,
                          completed: false,
                        });
                      }}
                      className="px-2 py-1 rounded bg-gray-100 hover:bg-gray-200 text-gray-700 cursor-pointer"
                    >
                      Duplicate
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowCollabInput((p) => !p)}
                      className="px-2 py-1 rounded bg-blue-50 hover:bg-blue-100 text-[#004aad] cursor-pointer"
                    >
                      Collaborate
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        deleteTask(detailTask.id);
                        setSelectedTaskId(null);
                      }}
                      className="px-2 py-1 rounded bg-red-50 hover:bg-red-100 text-red-600 cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>

                {showCollabInput && (
                  <div className="flex items-center gap-1.5">
                    <input
                      type="email"
                      value={collabEmailInput}
                      onChange={(e) => setCollabEmailInput(e.target.value)}
                      placeholder="Invite email (e.g. name@bnxmail.com)"
                      className="flex-1 px-2.5 py-1 rounded-lg border border-gray-200 text-[11px]"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const em = collabEmailInput.trim();
                        if (!em) return;
                        updateTask(detailTask.id, {
                          collaborators: [...collaborators, em],
                        });
                        setCollabEmailInput("");
                        setShowCollabInput(false);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-[#004aad] text-white text-[10px] font-bold cursor-pointer"
                    >
                      Invite
                    </button>
                  </div>
                )}

                {collaborators.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {collaborators.map((c, idx) => (
                      <span key={idx} className="px-2 py-0.5 rounded-full bg-blue-50 text-[#004aad] text-[10px] font-bold">
                        @{c}
                      </span>
                    ))}
                  </div>
                )}

                <div className="flex items-start gap-2.5">
                  <button
                    type="button"
                    onClick={() => toggleTask(detailTask.id)}
                    className={`mt-0.5 w-4 h-4 rounded-full border flex items-center justify-center shrink-0 cursor-pointer ${
                      detailTask.completed ? "bg-emerald-500 border-emerald-500 text-white" : "border-gray-300"
                    }`}
                  >
                    {detailTask.completed && <Check className="w-3 h-3" />}
                  </button>
                  <div className="flex-1 min-w-0 space-y-1">
                    {editingDetailMain ? (
                      <>
                      <div className="p-1.5 rounded-2xl border border-gray-200 bg-white shadow-sm flex items-center gap-1.5 relative" data-task-dropdown>
                        <button type="button" onClick={() => setDetailOptsOpen((p) => !p)} className="w-7 h-7 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 flex items-center justify-center shrink-0 cursor-pointer"><Plus className="w-3.5 h-3.5" /></button>
                        {detailOptsOpen && (
                          <div className="absolute left-0 top-full mt-1.5 w-48 bg-white rounded-xl shadow-xl border border-gray-200 py-1 z-50 text-xs font-semibold text-gray-700">
                            {!detailTask.description && (
                              <button type="button" onClick={() => { setShowDescField(true); setDetailOptsOpen(false); }} className="w-full text-left px-3 py-1.5 hover:bg-gray-50 cursor-pointer">Description</button>
                            )}
                            <button type="button" onClick={() => { setShowDateField(true); setDetailOptsOpen(false); }} className="w-full text-left px-3 py-1.5 hover:bg-gray-50 cursor-pointer">Date &amp; Time</button>
                            <button type="button" onClick={() => { setShowPriorityField(true); setDetailOptsOpen(false); }} className="w-full text-left px-3 py-1.5 hover:bg-gray-50 cursor-pointer">Priority</button>
                            <button type="button" onClick={() => { setShowReminderField(true); setDetailOptsOpen(false); }} className="w-full text-left px-3 py-1.5 hover:bg-gray-50 cursor-pointer">Reminders &amp; Repeat</button>
                            <button type="button" onClick={() => { setShowLabelsField(true); setDetailOptsOpen(false); }} className="w-full text-left px-3 py-1.5 hover:bg-gray-50 cursor-pointer">Labels</button>
                            <button type="button" onClick={() => { setShowDeadlineField(true); setDetailOptsOpen(false); }} className="w-full text-left px-3 py-1.5 hover:bg-gray-50 cursor-pointer">Deadline</button>
                            <button type="button" onClick={() => { setShowLocationField(true); setDetailOptsOpen(false); }} className="w-full text-left px-3 py-1.5 hover:bg-gray-50 cursor-pointer">Location</button>
                          </div>
                        )}
                        <input type="text" value={editingDetailTitle} onChange={(e) => setEditingDetailTitle(e.target.value)} className="flex-1 min-w-0 text-xs font-semibold text-gray-900 focus:outline-none px-1" autoFocus />
                        <button type="button" onClick={() => setEditingDetailMain(false)} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 cursor-pointer"><X className="w-4 h-4" /></button>
                        <button type="button" onClick={() => { if (editingDetailTitle.trim()) updateTask(detailTask.id, { title: editingDetailTitle.trim() }); setEditingDetailMain(false); }} className="px-2.5 py-1.5 rounded-lg bg-[#FF6347] text-white text-xs font-bold shrink-0 cursor-pointer">Save</button>
                      </div>
                      {showDescField && (
                        <div className="flex items-center gap-1 mt-1.5">
                          <input type="text" value={detailTask.description || ""} onChange={(e) => updateTask(detailTask.id, { description: e.target.value })} placeholder="Description..." className="flex-1 px-2.5 py-1 rounded-lg border border-gray-200 text-[11px]" />
                          <button type="button" onClick={() => setShowDescField(false)} className="p-1 text-gray-400 hover:text-gray-700 cursor-pointer"><X className="w-3.5 h-3.5" /></button>
                        </div>
                      )}
                      {showDateField && (
                        <div className="flex items-center gap-1 mt-1.5">
                          <input type="date" value={detailTask.dueDate} onChange={(e) => updateTask(detailTask.id, { dueDate: e.target.value })} className="flex-1 px-2 py-1 rounded-lg border border-gray-200 text-[10px] font-bold" />
                          <input type="time" value={detailTask.dueTime || ""} onChange={(e) => updateTask(detailTask.id, { dueTime: e.target.value })} className="w-24 px-2 py-1 rounded-lg border border-gray-200 text-[10px] font-bold" />
                          <button type="button" onClick={() => setShowDateField(false)} className="p-1 text-gray-400 hover:text-gray-700 cursor-pointer"><X className="w-3.5 h-3.5" /></button>
                        </div>
                      )}
                      {showPriorityField && (
                        <div className="flex items-center gap-1 mt-1.5">
                          <select value={detailTask.priority} onChange={(e) => updateTask(detailTask.id, { priority: e.target.value as TaskPriority })} className="flex-1 px-2 py-1 rounded-lg border border-gray-200 text-[10px] font-bold">
                            <option value="P1">P1 High</option>
                            <option value="P2">P2 Medium</option>
                            <option value="P3">P3 Low</option>
                          </select>
                          <button type="button" onClick={() => setShowPriorityField(false)} className="p-1 text-gray-400 hover:text-gray-700 cursor-pointer"><X className="w-3.5 h-3.5" /></button>
                        </div>
                      )}
                      {showReminderField && (
                        <div className="flex items-center gap-1 mt-1.5">
                          <select value={detailTask.reminder || "At time"} onChange={(e) => updateTask(detailTask.id, { reminder: e.target.value })} className="flex-1 px-2 py-1 rounded-lg border border-gray-200 text-[10px] font-bold">
                            <option value="At time">At time</option>
                            <option value="10 mins before">10m before</option>
                            <option value="30 mins before">30m before</option>
                            <option value="1 hour before">1h before</option>
                          </select>
                          <select value={detailTask.repeat} onChange={(e) => updateTask(detailTask.id, { repeat: e.target.value as RepeatRule })} className="flex-1 px-2 py-1 rounded-lg border border-gray-200 text-[10px] font-bold">
                            <option value="None">No Repeat</option>
                            <option value="Daily">Daily</option>
                            <option value="Weekdays">Mon-Fri</option>
                            <option value="Weekly">Weekly Days</option>
                          </select>
                          <button type="button" onClick={() => setShowReminderField(false)} className="p-1 text-gray-400 hover:text-gray-700 cursor-pointer"><X className="w-3.5 h-3.5" /></button>
                        </div>
                      )}
                      {showLabelsField && (
                        <div className="flex items-center gap-1 mt-1.5 flex-wrap">
                          {customLabels.map((lbl) => (
                            <button key={lbl} type="button" onClick={() => updateTask(detailTask.id, { labels: detailTask.labels.includes(lbl) ? detailTask.labels.filter((x) => x !== lbl) : [...detailTask.labels, lbl] })} className={`px-2 py-0.5 rounded-full text-[9px] font-bold cursor-pointer ${detailTask.labels.includes(lbl) ? "bg-[#FF6347] text-white" : "bg-gray-100 text-gray-600"}`}>#{lbl}</button>
                          ))}
                          <button type="button" onClick={() => setShowLabelsField(false)} className="p-1 text-gray-400 hover:text-gray-700 cursor-pointer"><X className="w-3.5 h-3.5" /></button>
                        </div>
                      )}
                    
                      </>
                    ) : (
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-sm font-black text-gray-900">{detailTask.title}</p>
                          <p className="text-xs text-gray-400">{detailTask.description || "= Description"}</p>
                        </div>
                        <button type="button" onClick={() => { setEditingDetailTitle(detailTask.title); setEditingDetailMain(true); setEditingSubtaskId(null); setShowSubtaskInput(false); }} title="Edit task" className="p-1 text-gray-400 hover:text-[#FF6347] cursor-pointer shrink-0"><Pencil className="w-3.5 h-3.5" /></button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Sub-tasks */}
                <div className="space-y-1.5 pt-1">
                  {subtasks.length > 0 && (
                    <div className="flex items-center gap-1.5 text-xs font-bold text-gray-700 pb-1 border-b border-gray-100">
                      <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
                      <span>Sub-tasks</span>
                      <span className="text-gray-400 font-semibold">{subtasks.filter((x) => x.completed).length}/{subtasks.length}</span>
                    </div>
                  )}
                  {subtasks.map((st) => (
                    editingSubtaskId === st.id ? (
                      <div key={st.id} className="p-1.5 rounded-2xl border border-gray-200 bg-white shadow-sm flex items-center gap-1.5">
                        <button type="button" onClick={() => setIsMoreTaskOptsOpen((p) => !p)} className="w-7 h-7 rounded-lg bg-gray-100 text-gray-700 flex items-center justify-center shrink-0 cursor-pointer"><Plus className="w-3.5 h-3.5" /></button>
                        <input type="text" value={editingSubtaskText} onChange={(e) => setEditingSubtaskText(e.target.value)} className="flex-1 min-w-0 text-xs font-semibold text-gray-900 focus:outline-none px-1" autoFocus />
                        <button type="button" onClick={() => setEditingSubtaskId(null)} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 cursor-pointer"><X className="w-4 h-4" /></button>
                        <button type="button" onClick={() => { if (editingSubtaskText.trim()) updateTask(detailTask.id, { subtasks: subtasks.map((x) => x.id === st.id ? { ...x, title: editingSubtaskText.trim() } : x) }); setEditingSubtaskId(null); }} className="px-2.5 py-1.5 rounded-lg bg-[#FF6347] text-white text-xs font-bold shrink-0 cursor-pointer">Save</button>
                      </div>
                    ) : (
                      <div key={st.id} className="flex items-center justify-between gap-2 pl-2 py-0.5 border-b border-gray-50">
                        <div className="flex items-center gap-2 min-w-0">
                          <button
                            type="button"
                            onClick={() => updateTask(detailTask.id, { subtasks: subtasks.map((x) => x.id === st.id ? { ...x, completed: !x.completed } : x) })}
                            className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center shrink-0 cursor-pointer ${st.completed ? "bg-emerald-500 border-emerald-500 text-white" : "border-gray-300"}`}
                          >
                            {st.completed && <Check className="w-2.5 h-2.5" />}
                          </button>
                          <span className={`text-xs truncate ${st.completed ? "line-through text-gray-400" : "text-gray-700"}`}>{st.title}</span>
                        </div>
                        <button type="button" onClick={() => { setEditingSubtaskText(st.title); setEditingSubtaskId(st.id); setEditingDetailMain(false); setShowSubtaskInput(false); }} title="Edit sub-task" className="p-1 text-gray-400 hover:text-[#FF6347] cursor-pointer shrink-0"><Pencil className="w-3 h-3" /></button>
                      </div>
                    )
                  ))}
                  {showSubtaskInput ? (
                    <div className="p-1.5 rounded-2xl border border-gray-200 bg-white shadow-sm flex items-center gap-1.5 relative" data-task-dropdown>
                      {subtaskOptsOpen && (
                          <div className="absolute left-0 top-full mt-1.5 w-48 bg-white rounded-xl shadow-xl border border-gray-200 py-1 z-50 text-xs font-semibold text-gray-700">
                            <button type="button" onClick={() => { setShowDescField(true); setSubtaskOptsOpen(false); }} className="w-full text-left px-3 py-1.5 hover:bg-gray-50 cursor-pointer">Description</button>
                            <button type="button" onClick={() => { setShowDateField(true); setSubtaskOptsOpen(false); }} className="w-full text-left px-3 py-1.5 hover:bg-gray-50 cursor-pointer">Date &amp; Time</button>
                            <button type="button" onClick={() => { setShowPriorityField(true); setSubtaskOptsOpen(false); }} className="w-full text-left px-3 py-1.5 hover:bg-gray-50 cursor-pointer">Priority</button>
                            <button type="button" onClick={() => { setShowReminderField(true); setSubtaskOptsOpen(false); }} className="w-full text-left px-3 py-1.5 hover:bg-gray-50 cursor-pointer">Reminders &amp; Repeat</button>
                            <button type="button" onClick={() => { setShowLabelsField(true); setSubtaskOptsOpen(false); }} className="w-full text-left px-3 py-1.5 hover:bg-gray-50 cursor-pointer">Labels</button>
                            <button type="button" onClick={() => { setShowDeadlineField(true); setSubtaskOptsOpen(false); }} className="w-full text-left px-3 py-1.5 hover:bg-gray-50 cursor-pointer">Deadline</button>
                            <button type="button" onClick={() => { setShowLocationField(true); setSubtaskOptsOpen(false); }} className="w-full text-left px-3 py-1.5 hover:bg-gray-50 cursor-pointer">Location</button>
                          </div>
                        )}
                      <button
                        type="button"
                        onClick={() => setSubtaskOptsOpen((p) => !p)}
                        title="Sub-task options"
                        className="w-7 h-7 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 flex items-center justify-center shrink-0 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                      <input
                        type="text"
                        value={subtaskInput}
                        onChange={(e) => setSubtaskInput(e.target.value)}
                        placeholder="Add sub-task..."
                        className="flex-1 min-w-0 text-xs font-semibold text-gray-900 placeholder:text-gray-400 focus:outline-none px-1"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setShowSubtaskInput(false);
                          setSubtaskInput("");
                        }}
                        className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-700 shrink-0 cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                      {subtaskInput.trim() ? (
                        <button
                          type="button"
                          onClick={() => {
                            updateTask(detailTask.id, {
                              subtasks: [
                                ...subtasks,
                                { id: `sub-${Date.now()}`, title: subtaskInput.trim(), completed: false },
                              ],
                            });
                            setSubtaskInput("");
                            setShowSubtaskInput(false);
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-[#FF6347] hover:bg-[#e55338] text-white text-xs font-bold shrink-0 cursor-pointer"
                        >
                          Add
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={handleVoiceRecord}
                          className="w-7 h-7 rounded-lg bg-[#FF6347] text-white flex items-center justify-center shrink-0 cursor-pointer"
                        >
                          <Mic className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => { setShowSubtaskInput(true); setEditingDetailMain(false); setEditingSubtaskId(null); }}
                      className="text-xs font-bold text-gray-600 hover:text-[#FF6347] flex items-center gap-1 pl-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add sub-task</span>
                    </button>
                  )}
                </div>

                
                    {(showSubtaskInput || editingSubtaskId) && (
                      <>
                        {showDescField && (
                          <div className="flex items-center gap-1 mt-1.5">
                            <input type="text" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Sub-task description..." className="flex-1 px-2.5 py-1 rounded-lg border border-gray-200 text-[11px]" />
                            <button type="button" onClick={() => setShowDescField(false)} className="p-1 text-gray-400 hover:text-gray-700 cursor-pointer"><X className="w-3.5 h-3.5" /></button>
                          </div>
                        )}
                        {showDateField && (
                          <div className="flex items-center gap-1 mt-1.5">
                            <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="flex-1 px-2 py-1 rounded-lg border border-gray-200 text-[10px] font-bold" />
                            <input type="time" value={dueTime} onChange={(e) => setDueTime(e.target.value)} className="w-24 px-2 py-1 rounded-lg border border-gray-200 text-[10px] font-bold" />
                            <button type="button" onClick={() => setShowDateField(false)} className="p-1 text-gray-400 hover:text-gray-700 cursor-pointer"><X className="w-3.5 h-3.5" /></button>
                          </div>
                        )}
                        {showPriorityField && (
                          <div className="flex items-center gap-1 mt-1.5">
                            <select value={priority} onChange={(e) => setPriority(e.target.value as TaskPriority)} className="flex-1 px-2 py-1 rounded-lg border border-gray-200 text-[10px] font-bold">
                              <option value="P1">P1 High</option>
                              <option value="P2">P2 Medium</option>
                              <option value="P3">P3 Low</option>
                            </select>
                            <button type="button" onClick={() => setShowPriorityField(false)} className="p-1 text-gray-400 hover:text-gray-700 cursor-pointer"><X className="w-3.5 h-3.5" /></button>
                          </div>
                        )}
                        {showReminderField && (
                          <div className="flex items-center gap-1 mt-1.5">
                            <select value={reminder} onChange={(e) => setReminder(e.target.value)} className="flex-1 px-2 py-1 rounded-lg border border-gray-200 text-[10px] font-bold">
                              <option value="At time">At time</option>
                              <option value="10 mins before">10m before</option>
                              <option value="30 mins before">30m before</option>
                              <option value="1 hour before">1h before</option>
                            </select>
                            <select value={repeat} onChange={(e) => setRepeat(e.target.value as RepeatRule)} className="flex-1 px-2 py-1 rounded-lg border border-gray-200 text-[10px] font-bold">
                              <option value="None">No Repeat</option>
                              <option value="Daily">Daily</option>
                              <option value="Weekdays">Mon-Fri</option>
                              <option value="Weekly">Weekly Days</option>
                            </select>
                            <button type="button" onClick={() => setShowReminderField(false)} className="p-1 text-gray-400 hover:text-gray-700 cursor-pointer"><X className="w-3.5 h-3.5" /></button>
                          </div>
                        )}
                        {showLabelsField && (
                          <div className="flex items-center gap-1 mt-1.5 flex-wrap">
                            {customLabels.map((lbl) => (
                              <button key={lbl} type="button" onClick={() => setSelectedLabels((prev) => prev.includes(lbl) ? prev.filter((x) => x !== lbl) : [...prev, lbl])} className={`px-2 py-0.5 rounded-full text-[9px] font-bold cursor-pointer ${selectedLabels.includes(lbl) ? "bg-[#FF6347] text-white" : "bg-gray-100 text-gray-600"}`}>#{lbl}</button>
                            ))}
                            <button type="button" onClick={() => setShowLabelsField(false)} className="p-1 text-gray-400 hover:text-gray-700 cursor-pointer"><X className="w-3.5 h-3.5" /></button>
                          </div>
                        )}
                      </>
                    )}
                {/* Comments */}
                <div className="border-t border-gray-100 pt-2.5 space-y-2">
                  {comments.map((cm) => (
                    <div key={cm.id} className="px-2.5 py-1.5 rounded-xl bg-gray-50 text-[11px] text-gray-700">
                      <span className="font-bold text-gray-900">BB: </span>
                      {cm.text}
                    </div>
                  ))}
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!commentInput.trim()) return;
                      updateTask(detailTask.id, {
                        comments: [
                          ...comments,
                          { id: `cm-${Date.now()}`, text: commentInput.trim(), createdAt: new Date().toLocaleTimeString() },
                        ],
                      });
                      setCommentInput("");
                    }}
                    className="flex items-center gap-2"
                  >
                    <span className="w-6 h-6 rounded-full bg-gray-700 text-white text-[10px] font-black flex items-center justify-center shrink-0">
                      BB
                    </span>
                    <input
                      type="text"
                      value={commentInput}
                      onChange={(e) => setCommentInput(e.target.value)}
                      placeholder="Comment"
                      className="flex-1 px-3 py-1.5 rounded-full border border-gray-200 text-xs focus:border-[#FF6347] focus:outline-none"
                    />
                  </form>
                </div>
              </div>
            );
          })()}

          {/* DEFAULT / ALL / TODAY / COMPLETED LIST */}
        {activeView !== "upcoming" &&
          activeView !== "filters" &&
          activeView !== "labels" &&
          activeView !== "reporting" &&
          activeView !== "list" && !showAddSection && (
            <>
              {activeProjectId !== "all" && (() => {
                const activeProj = projects.find((p) => p.id === activeProjectId);
                if (!activeProj) return null;
                return (
                  <div className="pb-3 mb-2 border-b border-gray-100 space-y-1.5">
                    {activeProj.workspace && (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedWorkspace(activeProj.workspace!);
                          setActiveView("list");
                        }}
                        className="text-[10px] font-bold text-gray-400 hover:text-[#FF6347] cursor-pointer"
                      >
                        {activeProj.workspace} /
                      </button>
                    )}
                    <h3 className="text-base font-black text-gray-900"># {activeProj.name}</h3>
                    {activeProj.description && (
                      <p className="text-xs text-gray-500">{activeProj.description}</p>
                    )}
                    <div className="flex items-center gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setProjectId(activeProj.id);
                          setShowAddSection(false);
                          setShowTaskComposer(true);
                        }}
                        className="text-xs font-bold text-[#FF6347] hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add task</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowTaskComposer(false);
                          setShowAddSection(true);
                        }}
                        className="text-xs font-bold text-gray-600 hover:text-[#FF6347] flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Section</span>
                      </button>
                    </div>
                    {showTaskComposer && !isExtractMode && (
                      <form onSubmit={handleSaveTask} className="mt-2 p-2 rounded-2xl border border-gray-200 bg-white shadow-sm flex items-center gap-1.5 relative">
                        <button
                          type="button"
                          onClick={() => setIsMoreTaskOptsOpen((p) => !p)}
                          title="Task options"
                          className="w-7 h-7 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 flex items-center justify-center shrink-0 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                        <input
                          type="text"
                          value={title}
                          onChange={(e) => setTitle(e.target.value)}
                          placeholder="Add task..."
                          className="flex-1 min-w-0 text-xs font-semibold text-gray-900 placeholder:text-gray-400 focus:outline-none px-1"
                        />
                        <button
                          type="button"
                          onClick={() => setShowTaskComposer(false)}
                          className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-700 shrink-0 cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                        <button
                          type="submit"
                          className="px-2.5 py-1.5 rounded-lg bg-[#FF6347] hover:bg-[#e55338] text-white text-xs font-bold shrink-0 cursor-pointer"
                        >
                          Add
                        </button>
                      </form>
                    )}
                  </div>
                );
              })()}
              {sections.filter((sec) => activeProjectId === "all" || sec.id !== "sec-focus").map((sec) => {
                const secTasks = filteredTasks.filter((t) => t.sectionId === sec.id);
                return (
                  <div key={sec.id} className="space-y-1.5 pb-2.5 border-b border-gray-100">
                    <div className="flex items-center justify-between px-1">
                      <div>
                        <p className="text-xs font-black text-gray-900">
                          {sec.title} <span className="text-gray-400 font-semibold">{secTasks.length}</span>
                        </p>
                        {sec.description && <p className="text-[10px] text-gray-400">{sec.description}</p>}
                      </div>
                      <button
                        type="button"
                        onClick={() => setAddingSectionId(addingSectionId === sec.id ? null : sec.id)}
                        className="text-[11px] font-bold text-[#FF6347] flex items-center gap-0.5 cursor-pointer hover:underline"
                      >
                        <Plus className="w-3 h-3" />
                        <span>Add task</span>
                      </button>
                    </div>

                    {secTasks.map((t) => (
                      <div key={t.id} className="p-2.5 rounded-xl bg-gray-50 border border-gray-200 text-xs flex items-center justify-between">
                        <span className="font-bold text-gray-800 truncate">{t.title}</span>
                        <span className="text-[10px] text-gray-400 shrink-0">{t.dueDate}</span>
                      </div>
                    ))}

                    {addingSectionId === sec.id && (
                      <div className="space-y-2">
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          if (!title.trim()) return;
                          addTask({
                            title: title.trim(),
                            description: description.trim() || undefined,
                            completed: false,
                            priority,
                            dueDate,
                            dueTime,
                            reminder,
                            repeat,
                            labels: selectedLabels,
                            projectId,
                            sectionId: sec.id,
                          });
                          setTitle("");
                          setAddingSectionId(null);
                        }}
                        className="p-2 rounded-2xl border border-gray-200 bg-white shadow-sm flex items-center gap-1.5 relative"
                      >
                        <button
                          type="button"
                          onClick={() => setIsMoreTaskOptsOpen((p) => !p)}
                          title="Task options"
                          className="w-7 h-7 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 flex items-center justify-center shrink-0 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                        {isMoreTaskOptsOpen && (
                          <div className="absolute left-0 top-full mt-1.5 w-48 bg-white rounded-xl shadow-xl border border-gray-200 py-1 z-50 text-xs font-semibold text-gray-700">
                            <button type="button" onClick={() => { setIsExtractMode(true); setShowTaskComposer(true); setIsMoreTaskOptsOpen(false); }} className="w-full text-left px-3 py-1.5 hover:bg-[#fff1ee] text-[#FF6347] font-bold border-b border-gray-100 cursor-pointer">Extract tasks...</button>
                            <button type="button" onClick={() => { setShowDescField((p) => !p); setIsMoreTaskOptsOpen(false); }} className="w-full text-left px-3 py-1.5 hover:bg-gray-50 cursor-pointer">Description</button>
                            <button type="button" onClick={() => { setShowDateField((p) => !p); setIsMoreTaskOptsOpen(false); }} className="w-full text-left px-3 py-1.5 hover:bg-gray-50 cursor-pointer">Date &amp; Time</button>
                            <button type="button" onClick={() => { fileInputRef.current?.click(); setIsMoreTaskOptsOpen(false); }} className="w-full text-left px-3 py-1.5 hover:bg-gray-50 cursor-pointer">Attachment</button>
                            <button type="button" onClick={() => { setShowPriorityField((p) => !p); setIsMoreTaskOptsOpen(false); }} className="w-full text-left px-3 py-1.5 hover:bg-gray-50 cursor-pointer">Priority</button>
                            <button type="button" onClick={() => { setShowReminderField((p) => !p); setIsMoreTaskOptsOpen(false); }} className="w-full text-left px-3 py-1.5 hover:bg-gray-50 cursor-pointer">Reminders &amp; Repeat</button>
                            <button type="button" onClick={() => { setShowLabelsField((p) => !p); setIsMoreTaskOptsOpen(false); }} className="w-full text-left px-3 py-1.5 hover:bg-gray-50 cursor-pointer">Labels</button>
                            <button type="button" onClick={() => { setShowDeadlineField((p) => !p); setIsMoreTaskOptsOpen(false); }} className="w-full text-left px-3 py-1.5 hover:bg-gray-50 cursor-pointer">Deadline</button>
                            <button type="button" onClick={() => { setShowLocationField((p) => !p); setIsMoreTaskOptsOpen(false); }} className="w-full text-left px-3 py-1.5 hover:bg-gray-50 cursor-pointer">Location</button>
                          </div>
                        )}
                        <input
                          type="text"
                          value={title}
                          onChange={(e) => setTitle(e.target.value)}
                          placeholder={`Add task to ${sec.title}...`}
                          className="flex-1 min-w-0 text-xs font-semibold focus:outline-none px-1"
                          autoFocus
                        />
                        <button type="button" onClick={() => setAddingSectionId(null)} className="p-1 text-gray-400 hover:text-gray-700 cursor-pointer">
                          <X className="w-3.5 h-3.5" />
                        </button>
                        {title.trim() ? (
                          <button type="submit" className="px-2.5 py-1.5 rounded-lg bg-[#FF6347] text-white text-xs font-bold cursor-pointer">
                            Add
                          </button>
                        ) : (
                          <button type="button" onClick={handleVoiceRecord} className="w-7 h-7 rounded-lg bg-[#FF6347] text-white flex items-center justify-center cursor-pointer">
                            <Mic className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </form>
                        {showDescField && (
                          <div className="flex items-center gap-1">
                            <input type="text" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Description..." className="flex-1 px-2.5 py-1 rounded-lg border border-gray-200 text-[11px]" />
                            <button type="button" onClick={() => setShowDescField(false)} className="p-1 text-gray-400 hover:text-gray-700 cursor-pointer"><X className="w-3.5 h-3.5" /></button>
                          </div>
                        )}
                        {showDateField && (
                          <div className="flex items-center gap-1">
                            <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="flex-1 px-2 py-1 rounded-lg border border-gray-200 text-[10px] font-bold" />
                            <input type="time" value={dueTime} onChange={(e) => setDueTime(e.target.value)} className="w-24 px-2 py-1 rounded-lg border border-gray-200 text-[10px] font-bold" />
                            <button type="button" onClick={() => setShowDateField(false)} className="p-1 text-gray-400 hover:text-gray-700 cursor-pointer"><X className="w-3.5 h-3.5" /></button>
                          </div>
                        )}
                        {showPriorityField && (
                          <div className="flex items-center gap-1">
                            <select value={priority} onChange={(e) => setPriority(e.target.value as TaskPriority)} className="flex-1 px-2 py-1 rounded-lg border border-gray-200 text-[10px] font-bold">
                              <option value="P1">P1 High</option>
                              <option value="P2">P2 Medium</option>
                              <option value="P3">P3 Low</option>
                            </select>
                            <button type="button" onClick={() => setShowPriorityField(false)} className="p-1 text-gray-400 hover:text-gray-700 cursor-pointer"><X className="w-3.5 h-3.5" /></button>
                          </div>
                        )}
                        {showReminderField && (
                          <div className="flex items-center gap-1">
                            <select value={reminder} onChange={(e) => setReminder(e.target.value)} className="flex-1 px-2 py-1 rounded-lg border border-gray-200 text-[10px] font-bold">
                              <option value="At time">At time</option>
                              <option value="10 mins before">10m before</option>
                              <option value="30 mins before">30m before</option>
                              <option value="1 hour before">1h before</option>
                            </select>
                            <select value={repeat} onChange={(e) => setRepeat(e.target.value as RepeatRule)} className="flex-1 px-2 py-1 rounded-lg border border-gray-200 text-[10px] font-bold">
                              <option value="None">No Repeat</option>
                              <option value="Daily">Daily</option>
                              <option value="Weekdays">Mon-Fri</option>
                              <option value="Weekly">Weekly Days</option>
                            </select>
                            <button type="button" onClick={() => setShowReminderField(false)} className="p-1 text-gray-400 hover:text-gray-700 cursor-pointer"><X className="w-3.5 h-3.5" /></button>
                          </div>
                        )}
                        {showLabelsField && (
                          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
                            {customLabels.map((lbl) => (
                              <button key={lbl} type="button" onClick={() => setSelectedLabels((prev) => prev.includes(lbl) ? prev.filter((x) => x !== lbl) : [...prev, lbl])} className={`px-2 py-0.5 rounded-full text-[9px] font-bold shrink-0 cursor-pointer ${selectedLabels.includes(lbl) ? "bg-[#FF6347] text-white" : "bg-gray-100 text-gray-600"}`}>
                                #{lbl}
                              </button>
                            ))}
                            <button type="button" onClick={() => setShowLabelsField(false)} className="p-1 text-gray-400 hover:text-gray-700 shrink-0 cursor-pointer"><X className="w-3.5 h-3.5" /></button>
                          </div>
                        )}
                        {showDeadlineField && (
                          <div className="flex items-center gap-1">
                            <input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} className="flex-1 px-2 py-1 rounded-lg border border-gray-200 text-[10px] font-bold" />
                            <button type="button" onClick={() => setShowDeadlineField(false)} className="p-1 text-gray-400 hover:text-gray-700 cursor-pointer"><X className="w-3.5 h-3.5" /></button>
                          </div>
                        )}
                        {showLocationField && (
                          <div className="flex items-center gap-1">
                            <input type="text" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Location..." className="flex-1 px-2.5 py-1 rounded-lg border border-gray-200 text-[11px]" />
                            <button type="button" onClick={() => setShowLocationField(false)} className="p-1 text-gray-400 hover:text-gray-700 cursor-pointer"><X className="w-3.5 h-3.5" /></button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}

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
                    draggable
                    onDragStart={() => setDragTaskId(t.id)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => {
                      if (dragTaskId && dragTaskId !== t.id) reorderTasks(dragTaskId, t.id);
                      setDragTaskId(null);
                    }}
                    onClick={() => setSelectedTaskId(t.id)}
                    className={`p-3 rounded-xl border transition space-y-1.5 cursor-pointer ${t.completed
                      ? "bg-gray-50 border-gray-100 opacity-65"
                      : "bg-white border-gray-200 hover:border-[#FF6347]/50"
                      }`}
                  >
                    <div className="flex items-start gap-2">
                      <span
                        onClick={(e) => e.stopPropagation()}
                        title="Drag to reorder"
                        className="mt-0.5 text-gray-300 hover:text-gray-500 cursor-grab active:cursor-grabbing shrink-0"
                      >
                        <GripVertical className="w-3.5 h-3.5" />
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleTask(t.id);
                        }}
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
                          {(t.subtasks?.length || 0) > 0 && (
                            <span className="px-1.5 py-0.5 rounded bg-gray-100 text-gray-600">{t.subtasks!.filter((st) => st.completed).length}/{t.subtasks!.length}</span>
                          )}
                          {(t.comments?.length || 0) > 0 && (
                            <span className="px-1.5 py-0.5 rounded bg-gray-100 text-gray-600">{t.comments!.length} msg</span>
                          )}
                          <span className={`px-1.5 py-0.5 rounded flex items-center gap-0.5 ${t.priority === "P1" ? "bg-red-50 text-red-600" : t.priority === "P2" ? "bg-amber-50 text-amber-700" : "bg-slate-100 text-slate-600"}`}>
                            <Flag className="w-2.5 h-2.5" /> {t.priority}
                          </span>
                          <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 flex items-center gap-0.5">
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
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            updateTask(t.id, { favorite: !t.favorite });
                          }}
                          title={t.favorite ? "Remove Favourite" : "Add Favourite"}
                          className={`cursor-pointer ${t.favorite ? "text-amber-500" : "text-gray-300 hover:text-amber-400"}`}
                        >
                          <Star className={`w-3.5 h-3.5 ${t.favorite ? "fill-amber-400" : ""}`} />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteTask(t.id);
                          }}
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
