import Link from "next/link";

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-slate-950 via-slate-900 to-fuchsia-950 px-4 text-center text-white">
      <p className="mb-2 text-sm uppercase tracking-[0.3em] text-fuchsia-400">January 9, 2027</p>
      <h1 className="mb-4 max-w-2xl text-4xl font-extrabold sm:text-5xl">
        Cinematic Dance Competition
      </h1>
      <p className="mb-10 max-w-xl text-slate-300">
        Welcome to the official event app. Vote for your favorite performance, or head to the
        admin tools if you&apos;re working the event.
      </p>

      <div className="flex flex-wrap items-center justify-center gap-4">
        <Link
          href="/vote"
          className="rounded-xl bg-fuchsia-600 px-6 py-3 font-semibold hover:bg-fuchsia-500"
        >
          Vote for Your Favorite Team
        </Link>
        <Link
          href="/admin/login"
          className="rounded-xl border border-slate-700 px-6 py-3 font-semibold text-slate-200 hover:bg-slate-800"
        >
          Event Staff / Admin Login
        </Link>
      </div>
    </main>
  );
}
