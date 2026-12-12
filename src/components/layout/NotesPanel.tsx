"use client";

import React, { useState, useRef, useEffect } from "react";
import { AppPinLockOverlay } from "./AppPinLockOverlay";
import {
  X,
  Plus,
  Pin,
  Trash2,
  FileText,
  Edit2,
  Check,
  UserPlus,
  Image as ImageIcon,
  Archive,
  MoreVertical,
  Undo2,
  Redo2,
  Share2,
  Copy,
} from "lucide-react";
import { useQuickSidebarStore } from "@/stores/quickSidebarStore";

export interface NoteItem {
  id: string;
  title: string;
  content: string;
  pinned: boolean;
  archived?: boolean;
  color?: string; // background color hex / class
  badge?: string; // e.g., "BNX MAIL" | "BIT TOOL" | "CLIKS"
  badgeType?: "bnx-mail" | "bit-tool" | "cliks" | "default";
  createdAt?: string;
  updatedAt?: string;
}

const INITIAL_NOTES: NoteItem[] = [
  {
    id: "note-1",
    title: "welcome",
    content: "hi guest",
    pinned: true,
    color: "#ffffff",
    badge: "BNX MAIL",
    badgeType: "bnx-mail",
  },
  {
    id: "note-2",
    title: "welcome",
    content: "hi",
    pinned: false,
    color: "#fef08a", // soft sunny yellow as in screenshot
    badge: "BIT TOOL",
    badgeType: "bit-tool",
  },
  {
    id: "note-3",
    title: "click",
    content: "hi",
    pinned: false,
    color: "#ffffff",
    badge: "CLIKS",
    badgeType: "cliks",
  },
];

// Color palette options as shown in screenshot 2
const COLOR_OPTIONS = [
  { label: "White", value: "#ffffff", border: "border-gray-200" },
  { label: "Coral / Red", value: "#f87171", border: "border-red-400" },
  { label: "Orange / Amber", value: "#f59e0b", border: "border-amber-400" },
  { label: "Yellow", value: "#fef08a", border: "border-yellow-300" },
  { label: "Lime", value: "#bef264", border: "border-lime-400" },
  { label: "Teal / Mint", value: "#99f6e4", border: "border-teal-300" },
  { label: "Sky", value: "#bae6fd", border: "border-sky-300" },
  { label: "Periwinkle", value: "#bfdbfe", border: "border-blue-300" },
  { label: "Lavender", value: "#e9d5ff", border: "border-purple-300" },
  { label: "Pink", value: "#fbcfe8", border: "border-pink-300" },
  { label: "Sand", value: "#fed7aa", border: "border-orange-200" },
  { label: "Gray", value: "#e2e8f0", border: "border-slate-300" },
];

