"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function NotProvisioned({ email }: { email: string }) {
  const router = useRouter();

    async function handleLogout() {
        const supabase = createClient();
            await supabase.auth.signOut();
                router.push("/admin/login");
                    router.refresh();
                      }

                        return (
                            <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 text-center">
                                  <div className="max-w-sm rounded-2xl bg-slate-900 p-8 ring-1 ring-slate-800">
                                          <h1 className="mb-2 text-xl font-bold text-white">Account Not Set Up</h1>
                                                  <p className="mb-6 text-sm text-slate-400">
                                                            You&apos;re signed in as <span className="text-slate-200">{email}</span>, but this account
                                                                      hasn&apos;t been given staff or admin access yet. Ask an existing admin to add you in the{" "}
                                                                                <code className="text-fuchsia-400">profiles</code> table.
                                                                                        </p>
                                                                                                <button
                                                                                                          onClick={handleLogout}
                                                                                                                    className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-200 hover:bg-slate-800"
                                                                                                                            >
                                                                                                                                      Log out
                                                                                                                                              </button>
                                                                                                                                                    </div>
                                                                                                                                                        </main>
                                                                                                                                                          );
                                                                                                                                                          }
                                                                                                                                                          