"use client";

import { Check, Plus, RotateCcw, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { SiteHeader } from "@/components/site-header";
import type { Quiz } from "@/lib/quiz";
import { cn } from "@/lib/utils";

type ResultsScreenProps = {
  quiz: Quiz;
  answers: number[];
  onTryAgain: () => void;
  onNewNotes: () => void;
};

function scoreMessage(score: number) {
  if (score === 5) return "Perfect score. You clearly know this material.";
  if (score >= 4) return "Strong work. Just a small detail or two to review.";
  if (score >= 3) return "A good start. Read the review below and it will stick.";
  return "Worth another pass. The review below walks through every answer.";
}

function resultsHeadline(score: number) {
  if (score === 5) return { lead: "You nailed", accent: "every one." };
  if (score >= 3) return { lead: "Solid effort.", accent: "Keep going." };
  return { lead: "Good start.", accent: "Let's review." };
}

export function ResultsScreen({ quiz, answers, onTryAgain, onNewNotes }: ResultsScreenProps) {
  const total = quiz.questions.length;
  const score = quiz.questions.reduce(
    (count, question, index) => count + (answers[index] === question.correctIndex ? 1 : 0),
    0,
  );
  const headline = resultsHeadline(score);

  return (
    <div>
      <section className="hero-surface relative overflow-hidden text-white">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute -right-24 -top-28 size-[420px] rounded-full bg-white/10 blur-3xl" />
          <div className="absolute -left-44 bottom-[-140px] size-[520px] rounded-full border border-white/10" />
          <div className="absolute right-[6%] top-[10%] h-[540px] w-[280px] rotate-[28deg] rounded-full border border-white/10 bg-white/[0.04]" />
        </div>
        <SiteHeader variant="app" onNewQuiz={onNewNotes} />
        <div className="relative mx-auto max-w-3xl px-4 pb-24 pt-28 text-center sm:px-6 sm:pt-32">
          <p className="flex items-center justify-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/70">
            <span className="inline-block size-1.5 rounded-full bg-white/80" />
            Results
          </p>
          <h1 className="mt-3 text-balance text-4xl font-semibold tracking-[-0.035em] sm:text-5xl">
            {headline.lead}{" "}
            <span className="font-serif font-normal italic">{headline.accent}</span>
          </h1>
        </div>
      </section>

      <main className="paper-surface relative -mt-12 rounded-t-[2.5rem] px-4 pb-20 sm:px-6">
        <div className="relative z-10 mx-auto -mt-16 max-w-3xl">
          <Card className="gap-0 rounded-[28px] border-black/5 bg-white p-6 shadow-[0_30px_70px_-40px_rgba(17,18,20,0.4)] sm:p-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <Badge
                  variant="secondary"
                  className="rounded-full bg-[#f1f1f3] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5e6168]"
                >
                  Your score
                </Badge>
                <p className="mt-3 flex items-baseline gap-1.5">
                  <span className="text-5xl font-semibold tracking-[-0.05em] text-[#16171a] sm:text-6xl">
                    {score}
                  </span>
                  <span className="text-2xl font-medium text-[#7b7e85]">/ {total}</span>
                </p>
                <p className="mt-2 max-w-sm text-[15px] leading-relaxed text-[#5e6168]">
                  {scoreMessage(score)}
                </p>
              </div>
              <div className="w-full sm:w-56">
                <Progress
                  value={(score / total) * 100}
                  aria-label={`Score: ${score} out of ${total}`}
                  className="h-2 bg-black/10"
                />
                <p className="mt-2 text-right text-xs tabular-nums text-[#7b7e85]">
                  {Math.round((score / total) * 100)}% correct
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
              <Button
                type="button"
                size="lg"
                onClick={onTryAgain}
                className="h-12 rounded-full bg-[#111214] px-6 text-[15px] font-medium text-white hover:bg-black/85 active:scale-[0.98]"
              >
                <RotateCcw size={16} aria-hidden="true" />
                Try again
              </Button>
              <Button
                type="button"
                size="lg"
                variant="outline"
                onClick={onNewNotes}
                className="h-12 rounded-full border-black/10 bg-white px-6 text-[15px] font-medium text-[#16171a] hover:bg-[#f7f7f8] active:scale-[0.98]"
              >
                <Plus size={16} aria-hidden="true" />
                New notes
              </Button>
            </div>
          </Card>

          <div className="mt-8 flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold tracking-tight text-[#16171a]">
              Question review
            </h2>
            <span className="text-xs text-[#7b7e85]">{total} questions</span>
          </div>

          <ul className="mt-3 space-y-3">
            {quiz.questions.map((question, index) => {
              const picked = answers[index];
              const isCorrect = picked === question.correctIndex;
              return (
                <li key={index}>
                  <Card className="gap-0 rounded-[22px] border-black/5 bg-white p-5 shadow-[0_24px_60px_-40px_rgba(17,18,20,0.35)] sm:p-6">
                    <div className="flex items-start gap-3">
                      <span
                        className={cn(
                          "mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full",
                          isCorrect
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-red-100 text-red-700",
                        )}
                      >
                        {isCorrect ? (
                          <Check size={15} aria-hidden="true" />
                        ) : (
                          <X size={15} aria-hidden="true" />
                        )}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7b7e85]">
                          <span>Question {index + 1}</span>
                          <span className={isCorrect ? "text-emerald-700" : "text-red-700"}>
                            {isCorrect ? "Correct" : "Incorrect"}
                          </span>
                        </div>
                        <p className="mt-1.5 text-[15px] font-medium leading-snug text-[#16171a]">
                          {question.question}
                        </p>

                        <dl className="mt-3 space-y-1.5 text-sm">
                          {isCorrect ? (
                            <div className="flex flex-wrap gap-x-1.5">
                              <dt className="text-[#7b7e85]">Your answer (correct):</dt>
                              <dd className="font-medium text-emerald-800">
                                {question.options[question.correctIndex]}
                              </dd>
                            </div>
                          ) : (
                            <>
                              <div className="flex flex-wrap gap-x-1.5">
                                <dt className="text-[#7b7e85]">Your answer:</dt>
                                <dd className="font-medium text-red-800">
                                  {typeof picked === "number"
                                    ? question.options[picked]
                                    : "Not answered"}
                                </dd>
                              </div>
                              <div className="flex flex-wrap gap-x-1.5">
                                <dt className="text-[#7b7e85]">Correct answer:</dt>
                                <dd className="font-medium text-emerald-800">
                                  {question.options[question.correctIndex]}
                                </dd>
                              </div>
                            </>
                          )}
                        </dl>

                        <p className="mt-3 rounded-xl bg-[#f7f7f8] px-3.5 py-3 text-sm leading-relaxed text-[#4d5057]">
                          {question.explanation}
                        </p>
                      </div>
                    </div>
                  </Card>
                </li>
              );
            })}
          </ul>

          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
            <Button
              type="button"
              size="lg"
              onClick={onTryAgain}
              className="h-12 rounded-full bg-[#111214] px-6 text-[15px] font-medium text-white hover:bg-black/85 active:scale-[0.98]"
            >
              <RotateCcw size={16} aria-hidden="true" />
              Try again
            </Button>
            <Button
              type="button"
              size="lg"
              variant="outline"
              onClick={onNewNotes}
              className="h-12 rounded-full border-black/10 bg-white px-6 text-[15px] font-medium text-[#16171a] hover:bg-[#f7f7f8] active:scale-[0.98]"
            >
              <Plus size={16} aria-hidden="true" />
              New notes
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
