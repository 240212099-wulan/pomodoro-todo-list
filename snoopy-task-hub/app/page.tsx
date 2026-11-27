"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { DashboardSummary, Settings, Stage, Task, TaskActions, User, View } from "./types";
import { ApiError, api, setUnauthorizedHandler, tokenStore } from "./lib/api";
import { isUrgent } from "./lib/utils";
import LandingView from "./components/LandingView";
import LoginView, { type AuthForm, type AuthMode } from "./components/LoginView";
import Header from "./components/Header";
import Sidebar from "./components/Sidebar";
import DashboardView from "./components/DashboardView";
import TasksView from "./components/TasksView";
import TaskModal from "./components/TaskModal";
import PomodoroModal, { type OnSession } from "./components/PomodoroModal";
import PomodoroView from "./components/PomodoroView";
import ProfileView from "./components/ProfileView";
import SettingsView from "./components/SettingsView";
import Toast, { type Notice } from "./components/Toast";

const DEFAULTS: Settings = { dark: false, notify: true, focus: 25, short: 5, long: 15 };
const errMsg = (e: unknown) => (e instanceof Error ? e.message : "Terjadi kesalahan");

export default function Home() {
  const [booting, setBooting] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [settings, setSettings] = useState<Settings>(DEFAULTS);
  const [data, setData] = useState<"loading" | "ready" | "error">("loading");
  const [dataError, setDataError] = useState("");
  const [notice, setNotice] = useState<Notice>(null);
  const [pomoKey, setPomoKey] = useState(0);
  const [stage, setStage] = useState<Stage>("landing");
  const [view, setView] = useState<View>("dashboard");
  const [side, setSide] = useState(false);
  const [query, setQuery] = useState("");
  const [edit, setEdit] = useState<Task | "new" | null>(null);
  const [focus, setFocus] = useState<Task | null>(null);
  const noticeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const pendingSettings = useRef<Settings | null>(null);

  const notify = useCallback((text: string, kind: "success" | "error" = "success") => {
    setNotice({ text, kind });
    clearTimeout(noticeTimer.current);
    noticeTimer.current = setTimeout(() => setNotice(null), 3500);
  }, []);

  // Kembali ke kondisi awal (dipakai saat logout atau sesi login berakhir).
  const resetSession = useCallback((to: Stage) => {
    clearTimeout(saveTimer.current);
    pendingSettings.current = null;
    setUser(null); setTasks([]); setSummary(null); setSettings(DEFAULTS); setData("loading");
    setView("dashboard"); setSide(false); setQuery(""); setEdit(null); setFocus(null); setStage(to);
  }, []);

  const loadData = useCallback(async () => {
    setData("loading");
    try {
      const [t, s, sum] = await Promise.all([api.tasks.list(), api.settings.get(), api.dashboard()]);
      setTasks(t); setSettings(s); setSummary(sum); setData("ready");
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) return; // ditangani handler sesi berakhir
      setDataError(errMsg(e)); setData("error");
    }
  }, []);

  const refreshSummary = async () => { try { setSummary(await api.dashboard()); } catch {} };

  useEffect(() => {
    setUnauthorizedHandler(() => { resetSession("login"); notify("Sesi login berakhir, silakan masuk lagi 🐾", "error"); });
    return () => setUnauthorizedHandler(null);
  }, [resetSession, notify]);

  useEffect(() => {
    (async () => {
      if (tokenStore.get()) {
        try { setUser(await api.me()); setStage("app"); loadData(); }
        catch (e) { if (!(e instanceof ApiError && e.status === 401)) notify(errMsg(e), "error"); }
      }
      setBooting(false);
    })();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { document.documentElement.classList.toggle("dark", settings.dark); }, [settings.dark]);

  if (booting) return null;

  const auth = async (mode: AuthMode, f: AuthForm) => {
    const res = mode === "register" ? await api.register(f.name, f.email, f.password) : await api.login(f.email, f.password);
    tokenStore.set(res.access_token);
    setUser(res.user); setStage("app"); loadData();
  };

  const logout = async () => {
    if (pendingSettings.current) { try { await api.settings.update(pendingSettings.current); } catch {} } // simpan perubahan terakhir
    tokenStore.clear();
    resetSession("landing");
  };

  const save = async (t: Task) => {
    try {
      const saved = t.id ? await api.tasks.update(t) : await api.tasks.create(t);
      setTasks((p) => (p.some((x) => x.id === saved.id) ? p.map((x) => (x.id === saved.id ? saved : x)) : [...p, saved]));
      setEdit(null);
      notify(t.id ? "Tugas berhasil diperbarui ✏️" : "Tugas berhasil ditambahkan 🐾");
      refreshSummary();
    } catch (e) { notify(errMsg(e), "error"); } // modal tetap terbuka agar bisa dicoba lagi
  };

  const setDone = async (id: string, done?: boolean): Promise<boolean> => {
    const cur = tasks.find((x) => x.id === id);
    if (!cur) return false;
    try {
      const saved = await api.tasks.setDone(id, done ?? !cur.done);
      setTasks((p) => p.map((x) => (x.id === id ? saved : x)));
      refreshSummary();
      return true;
    } catch (e) { notify(errMsg(e), "error"); return false; }
  };

  const remove = async (id: string) => {
    if (!confirm("Hapus tugas ini?")) return;
    try {
      await api.tasks.remove(id);
      setTasks((p) => p.filter((x) => x.id !== id));
      notify("Tugas dihapus 🗑️");
      refreshSummary();
    } catch (e) { notify(errMsg(e), "error"); }
  };

  // Tampilan langsung berubah; penyimpanan ke backend ditunda 0,5 detik agar tidak kirim request di setiap ketikan.
  const changeSettings = (s: Settings) => {
    setSettings(s);
    pendingSettings.current = s;
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(async () => {
      try { await api.settings.update(s); if (pendingSettings.current === s) pendingSettings.current = null; }
      catch (e) { notify(errMsg(e), "error"); }
    }, 500);
  };

  const onSession: OnSession = async (mode, minutes, taskId) => {
    try { await api.pomodoro.record(mode, minutes, taskId); setPomoKey((k) => k + 1); notify("Sesi Pomodoro tercatat 🍅"); }
    catch (e) { notify(errMsg(e), "error"); }
  };

  const saveProfile = async (u: User) => { setUser(await api.profile.update(u)); };

  const nav = (v: View) => { setView(v); setSide(false); };
  const a: TaskActions = { q: query, onToggle: (id) => { setDone(id); }, onFocus: setFocus, onEdit: setEdit, onDelete: remove };

  let page: React.ReactNode;
  if (stage === "landing") page = <LandingView onStart={() => setStage("login")} />;
  else if (stage === "login" || !user) page = <LoginView onBack={() => setStage("landing")} onSubmit={auth} />;
  else {
    const gate = data === "loading" ? (
      <p className="card text-center text-muted">Memuat data… 🐾</p>
    ) : data === "error" ? (
      <div className="card text-center">
        <p className="font-semibold">{dataError}</p>
        <button onClick={loadData} className="btn mt-3">Coba lagi</button>
      </div>
    ) : null;
    page = (
      <div className="min-h-screen">
        <Header user={user} query={query} onQuery={setQuery} onMenu={() => setSide(true)} urgent={tasks.filter(isUrgent)} notify={settings.notify} onProfile={() => nav("profile")} />
        <Sidebar open={side} user={user} view={view} onNav={nav} onClose={() => setSide(false)} onLogout={logout} />
        <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
          {view === "dashboard" && (gate ?? (summary && <DashboardView name={user.name} tasks={tasks} summary={summary} a={a} onAdd={() => setEdit("new")} />))}
          {view === "tasks" && (gate ?? <TasksView tasks={tasks} a={a} onAdd={() => setEdit("new")} />)}
          {view === "pomodoro" && <PomodoroView settings={settings} onSession={onSession} refreshKey={pomoKey} />}
          {view === "profile" && <ProfileView user={user} onSave={saveProfile} />}
          {view === "settings" && <SettingsView s={settings} onChange={changeSettings} onLogout={logout} />}
        </main>
        {edit && <TaskModal task={edit === "new" ? null : edit} onSave={save} onClose={() => setEdit(null)} />}
        {focus && <PomodoroModal task={focus} settings={settings} onSession={onSession} onDone={async () => { if (await setDone(focus.id, true)) setFocus(null); }} onClose={() => setFocus(null)} />}
      </div>
    );
  }
  return <>{page}<Toast notice={notice} /></>;
}
