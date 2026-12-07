"use client";

import { useState } from "react";
import * as XLSX from "xlsx";

type PositionedText = {
  str: string;
  transform: unknown[];
  width: number;
  height: number;
  hasEOL: boolean;
};

function isPositionedText(item: unknown): item is PositionedText {
  if (typeof item !== "object" || item === null) return false;
  if (
    !("str" in item) ||
    !("transform" in item) ||
    !("width" in item) ||
    !("height" in item) ||
    !("hasEOL" in item)
  ) {
    return false;
  }

  return (
    typeof item.str === "string" &&
    Array.isArray(item.transform) &&
    typeof item.transform[4] === "number" &&
    typeof item.transform[5] === "number" &&
    typeof item.width === "number" &&
    typeof item.height === "number" &&
    typeof item.hasEOL === "boolean"
  );
}

function splitLineIntoCells(items: PositionedText[]) {
  const cells: string[] = [];
  let cell = "";
  let previous: PositionedText | undefined;

  for (const item of items) {
    const x = item.transform[4] as number;
    const previousX = previous?.transform[4] as number | undefined;
    const gap = previous && previousX !== undefined
      ? x - (previousX + previous.width)
      : 0;
    const averageCharacterWidth = item.width / Math.max(item.str.length, 1);
    const columnGap = Math.max(12, Math.min(30, averageCharacterWidth * 2.5));

    if (cell && gap > columnGap) {
      cells.push(cell.trim());
      cell = item.str;
    } else {
      if (cell && gap > 1) cell += " ";
      cell += item.str;
    }

    previous = item;
  }

  if (cell.trim()) cells.push(cell.trim());
  return cells;
}

function groupItemsIntoRows(items: PositionedText[]) {
  const sortedItems = [...items].sort((a, b) => {
    const yDifference = (b.transform[5] as number) - (a.transform[5] as number);
    return yDifference || (a.transform[4] as number) - (b.transform[4] as number);
  });
  const lines: { y: number; items: PositionedText[] }[] = [];

  for (const item of sortedItems) {
    const y = item.transform[5] as number;
    const tolerance = Math.max(2, Math.min(4, item.height * 0.3));
    const line = lines.find((candidate) => Math.abs(candidate.y - y) <= tolerance);

    if (line) {
      line.items.push(item);
    } else {
      lines.push({ y, items: [item] });
    }
  }

  return lines
    .sort((a, b) => b.y - a.y)
    .map((line) => splitLineIntoCells(line.items.sort(
      (a, b) => (a.transform[4] as number) - (b.transform[4] as number),
    )));
}

export default function PdfToExcel() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [summary, setSummary] = useState<{ pages: number; rows: number } | null>(null);

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;

    setError(null);
    setSummary(null);

    if (!file.name.toLowerCase().endsWith(".pdf")) {
      setError("Choose a PDF file.");
      return;
    }
    if (file.size > 50 * 1024 * 1024) {
      setError("PDF files must be 50 MB or smaller.");
      return;
    }

    setBusy(true);
    let document: import("pdfjs-dist").PDFDocumentProxy | undefined;

    try {
      const pdfjs = await import("pdfjs-dist");
      pdfjs.GlobalWorkerOptions.workerSrc = new URL(
        "pdfjs-dist/build/pdf.worker.min.mjs",
        import.meta.url,
      ).toString();

      const data = new Uint8Array(await file.arrayBuffer());
      document = await pdfjs.getDocument({ data }).promise;

      const extractedRows: { page: number; cells: string[] }[] = [];
      let maxColumns = 0;

      for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber += 1) {
        const page = await document.getPage(pageNumber);
        const content = await page.getTextContent();
        const textItems: PositionedText[] = [];
        for (const item of content.items) {
          if (isPositionedText(item)) textItems.push(item);
        }

        for (const cells of groupItemsIntoRows(textItems)) {
          extractedRows.push({ page: pageNumber, cells });
          maxColumns = Math.max(maxColumns, cells.length);
        }
      }

      if (extractedRows.length === 0) {
        setError("No selectable text was found. Scanned PDFs need OCR and are not supported.");
        return;
      }

      const headers = [
        "Page",
        "Row",
        ...Array.from({ length: maxColumns }, (_, index) => `Column ${index + 1}`),
      ];
      const rows = extractedRows.map(({ page, cells }, index) => [
        page,
        index + 1,
        ...Array.from({ length: maxColumns }, (_, column) => cells[column] ?? ""),
      ]);
      const worksheet = XLSX.utils.aoa_to_sheet([headers, ...rows]);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Extracted text");

      const baseName = file.name
        .replace(/\.pdf$/i, "")
        .replace(/[\\/:*?"<>|]/g, "_")
        .trim() || "converted-pdf";
      XLSX.writeFile(workbook, `${baseName}.xlsx`);
      setSummary({ pages: document.numPages, rows: extractedRows.length });
    } catch {
      setError("Could not read this PDF. It may be damaged, encrypted, or invalid.");
    } finally {
      await document?.destroy();
      setBusy(false);
    }
  }

  return (
    <section className="max-w-3xl space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-white">PDF to Excel</h1>
        <p className="mt-1 text-sm text-slate-400">
          Convert selectable text in a PDF into an Excel workbook. Your file is processed in this
          browser and is not uploaded.
        </p>
      </header>

      <div className="rounded-xl bg-slate-900 p-5 ring-1 ring-slate-800">
        <p className="mb-4 text-sm text-slate-300">
          Text lines become rows; large horizontal gaps are split into columns. Scanned PDFs that
          contain only page images are not supported. Maximum file size: 50 MB.
        </p>
        <label className="inline-block cursor-pointer rounded-lg bg-fuchsia-600 px-4 py-2 text-sm font-semibold text-white hover:bg-fuchsia-500">
          {busy ? "Converting..." : "Choose PDF"}
          <input
            type="file"
            accept=".pdf,application/pdf"
            onChange={handleFileChange}
            disabled={busy}
            className="hidden"
          />
        </label>

        {error && <p role="alert" className="mt-4 text-sm text-red-400">{error}</p>}
        {summary && (
          <p role="status" className="mt-4 text-sm text-emerald-400">
            Excel workbook downloaded: {summary.rows} rows from {summary.pages} pages.
          </p>
        )}
      </div>
    </section>
  );
}
