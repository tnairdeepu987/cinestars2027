"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Ticket } from "@/lib/types";
import TicketImport from "@/components/TicketImport";
import TicketTable from "@/components/TicketTable";

export default function TicketsPage() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const supabase = createClient();
    const { data } = await supabase
      .from("tickets")
      .select("*")
      .order("created_at", { ascending: false });
    setTickets((data ?? []) as Ticket[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- standard fetch-on-mount
    load();
  }, [load]);

  const checkedIn = tickets.filter((t) => t.checkedin).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Ticket Management</h1>
        <p className="text-sm text-slate-400">
          {tickets.length} tickets &middot; {checkedIn} checked in &middot;{" "}
          {tickets.length - checkedIn} pending
        </p>
      </div>

      <TicketImport onImported={load} />

      {loading ? (
        <p className="text-slate-400">Loading tickets...</p>
      ) : (
        <TicketTable tickets={tickets} onChange={load} />
      )}
    </div>
  );
}
