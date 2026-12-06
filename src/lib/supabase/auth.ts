import { createClient } from "./server";
import type { Profile } from "@/lib/types";

// Looks up the signed-in user's staff/admin profile. Returns null for anyone
// without a profiles row (e.g. voters who only ever used email OTP).
export async function getCurrentProfile(): Promise<Profile | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();

  return data as Profile | null;
}
