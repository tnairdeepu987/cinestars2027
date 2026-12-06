"use client";

import { useState } from "react";
import * as XLSX from "xlsx";

type ImportSummary = {
  totalRows: number;
  inserted: number;
  skippedAsDuplicate: number;
  failed: number;
};

export default function TicketImport({ onImported }: { onImported: () => void }) {
  const [busy, setBusy] = useState(false);
  const [summary, setSummary] = useState<ImportSummary | null>(null);
  const [errors, setErrors] = useState<{ row: number; reason: string }[]>([]);
  const [fileError, setFileError] = useState<string | null>(null);

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setBusy(true);
    setFileError(null);
    setSummary(null);
    setErrors([]);

    try {
      // Parsed entirely in the browser: the file never touches the server as
      // a spreadsheet, only as validated plain-JSON rows.
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: "array" });
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(sheet, { defval: "" });

      if (rows.length === 0) {
        setFileError("The file has no data rows.");
        setBusy(false);
        return;
      }

      const res = await fetch("/api/tickets/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rows }),
      });
      const json = await res.json();

      if (!res.ok) {
        setFileError(json.error ?? "Import failed.");
      } else {
        setSummary(json.summary);
        setErrors(json.errors ?? []);
        onImported();
      }
    } catch {
      setFileError("Could not read that file. Please upload a valid .xlsx or .csv file.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="rounded-xl bg-slate-900 p-4 ring-1 ring-slate-800">
      <h2 className="mb-2 font-semibold text-white">Import Tickets</h2>
      <p className="mb-3 text-sm text-slate-400">
        Upload a .xlsx or .csv file with columns: ticketno, email, adult, children, kids, veg, non.
      </p>
      <label className="inline-block cursor-pointer rounded-lg bg-fuchsia-600 px-4 py-2 text-sm font-semibold text-white hover:bg-fuchsia-500">
        {busy ? "Importing..." : "Choose File"}
        <input
          type="file"
          accept=".xlsx,.xls,.csv"
          onChange={handleFile}
          disabled={busy}
          className="hidden"
        />
      </label>

      {fileError && <p className="mt-3 text-sm text-red-400">{fileError}</p>}

      {summary && (
        <div className="mt-4 rounded-lg bg-slate-800 p-3 text-sm text-slate-200">
          <p>Total rows: {summary.totalRows}</p>
          <p className="text-emerald-400">Imported: {summary.inserted}</p>
          <p className="text-amber-400">Skipped (duplicate ticket no): {summary.skippedAsDuplicate}</p>
          <p className="text-red-400">Failed validation: {summary.failed}</p>
          {errors.length > 0 && (
            <ul className="mt-2 max-h-32 space-y-1 overflow-y-auto text-xs text-red-300">
              {errors.map((e, i) => (
                <li key={i}>
                  Row {e.row}: {e.reason}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
