"use client";

import { useState } from "react";
import type { User } from "../types";

const SVG_AVATARS = [
  "svg:spiderman",
  "svg:spider",
  "svg:web",
  "svg:venom",
  "svg:spidey",
  "svg:mask",
];

const EMOJI_AVATARS = [
  "🕷️", "🕸️", "❤️", "💙", "🦇", "🐈‍⬛",
  "🐼", "🐺", "🦊", "🐈", "🌃", "⭐",
];

const AVATARS = [...SVG_AVATARS, ...EMOJI_AVATARS];

export function Avatar({
  value,
  className = "",
}: {
  value: string;
  className?: string;
}) {
  if (!value.startsWith("svg:")) {
    return <span className={className}>{value}</span>;
  }

  const id = value.slice(4);

  return (
    <svg
      viewBox="0 0 64 64"
      className={className || "h-full w-full"}
      aria-hidden="true"
    >
      {/* SPIDERMAN */}
      {id === "spiderman" && (
        <>
          <circle cx="32" cy="32" r="27" fill="#dc2626" />
          <path
            d="M32 5 V59 M5 32 H59 M13 13 L51 51 M51 13 L13 51"
            stroke="#7f1d1d"
            strokeWidth="1.5"
            fill="none"
          />
          <path
            d="M8 18 Q32 32 56 18 M8 46 Q32 32 56 46"
            stroke="#7f1d1d"
            strokeWidth="1.5"
            fill="none"
          />
          <path
            d="M12 25 Q20 19 29 29 Q20 39 12 35 Z"
            fill="white"
            stroke="#111827"
            strokeWidth="2"
          />
          <path
            d="M52 25 Q44 19 35 29 Q44 39 52 35 Z"
            fill="white"
            stroke="#111827"
            strokeWidth="2"
          />
        </>
      )}

      {/* SPIDER */}
      {id === "spider" && (
        <>
          <circle cx="32" cy="32" r="15" fill="#111827" />
          <circle cx="32" cy="12" r="6" fill="#111827" />
          <g
            stroke="#111827"
            strokeWidth="4"
            strokeLinecap="round"
            fill="none"
          >
            <path d="M20 23 L9 15 L5 7" />
            <path d="M17 31 L5 29 L3 22" />
            <path d="M18 40 L7 48 L5 56" />
            <path d="M44 23 L55 15 L59 7" />
            <path d="M47 31 L59 29 L61 22" />
            <path d="M46 40 L57 48 L59 56" />
          </g>
          <circle cx="27" cy="30" r="2" fill="white" />
          <circle cx="37" cy="30" r="2" fill="white" />
        </>
      )}

      {/* SPIDER WEB */}
      {id === "web" && (
        <>
          <circle cx="32" cy="32" r="28" fill="#172554" />
          <g
            stroke="white"
            strokeWidth="1.5"
            fill="none"
          >
            <path d="M32 4 V60 M4 32 H60 M12 12 L52 52 M52 12 L12 52" />
            <circle cx="32" cy="32" r="10" />
            <circle cx="32" cy="32" r="19" />
            <circle cx="32" cy="32" r="27" />
          </g>
          <circle cx="32" cy="32" r="4" fill="#ef4444" />
        </>
      )}

      {/* VENOM */}
      {id === "venom" && (
        <>
          <path
            d="M32 4 Q57 5 59 32 Q58 59 32 60 Q6 59 5 32 Q6 5 32 4"
            fill="#111827"
          />
          <path
            d="M10 23 Q24 12 29 30 Q20 36 10 23"
            fill="white"
          />
          <path
            d="M54 23 Q40 12 35 30 Q44 36 54 23"
            fill="white"
          />
          <path
            d="M24 42 Q32 37 40 42 L36 57 L32 49 L28 57 Z"
            fill="#ef4444"
          />
        </>
      )}

      {/* SPIDEY BLUE */}
      {id === "spidey" && (
        <>
          <circle cx="32" cy="32" r="27" fill="#2563eb" />
          <path
            d="M32 5 V59 M5 32 H59 M12 12 L52 52 M52 12 L12 52"
            stroke="#1e3a8a"
            strokeWidth="2"
          />
          <path
            d="M11 25 Q22 19 29 30 Q21 38 11 34 Z"
            fill="white"
            stroke="#111827"
            strokeWidth="2"
          />
          <path
            d="M53 25 Q42 19 35 30 Q43 38 53 34 Z"
            fill="white"
            stroke="#111827"
            strokeWidth="2"
          />
        </>
      )}

      {/* SPIDERMAN MASK */}
      {id === "mask" && (
        <>
          <path
            d="M32 4 Q57 8 55 34 Q52 53 32 61 Q12 53 9 34 Q7 8 32 4"
            fill="#dc2626"
            stroke="#991b1b"
            strokeWidth="2"
          />
          <path
            d="M32 5 L32 59 M12 17 L52 47 M52 17 L12 47"
            stroke="#991b1b"
            strokeWidth="1.5"
          />
          <path
            d="M13 26 Q23 19 29 32 Q20 39 13 26"
            fill="white"
            stroke="#111827"
            strokeWidth="2"
          />
          <path
            d="M51 26 Q41 19 35 32 Q44 39 51 26"
            fill="white"
            stroke="#111827"
            strokeWidth="2"
          />
        </>
      )}
    </svg>
  );
}

