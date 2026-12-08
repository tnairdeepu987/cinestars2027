"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import SiteLogo from "@/components/SiteLogo";

const LINKS = [
  { href: "/admin/dashboard", label: "Dashboard", adminOnly: false },
  { href: "/admin/tickets", label: "Tickets", adminOnly: true },
  { href: "/admin/pdf-to-excel", label: "PDF to Excel", adminOnly: true },
  { href: "/admin/scanner", label: "QR Scanner", adminOnly: false },
  { href: "/admin/teams", label: "Dance Teams", adminOnly: true },
  { href: "/admin/results", label: "Voting Results", adminOnly: true },
];

export default function AdminNav({ role, email }: { role: string; email: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const links = LINKS.filter((l) => !l.adminOnly || role === "admin");

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <>
      <button
        type="button"
        aria-label="Open navigation"
        aria-controls="admin-navigation"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(true)}
        className="fixed left-4 top-4 z-30 rounded-lg border border-slate-700 bg-slate-900 p-2 text-slate-100 shadow md:hidden"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>
      {isOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-40 bg-black/60 md:hidden"
        />
      )}
      <nav
        id="admin-navigation"
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-slate-800 bg-slate-900 p-4 transition-transform duration-300 ease-in-out md:visible md:static md:z-auto md:w-56 md:translate-x-0 md:transition-none ${
          isOpen ? "visible translate-x-0" : "invisible -translate-x-full"
        }`}
      >
        <div className="mb-6 flex items-start gap-3">
          <SiteLogo
            width={52}
            height={52}
            className="shrink-0 rounded-lg bg-white p-1"
          />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-white">Event Admin</p>
            <p className="truncate text-xs text-slate-400">{email}</p>
            <span className="mt-1 inline-block rounded bg-fuchsia-600/20 px-2 py-0.5 text-[10px] uppercase tracking-wide text-fuchsia-300">
              {role}
            </span>
          </div>
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setIsOpen(false)}
            className="ml-auto rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white md:hidden"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" d="m6 6 12 12M18 6 6 18" />
            </svg>
          </button>
        </div>
        <ul className="flex-1 space-y-1">
          {links.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                onClick={() => setIsOpen(false)}
                className={`block rounded-lg px-3 py-2 text-sm transition ${
                  pathname === link.href
                    ? "bg-fuchsia-600 text-white"
                    : "text-slate-300 hover:bg-slate-800"
                }`}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
        <button
          onClick={handleLogout}
          className="mt-4 rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 hover:bg-slate-800"
        >
          Log out
        </button>
      </nav>
    </>
  );
}
