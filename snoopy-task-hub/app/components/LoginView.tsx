"use client";
import { useState } from "react";

export type AuthMode = "login" | "register";
export type AuthForm = { name: string; email: string; password: string };

export default function LoginView({ onSubmit, onBack }: { onSubmit: (mode: AuthMode, f: AuthForm) => Promise<void>; onBack: () => void }) {
  const [mode, setMode] = useState<AuthMode>("login");
  const [f, setF] = useState<AuthForm>({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const reg = mode === "register";
  const set = (k: keyof AuthForm, v: string) => { setF((p) => ({ ...p, [k]: v })); setError(""); };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (reg && !f.name.trim()) return setError("Nickname wajib diisi");
    if (reg && (f.password.length < 8 || !/[A-Za-z]/.test(f.password) || !/\d/.test(f.password)))
      return setError("Password minimal 8 karakter dan mengandung huruf serta angka");
    setBusy(true);
    try { await onSubmit(mode, { ...f, name: f.name.trim() }); }
    catch (err) { setError(err instanceof Error ? err.message : "Terjadi kesalahan"); }
    finally { setBusy(false); }
  };

  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <form onSubmit={submit} className="card w-full max-w-md rounded-[2rem] p-8">
        <div className="text-center text-5xl" aria-hidden>🐾</div>
        <h2 className="mt-3 text-center font-display text-3xl font-semibold">{reg ? "Kenalan Dulu Yuk!" : "Masuk Dulu Yuk!"}</h2>
        {reg && (
          <>
            <label className="mt-6 block text-sm font-semibold" htmlFor="nick">Nickname</label>
            <input id="nick" autoFocus required maxLength={20} value={f.name} onChange={(e) => set("name", e.target.value)} placeholder="Contoh: Lulu" className="input mt-1" />
          </>
        )}
        <label className="mt-4 block text-sm font-semibold" htmlFor="email">Email</label>
        <input id="email" type="email" required autoComplete="email" value={f.email} onChange={(e) => set("email", e.target.value)} placeholder="nama@email.com" className="input mt-1" />
        <label className="mt-4 block text-sm font-semibold" htmlFor="pw">Password</label>
        <input id="pw" type="password" required minLength={reg ? 8 : 1} maxLength={72} autoComplete={reg ? "new-password" : "current-password"} value={f.password} onChange={(e) => set("password", e.target.value)} placeholder={reg ? "Min. 8 karakter, huruf + angka" : "Password kamu"} className="input mt-1" />
        {error && <p role="alert" className="mt-3 rounded-2xl bg-coral/15 px-4 py-2 text-sm font-semibold text-coral">{error}</p>}
        <button type="submit" disabled={busy} className="btn mt-5 w-full disabled:opacity-60">{busy ? "Memproses…" : reg ? "Daftar & Masuk 🚀" : "Masuk ke Dashboard 🚀"}</button>
        <button type="button" onClick={() => { setMode(reg ? "login" : "register"); setError(""); }} className="mt-3 w-full text-sm font-semibold hover:underline">
          {reg ? "Sudah punya akun? Masuk" : "Belum punya akun? Daftar"}
        </button>
        <button type="button" onClick={onBack} className="mt-2 w-full text-sm text-muted hover:underline">← Kembali</button>
      </form>
    </main>
  );
}
