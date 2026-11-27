export type Priority = "low" | "medium" | "high";
export type Task = { id: string; title: string; description: string; deadline: string; priority: Priority; category: string; done: boolean };
export type User = { name: string; avatar: string; email?: string };
export type Settings = { dark: boolean; notify: boolean; focus: number; short: number; long: number };
export type View = "dashboard" | "tasks" | "pomodoro" | "profile" | "settings";
export type Stage = "landing" | "login" | "app";
export type Mode = "focus" | "short" | "long";
export type TaskActions = {
  q: string;
  onToggle: (id: string) => void;
  onFocus: (t: Task) => void;
  onEdit: (t: Task) => void;
  onDelete: (id: string) => void;
};
export type DashboardSummary = {
  total: number; completed: number; incomplete: number; overdue: number; due_soon: number;
  by_priority: Record<Priority, number>; created_last_7_days: number; completed_last_7_days: number;
};
export type PomodoroSummary = {
  total_sessions: number; completed_focus_sessions: number; total_focus_minutes: number;
  today_focus_sessions: number; today_focus_minutes: number;
};
