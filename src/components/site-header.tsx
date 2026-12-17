import { ArrowUpRight, Sparkles } from "lucide-react";

type SiteHeaderProps =
  | { variant: "home" }
  | { variant: "app"; onNewQuiz: () => void };

export function SiteHeader(props: SiteHeaderProps) {
  const brand = (
    <>
      <span className="flex size-8 items-center justify-center rounded-full bg-[#111214] text-white">
        <Sparkles size={15} aria-hidden="true" />
      </span>
      <span className="text-[15px] font-semibold tracking-tight text-[#16171a]">Notes to Quiz</span>
    </>
  );

  return (
    <header className="absolute inset-x-0 top-0 z-30 px-4 pt-4 sm:px-6 sm:pt-5">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 rounded-full bg-white/95 py-2 pl-3 pr-2 shadow-[0_18px_50px_-24px_rgba(0,0,0,0.6)] ring-1 ring-black/5 backdrop-blur">
        {props.variant === "home" ? (
          <a
            href="#top"
            className="flex items-center gap-2.5 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111214]/30 focus-visible:ring-offset-2"
          >
            {brand}
          </a>
        ) : (
          <button
            type="button"
            onClick={props.onNewQuiz}
            className="flex cursor-pointer items-center gap-2.5 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111214]/30 focus-visible:ring-offset-2"
          >
            {brand}
          </button>
        )}

        {props.variant === "home" && (
          <nav aria-label="Page sections" className="hidden items-center gap-1 md:flex">
            <a
              href="#how-it-works"
              className="rounded-full px-3.5 py-2 text-sm text-[#4b4e55] transition-colors hover:bg-black/5 hover:text-[#16171a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111214]/30"
            >
              How it works
            </a>
            <a
              href="#privacy"
              className="rounded-full px-3.5 py-2 text-sm text-[#4b4e55] transition-colors hover:bg-black/5 hover:text-[#16171a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111214]/30"
            >
              Privacy
            </a>
          </nav>
        )}

        {props.variant === "home" ? (
          <a
            href="#notes-card"
            className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#111214] px-4 text-sm font-medium text-white transition-all hover:bg-black/80 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111214]/40 focus-visible:ring-offset-2 sm:px-5"
          >
            Make a quiz
            <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        ) : (
          <button
            type="button"
            onClick={props.onNewQuiz}
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full bg-[#111214] px-4 text-sm font-medium text-white transition-all hover:bg-black/80 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111214]/40 focus-visible:ring-offset-2 sm:px-5"
          >
            New quiz
            <ArrowUpRight size={15} aria-hidden="true" />
          </button>
        )}
      </div>
    </header>
  );
}
