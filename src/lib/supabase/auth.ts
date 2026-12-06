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

  const { data, error } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();

  if (error) {
    console.error("[getCurrentProfile] query error for user", user.id, user.email, JSON.stringify(error));
  } else {
    console.log("[getCurrentProfile] result for user", user.id, user.email, JSON.stringify(data));
  }

  return data as Profile | null;
}