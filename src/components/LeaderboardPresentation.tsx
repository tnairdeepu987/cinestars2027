"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import SiteLogo from "@/components/SiteLogo";
import type { TeamVoteCount } from "@/lib/types";

export default function LeaderboardPresentation() {
  const [counts, setCounts] = useState<TeamVoteCount[]>([]);

  const load = useCallback(async () => {
    const supabase = createClient();
    const { data } = await supabase
      .from("team_vote_counts")
      .select("*")
      .order("vote_count", { ascending: false });
    setCounts((data ?? []) as TeamVoteCount[]);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- standard fetch-on-mount
    load();
    const supabase = createClient();
    const channel = supabase
      .channel("votes-live-presentation")
      .on("postgres_changes", { event: "*", schema: "public", table: "votes" }, load)
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [load]);

  const totalVotes = counts.reduce((sum, c) => sum + Number(c.vote_count), 0);
  const maxVotes = Math.max(1, ...counts.map((c) => Number(c.vote_count)));

  return (
    <main className="min-h-screen bg-slate-950 p-10 text-white">
      <SiteLogo
        width={96}
        height={96}
        className="mx-auto mb-5 rounded-xl bg-white p-1"
      />
      <h1 className="mb-8 text-center text-5xl font-extrabold tracking-tight">
        Live Voting Results
      </h1>
      <p className="mb-10 text-center text-xl text-slate-400">{totalVotes} total votes</p>

      <div className="mx-auto max-w-4xl space-y-6">
        {counts.map((c, i) => (
          <div key={c.team_id}>
            <div className="mb-1 flex items-baseline justify-between text-2xl font-semibold">
              <span>
                {i + 1}. {c.team_name}
              </span>
              <span className="text-fuchsia-400">{c.vote_count}</span>
            </div>
            <div className="h-6 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-fuchsia-600 to-violet-500 transition-all duration-700"
                style={{ width: `${(Number(c.vote_count) / maxVotes) * 100}%` }}
              />
            </div>
          </div>
        ))}
        {counts.length === 0 && (
          <p className="text-center text-2xl text-slate-500">Waiting for the first vote...</p>
        )}
      </div>
    </main>
  );
}
