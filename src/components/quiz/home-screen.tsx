import { FileUp, Lightbulb, ListChecks, Lock, ShieldCheck, Sparkles } from "lucide-react";
import { Card } from "@/components/ui/card";
import { SiteHeader } from "@/components/site-header";
import { InputCard, type InputCardProps } from "@/components/quiz/input-card";

const STEPS = [
  {
    number: "01",
    title: "Add your notes",
    description:
      "Upload a PDF, snap a photo of the board, or paste text straight from your slides. Mix them if you like.",
    icon: FileUp,
  },
  {
    number: "02",
    title: "Get the short version",
    description:
      "Gemini reads the pages and writes a two-to-four sentence summary of the main ideas, in plain English.",
    icon: Lightbulb,
  },
  {
    number: "03",
    title: "Test yourself",
    description:
      "Five multiple-choice questions, one at a time. Pick an answer, see right away if it landed, and read why.",
    icon: ListChecks,
  },
];

export function HomeScreen(props: InputCardProps) {
  return (
    <main id="top">
      <section className="hero-surface relative overflow-hidden text-white">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute -right-24 -top-28 size-[420px] rounded-full bg-white/10 blur-3xl" />
          <div className="absolute -left-44 bottom-[-120px] size-[520px] rounded-full border border-white/10" />
          <div className="absolute right-[6%] top-[14%] h-[540px] w-[280px] rotate-[28deg] rounded-full border border-white/10 bg-white/[0.04]" />
          <div className="absolute bottom-[8%] left-[6%] h-[280px] w-[640px] -rotate-12 rounded-[50%] bg-white/[0.05] blur-2xl" />
        </div>

        <SiteHeader variant="home" />

        <div className="relative mx-auto max-w-6xl px-4 pb-20 pt-28 sm:px-6 sm:pb-28 sm:pt-32 lg:pt-36">
          <div className="grid items-center gap-10 lg:grid-cols-[1.02fr_0.98fr] lg:gap-14">
            <div className="animate-rise">
              <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/70">
                <span className="inline-block size-1.5 rounded-full bg-white/80" />
                Builder&apos;s Jam · GDGoC FUTA
              </p>
              <h1 className="mt-4 text-balance text-[2.65rem] font-semibold leading-[0.98] tracking-[-0.045em] sm:text-6xl lg:text-[4.5rem]">
                Turn your notes
                <span className="block font-serif text-[1.16em] font-normal italic leading-[0.95] tracking-[-0.02em] text-white">
                  into a quiz.
                </span>
              </h1>
              <p className="mt-5 max-w-md text-base leading-relaxed text-white/75 sm:text-lg">
                Upload a PDF or photo, or paste your lecture notes. Get a clear summary and five
                practice questions in seconds.
              </p>

              <ul className="mt-6 flex flex-wrap gap-2 text-xs text-white/80">
                <li className="rounded-full border border-white/15 bg-white/10 px-3 py-1.5 backdrop-blur">
                  PDF, photo, or text
                </li>
                <li className="rounded-full border border-white/15 bg-white/10 px-3 py-1.5 backdrop-blur">
                  5 questions with explanations
                </li>
                <li className="rounded-full border border-white/15 bg-white/10 px-3 py-1.5 backdrop-blur">
                  No sign-up
                </li>
              </ul>
            </div>

            <div id="notes-card" className="scroll-mt-24 animate-rise [animation-delay:120ms]">
              <InputCard {...props} />
              <p className="mt-4 flex items-start gap-2 px-2 text-xs leading-relaxed text-white/70">
                <Lock size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
                <span>
                  Don&apos;t upload anything private. The free Gemini tier may use inputs to improve
                  Google products.
                </span>
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="paper-surface scroll-mt-8 px-4 py-16 sm:px-6 sm:py-24">
        <div className="mx-auto max-w-6xl">
          <div className="max-w-2xl animate-rise">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#6b6e76]">
              How it works
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-[#16171a] sm:text-4xl">
              From messy notes to{" "}
              <span className="font-serif font-normal italic">real recall.</span>
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-[#5e6168]">
              Three small steps and one quiz. Built for the night before a test, not another
              study app to set up.
            </p>
          </div>

          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {STEPS.map((step) => {
              const Icon = step.icon;
              return (
                <Card
                  key={step.number}
                  className="gap-0 rounded-[24px] border-black/5 bg-white p-6 shadow-[0_24px_60px_-36px_rgba(17,18,20,0.35)]"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex size-11 items-center justify-center rounded-2xl bg-[#f1f1f3] text-[#16171a]">
                      <Icon size={20} aria-hidden="true" />
                    </span>
                    <span className="text-xs font-semibold tabular-nums tracking-[0.16em] text-[#9a9da4]">
                      {step.number}
                    </span>
                  </div>
                  <h3 className="mt-5 text-lg font-semibold tracking-tight text-[#16171a]">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#5e6168]">{step.description}</p>
                </Card>
              );
            })}
          </div>

          <div
            id="privacy"
            className="mt-4 scroll-mt-8 grid gap-6 rounded-[24px] bg-[#16171a] p-6 text-white shadow-[0_30px_70px_-40px_rgba(17,18,20,0.7)] sm:grid-cols-[auto_1fr] sm:items-start sm:p-8"
          >
            <span className="flex size-11 items-center justify-center rounded-2xl bg-white/10 text-white">
              <ShieldCheck size={20} aria-hidden="true" />
            </span>
            <div>
              <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/60">
                <Sparkles size={12} aria-hidden="true" />
                Privacy, in plain words
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-[-0.025em] sm:text-[1.7rem]">
                Your notes are not saved here.
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/70">
                Files and pasted text are held in memory only for the length of the request, then
                thrown away. There is no database, no account, and no history. The request goes to
                Google&apos;s Gemini API to build the quiz, and Google&apos;s free tier may use
                what you send to improve their products, so keep private material out of it.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
