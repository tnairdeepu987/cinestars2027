import Link from "next/link";
import SiteLogo from "@/components/SiteLogo";

export default function HomePage() {
  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-[#080611] text-white">
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_16%_16%,rgba(126,34,206,0.28),transparent_38%),radial-gradient(ellipse_at_84%_76%,rgba(190,24,93,0.22),transparent_38%),linear-gradient(135deg,#080611_15%,#160b2c_58%,#090713)]"
      />
      <div
        aria-hidden="true"
        className="absolute -left-40 top-1/4 -z-10 h-96 w-96 rounded-full bg-fuchsia-600/10 blur-3xl"
      />

      <header className="mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-5 sm:px-8 lg:px-12">
        <div className="flex items-center gap-3">
          <SiteLogo
            width={44}
            height={44}
            className="rounded-lg bg-white p-1 shadow-lg shadow-fuchsia-950/30"
          />
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white">
              Halifax Malayali
            </p>
            <p className="text-[10px] uppercase tracking-[0.2em] text-slate-400">
              Association
            </p>
          </div>
        </div>
        <div className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-fuchsia-200 sm:text-xs">
          January 9 <span className="text-white/40">/</span> 2027
        </div>
      </header>

      <section className="mx-auto grid min-h-[calc(100vh-84px)] w-full max-w-7xl items-center gap-12 px-5 pb-12 pt-6 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8 lg:px-12 lg:pb-16 lg:pt-0">
        <div className="relative z-10 max-w-2xl">
          <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-fuchsia-300/20 bg-fuchsia-300/[0.07] px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-fuchsia-200 sm:text-xs">
            <span className="h-1.5 w-1.5 rounded-full bg-fuchsia-300 shadow-[0_0_12px_rgba(240,171,252,0.9)]" />
            A night of dance & celebration
          </p>

          <h1 className="font-black leading-[0.9] tracking-[-0.06em]">
            <span className="block text-6xl sm:text-7xl lg:text-8xl xl:text-9xl">
              Cinestar
            </span>
            <span className="mt-2 block bg-gradient-to-r from-fuchsia-300 via-pink-200 to-amber-200 bg-clip-text text-6xl text-transparent sm:text-7xl lg:text-8xl xl:text-9xl">
              2027
            </span>
            <span className="mt-5 block text-3xl font-semibold tracking-[-0.04em] text-white sm:text-4xl lg:text-5xl">
              &amp; New Year Party
            </span>
          </h1>

          <p className="mt-7 max-w-lg text-base leading-7 text-slate-300 sm:text-lg">
            One stage, unforgettable performances, and a fresh year to
            celebrate. Join us for a cinematic night of dance and community.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <Link
              href="/vote"
              className="group inline-flex items-center gap-3 rounded-xl bg-gradient-to-r from-fuchsia-600 to-pink-600 px-6 py-3.5 text-sm font-bold shadow-lg shadow-fuchsia-950/40 transition hover:-translate-y-0.5 hover:from-fuchsia-500 hover:to-pink-500 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-fuchsia-200"
            >
              Vote for Your Favorite Team
              <svg
                aria-hidden="true"
                viewBox="0 0 20 20"
                fill="none"
                className="h-4 w-4 transition-transform group-hover:translate-x-1"
              >
                <path
                  d="M4 10h12m-5-5 5 5-5 5"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </Link>
            <Link
              href="/testing-guide"
              className="inline-flex items-center rounded-xl border border-white/15 bg-white/5 px-5 py-3.5 text-sm font-semibold text-slate-200 transition hover:bg-white/10"
            >
              Testing Guide
            </Link>
            <span className="text-sm text-slate-400">
              Saturday <span className="mx-1 text-fuchsia-300">•</span> January
              9, 2027
            </span>
          </div>

          <div className="mt-12 flex items-center gap-4 border-t border-white/10 pt-5 text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-400 sm:text-xs">
            <span>Dance</span>
            <span className="h-1 w-1 rounded-full bg-fuchsia-400" />
            <span>Music</span>
            <span className="h-1 w-1 rounded-full bg-fuchsia-400" />
            <span>New beginnings</span>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-md lg:max-w-lg">
          <div
            aria-hidden="true"
            className="absolute inset-12 rounded-full bg-fuchsia-500/20 blur-[90px]"
          />
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] border border-white/15 bg-[radial-gradient(ellipse_at_50%_0%,rgba(244,114,182,0.36),transparent_48%),linear-gradient(150deg,#24113d_0%,#11101d_48%,#09080f_100%)] p-7 shadow-2xl shadow-fuchsia-950/40 sm:p-9">
            <div
              aria-hidden="true"
              className="absolute inset-4 rounded-[1.5rem] border border-white/10"
            />
            <div
              aria-hidden="true"
              className="absolute -right-20 top-12 h-72 w-72 rounded-full border border-fuchsia-200/10"
            />
            <div
              aria-hidden="true"
              className="absolute -right-12 top-20 h-56 w-56 rounded-full border border-fuchsia-200/10"
            />

            <div className="relative flex h-full flex-col justify-between">
              <div className="flex items-center justify-between text-[9px] font-semibold uppercase tracking-[0.24em] text-fuchsia-100/70 sm:text-[10px]">
                <span>HMA presents</span>
                <span>Est. 2027</span>
              </div>

              <div className="py-8 text-center">
                <p className="text-[10px] font-semibold uppercase tracking-[0.35em] text-amber-200 sm:text-xs">
                  One night. One stage.
                </p>
                <p className="mt-5 text-6xl font-black leading-[0.82] tracking-[-0.08em] text-white sm:text-7xl lg:text-8xl">
                  CINE
                  <br />
                  <span className="bg-gradient-to-r from-fuchsia-300 to-amber-200 bg-clip-text text-transparent">
                    STAR
                  </span>
                </p>
                <p className="mt-4 text-4xl font-light tracking-[0.28em] text-white/90 sm:text-5xl">
                  2027
                </p>
                <div className="mx-auto mt-6 h-px w-20 bg-gradient-to-r from-transparent via-fuchsia-200 to-transparent" />
                <p className="mt-5 text-xs font-medium uppercase tracking-[0.28em] text-white/75 sm:text-sm">
                  New Year Party
                </p>
              </div>

              <div>
                <div className="mb-4 flex justify-center gap-2">
                  {Array.from({ length: 7 }, (_, index) => (
                    <span
                      key={index}
                      className={`h-1.5 w-1.5 rounded-full ${
                        index === 3 ? "bg-amber-200" : "bg-fuchsia-300/50"
                      }`}
                    />
                  ))}
                </div>
                <div className="flex items-center justify-between border-t border-white/15 pt-4 text-[9px] font-semibold uppercase tracking-[0.2em] text-slate-300/70 sm:text-[10px]">
                  <span>Dance</span>
                  <span>Celebrate</span>
                  <span>January 9, 2027</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
