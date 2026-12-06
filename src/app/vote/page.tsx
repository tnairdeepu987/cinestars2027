"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { DanceTeam } from "@/lib/types";

type Step = "pick" | "email" | "otp" | "done";

export default function VotePage() {
  const [teams, setTeams] = useState<DanceTeam[]>([]);
  const [votingOpen, setVotingOpen] = useState<boolean | null>(null);
  const [selectedTeam, setSelectedTeam] = useState<DanceTeam | null>(null);
  const [step, setStep] = useState<Step>("pick");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    const supabase = createClient();
    (async () => {
      const [{ data: teamData }, { data: settings }] = await Promise.all([
        supabase.from("dance_teams").select("*").eq("is_active", true).order("created_at"),
        supabase.from("event_settings").select("voting_open").eq("id", 1).single(),
      ]);
      setTeams((teamData ?? []) as DanceTeam[]);
      setVotingOpen(settings?.voting_open ?? false);
    })();
  }, []);

  function pickTeam(team: DanceTeam) {
    setSelectedTeam(team);
    setStep("email");
    setError(null);
  }

  async function submitEmail(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const supabase = createClient();
    const cleanEmail = email.trim().toLowerCase();

    const [{ data: hasTicket }, { data: alreadyVoted }] = await Promise.all([
      supabase.rpc("ticket_exists_for_email", { p_email: cleanEmail }),
      supabase.rpc("has_voted", { p_email: cleanEmail }),
    ]);

    if (!hasTicket) {
      setBusy(false);
      setError("This email address is not associated with a valid event ticket.");
      return;
    }
    if (alreadyVoted) {
      setBusy(false);
      setError("You have already submitted your vote.");
      return;
    }

    const { error: otpError } = await supabase.auth.signInWithOtp({
      email: cleanEmail,
      options: { shouldCreateUser: true },
    });

    setBusy(false);
    if (otpError) {
      setError("Could not send verification code. Please try again.");
      return;
    }
    setStep("otp");
  }

  async function submitOtp(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedTeam) return;
    setError(null);
    setBusy(true);
    const supabase = createClient();
    const cleanEmail = email.trim().toLowerCase();

    const { error: verifyError } = await supabase.auth.verifyOtp({
      email: cleanEmail,
      token: otp.trim(),
      type: "email",
    });

    if (verifyError) {
      setBusy(false);
      setError("That verification code is invalid or expired.");
      return;
    }

    const { error: voteError } = await supabase.rpc("cast_vote", { p_team_id: selectedTeam.id });
    setBusy(false);

    if (voteError) {
      if (voteError.message.includes("already_voted")) {
        setError("You have already submitted your vote.");
      } else if (voteError.message.includes("voting_closed")) {
        setError("Voting is currently unavailable.");
      } else if (voteError.message.includes("email_not_registered")) {
        setError("This email address is not associated with a valid event ticket.");
      } else {
        setError("Could not record your vote. Please try again.");
      }
      return;
    }

    setSuccess("Thank you! Your vote has been recorded successfully.");
    setStep("done");
  }

  if (votingOpen === false) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 text-center">
        <div>
          <h1 className="mb-2 text-2xl font-bold text-white">Voting Closed</h1>
          <p className="text-slate-400">Voting is currently unavailable. Please check back soon.</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-10 text-slate-100">
      <div className="mx-auto max-w-3xl">
        <h1 className="mb-1 text-center text-3xl font-bold text-white">Vote For Your Favorite Team</h1>
        <p className="mb-8 text-center text-slate-400">
          Cinematic Dance Competition &mdash; January 9, 2027
        </p>

        {step === "pick" && (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {teams.map((team) => (
              <div key={team.id} className="overflow-hidden rounded-2xl bg-slate-900 ring-1 ring-slate-800">
                {team.team_photo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={team.team_photo} alt={team.team_name} className="h-40 w-full object-cover" />
                ) : (
                  <div className="flex h-40 w-full items-center justify-center bg-slate-800 text-slate-600">
                    No Photo
                  </div>
                )}
                <div className="p-4">
                  <p className="mb-3 font-semibold text-white">{team.team_name}</p>
                  <button
                    onClick={() => pickTeam(team)}
                    className="w-full rounded-lg bg-fuchsia-600 py-2 text-sm font-semibold text-white hover:bg-fuchsia-500"
                  >
                    Vote Now
                  </button>
                </div>
              </div>
            ))}
            {teams.length === 0 && (
              <p className="col-span-full text-center text-slate-500">No teams available for voting yet.</p>
            )}
          </div>
        )}

        {step === "email" && selectedTeam && (
          <form
            onSubmit={submitEmail}
            className="mx-auto max-w-sm rounded-2xl bg-slate-900 p-6 ring-1 ring-slate-800"
          >
            <p className="mb-4 text-sm text-slate-300">
              Voting for <span className="font-semibold text-white">{selectedTeam.team_name}</span>
            </p>
            <label className="mb-1 block text-sm text-slate-300">Your registered email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mb-3 w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-white outline-none focus:border-fuchsia-500"
              placeholder="you@example.com"
            />
            {error && <p className="mb-3 text-sm text-red-400">{error}</p>}
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={busy}
                className="flex-1 rounded-lg bg-fuchsia-600 py-2 text-sm font-semibold text-white hover:bg-fuchsia-500 disabled:opacity-50"
              >
                {busy ? "Checking..." : "Send Verification Code"}
              </button>
              <button
                type="button"
                onClick={() => setStep("pick")}
                className="rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 hover:bg-slate-800"
              >
                Back
              </button>
            </div>
          </form>
        )}

        {step === "otp" && (
          <form
            onSubmit={submitOtp}
            className="mx-auto max-w-sm rounded-2xl bg-slate-900 p-6 ring-1 ring-slate-800"
          >
            <p className="mb-4 text-sm text-slate-300">
              We sent a verification code to <span className="font-semibold text-white">{email}</span>
            </p>
            <label className="mb-1 block text-sm text-slate-300">Verification code</label>
            <input
              required
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              className="mb-3 w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-white outline-none focus:border-fuchsia-500"
              placeholder="123456"
            />
            {error && <p className="mb-3 text-sm text-red-400">{error}</p>}
            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-lg bg-emerald-600 py-2 text-sm font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
            >
              {busy ? "Submitting..." : "Confirm Vote"}
            </button>
          </form>
        )}

        {step === "done" && (
          <div className="mx-auto max-w-sm rounded-2xl bg-emerald-950 p-6 text-center ring-1 ring-emerald-800">
            <p className="font-semibold text-emerald-300">{success}</p>
          </div>
        )}
      </div>
    </main>
  );
}
