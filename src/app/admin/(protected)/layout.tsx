import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/lib/supabase/auth";
import AdminNav from "@/components/AdminNav";

export default async function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Defense in depth: middleware already requires a session, this confirms
  // the signed-in user actually has a staff/admin profile row.
  const profile = await getCurrentProfile();

  if (!profile) {
    redirect("/admin/login");
  }

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      <AdminNav role={profile.role} email={profile.email} />
      <main className="flex-1 p-4 md:p-8">{children}</main>
    </div>
  );
}
