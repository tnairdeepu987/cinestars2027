import { getCurrentProfile } from "@/lib/supabase/auth";

export default async function AdminOnly({ children }: { children: React.ReactNode }) {
  const profile = await getCurrentProfile();

  if (profile?.role !== "admin") {
    return (
      <div className="rounded-xl bg-amber-950 p-6 ring-1 ring-amber-800">
        <p className="font-semibold text-amber-300">Admin access required</p>
        <p className="text-sm text-amber-400">
          This section is restricted to event administrators. Contact an admin if you need access.
        </p>
      </div>
    );
  }

  return <>{children}</>;
}
