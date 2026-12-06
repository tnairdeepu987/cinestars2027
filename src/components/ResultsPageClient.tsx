"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { TeamVoteCount, EventSettings } from "@/lib/types";

export default function ResultsPageClient() {
  const [counts, setCounts] = useState<TeamVoteCount[]>([]);
  const [settings, setSettings] = useState<EventSettings | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const supabase = createClient();
    const [{ data: teamCounts }, { data: eventSettings }] = await Promise.all([
      supabase.from("team_vote_counts").select("*").order("vote_count", { ascending: false }),
      supabase.from("event_settings").select("*").eq("id", 1).single(),
    ]);
    setCounts((teamCounts ?? []) as TeamVoteCount[]);
    setSettings(eventSettings as EventSettings);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- standard fetch-on-mount
    load();
    const supabase = createClient();
    const channel = supabase
      .channel("votes-live")
      .on("postgres_changes", { event: "*", schema: "public", table: "votes" }, load)
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [load]);

  async function toggleVoting() {
    if (!settings) return;
    setBusy(true);
    const supabase = createClient();
    await supabase.from("event_settings").update({ voting_open: !settings.voting_open }).eq("id", 1);
    setBusy(false);
    load();
  }

  const totalVotes = counts.reduce((sum, c) => sum + Number(c.vote_count), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">Voting Results</h1>
          <p className="text-sm text-slate-400">{totalVotes} total votes &middot; updates live</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={toggleVoting}
            disabled={busy || !settings}
            className={`rounded-lg px-4 py-2 text-sm font-semibold text-white disabled:opacity-50 ${
              settings?.voting_open ? "bg-red-600 hover:bg-red-500" : "bg-emerald-600 hover:bg-emerald-500"
            }`}
          >
            {settings?.voting_open ? "Close Voting" : "Open Voting"}
          </button>
          <a
            href="/admin/results-present"
            target="_blank"
            rel="noreferrer"
            className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-200 hover:bg-slate-800"
          >
            Projector View
          </a>
          <a
            href="/api/export/votes"
            className="rounded-lg bg-fuchsia-600 px-4 py-2 text-sm font-semibold text-white hover:bg-fuchsia-500"
          >
            Export CSV
          </a>
        </div>
      </div>

      <div className="rounded-xl bg-slate-900 p-4 ring-1 ring-slate-800">
        <table className="w-full text-left text-sm">
          <thead className="text-slate-400">
            <tr>
              <th className="py-1 pr-2">Rank</th>
              <th className="py-1 pr-2">Team</th>
              <th className="py-1 pr-2">Votes</th>
              <th className="py-1 pr-2">Share</th>
            </tr>
          </thead>
          <tbody>
            {counts.map((c, i) => (
              <tr key={c.team_id} className="border-t border-slate-800">
                <td className="py-1.5 pr-2 text-slate-400">{i + 1}</td>
                <td className="py-1.5 pr-2 text-white">{c.team_name}</td>
                <td className="py-1.5 pr-2 font-semibold text-fuchsia-400">{c.vote_count}</td>
                <td className="py-1.5 pr-2 text-slate-300">
                  {totalVotes > 0 ? ((Number(c.vote_count) / totalVotes) * 100).toFixed(1) : "0.0"}%
                </td>
              </tr>
            ))}
            {counts.length === 0 && (
              <tr>
                <td colSpan={4} className="py-4 text-center text-slate-500">
                  No votes yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
