"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { SiteHeader } from "@/components/site-header";

const STATUS_LINES = [
  "Reading your notes...",
  "Finding the key ideas...",
  "Writing your questions...",
  "Polishing the explanations...",
];

export function LoadingScreen({ onCancel }: { onCancel: () => void }) {
  const [line, setLine] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setLine((current) => (current + 1) % STATUS_LINES.length);
    }, 2200);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div>
      <section className="hero-surface relative overflow-hidden text-white">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute -right-24 -top-28 size-[420px] rounded-full bg-white/10 blur-3xl" />
          <div className="absolute -left-44 bottom-[-140px] size-[520px] rounded-full border border-white/10" />
          <div className="absolute right-[6%] top-[10%] h-[540px] w-[280px] rotate-[28deg] rounded-full border border-white/10 bg-white/[0.04]" />
        </div>
        <SiteHeader variant="app" onNewQuiz={onCancel} />
        <div className="relative mx-auto max-w-3xl px-4 pb-24 pt-28 text-center sm:px-6 sm:pt-32">
          <p className="flex items-center justify-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/70">
            <span className="inline-block size-1.5 rounded-full bg-white/80" />
            Working on it
          </p>
          <h1 className="mt-3 text-balance text-4xl font-semibold tracking-[-0.035em] sm:text-5xl">
            Building your <span className="font-serif font-normal italic">quiz.</span>
          </h1>
        </div>
      </section>

      <main className="paper-surface relative -mt-12 rounded-t-[2.5rem] px-4 pb-20 sm:px-6">
        <div className="relative z-10 mx-auto -mt-16 max-w-3xl space-y-4">
          <Card
            className="gap-0 rounded-[24px] border-black/5 bg-white p-6 shadow-[0_30px_70px_-40px_rgba(17,18,20,0.4)] sm:p-7"
            aria-busy="true"
          >
            <div className="flex items-center gap-3">
              <span className="flex size-9 items-center justify-center rounded-full bg-[#111214] text-white">
                <Loader2 size={16} className="animate-spin" aria-hidden="true" />
              </span>
              <p role="status" aria-live="polite" className="text-sm font-medium text-[#16171a]">
                {STATUS_LINES[line]}
              </p>
            </div>
            <div className="mt-5 space-y-2.5" aria-hidden="true">
              <Skeleton className="h-3.5 w-24 rounded-full bg-[#ececef]" />
              <Skeleton className="h-3.5 w-full rounded-full bg-[#ececef]" />
              <Skeleton className="h-3.5 w-11/12 rounded-full bg-[#ececef]" />
              <Skeleton className="h-3.5 w-2/3 rounded-full bg-[#ececef]" />
            </div>
          </Card>

          <Card
            className="gap-0 rounded-[24px] border-black/5 bg-white p-6 shadow-[0_30px_70px_-40px_rgba(17,18,20,0.4)] sm:p-7"
            aria-hidden="true"
          >
            <div className="flex items-center justify-between gap-3">
              <Skeleton className="h-3.5 w-28 rounded-full bg-[#ececef]" />
              <Skeleton className="h-3.5 w-10 rounded-full bg-[#ececef]" />
            </div>
            <Skeleton className="mt-3 h-2 w-full rounded-full bg-[#ececef]" />
            <div className="mt-6 space-y-2.5">
              <Skeleton className="h-5 w-full rounded-full bg-[#ececef]" />
              <Skeleton className="h-5 w-3/4 rounded-full bg-[#ececef]" />
            </div>
            <div className="mt-6 space-y-2.5">
              {[0, 1, 2, 3].map((row) => (
                <Skeleton key={row} className="h-12 w-full rounded-2xl bg-[#f1f1f3]" />
              ))}
            </div>
          </Card>

          <p className="pt-1 text-center text-xs text-[#7b7e85]">
            This usually takes a few seconds. Keep this tab open.
          </p>
        </div>
      </main>
    </div>
  );
}
