"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Ticket } from "@/lib/types";
import QrScanner from "@/components/QrScanner";

type LookupState =
  | { status: "idle" }
  | { status: "not_found"; ticketno: string }
  | { status: "found"; ticket: Ticket }
  | { status: "checked_in"; ticket: Ticket };

export default function ScannerPage() {
  const [manualInput, setManualInput] = useState("");
  const [lookup, setLookup] = useState<LookupState>({ status: "idle" });
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function lookupTicket(ticketno: string) {
    const trimmed = ticketno.trim();
    if (!trimmed) return;

    setMessage(null);
    setBusy(true);
    const supabase = createClient();
    const { data, error } = await supabase
      .from("tickets")
      .select("*")
      .ilike("ticketno", trimmed)
      .maybeSingle();
    setBusy(false);

    if (error || !data) {
      setLookup({ status: "not_found", ticketno: trimmed });
      return;
    }
    setLookup({ status: data.checkedin ? "checked_in" : "found", ticket: data as Ticket });
  }

  async function checkIn(ticket: Ticket) {
    setBusy(true);
    setMessage(null);
    const supabase = createClient();
    const { data, error } = await supabase.rpc("check_in_ticket", { p_ticketno: ticket.ticketno });
    setBusy(false);

    if (error) {
      if (error.message.includes("already_checked_in")) {
        setMessage("This ticket has already been used.");
        setLookup({ status: "checked_in", ticket });
      } else {
        setMessage("Check-in failed: " + error.message);
      }
      return;
    }
    setMessage("Ticket verified successfully.");
    setLookup({ status: "checked_in", ticket: data as Ticket });
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">QR Scanner &amp; Check-In</h1>
        <p className="text-sm text-slate-400">Scan a ticket QR code or enter the ticket number manually.</p>
      </div>

      <QrScanner onScan={(text) => lookupTicket(text)} />

      <div className="rounded-xl bg-slate-900 p-4 ring-1 ring-slate-800">
        <h2 className="mb-2 font-semibold text-white">Manual Ticket Lookup</h2>
        <p className="mb-3 text-sm text-slate-400">Use this if the QR scan fails or the code is unreadable.</p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            lookupTicket(manualInput);
          }}
          className="flex gap-2"
        >
          <input
            value={manualInput}
            onChange={(e) => setManualInput(e.target.value)}
            placeholder="Enter ticket number"
            className="flex-1 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-white outline-none focus:border-fuchsia-500"
          />
          <button
            type="submit"
            disabled={busy}
            className="rounded-lg bg-fuchsia-600 px-4 py-2 text-sm font-semibold text-white hover:bg-fuchsia-500 disabled:opacity-50"
          >
            Look Up
          </button>
        </form>
      </div>

      {lookup.status === "not_found" && (
        <div className="rounded-xl bg-red-950 p-4 ring-1 ring-red-800">
          <p className="font-semibold text-red-300">Invalid Ticket</p>
          <p className="text-sm text-red-400">Ticket number &ldquo;{lookup.ticketno}&rdquo; was not found.</p>
        </div>
      )}

      {(lookup.status === "found" || lookup.status === "checked_in") && (
        <div
          className={`rounded-xl p-4 ring-1 ${
            lookup.status === "checked_in"
              ? "bg-amber-950 ring-amber-800"
              : "bg-emerald-950 ring-emerald-800"
          }`}
        >
          <p
            className={`mb-2 font-semibold ${
              lookup.status === "checked_in" ? "text-amber-300" : "text-emerald-300"
            }`}
          >
            {lookup.status === "checked_in" ? "Already Checked In" : "Valid Ticket"}
          </p>
          <dl className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm text-slate-200 sm:grid-cols-3">
            <div>
              <dt className="text-slate-400">Ticket #</dt>
              <dd className="font-mono">{lookup.ticket.ticketno}</dd>
            </div>
            <div className="col-span-2">
              <dt className="text-slate-400">Email</dt>
              <dd>{lookup.ticket.email}</dd>
            </div>
            <div>
              <dt className="text-slate-400">Adults</dt>
              <dd>{lookup.ticket.adult}</dd>
            </div>
            <div>
              <dt className="text-slate-400">Children</dt>
              <dd>{lookup.ticket.children}</dd>
            </div>
            <div>
              <dt className="text-slate-400">Kids</dt>
              <dd>{lookup.ticket.kids}</dd>
            </div>
            <div>
              <dt className="text-slate-400">Veg Meals</dt>
              <dd>{lookup.ticket.veg}</dd>
            </div>
            <div>
              <dt className="text-slate-400">Non-Veg Meals</dt>
              <dd>{lookup.ticket.non}</dd>
            </div>
          </dl>

          {lookup.status === "found" && (
            <button
              onClick={() => checkIn(lookup.ticket)}
              disabled={busy}
              className="mt-4 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
            >
              {busy ? "Checking in..." : "Check-In"}
            </button>
          )}
        </div>
      )}

      {message && <p className="text-sm text-slate-300">{message}</p>}
    </div>
  );
}
