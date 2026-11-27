"use client";
export type Notice = { text: string; kind: "success" | "error" } | null;

export default function Toast({ notice }: { notice: Notice }) {
  if (!notice) return null;
  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-[60] flex justify-center px-4">
      <p className={`card pointer-events-auto max-w-md px-5 py-3 text-sm font-semibold shadow-lg ${notice.kind === "error" ? "!bg-coral !text-white" : ""}`}>{notice.text}</p>
    </div>
  );
}
