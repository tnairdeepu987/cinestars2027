"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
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
  const links = LINKS.filter((l) => !l.adminOnly || role === "admin");

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <nav className="flex w-56 flex-col border-r border-slate-800 bg-slate-900 p-4">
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
      </div>
      <ul className="flex-1 space-y-1">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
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
  );
}