export const NotesPanel: React.FC = () => {
  const { activePanel, closePanel } = useQuickSidebarStore();
  const [notes, setNotes] = useState<NoteItem[]>(INITIAL_NOTES);

  // Add / Edit Modal state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<NoteItem | null>(null);

  // Form State
  const [formTitle, setFormTitle] = useState("");
  const [formContent, setFormContent] = useState("");
  const [formPinned, setFormPinned] = useState(false);
  const [formColor, setFormColor] = useState("#ffffff");
  const [formImage, setFormImage] = useState("");
  const [showImagePicker, setShowImagePicker] = useState(false);
  const [imageMode, setImageMode] = useState<"local" | "url">("local");
  const [showCheckboxes, setShowCheckboxes] = useState(false);
  const [undoStack, setUndoStack] = useState<string[]>([]);
  const [redoStack, setRedoStack] = useState<string[]>([]);
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
  const [showArchived, setShowArchived] = useState(false);
  const moreMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target as Node)) {
        setIsMoreMenuOpen(false);
      }
    };
    if (isMoreMenuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isMoreMenuOpen]);

  const updateFormContent = (next: string) => {
    setUndoStack((prev) => [...prev, formContent]);
    setRedoStack([]);
    setFormContent(next);
  };

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const previous = undoStack[undoStack.length - 1];
    setUndoStack((prev) => prev.slice(0, -1));
    setRedoStack((prev) => [...prev, formContent]);
    setFormContent(previous);
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setRedoStack((prev) => prev.slice(0, -1));
    setUndoStack((prev) => [...prev, formContent]);
    setFormContent(next);
  };

  if (activePanel !== "notes") return null;

  const handleOpenAddModal = () => {
    setEditingNote(null);
    setFormTitle("");
    setFormContent("");
    setFormPinned(false);
    setFormColor("#ffffff");
    setIsAddModalOpen(true);
  };

  const handleOpenEditModal = (note: NoteItem, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setEditingNote(note);
    setFormTitle(note.title);
    setFormContent(note.content);
    setFormPinned(note.pinned);
    setFormColor(note.color || "#ffffff");
    setIsAddModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsAddModalOpen(false);
    setEditingNote(null);
  };

  const handleTogglePin = (noteId: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setNotes((prev) =>
      prev.map((n) => (n.id === noteId ? { ...n, pinned: !n.pinned } : n))
    );
  };

  const handleDeleteNote = (noteId: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setNotes((prev) => prev.filter((n) => n.id !== noteId));
    if (editingNote?.id === noteId) {
      handleCloseModal();
    }
  };

  const formatNoteTimestamp = () =>
    new Date().toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() && !formContent.trim()) return;
    const nowLabel = formatNoteTimestamp();

    if (editingNote) {
      setNotes((prev) =>
        prev.map((n) =>
          n.id === editingNote.id
            ? {
              ...n,
              title: formTitle.trim() || "Untitled",
              content: formContent.trim(),
              pinned: formPinned,
              color: formColor,
              updatedAt: nowLabel,
            }
            : n
        )
      );
    } else {
      const newNote: NoteItem = {
        id: "note-" + Date.now(),
        title: formTitle.trim() || "Untitled",
        content: formContent.trim(),
        pinned: formPinned,
        color: formColor,
        badge: "CLIKS",
        badgeType: "cliks",
        createdAt: nowLabel,
      };
      setNotes((prev) => [newNote, ...prev]);
    }

    handleCloseModal();
  };

  const visibleNotes = notes.filter((n) => (showArchived ? Boolean(n.archived) : !n.archived));
  const pinnedNotes = visibleNotes.filter((n) => n.pinned);
  const otherNotes = visibleNotes.filter((n) => !n.pinned);

  const getBadgeStyle = (type?: string) => {
    switch (type) {
      case "bnx-mail":
        return "bg-[#dbeafe] text-[#2563eb] border border-[#bfdbfe]";
      case "bit-tool":
        return "bg-[#fed7aa]/60 text-[#c2410c] border border-[#fdba74]";
      case "cliks":
        return "bg-[#dcfce7] text-[#059669] border border-[#a7f3d0]";
      default:
        return "bg-gray-100 text-gray-700 border border-gray-200";
    }
  };

  return (
    <aside
      aria-label="Notes Panel"
      className="fixed right-[60px] sm:right-[62px] top-[64px] bottom-0 w-[350px] sm:w-[360px] bg-white border-l border-[#d0e5fb] shadow-[-6px_0_20px_rgba(0,0,0,0.06)] z-[60] flex flex-col select-none overflow-hidden animate-in slide-in-from-right duration-200"
    >
      <AppPinLockOverlay appId="notes" appName="Notes" />
      {/* 1. Header Bar: Notes title with Archive toggle & Close Button */}
      <div className="h-[48px] px-5 flex items-center justify-between border-b border-gray-100/90 shrink-0 bg-white">
        <div className="flex items-center gap-2">
          <h2 className="text-[17px] font-black text-[#111827] tracking-tight">
            {showArchived ? "Archived Notes" : "Notes"}
          </h2>
          <button
            type="button"
            onClick={() => setShowArchived((prev) => !prev)}
            title={showArchived ? "Back to Notes" : "View Archived Notes"}
            className={`px-2 py-0.5 rounded-full text-[10px] font-bold border transition cursor-pointer ${
              showArchived
                ? "bg-[#004aad] text-white border-[#004aad]"
                : "bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100"
            }`}
          >
            {showArchived ? "Active" : `Archive (${notes.filter((n) => n.archived).length})`}
          </button>
        </div>
        <button
          type="button"
          onClick={closePanel}
          title="Close Notes"
          className="w-7 h-7 rounded-full flex items-center justify-center text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition cursor-pointer"
        >
          <X className="w-4 h-4 stroke-[2.2]" />
        </button>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto no-scrollbar p-5 space-y-6">
        {/* Global Notes Header with Amber Document icon & rounded Plus Button */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-6 h-6 flex items-center justify-center text-[#d97706]">
              {/* Document/Note icon styled matching screenshot */}
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-5 h-5 text-[#f59e0b]"
              >
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
              </svg>
            </div>
            <h3 className="text-[18px] font-extrabold text-[#111827] tracking-tight">
              Global Notes
            </h3>
          </div>

          <button
            type="button"
            onClick={handleOpenAddModal}
            title="Add Note"
            className="w-8 h-8 rounded-full bg-[#fef9c3] hover:bg-[#fef08a] border border-[#fef08a] flex items-center justify-center text-[#b45309] shadow-xs hover:scale-105 active:scale-95 transition cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[2.8]" />
          </button>
        </div>

        {/* PINNED SECTION */}
        {pinnedNotes.length > 0 && (
          <div className="space-y-2.5">
            <span className="text-[11px] font-bold text-gray-400 tracking-wider uppercase">
              PINNED
            </span>
            <div className="grid grid-cols-2 gap-2.5">
              {pinnedNotes.map((note) => (
                <div
                  key={note.id}
                  onClick={() => handleOpenEditModal(note)}
                  style={{ backgroundColor: note.color || "#ffffff" }}
                  className="rounded-2xl p-3 border border-gray-100 shadow-[0_2px_10px_rgba(0,0,0,0.04)] hover:shadow-md transition cursor-pointer relative group flex flex-col justify-between min-h-[96px]"
                >
                  <div>
                    <div className="flex items-start justify-between gap-1 mb-1">
                      <h4 className="text-[13.5px] font-bold text-gray-900 leading-snug truncate">
                        {note.title}
                      </h4>
                      {note.badge && (
                        <span
                          className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded-full shrink-0 ${getBadgeStyle(
                            note.badgeType
                          )}`}
                        >
                          {note.badge}
                        </span>
                      )}
                    </div>
                    <p className="text-[12px] text-gray-600 line-clamp-3 leading-relaxed whitespace-pre-wrap">
                      {note.content}
                    </p>
                    {(note.updatedAt || note.createdAt) && (
                      <p className="text-[10px] text-gray-400 mt-1.5">
                        {note.updatedAt ? `Edited ${note.updatedAt}` : `Created ${note.createdAt}`}
                      </p>
                    )}
                  </div>

                  {/* Actions overlay / bottom icons */}
                  <div className="flex items-center justify-end gap-1.5 pt-2 mt-auto">
                    <button
                      type="button"
                      onClick={(e) => handleTogglePin(note.id, e)}
                      title="Unpin Note"
                      className="p-1 rounded-full text-[#2563eb] hover:bg-black/5 transition"
                    >
                      <Pin className="w-3.5 h-3.5 fill-current" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => handleOpenEditModal(note, e)}
                      title="Edit Note"
                      className="p-1 rounded-full text-gray-500 hover:text-gray-800 hover:bg-black/5 transition"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => handleDeleteNote(note.id, e)}
                      title="Delete Note"
                      className="p-1 rounded-full text-red-500 hover:bg-red-50 transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* OTHERS SECTION */}
        <div className="space-y-2.5">
          <span className="text-[11px] font-bold text-gray-400 tracking-wider uppercase">
            OTHERS
          </span>
          <div className="grid grid-cols-2 gap-2.5">
            {otherNotes.map((note) => (
              <div
                key={note.id}
                onClick={() => handleOpenEditModal(note)}
                style={{ backgroundColor: note.color || "#ffffff" }}
                className="rounded-2xl p-3 border border-gray-100 shadow-[0_2px_10px_rgba(0,0,0,0.04)] hover:shadow-md transition cursor-pointer relative group flex flex-col justify-between min-h-[96px]"
              >
                <div>
                  <div className="flex items-start justify-between gap-1 mb-1">
                    <h4 className="text-[13.5px] font-bold text-gray-900 leading-snug truncate">
                      {note.title}
                    </h4>
                    {note.badge && (
                      <span
                        className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded-full shrink-0 ${getBadgeStyle(
                          note.badgeType
                        )}`}
                      >
                        {note.badge}
                      </span>
                    )}
                  </div>
                  <p className="text-[12px] text-gray-600 line-clamp-3 leading-relaxed whitespace-pre-wrap">
                    {note.content}
                  </p>
                  {(note.updatedAt || note.createdAt) && (
                    <p className="text-[10px] text-gray-400 mt-1.5">
                      {note.updatedAt ? `Edited ${note.updatedAt}` : `Created ${note.createdAt}`}
                    </p>
                  )}
                </div>

                {/* Bottom Actions Row: Pin, Edit pencil, and Red Trash */}
                <div className="flex items-center justify-end gap-1.5 pt-2 mt-auto">
                  <button
                    type="button"
                    onClick={(e) => handleTogglePin(note.id, e)}
                    title="Pin Note"
                    className="p-1 rounded-full text-gray-500 hover:text-[#2563eb] hover:bg-black/5 transition"
                  >
                    <Pin className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => handleOpenEditModal(note, e)}
                    title="Edit Note"
                    className="p-1 rounded-full text-gray-600 hover:text-gray-900 hover:bg-black/5 transition"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => handleDeleteNote(note.id, e)}
                    title="Delete Note"
                    className="p-1 rounded-full text-red-500 hover:bg-red-50 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5 stroke-[2.2]" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {notes.length === 0 && (
            <div className="text-center py-10 text-gray-400 text-xs">
              No notes yet. Click the + button above to create one.
            </div>
          )}
        </div>
      </div>

      {/* 2. Add / Edit Note Bottom Sheet Modal (Image 2 style) */}
      {isAddModalOpen && (
        <div className="absolute inset-0 z-50 flex flex-col justify-center">
          {/* Subtle backdrop */}
          <div
            onClick={handleCloseModal}
            className="absolute inset-0 bg-black/30 backdrop-blur-[1px] animate-in fade-in duration-150"
          />

          <form
            onSubmit={handleSaveNote}
            className="relative bg-white rounded-t-3xl shadow-[0_-8px_30px_rgba(0,0,0,0.12)] p-5 z-10 flex flex-col gap-4 animate-in slide-in-from-bottom duration-200 border-t border-gray-100"
          >
            {/* Header: + Add Note with Pin & Close Buttons */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Plus className="w-4 h-4 text-blue-600 stroke-[3]" />
                <h3 className="text-[16px] font-black text-[#111827]">
                  {editingNote ? "Edit Note" : "Add Note"}
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setFormPinned(!formPinned)}
                  title={formPinned ? "Pinned" : "Pin Note"}
                  className={`w-7 h-7 rounded-full flex items-center justify-center transition ${formPinned
                    ? "text-blue-600 bg-blue-50"
                    : "text-gray-400 hover:text-gray-700 hover:bg-gray-100"
                    }`}
                >
                  <Pin
                    className={`w-4 h-4 ${formPinned ? "fill-current" : ""}`}
                  />
                </button>
                <button
                  type="button"
                  onClick={handleCloseModal}
                  title="Close"
                  className="w-7 h-7 rounded-full flex items-center justify-center text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition"
                >
                  <X className="w-4 h-4 stroke-[2.2]" />
                </button>
              </div>
            </div>

            {/* Inputs: Title and Content */}
            <div className="space-y-2">
              <input
                type="text"
                placeholder="Title"
                value={formTitle}
                onChange={(e) => setFormTitle(e.target.value)}
                className="w-full text-[15px] font-bold text-gray-800 placeholder-gray-400 focus:outline-none border-b border-transparent focus:border-gray-200 pb-1"
                autoFocus
              />
              <textarea
                placeholder="Take a note..."
                rows={3}
                value={formContent}
                onChange={(e) => updateFormContent(e.target.value)}
                className="w-full text-[13px] text-gray-700 placeholder-gray-400 focus:outline-none resize-none"
              />
              {formImage && (
                <div className="relative rounded-xl overflow-hidden border border-gray-200 mt-1">
                  <img src={formImage} alt="Note attachment" className="w-full max-h-32 object-cover" />
                  <button
                    type="button"
                    onClick={() => setFormImage("")}
                    className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/60 text-white flex items-center justify-center text-xs cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
              {showImagePicker && (
                <div className="p-2.5 rounded-xl bg-gray-50 border border-gray-200 space-y-2 mt-1">
                  <div className="flex items-center gap-2 text-[11px] font-bold">
                    <button
                      type="button"
                      onClick={() => setImageMode("local")}
                      className={`px-2.5 py-1 rounded-lg cursor-pointer ${imageMode === "local" ? "bg-[#004aad] text-white" : "bg-white text-gray-600 border border-gray-200"}`}
                    >
                      Local Photo
                    </button>
                    <button
                      type="button"
                      onClick={() => setImageMode("url")}
                      className={`px-2.5 py-1 rounded-lg cursor-pointer ${imageMode === "url" ? "bg-[#004aad] text-white" : "bg-white text-gray-600 border border-gray-200"}`}
                    >
                      Image URL
                    </button>
                  </div>
                  {imageMode === "local" ? (
                    <input
                      key="local-file"
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const reader = new FileReader();
                        reader.onload = (ev) => {
                          if (ev.target?.result) setFormImage(ev.target.result as string);
                        };
                        reader.readAsDataURL(file);
                      }}
                      className="w-full text-[11px] text-gray-600"
                    />
                  ) : (
                    <input
                      key="url-input"
                      type="url"
                      value={formImage}
                      onChange={(e) => setFormImage(e.target.value)}
                      placeholder="https://example.com/image.jpg"
                      className="w-full px-2.5 py-1.5 rounded-lg border border-gray-200 text-xs bg-white focus:outline-none focus:border-[#004aad]"
                    />
                  )}
                </div>
              )}
            </div>

            {/* Color circles row (from Screenshot 2) */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {COLOR_OPTIONS.map((c) => {
                const isSelected = formColor === c.value;
                return (
                  <button
                    key={c.value}
                    type="button"
                    onClick={() => setFormColor(c.value)}
                    style={{ backgroundColor: c.value }}
                    className={`w-6 h-6 rounded-full border transition-all cursor-pointer flex items-center justify-center ${c.border
                      } ${isSelected
                        ? "ring-2 ring-blue-600 scale-110 shadow-xs"
                        : "hover:scale-105"
                      }`}
                  >
                    {isSelected && (
                      <Check className="w-3 h-3 text-gray-700 stroke-[3]" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Google Keep-style Toolbar + More Menu */}
            <div className="relative flex items-center justify-between pt-1 border-t border-gray-100">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  title="Collaborator"
                  onClick={() => {
                    const email = window.prompt("Enter collaborator email to invite:");
                    if (email) setFormContent((prev) => `${prev}${prev ? "\n" : ""}[Collaborator: ${email}]`);
                  }}
                  className="w-8 h-8 rounded-full hover:bg-gray-100 text-gray-600 flex items-center justify-center transition cursor-pointer"
                >
                  <UserPlus className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  title="Add image"
                  onClick={() => setShowImagePicker((prev) => !prev)}
                  className={`w-8 h-8 rounded-full hover:bg-gray-100 flex items-center justify-center transition cursor-pointer ${showImagePicker ? "bg-gray-100 text-[#004aad]" : "text-gray-600"}`}
                >
                  <ImageIcon className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  title="Share note"
                  onClick={() => {
                    if (typeof navigator !== "undefined" && navigator.clipboard) {
                      navigator.clipboard.writeText(`${formTitle}\n${formContent}`);
                    }
                  }}
                  className="w-8 h-8 rounded-full hover:bg-gray-100 text-gray-600 flex items-center justify-center transition cursor-pointer"
                >
                  <Share2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  title={editingNote?.archived ? "Unarchive" : "Archive"}
                  onClick={() => {
                    if (editingNote) {
                      setNotes((prev) =>
                        prev.map((n) =>
                          n.id === editingNote.id ? { ...n, archived: !n.archived } : n
                        )
                      );
                    } else if (formTitle.trim() || formContent.trim()) {
                      setNotes((prev) => [
                        {
                          id: `note-${Date.now()}`,
                          title: formTitle.trim() || "Untitled",
                          content: formContent.trim(),
                          pinned: false,
                          archived: true,
                          color: formColor,
                          badge: "CLIKS",
                          badgeType: "cliks",
                        },
                        ...prev,
                      ]);
                    }
                    setFormTitle("");
                    setFormContent("");
                    setFormImage("");
                    setIsAddModalOpen(false);
                  }}
                  className="w-8 h-8 rounded-full hover:bg-gray-100 text-gray-600 flex items-center justify-center transition cursor-pointer"
                >
                  <Archive className="w-4 h-4" />
                </button>

                <div ref={moreMenuRef} className="relative">
                  <button
                    type="button"
                    title="More options"
                    onClick={() => setIsMoreMenuOpen((prev) => !prev)}
                    className={`w-8 h-8 rounded-full hover:bg-gray-100 text-gray-600 flex items-center justify-center transition cursor-pointer ${
                      isMoreMenuOpen ? "bg-gray-100" : ""
                    }`}
                  >
                    <MoreVertical className="w-4 h-4" />
                  </button>
                  {isMoreMenuOpen && (
                    <div className="absolute left-0 bottom-9 w-48 bg-white rounded-xl shadow-xl border border-gray-200 py-1.5 z-50 text-xs text-gray-700 font-medium">
                      <button
                        type="button"
                        onClick={() => {
                          const copyTitle = formTitle.trim() ? `${formTitle.trim()} (Copy)` : "Untitled (Copy)";
                          setNotes((prev) => [
                            {
                              id: `note-${Date.now()}`,
                              title: copyTitle,
                              content: formContent.trim(),
                              pinned: formPinned,
                              color: formColor,
                              badge: "CLIKS",
                              badgeType: "cliks",
                            },
                            ...prev,
                          ]);
                          setIsMoreMenuOpen(false);
                          setIsAddModalOpen(false);
                        }}
                        className="w-full px-3.5 py-2 text-left hover:bg-gray-50 flex items-center gap-2 cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5 text-gray-500" />
                        <span>Make a copy</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const nextState = !showCheckboxes;
                          setShowCheckboxes(nextState);
                          updateFormContent(
                            formContent
                              .split("\n")
                              .map((line) =>
                                nextState
                                  ? line.startsWith("☐ ")
                                    ? line
                                    : `☐ ${line}`
                                  : line.startsWith("☐ ")
                                    ? line.slice(2)
                                    : line
                              )
                              .join("\n")
                          );
                          setIsMoreMenuOpen(false);
                        }}
                        className="w-full px-3.5 py-2 text-left hover:bg-gray-50 cursor-pointer"
                      >
                        {showCheckboxes ? "Hide checkboxes" : "Show checkboxes"}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (editingNote) {
                            setNotes((prev) => prev.filter((n) => n.id !== editingNote.id));
                          }
                          setFormTitle("");
                          updateFormContent("");
                          setFormImage("");
                          setIsMoreMenuOpen(false);
                          setIsAddModalOpen(false);
                        }}
                        className="w-full px-3.5 py-2 text-left text-red-600 hover:bg-red-50 border-t border-gray-100 mt-1 cursor-pointer"
                      >
                        Delete note
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  title="Undo"
                  onClick={handleUndo}
                  disabled={undoStack.length === 0}
                  className="w-8 h-8 rounded-full hover:bg-gray-100 text-gray-600 disabled:text-gray-300 flex items-center justify-center transition cursor-pointer"
                >
                  <Undo2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  title="Redo"
                  onClick={handleRedo}
                  disabled={redoStack.length === 0}
                  className="w-8 h-8 rounded-full hover:bg-gray-100 text-gray-600 disabled:text-gray-300 flex items-center justify-center transition cursor-pointer"
                >
                  <Redo2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Save Note Button: Dark Pill button matching Screenshot 2 */}
            <button
              type="submit"
              className="w-full h-11 bg-[#262626] hover:bg-[#171717] text-white font-bold text-[14px] rounded-xl shadow-sm transition active:scale-[0.99] cursor-pointer mt-1"
            >
              {editingNote ? "Save Changes" : "Save Note"}
            </button>
          </form>
        </div>
      )}
    </aside>
  );
};

