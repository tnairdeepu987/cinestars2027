import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

type RawRow = Record<string, unknown>;

function toInt(v: unknown): number {
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? Math.trunc(n) : 0;
}

function normalizeRow(row: RawRow) {
  // Accept case/spacing variations in header names from the uploaded sheet.
  const get = (keys: string[]) => {
    for (const k of Object.keys(row)) {
      if (keys.includes(k.trim().toLowerCase())) return row[k];
    }
    return undefined;
  };

  const ticketno = String(get(["ticketno", "ticket no", "ticket number", "ticket_no"]) ?? "").trim();
  const email = String(get(["email", "email address"]) ?? "").trim().toLowerCase();

  return {
    ticketno,
    email,
    adult: toInt(get(["adult", "adults"])),
    children: toInt(get(["children", "child"])),
    kids: toInt(get(["kids", "kid"])),
    veg: toInt(get(["veg", "vegetarian"])),
    non: toInt(get(["non", "non-veg", "nonveg", "non vegetarian"])),
  };
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const rows = Array.isArray(body?.rows) ? (body.rows as RawRow[]) : null;

  if (!rows) {
    return NextResponse.json({ error: "Expected { rows: [...] }" }, { status: 400 });
  }

  if (rows.length > 20000) {
    return NextResponse.json({ error: "Too many rows in a single import" }, { status: 400 });
  }

  const errors: { row: number; reason: string }[] = [];
  const seen = new Set<string>();
  const toInsert: ReturnType<typeof normalizeRow>[] = [];

  rows.forEach((raw, idx) => {
    const row = normalizeRow(raw);
    const rowNum = idx + 1;

    if (!row.ticketno) {
      errors.push({ row: rowNum, reason: "Missing ticket number" });
      return;
    }
    if (!row.email || !row.email.includes("@")) {
      errors.push({ row: rowNum, reason: "Missing or invalid email" });
      return;
    }
    const key = row.ticketno.toLowerCase();
    if (seen.has(key)) {
      errors.push({ row: rowNum, reason: `Duplicate ticket number in file: ${row.ticketno}` });
      return;
    }
    seen.add(key);
    toInsert.push(row);
  });

  let inserted = 0;
  if (toInsert.length > 0) {
    // RLS restricts this insert to staff/admin; duplicates against existing
    // tickets are rejected by the unique index on ticketno.
    const { data, error } = await supabase
      .from("tickets")
      .upsert(toInsert, { onConflict: "ticketno", ignoreDuplicates: true })
      .select("id");

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    inserted = data?.length ?? 0;
  }

  const skippedAsDuplicate = toInsert.length - inserted;

  return NextResponse.json({
    summary: {
      totalRows: rows.length,
      inserted,
      skippedAsDuplicate,
      failed: errors.length,
    },
    errors,
  });
}
