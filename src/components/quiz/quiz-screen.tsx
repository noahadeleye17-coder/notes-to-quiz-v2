"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, CheckCircle2, Info, X } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { SiteHeader } from "@/components/site-header";
import type { Quiz } from "@/lib/quiz";
import { cn } from "@/lib/utils";

type QuizScreenProps = {
  quiz: Quiz;
  onFinish: (answers: number[]) => void;
  onQuit: () => void;
};

const LETTERS = ["A", "B", "C", "D"];

export function QuizScreen({ quiz, onFinish, onQuit }: QuizScreenProps) {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [answers, setAnswers] = useState<number[]>([]);
  const [quitOpen, setQuitOpen] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);

  const question = quiz.questions[index];
  const total = quiz.questions.length;
  const answered = selected !== null;
  const isLast = index === total - 1;
  const pickedCorrect = selected === question.correctIndex;
  const progress = ((index + (answered ? 1 : 0)) / total) * 100;

  useEffect(() => {
    // Move keyboard and screen reader focus to the new question.
    headingRef.current?.focus();
  }, [index]);

  function choose(optionIndex: number) {
    if (selected !== null) return;
    setSelected(optionIndex);
    setAnswers((previous) => [...previous, optionIndex]);
  }

  function next() {
    if (selected === null) return;
    if (isLast) {
      onFinish(answers);
      return;
    }
    setIndex((current) => current + 1);
    setSelected(null);
  }

  return (
    <div>
      <section className="hero-surface relative overflow-hidden text-white">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute -right-24 -top-28 size-[420px] rounded-full bg-white/10 blur-3xl" />
          <div className="absolute -left-44 bottom-[-140px] size-[520px] rounded-full border border-white/10" />
          <div className="absolute right-[6%] top-[10%] h-[540px] w-[280px] rotate-[28deg] rounded-full border border-white/10 bg-white/[0.04]" />
        </div>
        <SiteHeader variant="app" onNewQuiz={onQuit} />
        <div className="relative mx-auto max-w-3xl px-4 pb-24 pt-28 text-center sm:px-6 sm:pt-32">
          <p className="flex items-center justify-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/70">
            <span className="inline-block size-1.5 rounded-full bg-white/80" />
            Practice quiz
          </p>
          <h1 className="mt-3 text-balance text-4xl font-semibold tracking-[-0.035em] sm:text-5xl">
            Five questions. <span className="font-serif font-normal italic">No pressure.</span>
          </h1>
        </div>
      </section>

      <main className="paper-surface relative -mt-12 rounded-t-[2.5rem] px-4 pb-20 sm:px-6">
        <div className="relative z-10 mx-auto -mt-16 max-w-3xl space-y-4">
          <Card className="gap-0 rounded-[24px] border-black/5 bg-white p-6 shadow-[0_30px_70px_-40px_rgba(17,18,20,0.4)] sm:p-7">
            <Badge
              variant="secondary"
              className="rounded-full bg-[#f1f1f3] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5e6168]"
            >
              Summary
            </Badge>
            <p className="mt-3 text-[15px] leading-relaxed text-[#2a2c31] sm:text-base">
              {quiz.summary}
            </p>
          </Card>

          <Card
            className="animate-rise gap-0 rounded-[24px] border-black/5 bg-white p-6 shadow-[0_30px_70px_-40px_rgba(17,18,20,0.4)] sm:p-8"
            key={index}
          >
            <div className="flex items-center justify-between gap-4">
              <span className="text-sm font-medium text-[#16171a]">
                Question {index + 1} of {total}
              </span>
              <span className="text-xs tabular-nums text-[#7b7e85]">
                {Math.round(progress)}%
              </span>
            </div>
            <Progress
              value={progress}
              aria-label="Quiz progress"
              className="mt-3 h-2 bg-black/10"
            />

            <h2
              ref={headingRef}
              tabIndex={-1}
              className="mt-6 text-balance text-2xl font-semibold leading-tight tracking-[-0.025em] text-[#16171a] outline-none sm:text-[1.75rem]"
            >
              {question.question}
            </h2>

            <div className="mt-5 space-y-2.5" role="group" aria-label="Answer choices">
              {question.options.map((option, optionIndex) => {
                const isCorrect = optionIndex === question.correctIndex;
                const isPicked = selected === optionIndex;

                let tone = "border-black/10 bg-white text-[#16171a] hover:border-black/25 hover:bg-[#fafafa]";
                if (answered) {
                  if (isCorrect) {
                    tone = "border-emerald-300 bg-emerald-50 text-emerald-950";
                  } else if (isPicked) {
                    tone = "border-red-300 bg-red-50 text-red-950";
                  } else {
                    tone = "border-black/5 bg-[#fafafa] text-[#7b7e85]";
                  }
                }

                let letterTone = "border-black/15 bg-white text-[#5e6168]";
                if (answered && isCorrect) {
                  letterTone = "border-emerald-600 bg-emerald-600 text-white";
                } else if (answered && isPicked) {
                  letterTone = "border-red-600 bg-red-600 text-white";
                }

                return (
                  <button
                    key={optionIndex}
                    type="button"
                    disabled={answered}
                    onClick={() => choose(optionIndex)}
                    aria-label={`Option ${LETTERS[optionIndex]}: ${option}`}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-2xl border px-4 py-3.5 text-left text-[15px] leading-snug transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111214]/30 focus-visible:ring-offset-2 disabled:cursor-default sm:text-base",
                      answered && !isCorrect && !isPicked && "opacity-80",
                      tone,
                    )}
                  >
                    <span
                      className={cn(
                        "flex size-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold",
                        letterTone,
                      )}
                      aria-hidden="true"
                    >
                      {answered && isCorrect ? (
                        <Check size={14} />
                      ) : answered && isPicked ? (
                        <X size={14} />
                      ) : (
                        LETTERS[optionIndex]
                      )}
                    </span>
                    <span className="flex-1">{option}</span>
                    {answered && isCorrect && (
                      <span className="shrink-0 text-[11px] font-semibold uppercase tracking-wide text-emerald-700">
                        Correct
                      </span>
                    )}
                    {answered && isPicked && !isCorrect && (
                      <span className="shrink-0 text-[11px] font-semibold uppercase tracking-wide text-red-700">
                        Your pick
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {answered && (
              <Alert
                role="status"
                className={cn(
                  "mt-5 rounded-2xl border sm:grid-cols-[calc(var(--spacing)*4)_1fr]",
                  pickedCorrect
                    ? "border-emerald-200 bg-emerald-50/70 text-emerald-950"
                    : "border-amber-200 bg-amber-50/70 text-amber-950",
                )}
              >
                {pickedCorrect ? (
                  <CheckCircle2 aria-hidden="true" />
                ) : (
                  <Info aria-hidden="true" />
                )}
                <AlertTitle>{pickedCorrect ? "That's right" : "Not quite"}</AlertTitle>
                <AlertDescription className="text-[#33363c]">
                  {question.explanation}
                </AlertDescription>
              </Alert>
            )}

            <div className="mt-6 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setQuitOpen(true)}
                className="cursor-pointer rounded-full px-2 py-1 text-xs font-medium text-[#7b7e85] underline-offset-4 transition-colors hover:text-[#16171a] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111214]/30"
              >
                Exit quiz
              </button>

              {answered && (
                <Button
                  type="button"
                  size="lg"
                  onClick={next}
                  className="h-12 rounded-full bg-[#111214] px-6 text-[15px] font-medium text-white hover:bg-black/85 active:scale-[0.98]"
                >
                  {isLast ? "See my results" : "Next question"}
                  <ArrowRight size={16} aria-hidden="true" />
                </Button>
              )}
            </div>
          </Card>
        </div>
      </main>

      <Dialog open={quitOpen} onOpenChange={setQuitOpen}>
        <DialogContent className="gap-4 rounded-[24px] border-black/10 bg-white p-6 sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold tracking-tight text-[#16171a]">
              Leave this quiz?
            </DialogTitle>
            <DialogDescription className="text-[15px] leading-relaxed text-[#5e6168]">
              Your answers so far will be lost. Your files and notes stay in the form so you can
              make a new quiz right away.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setQuitOpen(false)}
              className="h-11 rounded-full border-black/10 bg-white px-5 text-[#16171a] hover:bg-[#f7f7f8]"
            >
              Keep going
            </Button>
            <Button
              type="button"
              onClick={onQuit}
              className="h-11 rounded-full bg-[#111214] px-5 text-white hover:bg-black/85"
            >
              Leave quiz
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
