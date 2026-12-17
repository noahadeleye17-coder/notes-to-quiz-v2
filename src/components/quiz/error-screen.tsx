"use client";

import { AlertCircle, ArrowLeft, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SiteHeader } from "@/components/site-header";

type ErrorScreenProps = {
  message: string;
  onBack: () => void;
  onRetry: () => void;
};

export function ErrorScreen({ message, onBack, onRetry }: ErrorScreenProps) {
  return (
    <div>
      <section className="hero-surface relative overflow-hidden text-white">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute -right-24 -top-28 size-[420px] rounded-full bg-white/10 blur-3xl" />
          <div className="absolute -left-44 bottom-[-140px] size-[520px] rounded-full border border-white/10" />
          <div className="absolute right-[6%] top-[10%] h-[540px] w-[280px] rotate-[28deg] rounded-full border border-white/10 bg-white/[0.04]" />
        </div>
        <SiteHeader variant="app" onNewQuiz={onBack} />
        <div className="relative mx-auto max-w-3xl px-4 pb-24 pt-28 text-center sm:px-6 sm:pt-32">
          <p className="flex items-center justify-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/70">
            <span className="inline-block size-1.5 rounded-full bg-white/80" />
            Something went wrong
          </p>
          <h1 className="mt-3 text-balance text-4xl font-semibold tracking-[-0.035em] sm:text-5xl">
            That didn&apos;t <span className="font-serif font-normal italic">work.</span>
          </h1>
        </div>
      </section>

      <main className="paper-surface relative -mt-12 rounded-t-[2.5rem] px-4 pb-20 sm:px-6">
        <div className="relative z-10 mx-auto -mt-16 max-w-3xl">
          <Card
            role="alert"
            className="gap-0 rounded-[24px] border-black/5 bg-white p-6 shadow-[0_30px_70px_-40px_rgba(17,18,20,0.4)] sm:p-8"
          >
            <div className="flex items-start gap-3.5">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-700">
                <AlertCircle size={20} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h2 className="text-lg font-semibold tracking-tight text-[#16171a]">
                  We couldn&apos;t make your quiz
                </h2>
                <p className="mt-1.5 text-[15px] leading-relaxed text-[#4d5057]">{message}</p>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
              <Button
                type="button"
                size="lg"
                onClick={onRetry}
                className="h-12 rounded-full bg-[#111214] px-6 text-[15px] text-white hover:bg-black/85 active:scale-[0.98]"
              >
                <RefreshCw size={16} aria-hidden="true" />
                Try again
              </Button>
              <Button
                type="button"
                size="lg"
                variant="outline"
                onClick={onBack}
                className="h-12 rounded-full border-black/10 bg-white px-6 text-[15px] text-[#16171a] hover:bg-[#f7f7f8] active:scale-[0.98]"
              >
                <ArrowLeft size={16} aria-hidden="true" />
                Back to my notes
              </Button>
            </div>

            <p className="mt-4 text-xs leading-relaxed text-[#7b7e85]">
              Your files and text are still in the form, so nothing you added was lost.
            </p>
          </Card>
        </div>
      </main>
    </div>
  );
}
