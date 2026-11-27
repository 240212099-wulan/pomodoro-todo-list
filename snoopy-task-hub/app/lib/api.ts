// Semua komunikasi ke backend FastAPI ada di file ini (frontend TIDAK mengakses database langsung).
import type { DashboardSummary, Mode, PomodoroSummary, Settings, Task, User } from "../types";

const BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";
const TOKEN_KEY = "sth-token";

// Hanya token login yang disimpan di browser. Data task/profil/settings tetap di database.
export const tokenStore = {
  get: () => { try { return localStorage.getItem(TOKEN_KEY); } catch { return null; } },
  set: (t: string) => { try { localStorage.setItem(TOKEN_KEY, t); } catch {} },
  clear: () => { try { localStorage.removeItem(TOKEN_KEY); } catch {} },
};

export class ApiError extends Error {
  constructor(message: string, public status: number) { super(message); }
}

let onUnauthorized: (() => void) | null = null;
export const setUnauthorizedHandler = (fn: (() => void) | null) => { onUnauthorized = fn; };

function messageFrom(data: unknown): string {
  const detail = (data as { detail?: unknown } | null)?.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail) && detail[0]?.msg) return String(detail[0].msg).replace(/^Value error, /, "");
  return "Terjadi kesalahan pada server";
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = tokenStore.get();
  let res: Response;
  try {
    res = await fetch(`${BASE}${path}`, {
      ...init,
      headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    });
  } catch {
    throw new ApiError("Tidak bisa terhubung ke server. Pastikan backend sudah berjalan.", 0);
  }
  if (res.status === 204) return undefined as T;
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const isAuthForm = path.startsWith("/api/auth/login") || path.startsWith("/api/auth/register");
    if (res.status === 401 && token && !isAuthForm) { tokenStore.clear(); onUnauthorized?.(); }
    throw new ApiError(messageFrom(data), res.status);
  }
  return data as T;
}

const json = (method: string, body: unknown): RequestInit => ({ method, body: JSON.stringify(body) });
const tzOffset = () => -new Date().getTimezoneOffset(); // WIB = 420

// --- Task: bentuk di backend (is_completed, deadline null) <-> bentuk di UI (done, deadline "") ---
type ApiTask = { id: number; title: string; description: string; deadline: string | null; priority: Task["priority"]; category: string; is_completed: boolean };
const toTask = (t: ApiTask): Task => ({ id: String(t.id), title: t.title, description: t.description, deadline: t.deadline ?? "", priority: t.priority, category: t.category, done: t.is_completed });
const toBody = (t: Omit<Task, "id" | "done">) => ({ title: t.title, description: t.description, deadline: t.deadline || null, priority: t.priority, category: t.category });

type AuthResult = { access_token: string; user: User };

export const api = {
  register: (name: string, email: string, password: string) => request<AuthResult>("/api/auth/register", json("POST", { name, email, password })),
  login: (email: string, password: string) => request<AuthResult>("/api/auth/login", json("POST", { email, password })),
  me: () => request<User>("/api/auth/me"),

  tasks: {
    list: async () => (await request<ApiTask[]>("/api/tasks")).map(toTask),
    create: async (t: Task) => toTask(await request<ApiTask>("/api/tasks", json("POST", toBody(t)))),
    update: async (t: Task) => toTask(await request<ApiTask>(`/api/tasks/${t.id}`, json("PUT", { ...toBody(t), is_completed: t.done }))),
    setDone: async (id: string, done: boolean) => toTask(await request<ApiTask>(`/api/tasks/${id}`, json("PATCH", { is_completed: done }))),
    remove: (id: string) => request<void>(`/api/tasks/${id}`, { method: "DELETE" }),
  },

  dashboard: () => request<DashboardSummary & { upcoming: ApiTask[] }>(`/api/dashboard/summary?tz_offset=${tzOffset()}`),

  profile: { update: (u: User) => request<User>("/api/profile", json("PUT", { name: u.name, avatar: u.avatar })) },
  settings: {
    get: () => request<Settings>("/api/settings"),
    update: (s: Settings) => request<Settings>("/api/settings", json("PUT", s)),
  },

  pomodoro: {
    record: (mode: Mode, minutes: number, taskId?: string) =>
      request("/api/pomodoro/sessions", json("POST", { session_type: mode, duration: minutes, completed: true, task_id: taskId ? Number(taskId) : null })),
    summary: () => request<PomodoroSummary>(`/api/pomodoro/summary?tz_offset=${tzOffset()}`),
  },
};
