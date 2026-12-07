import Link from "next/link";
import SiteLogo from "@/components/SiteLogo";

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-slate-950 via-slate-900 to-fuchsia-950 px-4 text-center text-white">
      <SiteLogo
        width={128}
        height={128}
        className="mb-6 rounded-xl bg-white p-1 shadow-lg ring-1 ring-white/20"
      />
      <p className="mb-2 text-sm uppercase tracking-[0.3em] text-fuchsia-400">January 9, 2027</p>
      <h1 className="mb-4 max-w-2xl text-4xl font-extrabold sm:text-5xl">
        Cinematic Dance Competition
      </h1>
      <p className="mb-10 max-w-xl text-slate-300">
        Welcome to the official event app. Vote for your favorite performance
      </p>

      <div className="flex flex-wrap items-center justify-center gap-4">
        <Link
          href="/vote"
          className="rounded-xl bg-fuchsia-600 px-6 py-3 font-semibold hover:bg-fuchsia-500"
        >
          Vote for Your Favorite Team
        </Link>
        
      </div>
    </main>
  );
}
