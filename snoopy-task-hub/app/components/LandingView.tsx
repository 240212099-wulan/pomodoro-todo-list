"use client";
import { CottageCluster, Fireflies, HillsStrip, MoriLogo, Sun, TreeCluster } from "./Art";

export default function LandingView({ onStart }: { onStart: () => void }) {
  return (
    <main className="flex min-h-screen items-center justify-center p-4 sm:p-6">
      <div className="page-in relative w-full max-w-xl overflow-hidden rounded-[2.5rem] border border-line bg-card shadow-[var(--shadow)]">
        <div className="relative h-56 overflow-hidden bg-gradient-to-b from-[var(--sky-a)] to-[var(--card)] sm:h-64">
          <Sun className="absolute right-10 top-6 h-20 w-20 opacity-90" />
          <Fireflies />
          <HillsStrip className="absolute inset-x-0 bottom-0 h-24 w-full" />
          <TreeCluster className="absolute bottom-0 left-0 h-40 w-auto sm:h-48" />
          <CottageCluster className="sway absolute bottom-0 right-2 h-40 w-auto sm:h-48" />
        </div>
        <div className="px-6 pb-9 pt-5 text-center sm:px-12">
          <MoriLogo size="lg" tagline />
          <p className="mx-auto mt-5 max-w-sm leading-relaxed text-muted">
            Sebuah kebun kecil untuk mencatat tugas, menjaga fokus, dan tumbuh pelan-pelan, satu langkah setiap hari.
          </p>
          <button onClick={onStart} className="btn mt-7 px-9 py-3 text-lg">Masuk ke kebun</button>
        </div>
      </div>
    </main>
  );
}
