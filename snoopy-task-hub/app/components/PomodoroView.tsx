"use client";
import { useEffect, useState } from "react";
import type { PomodoroSummary, Settings } from "../types";
import { api } from "../lib/api";
import { PomodoroPanel, type OnSession } from "./PomodoroModal";

// refreshKey bertambah setiap ada sesi baru tercatat, sehingga ringkasan ikut diperbarui.
export default function PomodoroView({ settings, onSession, refreshKey }: { settings: Settings; onSession: OnSession; refreshKey: number }) {
  const [sum, setSum] = useState<PomodoroSummary | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let alive = true;
    api.pomodoro.summary().then((s) => alive && (setSum(s), setFailed(false))).catch(() => alive && setFailed(true));
    return () => { alive = false; };
  }, [refreshKey]);

  const stats = sum && [
    { label: "Fokus Hari Ini", v: sum.today_focus_sessions, icon: "🔥" },
    { label: "Total Sesi Fokus", v: sum.completed_focus_sessions, icon: "🍅" },
    { label: "Menit Fokus", v: sum.total_focus_minutes, icon: "⏳" },
  ];
  return (
    <div className="mx-auto max-w-md space-y-4">
      <h1 className="text-center font-display text-3xl font-semibold">Quick Pomodoro ⏱️</h1>
      <div className="card rounded-[2rem] p-6"><PomodoroPanel settings={settings} onSession={onSession} /></div>
      {failed && <p className="card text-center text-sm text-muted">Ringkasan sesi belum bisa dimuat 🐾</p>}
      {stats && (
        <div className="grid grid-cols-3 gap-3">
          {stats.map((s) => (
            <div key={s.label} className="card p-4 text-center">
              <div className="text-2xl" aria-hidden>{s.icon}</div>
              <p className="font-display text-2xl font-semibold">{s.v}</p>
              <p className="text-xs text-muted">{s.label}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
