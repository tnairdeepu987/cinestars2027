import { createClient } from "@/lib/supabase/server";
import type { Ticket, TeamVoteCount, EventSettings } from "@/lib/types";

export default async function AdminDashboardPage() {
  const supabase = await createClient();

  const [{ data: tickets }, { data: teamCounts }, { data: settings }] = await Promise.all([
    supabase.from("tickets").select("adult, children, kids, veg, non, checkedin"),
    supabase.from("team_vote_counts").select("*").order("vote_count", { ascending: false }),
    supabase.from("event_settings").select("*").eq("id", 1).single(),
  ]);

  const list = (tickets ?? []) as Pick<
    Ticket,
    "adult" | "children" | "kids" | "veg" | "non" | "checkedin"
  >[];

  const totals = list.reduce(
    (acc, t) => {
      acc.tickets += 1;
      acc.checkedIn += t.checkedin ? 1 : 0;
      acc.adults += t.adult;
      acc.children += t.children;
      acc.kids += t.kids;
      acc.veg += t.veg;
      acc.non += t.non;
      return acc;
    },
    { tickets: 0, checkedIn: 0, adults: 0, children: 0, kids: 0, veg: 0, non: 0 }
  );

  const pending = totals.tickets - totals.checkedIn;
  const totalVotes = (teamCounts as TeamVoteCount[] | null)?.reduce(
    (sum, t) => sum + Number(t.vote_count),
    0
  ) ?? 0;
  const eventSettings = settings as EventSettings | null;

  const stat = (label: string, value: number | string) => (
    <div className="rounded-xl bg-slate-900 p-4 ring-1 ring-slate-800">
      <p className="text-xs uppercase tracking-wide text-slate-400">{label}</p>
      <p className="mt-1 text-2xl font-bold text-white">{value}</p>
    </div>
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">Event Overview</h1>
        <p className="text-sm text-slate-400">
          Cinematic Dance Competition &mdash; January 9, 2027
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {stat("Total Tickets", totals.tickets)}
        {stat("Checked In", totals.checkedIn)}
        {stat("Pending Check-In", pending)}
        {stat("Total Votes", totalVotes)}
        {stat("Adults", totals.adults)}
        {stat("Children", totals.children)}
        {stat("Kids", totals.kids)}
        {stat("Veg / Non-Veg Meals", `${totals.veg} / ${totals.non}`)}
      </div>

      <div className="rounded-xl bg-slate-900 p-4 ring-1 ring-slate-800">
        <h2 className="mb-2 font-semibold text-white">Status</h2>
        <p className="text-sm text-slate-300">
          Voting is currently{" "}
          <span className={eventSettings?.voting_open ? "text-emerald-400" : "text-red-400"}>
            {eventSettings?.voting_open ? "OPEN" : "CLOSED"}
          </span>
          . Manage this from the{" "}
          <a href="/admin/results" className="underline hover:text-fuchsia-400">
            Voting Results
          </a>{" "}
          page.
        </p>
      </div>

      <div className="rounded-xl bg-slate-900 p-4 ring-1 ring-slate-800">
        <h2 className="mb-3 font-semibold text-white">Leaderboard (Top Teams)</h2>
        <ol className="space-y-2">
          {(teamCounts as TeamVoteCount[] | null)?.slice(0, 5).map((t, i) => (
            <li key={t.team_id} className="flex items-center justify-between text-sm">
              <span className="text-slate-200">
                {i + 1}. {t.team_name}
              </span>
              <span className="font-semibold text-fuchsia-400">{t.vote_count} votes</span>
            </li>
          ))}
          {(!teamCounts || teamCounts.length === 0) && (
            <p className="text-sm text-slate-500">No dance teams yet.</p>
          )}
        </ol>
      </div>
    </div>
  );
}
