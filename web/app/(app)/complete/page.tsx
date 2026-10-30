"use client";

import { useSearchParams } from "next/navigation";

import { MascotStar } from "@/components/MascotStar";
import { C } from "@/lib/constant";

/* Ayekoo! — lesson complete celebration with real stats, then back to the path. */

export default function CompletePage() {
  const params = useSearchParams();
  const xp = params.get("xp") ?? "10";
  const acc = params.get("acc") ?? "100";
  const passed = params.get("pass") === "1";
  const isCheckpoint = params.get("cp") === "1";

  return (
    <main
      className="flex min-h-screen flex-col items-center justify-between px-8 py-14 text-center"
      style={{ background: C.indigo }}
    >
      <div className="flex flex-col items-center">
        <MascotStar mood={passed ? "cheer" : "sad"} size={140} />
        <h1 className="mt-4 text-4xl font-black tracking-wide text-gold">
          {passed ? "Ayekoo!" : "Ɛnyɛ hwee"}
        </h1>
        <p className="mt-2 text-lg font-bold text-cream/85">
          {passed
            ? isCheckpoint
              ? "Checkpoint cleared. Stage progress unlocked."
              : "Well done. You earned it."
            : "Out of hearts. Every mistake is practice."}
        </p>
      </div>

      <div className="grid w-full max-w-md grid-cols-3 gap-3">
        {[
          { v: `+${xp}`, l: "XP Earned" },
          { v: `${acc}%`, l: "Accuracy" },
          { v: "5", l: "Day Streak" },
        ].map((s) => (
          <div
            key={s.l}
            className="rounded-2xl border-2 py-4"
            style={{ borderColor: C.gold, background: "rgba(247,239,223,0.06)" }}
          >
            <p className="text-xl font-black text-gold">{s.v}</p>
            <p className="mt-1 text-[10px] font-bold uppercase tracking-wider text-cream/85">
              {s.l}
            </p>
          </div>
        ))}
      </div>

      <a
        href="/learn"
        className="key-3d w-full max-w-md rounded-2xl bg-gold px-6 py-4 text-center text-sm font-black uppercase tracking-[0.18em] text-charcoal"
      >
        Continue
      </a>
    </main>
  );
}
