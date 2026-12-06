import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/supabase/auth";
import AdminNav from "@/components/AdminNav";
import NotProvisioned from "@/components/NotProvisioned";

export default async function ProtectedAdminLayout({
  children,
  }: {
    children: React.ReactNode;
    }) {
      // Defense in depth: middleware already requires a session, this confirms
        // the signed-in user actually has a staff/admin profile row.
          const profile = await getCurrentProfile();

            if (!profile) {
                // No session at all — middleware should already have redirected, but
                    // handle it directly rather than looping back into /admin/login, which
                        // would redirect an authenticated-but-unprovisioned user right back here.
                            const supabase = await createClient();
                                const {
                                      data: { user },
                                          } = await supabase.auth.getUser();

                                              if (!user) {
                                                    redirect("/admin/login");
                                                        }

                                                            return <NotProvisioned email={user.email ?? "unknown"} />;
                                                              }

                                                                return (
                                                                    <div className="flex min-h-screen bg-slate-950 text-slate-100">
                                                                          <AdminNav role={profile.role} email={profile.email} />
                                                                                <main className="flex-1 p-4 md:p-8">{children}</main>
                                                                                    </div>
                                                                                      );
                                                                                      }
                                                                                      