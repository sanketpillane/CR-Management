import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/lib/database.types";

export const runtime = "nodejs";

type Mapping = Record<string, string>; // appField -> sourceHeader

function parseDate(v?: string): string | null {
  if (!v) return null;
  const s = v.trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
  const m = s.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{2,4})$/);
  if (m) {
    const [, d, mo, y] = m;
    const year = y.length === 2 ? `20${y}` : y;
    return `${year}-${mo.padStart(2, "0")}-${d.padStart(2, "0")}`;
  }
  const dt = new Date(s);
  return Number.isNaN(dt.getTime()) ? null : dt.toISOString().slice(0, 10);
}

function toInt(v?: string): number | null {
  if (!v) return null;
  const n = parseInt(v.replace(/[^\d-]/g, ""), 10);
  return Number.isNaN(n) ? null : n;
}

const EFFORT_BASE = Date.UTC(1899, 11, 30, 0, 0, 0, 0);
function effortToMin(v?: string): number | null {
  if (!v) return null;
  const s = v.trim();
  // Excel time serialised as an 1899-based ISO timestamp.
  const d = new Date(s);
  if (!Number.isNaN(d.getTime()) && s.includes("1899")) {
    const m = Math.round((d.getTime() - EFFORT_BASE) / 60000);
    return m > 0 && m < 200000 ? m : null;
  }
  // "HH:MM"
  const hm = s.match(/^(\d{1,3}):(\d{2})$/);
  if (hm) return parseInt(hm[1], 10) * 60 + parseInt(hm[2], 10);
  return toInt(s);
}

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { batchId, mapping } = (await request.json()) as { batchId: string; mapping: Mapping };
  if (!batchId || !mapping?.title) {
    return NextResponse.json({ error: "Batch id and a mapping for Title are required" }, { status: 400 });
  }

  const { data: batch } = await supabase
    .from("import_batches").select("id,project_id,client_id").eq("id", batchId).maybeSingle();
  if (!batch) return NextResponse.json({ error: "Batch not found" }, { status: 404 });

  const [
    { data: rows }, { data: statuses }, { data: priorities }, { data: reqTypes },
    { data: profiles }, { data: existing }, { data: groups }, { data: verticals },
    { data: teams }, { data: applications }, { data: modules }, { data: billStatuses },
    { data: apprStatuses }, { data: phases }, { data: teamMembers },
  ] = await Promise.all([
    supabase.from("import_rows").select("id,row_number,raw_data").eq("batch_id", batchId).order("row_number"),
    supabase.from("cr_statuses").select("id,name,sort_order").eq("is_active", true).order("sort_order"),
    supabase.from("priorities").select("id,name"),
    supabase.from("requirement_types").select("id,name"),
    supabase.from("profiles").select("id,email"),
    supabase.from("change_requests").select("source_item_id").eq("project_id", batch.project_id).not("source_item_id", "is", null),
    supabase.from("groups").select("id,name"),
    supabase.from("business_verticals").select("id,name"),
    supabase.from("teams").select("id,name"),
    supabase.from("applications").select("id,name"),
    supabase.from("modules").select("id,name"),
    supabase.from("billing_statuses").select("id,name"),
    supabase.from("approval_statuses").select("id,name"),
    supabase.from("billing_phases").select("id,name"),
    supabase.from("team_members").select("id,name").eq("is_active", true),
  ]);

  const byName = (arr: { id: string; name: string }[] | null) =>
    new Map((arr ?? []).map((x) => [x.name.trim().toLowerCase(), x.id]));
  const statusMap = byName(statuses);
  const prioMap = byName(priorities);
  const reqMap = byName(reqTypes);
  const groupMap = byName(groups);
  const bvMap = byName(verticals);
  const teamMap = byName(teams);
  const appMap = byName(applications);
  const moduleMap = byName(modules);
  const billMap = byName(billStatuses);
  const apprMap = byName(apprStatuses);
  const phaseMap = byName(phases);
  const memberMap = byName(teamMembers);
  const emailMap = new Map((profiles ?? []).map((p) => [p.email.trim().toLowerCase(), p.id]));
  const defaultStatus = statuses?.[0]?.id;
  if (!defaultStatus) return NextResponse.json({ error: "No CR statuses configured" }, { status: 400 });

  const existingIds = new Set((existing ?? []).map((r) => r.source_item_id));
  const seen = new Set<string>();

  const val = (raw: Record<string, string>, field: string) => {
    const col = mapping[field];
    return col ? (raw[col] ?? "").trim() : "";
  };

  let imported = 0, invalid = 0, duplicate = 0;

  for (const row of rows ?? []) {
    const raw = row.raw_data as Record<string, string>;
    const title = val(raw, "title");
    const sourceItemId = val(raw, "source_item_id") || null;

    if (!title) {
      await supabase.from("import_rows").update({ status: "invalid", errors: { title: "Missing title" } }).eq("id", row.id);
      invalid++;
      continue;
    }
    if (sourceItemId && (existingIds.has(sourceItemId) || seen.has(sourceItemId))) {
      await supabase.from("import_rows").update({ status: "duplicate", errors: { source_item_id: "Duplicate" } }).eq("id", row.id);
      duplicate++;
      continue;
    }

    const commercialRaw = val(raw, "commercial_type").toLowerCase();
    const commercial = commercialRaw.startsWith("non")
      ? "Non-Billable"
      : commercialRaw.startsWith("bill")
        ? "Billable"
        : null;

    const tagsRaw = val(raw, "tags");
    const tags = tagsRaw ? tagsRaw.split(/[;,]/).map((t) => t.trim()).filter(Boolean) : [];
    const moduleId = moduleMap.get(val(raw, "module").split(/[;,/]/)[0].trim().toLowerCase()) ?? null;
    const ownerName = val(raw, "owner_name");
    const assignedTo = ownerName
      ? memberMap.get(ownerName.split("/")[0].split("&")[0].trim().toLowerCase()) ?? null
      : null;

    const payload = {
      title,
      source_item_id: sourceItemId,
      description: val(raw, "description") || null,
      project_id: batch.project_id,
      client_id: batch.client_id,
      status_id: statusMap.get(val(raw, "status").toLowerCase()) ?? defaultStatus,
      priority_id: prioMap.get(val(raw, "priority").toLowerCase()) ?? null,
      requirement_type_id: reqMap.get(val(raw, "requirement_type").toLowerCase()) ?? null,
      group_id: groupMap.get(val(raw, "group").toLowerCase()) ?? null,
      business_vertical_id: bvMap.get(val(raw, "business_vertical").toLowerCase()) ?? null,
      team_id: teamMap.get(val(raw, "team").toLowerCase()) ?? null,
      application_id: appMap.get(val(raw, "application").toLowerCase()) ?? null,
      module_id: moduleId,
      billing_status_id: billMap.get(val(raw, "billing_status").toLowerCase()) ?? null,
      approval_status_id: apprMap.get(val(raw, "approval_status").toLowerCase()) ?? null,
      billing_phase_id: phaseMap.get(val(raw, "billing_phase").toLowerCase()) ?? null,
      owner_id: emailMap.get(val(raw, "owner_email").toLowerCase()) ?? null,
      source_owner_name: ownerName || null,
      assigned_to: assignedTo,
      commercial_type: commercial as "Billable" | "Non-Billable" | null,
      date_raised: parseDate(val(raw, "date_raised")),
      development_start_date: parseDate(val(raw, "development_start_date")),
      eta: parseDate(val(raw, "eta")),
      completion_date: parseDate(val(raw, "completion_date")),
      deployment_date: parseDate(val(raw, "deployment_date")),
      client_signoff_date: parseDate(val(raw, "client_signoff_date")),
      estimated_effort_minutes: toInt(val(raw, "estimated_effort_minutes")),
      actual_effort_minutes: effortToMin(val(raw, "actual_effort_minutes")),
      tags,
      import_batch_id: batch.id,
      created_by: user.id,
      updated_by: user.id,
    };

    const { data: cr, error } = await supabase
      .from("change_requests")
      .insert(payload as Database["public"]["Tables"]["change_requests"]["Insert"])
      .select("id")
      .single();
    if (error) {
      await supabase.from("import_rows").update({ status: "invalid", errors: { db: error.message } }).eq("id", row.id);
      invalid++;
    } else {
      if (sourceItemId) seen.add(sourceItemId);
      // Multi-module links.
      const modLinks = val(raw, "module")
        .split(/[;,/]/).map((m) => moduleMap.get(m.trim().toLowerCase())).filter(Boolean);
      const uniqueMods = [...new Set(modLinks)];
      if (uniqueMods.length) {
        await supabase.from("cr_modules").insert(uniqueMods.map((mid) => ({ cr_id: cr.id, module_id: mid as string })));
      }
      // Internal notes -> development update / testing record.
      const devNote = val(raw, "internal_dev_comment");
      if (devNote) await supabase.from("cr_updates").insert({ cr_id: cr.id, work_completed: devNote, created_by: user.id });
      const testNote = val(raw, "internal_testing_comment");
      if (testNote) await supabase.from("cr_testing").insert({ cr_id: cr.id, comments: testNote });

      await supabase.from("import_rows").update({ status: "imported", cr_id: cr.id }).eq("id", row.id);
      imported++;
    }
  }

  const total = (rows ?? []).length;
  await supabase.from("import_batches").update({
    status: invalid > 0 ? "completed_with_errors" : "completed",
    imported_rows: imported,
    invalid_rows: invalid,
    duplicate_rows: duplicate,
    valid_rows: imported,
    completed_at: new Date().toISOString(),
  }).eq("id", batchId);

  return NextResponse.json({ total, imported, invalid, duplicate });
}
