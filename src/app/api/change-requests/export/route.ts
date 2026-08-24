import { NextRequest, NextResponse } from "next/server";
import ExcelJS from "exceljs";
import { createClient } from "@/lib/supabase/server";
import { parseCrFilters, applyCrFilters } from "@/lib/cr-query";

export const runtime = "nodejs";

const COLUMNS: { header: string; key: string; width?: number }[] = [
  { header: "CR Number", key: "cr_number", width: 16 },
  { header: "Source Item ID", key: "source_item_id", width: 14 },
  { header: "Title", key: "title", width: 40 },
  { header: "Client", key: "client_name", width: 22 },
  { header: "Project", key: "project_name", width: 22 },
  { header: "Application", key: "application_name", width: 18 },
  { header: "Module", key: "module_name", width: 16 },
  { header: "Requirement Type", key: "requirement_type_name", width: 16 },
  { header: "Commercial Type", key: "commercial_type", width: 14 },
  { header: "Priority", key: "priority_name", width: 12 },
  { header: "Status", key: "status_name", width: 20 },
  { header: "Modules (all)", key: "modules_all", width: 24 },
  { header: "Owner", key: "owner_name", width: 20 },
  { header: "Original Owner", key: "source_owner_name", width: 18 },
  { header: "Team Lead", key: "team_lead_name", width: 20 },
  { header: "Project Manager", key: "project_manager_name", width: 20 },
  { header: "Date Raised", key: "date_raised", width: 14 },
  { header: "Dev Start", key: "development_start_date", width: 14 },
  { header: "ETA", key: "eta", width: 14 },
  { header: "Completion", key: "completion_date", width: 14 },
  { header: "Deployment", key: "deployment_date", width: 14 },
  { header: "Client Sign-off", key: "client_signoff_date", width: 14 },
  { header: "Est Effort (min)", key: "estimated_effort_minutes", width: 14 },
  { header: "Act Effort (min)", key: "actual_effort_minutes", width: 14 },
  { header: "Approval Status", key: "approval_status_name", width: 16 },
  { header: "Testing Status", key: "testing_status_name", width: 16 },
  { header: "Billing Status", key: "billing_status_name", width: 16 },
  { header: "Tags", key: "tags", width: 20 },
  { header: "At Risk", key: "is_at_risk", width: 10 },
  { header: "Blocked", key: "is_blocked", width: 10 },
  { header: "Blocked Reason", key: "blocked_reason", width: 24 },
  { header: "Health", key: "health", width: 16 },
  { header: "Age (days)", key: "cr_age_days", width: 10 },
  { header: "Updated At", key: "updated_at", width: 20 },
];

function colLetter(n: number): string {
  let s = "";
  while (n > 0) {
    const m = (n - 1) % 26;
    s = String.fromCharCode(65 + m) + s;
    n = Math.floor((n - 1) / 26);
  }
  return s;
}

export async function GET(request: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const sp = Object.fromEntries(request.nextUrl.searchParams.entries());
  const filters = parseCrFilters(sp);

  let query = supabase.from("cr_enriched").select("*").order("cr_number");
  query = applyCrFilters(query, filters, user.id);
  query = query.limit(10000);
  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Change Requests");
  ws.columns = COLUMNS;
  ws.getRow(1).font = { bold: true };
  ws.getRow(1).fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FFEEF2FF" },
  };
  for (const row of data ?? []) {
    const r = row as Record<string, unknown>;
    ws.addRow(
      Object.fromEntries(
        COLUMNS.map((c) => {
          const v = r[c.key];
          if (Array.isArray(v)) return [c.key, v.join(", ")];
          if (typeof v === "boolean") return [c.key, v ? "Yes" : "No"];
          return [c.key, v ?? ""];
        }),
      ),
    );
  }
  ws.autoFilter = { from: "A1", to: `${colLetter(COLUMNS.length)}1` };

  const buffer = await wb.xlsx.writeBuffer();
  return new NextResponse(buffer, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="change-requests.xlsx"`,
    },
  });
}
