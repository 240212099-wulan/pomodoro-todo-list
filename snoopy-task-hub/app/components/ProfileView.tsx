"use client";
import { useState } from "react";
import type { User } from "../types";

const EMOJI_AVATARS = [
  "👧🏼", "🐰", "🦊", "🐼", "🐻", "🐨",
  "🐯", "🦁", "🐹", "🐸", "0", "🦢",
  "🦄", "🐧", "🐙", "🦋", "🐢", "🐳",
  "🐑", "🦦", "🐿️", "🦉", "🐷", "🐮",
];

const SVG_AVATARS = ["svg:mochi", "svg:cloud", "svg:star", "svg:strawberry"];
const AVATARS = [...SVG_AVATARS, ...EMOJI_AVATARS];

const Face = () => (
  <>
    <circle cx="25" cy="36" r="2.6" fill="#4a3b3b" />
    <circle cx="39" cy="36" r="2.6" fill="#4a3b3b" />
    <ellipse cx="19" cy="41" rx="3.5" ry="2.2" fill="#ffa8b8" opacity=".8" />
    <ellipse cx="45" cy="41" rx="3.5" ry="2.2" fill="#ffa8b8" opacity=".8" />
    <path d="M28.5 41.5 Q32 45 35.5 41.5" stroke="#4a3b3b" strokeWidth="2" fill="none" strokeLinecap="round" />
  </>
);

// Dipakai juga di tempat lain (navbar, dll) supaya avatar SVG ikut tampil
export function Avatar({ value, className = "" }: { value: string; className?: string }) {
  if (!value.startsWith("svg:")) return <span className={className}>{value}</span>;
  const id = value.slice(4);
  return (
    <svg viewBox="0 0 64 64" className={className || "h-full w-full"} aria-hidden="true">
      {id === "mochi" && (
        <>
          <ellipse cx="32" cy="38" rx="25" ry="21" fill="#fff4e6" stroke="#f3d9bd" strokeWidth="2" />
          <path d="M22 18 Q32 10 42 18" stroke="#9bd6a3" strokeWidth="5" fill="none" strokeLinecap="round" />
          <Face />
        </>
      )}
      {id === "cloud" && (
        <>
          <path d="M18 50 Q6 50 8 38 Q9 28 20 29 Q22 14 36 16 Q48 17 48 29 Q58 29 57 40 Q56 50 46 50 Z" fill="#e3f2ff" stroke="#bcdcf7" strokeWidth="2" strokeLinejoin="round" />
          <Face />
        </>
      )}
      {id === "star" && (
        <>
          <path d="M32 6 L39 24 L58 25 L43 37 L48 56 L32 45 L16 56 L21 37 L6 25 L25 24 Z" fill="#ffe27a" stroke="#f5c93d" strokeWidth="2" strokeLinejoin="round" />
          <g transform="translate(0 2)"><Face /></g>
        </>
      )}
      {id === "strawberry" && (
        <>
          <path d="M12 24 Q32 14 52 24 Q54 44 32 58 Q10 44 12 24 Z" fill="#ff6f7d" stroke="#e8505f" strokeWidth="2" strokeLinejoin="round" />
          <path d="M20 22 L26 10 L32 18 L38 10 L44 22 Q32 26 20 22 Z" fill="#7ccf8a" stroke="#5db36c" strokeWidth="2" strokeLinejoin="round" />
          <g fill="#ffd1d6">
            <circle cx="20" cy="34" r="1.2" /><circle cx="44" cy="34" r="1.2" />
            <circle cx="24" cy="50" r="1.2" /><circle cx="40" cy="50" r="1.2" />
            <circle cx="32" cy="54" r="1.2" />
          </g>
          <g transform="translate(0 -3)"><Face /></g>
        </>
      )}
    </svg>
  );
}

export default function ProfileView({ user, onSave }: { user: User; onSave: (u: User) => Promise<void> }) {
  const [name, setName] = useState(user.name);
  const [avatar, setAvatar] = useState(user.avatar);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setBusy(true); setError("");
    try { await onSave({ ...user, name: name.trim(), avatar }); setSaved(true); }
    catch (err) { setError(err instanceof Error ? err.message : "Gagal menyimpan profil"); }
    finally { setBusy(false); }
  };
  return (
    <div className="mx-auto max-w-md space-y-5">
      <div className="card rounded-[2rem] p-8 text-center">
        <div className="mx-auto grid h-24 w-24 place-items-center rounded-full bg-accent/40 text-6xl">
          <Avatar value={avatar} className={avatar.startsWith("svg:") ? "h-16 w-16" : ""} />
        </div>
        <h1 className="mt-3 font-display text-2xl font-semibold">{name || "…"}</h1>
        <p className="text-sm text-muted">Pelajar & Developer</p>
      </div>
      <form onSubmit={submit} className="card space-y-4">
        <h2 className="font-display text-xl font-semibold">Edit Profil</h2>
        <label className="block text-sm font-semibold">Nickname
          <input value={name} maxLength={20} onChange={(e) => { setName(e.target.value); setSaved(false); }} className="input mt-1 font-normal" />
        </label>
        <div>
          <p className="text-sm font-semibold">Avatar</p>
          <div className="mt-2 grid max-h-56 grid-cols-5 gap-2 overflow-y-auto p-1 sm:grid-cols-6">
            {AVATARS.map((a) => (
              <button
                type="button"
                key={a}
                onClick={() => { setAvatar(a); setSaved(false); }}
                aria-pressed={avatar === a}
                aria-label={`Pilih avatar ${a}`}
                className={`grid aspect-square place-items-center rounded-2xl border-2 text-2xl transition hover:scale-105 ${avatar === a ? "border-accent bg-accent/30" : "border-line"}`}
              >
                <Avatar value={a} className={a.startsWith("svg:") ? "h-9 w-9" : ""} />
              </button>
            ))}
          </div>
        </div>
        <button type="submit" disabled={busy} className="btn w-full disabled:opacity-60">{busy ? "Menyimpan…" : "Simpan Profil"}</button>
        {error && <p role="alert" className="text-center text-sm font-semibold text-coral">{error}</p>}
        {saved && <p className="text-center text-sm text-muted">Profil tersimpan 👧🏼</p>}
      </form>
    </div>
  );
} 
aku mau temanya jadi spiderman ganti codenya
