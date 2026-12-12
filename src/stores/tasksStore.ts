import { create } from "zustand";
import { persist } from "zustand/middleware";

export type TaskPriority = "P1" | "P2" | "P3";
export type RepeatRule = "None" | "Daily" | "Weekdays" | "Weekly";

export interface TaskProject {
  id: string;
  name: string;
  color: string;
  description?: string;
  workspace?: string;
  parentId?: string;
}

export interface TaskItem {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  priority: TaskPriority;
  dueDate: string; // YYYY-MM-DD
  dueTime?: string; // HH:mm
  reminder?: string;
  repeat: RepeatRule;
  repeatDays?: string[]; // ["Mon", "Wed", "Fri"]
  labels: string[];
  projectId: string;
  sectionId?: string;
  assignee?: string;
  imageUrl?: string;
  subtasks?: { id: string; title: string; completed: boolean }[];
  comments?: { id: string; text: string; createdAt: string }[];
  collaborators?: string[];
  favorite?: boolean;
}

interface TasksStore {
  projects: TaskProject[];
  tasks: TaskItem[];
  addProject: (name: string, color?: string, workspace?: string, parentId?: string, description?: string) => void;
  addTask: (task: Omit<TaskItem, "id">) => void;
  updateTask: (id: string, patch: Partial<Omit<TaskItem, "id">>) => void;
  toggleTask: (id: string) => void;
  rescheduleTask: (id: string, dueDate: string, dueTime?: string) => void;
  deleteTask: (id: string) => void;
  reorderTasks: (fromId: string, toId: string) => void;
}

const TODAY = new Date().toISOString().slice(0, 10);

export const useTasksStore = create<TasksStore>()(
  persist(
    (set) => ({
      projects: [],
      tasks: [
        {
          id: "tsk-1",
          title: "Review 1PLACEE Fresh Fruits banner images",
          description: "Check mobile & desktop crop before publishing.",
          completed: false,
          priority: "P1",
          dueDate: TODAY,
          dueTime: "10:30",
          reminder: "10 mins before",
          repeat: "None",
          labels: ["Urgent", "Design"],
          projectId: "store-ops",
          assignee: "Divya (Ops)",
        },
        {
          id: "tsk-2",
          title: "Approve B2B wholesale RFQ pricing tiers",
          description: "Verify GST margins for bulk buyers.",
          completed: false,
          priority: "P2",
          dueDate: TODAY,
          dueTime: "15:00",
          reminder: "30 mins before",
          repeat: "Weekly",
          repeatDays: ["Mon", "Thu"],
          labels: ["Work", "B2B"],
          projectId: "launch-q4",
          assignee: "You",
        },
      ],

      addProject: (name, color = "#FF6347", workspace, parentId, description) =>
        set((state) => ({
          projects: [
            ...state.projects,
            { id: `proj-${Date.now()}`, name: name.trim(), color, workspace, parentId, description: description?.trim() || undefined },
          ],
        })),

      addTask: (task) =>
        set((state) => ({
          tasks: [{ ...task, id: `tsk-${Date.now()}` }, ...state.tasks],
        })),

      updateTask: (id, patch) =>
        set((state) => ({
          tasks: state.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)),
        })),

      toggleTask: (id) =>
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === id ? { ...t, completed: !t.completed } : t
          ),
        })),

      rescheduleTask: (id, dueDate, dueTime) =>
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === id ? { ...t, dueDate, dueTime: dueTime ?? t.dueTime } : t
          ),
        })),

      deleteTask: (id) =>
        set((state) => ({
          tasks: state.tasks.filter((t) => t.id !== id),
        })),

      reorderTasks: (fromId, toId) =>
        set((state) => {
          const fromIdx = state.tasks.findIndex((t) => t.id === fromId);
          const toIdx = state.tasks.findIndex((t) => t.id === toId);
          if (fromIdx === -1 || toIdx === -1 || fromIdx === toIdx) return state;
          const next = [...state.tasks];
          const [moved] = next.splice(fromIdx, 1);
          next.splice(toIdx, 0, moved);
          return { tasks: next };
        }),
    }),
    { name: "1placee-tasks-storage-v2" }
  )
);

