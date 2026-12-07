"use client";

import { useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Ticket } from "@/lib/types";

type Filter = "all" | "checked-in" | "pending";

const emptyForm = { ticketno: "", email: "", adult: 0, children: 0, kids: 0, veg: 0, non: 0 };

export default function TicketTable({
  tickets,
  onChange,
}: {
  tickets: Ticket[];
  onChange: () => void;
}) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<typeof emptyForm & { id?: string }>(emptyForm);
  const [showAdd, setShowAdd] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return tickets.filter((t) => {
      if (filter === "checked-in" && !t.checkedin) return false;
      if (filter === "pending" && t.checkedin) return false;
      if (search) {
        const q = search.toLowerCase();
        return t.ticketno.toLowerCase().includes(q) || t.email.toLowerCase().includes(q);
      }
      return true;
    });
  }, [tickets, search, filter]);
  const attendeeCounts = filtered.reduce(
    (totals, ticket) => {
      totals.adults += ticket.adult;
      totals.children += ticket.children;
      totals.kids += ticket.kids;
      return totals;
    },
    { adults: 0, children: 0, kids: 0 },
  );

  function startEdit(t: Ticket) {
    setEditingId(t.id);
    setForm({
      id: t.id,
      ticketno: t.ticketno,
      email: t.email,
      adult: t.adult,
      children: t.children,
      kids: t.kids,
      veg: t.veg,
      non: t.non,
    });
  }

  async function saveEdit() {
    setError(null);
    const supabase = createClient();
    const { id, ...rest } = form;
    const { error: err } = await supabase.from("tickets").update(rest).eq("id", id);
    if (err) {
      setError(err.message);
      return;
    }
    setEditingId(null);
    onChange();
  }

  async function addTicket() {
    setError(null);
    const supabase = createClient();
    const { error: err } = await supabase.from("tickets").insert({
      ticketno: form.ticketno,
      email: form.email,
      adult: form.adult,
      children: form.children,
      kids: form.kids,
      veg: form.veg,
      non: form.non,
    });
    if (err) {
      setError(err.message);
      return;
    }
    setForm(emptyForm);
    setShowAdd(false);
    onChange();
  }

  async function deleteTicket(id: string) {
    if (!confirm("Delete this ticket? This cannot be undone.")) return;
    const supabase = createClient();
    await supabase.from("tickets").delete().eq("id", id);
    onChange();
  }

  return (
    <div className="rounded-xl bg-slate-900 p-4 ring-1 ring-slate-800">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <input
          placeholder="Search ticket # or email"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-sm text-white outline-none focus:border-fuchsia-500"
        />
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value as Filter)}
          className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-sm text-white"
        >
          <option value="all">All tickets</option>
          <option value="checked-in">Checked in</option>
          <option value="pending">Pending</option>
        </select>
        <button
          onClick={() => {
            setShowAdd(true);
            setForm(emptyForm);
          }}
          className="ml-auto rounded-lg bg-fuchsia-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-fuchsia-500"
        >
          + Add Ticket
        </button>
      </div>

      {error && <p className="mb-2 text-sm text-red-400">{error}</p>}

      {showAdd && (
        <div className="mb-4 grid grid-cols-2 gap-2 rounded-lg bg-slate-800 p-3 sm:grid-cols-4 lg:grid-cols-7">
          <input
            placeholder="Ticket No"
            value={form.ticketno}
            onChange={(e) => setForm({ ...form, ticketno: e.target.value })}
            className="rounded border border-slate-700 bg-slate-900 px-2 py-1 text-sm text-white"
          />
          <input
            placeholder="Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="col-span-2 rounded border border-slate-700 bg-slate-900 px-2 py-1 text-sm text-white"
          />
          {(["adult", "children", "kids", "veg", "non"] as const).map((field) => (
            <input
              key={field}
              type="number"
              min={0}
              placeholder={field}
              value={form[field]}
              onChange={(e) => setForm({ ...form, [field]: Number(e.target.value) })}
              className="rounded border border-slate-700 bg-slate-900 px-2 py-1 text-sm text-white"
            />
          ))}
          <div className="col-span-2 flex gap-2">
            <button
              onClick={addTicket}
              className="rounded bg-emerald-600 px-3 py-1 text-sm font-semibold text-white hover:bg-emerald-500"
            >
              Save
            </button>
            <button
              onClick={() => setShowAdd(false)}
              className="rounded bg-slate-700 px-3 py-1 text-sm text-white hover:bg-slate-600"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-slate-400">
            <tr>
              <th className="py-1 pr-2">Ticket #</th>
              <th className="py-1 pr-2">Email</th>
              <th className="py-1 pr-2">Adult</th>
              <th className="py-1 pr-2">Children</th>
              <th className="py-1 pr-2">Kids</th>
              <th className="py-1 pr-2">Veg</th>
              <th className="py-1 pr-2">Non-Veg</th>
              <th className="py-1 pr-2">Status</th>
              <th className="py-1 pr-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((t) =>
              editingId === t.id ? (
                <tr key={t.id} className="border-t border-slate-800">
                  <td className="py-1 pr-2">
                    <input
                      value={form.ticketno}
                      onChange={(e) => setForm({ ...form, ticketno: e.target.value })}
                      className="w-24 rounded border border-slate-700 bg-slate-800 px-1 text-white"
                    />
                  </td>
                  <td className="py-1 pr-2">
                    <input
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className="w-40 rounded border border-slate-700 bg-slate-800 px-1 text-white"
                    />
                  </td>
                  {(["adult", "children", "kids", "veg", "non"] as const).map((field) => (
                    <td key={field} className="py-1 pr-2">
                      <input
                        type="number"
                        min={0}
                        value={form[field]}
                        onChange={(e) => setForm({ ...form, [field]: Number(e.target.value) })}
                        className="w-14 rounded border border-slate-700 bg-slate-800 px-1 text-white"
                      />
                    </td>
                  ))}
                  <td className="py-1 pr-2 text-slate-400">{t.checkedin ? "In" : "Pending"}</td>
                  <td className="py-1 pr-2">
                    <button onClick={saveEdit} className="mr-2 text-emerald-400 hover:underline">
                      Save
                    </button>
                    <button onClick={() => setEditingId(null)} className="text-slate-400 hover:underline">
                      Cancel
                    </button>
                  </td>
                </tr>
              ) : (
                <tr key={t.id} className="border-t border-slate-800">
                  <td className="py-1 pr-2 font-mono text-slate-200">{t.ticketno}</td>
                  <td className="py-1 pr-2 text-slate-300">{t.email}</td>
                  <td className="py-1 pr-2">{t.adult}</td>
                  <td className="py-1 pr-2">{t.children}</td>
                  <td className="py-1 pr-2">{t.kids}</td>
                  <td className="py-1 pr-2">{t.veg}</td>
                  <td className="py-1 pr-2">{t.non}</td>
                  <td className="py-1 pr-2">
                    <span className={t.checkedin ? "text-emerald-400" : "text-amber-400"}>
                      {t.checkedin ? "Checked In" : "Pending"}
                    </span>
                  </td>
                  <td className="py-1 pr-2">
                    <button onClick={() => startEdit(t)} className="mr-2 text-fuchsia-400 hover:underline">
                      Edit
                    </button>
                    <button onClick={() => deleteTicket(t.id)} className="text-red-400 hover:underline">
                      Delete
                    </button>
                  </td>
                </tr>
              )
            )}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={9} className="py-4 text-center text-slate-500">
                  No tickets match.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div
        role="status"
        className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 pt-3 text-sm text-slate-400"
      >
        <p>Showing {filtered.length} of {tickets.length} tickets</p>
        <p>
          Adults: {attendeeCounts.adults} <span className="px-1 text-slate-600">·</span>
          Children: {attendeeCounts.children} <span className="px-1 text-slate-600">·</span>
          Kids: {attendeeCounts.kids}
        </p>
      </div>
    </div>
  );
}
