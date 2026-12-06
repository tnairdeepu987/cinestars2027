import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/lib/supabase/auth";
import LeaderboardPresentation from "@/components/LeaderboardPresentation";

export default async function ResultsPresentPage() {
  const profile = await getCurrentProfile();
  if (profile?.role !== "admin") {
    redirect("/admin/login");
  }

  return <LeaderboardPresentation />;
}