export default function ProfileView({
  user,
  onSave,
}: {
  user: User;
  onSave: (u: User) => Promise<void>;
}) {
  const [name, setName] = useState(user.name);
  const [avatar, setAvatar] = useState(user.avatar);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) return;

    setBusy(true);
    setError("");

    try {
      await onSave({
        ...user,
        name: name.trim(),
        avatar,
      });

      setSaved(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to save profile"
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-md space-y-5">

      {/* PROFILE CARD */}
      <div className="relative overflow-hidden rounded-[2rem] border-2 border-red-600 bg-gradient-to-br from-red-600 via-red-700 to-blue-950 p-8 text-center text-white shadow-xl">

        <div className="absolute -right-5 -top-8 text-8xl opacity-10">
          🕷️
        </div>

        <div className="absolute -bottom-6 -left-5 text-8xl opacity-10">
          🕸️
        </div>

        <div className="relative mx-auto grid h-24 w-24 place-items-center rounded-full border-4 border-white bg-white/20 text-6xl shadow-lg">
          <Avatar
            value={avatar}
            className={
              avatar.startsWith("svg:")
                ? "h-16 w-16"
                : ""
            }
          />
        </div>

        <h1 className="relative mt-4 font-display text-2xl font-bold">
          {name || "Your Name"}
        </h1>

        <p className="relative mt-1 text-sm text-red-100">
          Your Friendly Neighborhood Developer 🕷️
        </p>

        <div className="relative mt-4 flex justify-center gap-2">
          <span className="rounded-full bg-red-500 px-4 py-1 text-xs font-bold">
            SPIDER
          </span>
          <span className="rounded-full bg-blue-600 px-4 py-1 text-xs font-bold">
            HERO
          </span>
        </div>
      </div>

      {/* EDIT PROFILE */}
      <form
        onSubmit={submit}
        className="space-y-5 rounded-[2rem] border-2 border-red-200 bg-white p-6 shadow-lg dark:border-red-900 dark:bg-slate-950"
      >
        <div>
          <h2 className="font-display text-xl font-bold text-red-600">
            🕷️ Edit Your Profile
          </h2>

          <p className="mt-1 text-sm text-muted">
            Customize your superhero identity.
          </p>
        </div>

        {/* NICKNAME */}
        <label className="block text-sm font-bold">
          Nickname
          <input
            value={name}
            maxLength={20}
            onChange={(e) => {
              setName(e.target.value);
              setSaved(false);
            }}
            placeholder="Enter your nickname..."
            className="input mt-2 border-red-200 focus:border-red-500 focus:ring-red-500"
          />
        </label>

        {/* AVATAR */}
        <div>
          <p className="text-sm font-bold">
            Choose Your Spider Avatar 🕸️
          </p>

          <div className="mt-3 grid max-h-56 grid-cols-5 gap-3 overflow-y-auto p-1 sm:grid-cols-6">
            {AVATARS.map((a) => (
              <button
                type="button"
                key={a}
                onClick={() => {
                  setAvatar(a);
                  setSaved(false);
                }}
                aria-pressed={avatar === a}
                aria-label={`Select avatar ${a}`}
                className={`grid aspect-square place-items-center rounded-2xl border-2 text-2xl transition duration-200 hover:scale-110 ${
                  avatar === a
                    ? "border-red-600 bg-red-100 shadow-md dark:bg-red-950"
                    : "border-slate-200 bg-slate-50 hover:border-blue-500 dark:border-slate-700 dark:bg-slate-900"
                }`}
              >
                <Avatar
                  value={a}
                  className={
                    a.startsWith("svg:")
                      ? "h-10 w-10"
                      : ""
                  }
                />
              </button>
            ))}
          </div>
        </div>

        {/* SAVE BUTTON */}
        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-2xl bg-gradient-to-r from-red-600 to-blue-700 py-3 font-bold text-white shadow-lg transition hover:scale-[1.02] hover:from-red-700 hover:to-blue-800 disabled:opacity-60"
        >
          {busy ? "Saving..." : "🕷️ Save Profile"}
        </button>

        {error && (
          <p
            role="alert"
            className="text-center text-sm font-semibold text-red-500"
          >
            {error}
          </p>
        )}

        {saved && (
          <p className="text-center text-sm font-semibold text-green-600">
            ❤️ Profile saved successfully!
          </p>
        )}

      </form>

      <p className="text-center text-xs text-muted">
        With great power comes great responsibility. 🕷️
      </p>

    </div>
  );
}
