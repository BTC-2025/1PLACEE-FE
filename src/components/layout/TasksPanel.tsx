"use client";

import React, { useState, useRef } from "react";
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
  FolderKanban,
} from "lucide-react";
import { useQuickSidebarStore } from "@/stores/quickSidebarStore";

type Priority = "P1" | "P2" | "P3";
type ProjectName = "Personal" | "Team: Launch Q4" | "Team: Store Ops";

interface TaskItem {
  id: string;
  title: string;
  completed: boolean;
  priority: Priority;
  dueDate: string;
  project: ProjectName;
  assignee?: string;
  imageUrl?: string;
  voiceNote?: boolean;
}

const PROJECTS: ("All" | ProjectName)[] = [
  "All",
  "Personal",
  "Team: Launch Q4",
  "Team: Store Ops",
];

const TEAM_MEMBERS = ["You", "Divya (Ops)", "Senthil (Catalog)", "Anitha (Support)"];

export const TasksPanel: React.FC = () => {
  const { activePanel, closePanel } = useQuickSidebarStore();

  const [tasks, setTasks] = useState<TaskItem[]>([
    {
      id: "tsk-1",
      title: "Review 1PLACEE Fresh Fruits banner images",
      completed: false,
      priority: "P1",
      dueDate: "Today",
      project: "Team: Store Ops",
      assignee: "Divya (Ops)",
    },
    {
      id: "tsk-2",
      title: "Approve B2B wholesale RFQ pricing tiers",
      completed: false,
      priority: "P2",
      dueDate: "Tomorrow",
      project: "Team: Launch Q4",
      assignee: "You",
    },
    {
      id: "tsk-3",
      title: "Order packaging supplies",
      completed: true,
      priority: "P3",
      dueDate: "Today",
      project: "Personal",
    },
  ]);

  const [activeProject, setActiveProject] = useState<"All" | ProjectName>("All");
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState<Priority>("P2");
  const [dueDate, setDueDate] = useState("Today");
  const [project, setProject] = useState<ProjectName>("Personal");
  const [assignee, setAssignee] = useState("You");
  const [imagePreview, setImagePreview] = useState<string | undefined>(undefined);
  const [isListening, setIsListening] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (activePanel !== "tasks") return null;

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setImagePreview(url);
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
      if (transcript) {
        setTitle((prev) => (prev ? `${prev} ${transcript}` : transcript));
      }
      setIsListening(false);
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
    recognition.start();
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setTasks((prev) => [
      {
        id: `tsk-${Date.now()}`,
        title: title.trim(),
        completed: false,
        priority,
        dueDate,
        project,
        assignee: project.startsWith("Team:") ? assignee : undefined,
        imageUrl: imagePreview,
      },
      ...prev,
    ]);
    setTitle("");
    setImagePreview(undefined);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const filteredTasks = tasks.filter((t) =>
    activeProject === "All" ? true : t.project === activeProject
  );

  return (
    <aside className="fixed top-[68px] right-[60px] sm:right-[62px] bottom-0 w-[350px] sm:w-[360px] bg-white border-l border-gray-200 shadow-2xl z-40 flex flex-col">
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-[#004aad]/5 to-transparent">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-[#004aad] text-white flex items-center justify-center">
            <CheckSquare className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-black text-gray-900">Tasks &amp; Team</h2>
            <p className="text-[10px] text-gray-500">
              Todoist · TickTick · Voice &amp; Image Tasks
            </p>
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

      {/* Project Tabs */}
      <div className="px-3 py-2 border-b border-gray-100 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        {PROJECTS.map((proj) => (
          <button
            key={proj}
            type="button"
            onClick={() => setActiveProject(proj)}
            className={`px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0 cursor-pointer transition ${
              activeProject === proj
                ? "bg-[#004aad] text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            {proj}
          </button>
        ))}
      </div>

      {/* Add Task Form */}
      <form onSubmit={handleAddTask} className="p-3 border-b border-gray-100 bg-gray-50/70 space-y-2">
        <div className="flex items-center gap-1.5">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Add task or use mic..."
            className="flex-1 px-3 py-1.5 rounded-xl border border-gray-200 bg-white text-xs font-semibold focus:border-[#004aad] focus:outline-none"
          />
          <button
            type="button"
            onClick={handleVoiceRecord}
            title="Voice record task"
            className={`p-2 rounded-xl border cursor-pointer transition ${
              isListening
                ? "bg-red-500 border-red-500 text-white animate-pulse"
                : "bg-white border-gray-200 text-gray-600 hover:text-[#004aad]"
            }`}
          >
            {isListening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            title="Attach image"
            className="p-2 rounded-xl bg-white border border-gray-200 text-gray-600 hover:text-[#004aad] cursor-pointer"
          >
            <ImageIcon className="w-3.5 h-3.5" />
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageSelect}
            className="hidden"
          />
        </div>

        {imagePreview && (
          <div className="relative inline-block">
            <img
              src={imagePreview}
              alt="Task attachment"
              className="h-14 w-20 object-cover rounded-lg border border-gray-200"
            />
            <button
              type="button"
              onClick={() => setImagePreview(undefined)}
              className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-red-500 text-white flex items-center justify-center text-[10px] cursor-pointer"
            >
              ×
            </button>
          </div>
        )}

        <div className="grid grid-cols-3 gap-1.5">
          <select
            value={project}
            onChange={(e) => setProject(e.target.value as ProjectName)}
            className="px-2 py-1 rounded-lg border border-gray-200 bg-white text-[10px] font-bold text-gray-700"
          >
            <option value="Personal">Personal</option>
            <option value="Team: Launch Q4">Team: Launch Q4</option>
            <option value="Team: Store Ops">Team: Store Ops</option>
          </select>
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value as Priority)}
            className="px-2 py-1 rounded-lg border border-gray-200 bg-white text-[10px] font-bold text-gray-700"
          >
            <option value="P1">P1 High</option>
            <option value="P2">P2 Medium</option>
            <option value="P3">P3 Low</option>
          </select>
          <select
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="px-2 py-1 rounded-lg border border-gray-200 bg-white text-[10px] font-bold text-gray-700"
          >
            <option value="Today">Today</option>
            <option value="Tomorrow">Tomorrow</option>
            <option value="This Week">This Week</option>
          </select>
        </div>

        <div className="flex items-center justify-between gap-2">
          {project.startsWith("Team:") ? (
            <div className="flex items-center gap-1 flex-1">
              <Users className="w-3.5 h-3.5 text-[#004aad]" />
              <select
                value={assignee}
                onChange={(e) => setAssignee(e.target.value)}
                className="flex-1 px-2 py-1 rounded-lg border border-gray-200 bg-white text-[10px] font-bold text-gray-700"
              >
                {TEAM_MEMBERS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <span className="text-[10px] text-gray-400 font-medium">Personal Task</span>
          )}
          <button
            type="submit"
            className="px-3.5 py-1.5 rounded-xl bg-[#004aad] hover:bg-[#003a8c] text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Task</span>
          </button>
        </div>
      </form>

      {/* Task List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {filteredTasks.map((t) => (
          <div
            key={t.id}
            className={`p-3 rounded-xl border transition space-y-1.5 ${
              t.completed
                ? "bg-gray-50 border-gray-100 opacity-65"
                : "bg-white border-gray-200 hover:border-blue-300"
            }`}
          >
            <div className="flex items-start gap-2.5">
              <button
                type="button"
                onClick={() =>
                  setTasks((prev) =>
                    prev.map((item) =>
                      item.id === t.id ? { ...item, completed: !item.completed } : item
                    )
                  )
                }
                className={`mt-0.5 w-4 h-4 rounded-full border flex items-center justify-center shrink-0 cursor-pointer ${
                  t.completed
                    ? "bg-emerald-500 border-emerald-500 text-white"
                    : "border-gray-300 hover:border-[#004aad]"
                }`}
              >
                {t.completed && <Check className="w-3 h-3" />}
              </button>
              <div className="flex-1 min-w-0">
                <p
                  className={`text-xs font-bold ${
                    t.completed ? "line-through text-gray-400" : "text-gray-900"
                  }`}
                >
                  {t.title}
                </p>
                {t.imageUrl && (
                  <img
                    src={t.imageUrl}
                    alt="Attachment"
                    className="mt-1.5 h-20 w-full object-cover rounded-lg border border-gray-200"
                  />
                )}
                <div className="flex flex-wrap items-center gap-1.5 mt-1.5 text-[10px] font-bold">
                  <span
                    className={`px-1.5 py-0.5 rounded flex items-center gap-0.5 ${
                      t.priority === "P1"
                        ? "bg-red-100 text-red-700"
                        : t.priority === "P2"
                        ? "bg-amber-100 text-amber-700"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    <Flag className="w-2.5 h-2.5" />
                    {t.priority}
                  </span>
                  <span className="px-1.5 py-0.5 rounded bg-blue-50 text-[#004aad] flex items-center gap-0.5">
                    <Calendar className="w-2.5 h-2.5" />
                    {t.dueDate}
                  </span>
                  <span className="px-1.5 py-0.5 rounded bg-gray-100 text-gray-600 flex items-center gap-0.5">
                    <FolderKanban className="w-2.5 h-2.5" />
                    {t.project}
                  </span>
                  {t.assignee && (
                    <span className="px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700">
                      @{t.assignee}
                    </span>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setTasks((prev) => prev.filter((item) => item.id !== t.id))}
                className="text-gray-300 hover:text-red-500 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </aside>
  );
};

