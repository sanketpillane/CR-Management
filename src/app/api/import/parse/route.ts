import { NextRequest, NextResponse } from "next/server";
import ExcelJS from "exceljs";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
const MAX_ROWS = 5000;

function cellText(v: unknown): string {
  if (v == null) return "";
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  if (typeof v === "object") {
    const o = v as { text?: string; result?: unknown; richText?: { text: string }[] };
    if (o.richText) return o.richText.map((r) => r.text).join("");
    if (o.text) return o.text;
    if (o.result != null) return String(o.result);
    return "";
  }
  return String(v);
}

function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let field = "", row: string[] = [], inQ = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQ) {
      if (c === '"') { if (text[i + 1] === '"') { field += '"'; i++; } else inQ = false; }
      else field += c;
    } else {
      if (c === '"') inQ = true;
      else if (c === ",") { row.push(field); field = ""; }
      else if (c === "\n") { row.push(field); rows.push(row); row = []; field = ""; }
      else if (c !== "\r") field += c;
    }
  }
  if (field.length || row.length) { row.push(field); rows.push(row); }
  return rows;
}

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const form = await request.formData();
  const projectId = form.get("projectId") as string | null;
  const file = form.get("file") as File | null;
  if (!projectId || !file) return NextResponse.json({ error: "Project and file are required" }, { status: 400 });

  const { data: project } = await supabase
    .from("projects").select("id,client_id").eq("id", projectId).maybeSingle();
  if (!project) return NextResponse.json({ error: "Project not found or not accessible" }, { status: 403 });

  const buf = Buffer.from(await file.arrayBuffer());
  let headers: string[] = [];
  let records: Record<string, string>[] = [];

  try {
    if (file.name.toLowerCase().endsWith(".csv")) {
      const grid = parseCsv(buf.toString("utf-8")).filter((r) => r.some((c) => c.trim() !== ""));
      headers = (grid[0] ?? []).map((h) => h.trim());
      records = grid.slice(1, MAX_ROWS + 1).map((r) =>
        Object.fromEntries(headers.map((h, i) => [h, (r[i] ?? "").trim()])),
      );
    } else {
      const wb = new ExcelJS.Workbook();
      await wb.xlsx.load(buf as unknown as ArrayBuffer);
      const ws = wb.worksheets[0];
      if (!ws) throw new Error("No worksheet found");
      const headerRow = ws.getRow(1);
      headers = (headerRow.values as unknown[]).slice(1).map((h) => cellText(h).trim());
      for (let r = 2; r <= ws.rowCount && records.length < MAX_ROWS; r++) {
        const row = ws.getRow(r);
        const values = (row.values as unknown[]).slice(1);
        if (!values.some((v) => cellText(v).trim() !== "")) continue;
        records.push(Object.fromEntries(headers.map((h, i) => [h, cellText(values[i]).trim()])));
      }
    }
  } catch (e) {
    return NextResponse.json({ error: `Failed to parse file: ${(e as Error).message}` }, { status: 400 });
  }

  headers = headers.filter((h) => h);
  if (headers.length === 0) return NextResponse.json({ error: "No columns detected" }, { status: 400 });

  const { data: batch, error: bErr } = await supabase
    .from("import_batches")
    .insert({
      project_id: project.id,
      client_id: project.client_id,
      file_name: file.name,
      status: "mapping_required",
      total_rows: records.length,
    })
    .select("id")
    .single();
  if (bErr) return NextResponse.json({ error: bErr.message }, { status: 500 });

  // Store staged rows in chunks.
  const rowsPayload = records.map((raw, i) => ({
    batch_id: batch.id,
    row_number: i + 1,
    raw_data: raw,
    status: "pending" as const,
  }));
  for (let i = 0; i < rowsPayload.length; i += 500) {
    const { error } = await supabase.from("import_rows").insert(rowsPayload.slice(i, i + 500));
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    batchId: batch.id,
    headers,
    total: records.length,
    truncated: records.length >= MAX_ROWS,
  });
}
