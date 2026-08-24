/** Shared change-request filter parsing + PostgREST application (list page + export). */

export type CrFilters = {
  q?: string;
  project?: string;
  client?: string;
  status?: string;
  priority?: string;
  assignee?: string;
  health?: string;
  flag?: string;
};

export function parseCrFilters(sp: Record<string, string | undefined>): CrFilters {
  return {
    q: sp.q?.trim() || undefined,
    project: sp.project || undefined,
    client: sp.client || undefined,
    status: sp.status || undefined,
    priority: sp.priority || undefined,
    assignee: sp.assignee || undefined,
    health: sp.health || undefined,
    flag: sp.flag || undefined,
  };
}

function monthStartISO(): string {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth(), 1).toISOString().slice(0, 10);
}

// PostgREST .or() uses commas/parentheses as syntax — strip them from user input.
function safe(q: string): string {
  return q.replace(/[,()]/g, " ").trim();
}

/* eslint-disable @typescript-eslint/no-explicit-any */
export function applyCrFilters<T extends any>(query: T, f: CrFilters, userId: string): T {
  let q: any = query;
  q = q.is("deleted_at", null);
  if (f.project) q = q.eq("project_id", f.project);
  if (f.client) q = q.eq("client_id", f.client);
  if (f.status) q = q.eq("status_id", f.status);
  if (f.priority) q = q.eq("priority_id", f.priority);
  if (f.assignee) q = q.eq("assigned_to", f.assignee);
  if (f.health) q = q.eq("health", f.health);

  switch (f.flag) {
    case "open":
      q = q.not("status_category", "in", "(closed,cancelled)");
      break;
    case "completed":
      q = q.eq("status_is_completed", true);
      break;
    case "overdue":
      q = q.eq("is_overdue", true);
      break;
    case "stale":
      q = q.eq("is_stale", true);
      break;
    case "high":
      q = q.in("priority_name", ["High", "Critical"]);
      break;
    case "approval_pending":
      q = q.eq("approval_status_name", "Pending");
      break;
    case "dev":
      q = q.eq("status_category", "in_progress");
      break;
    case "testing":
      q = q.eq("status_category", "testing");
      break;
    case "billing_pending":
      q = q
        .eq("commercial_type", "Billable")
        .or("billing_status_name.is.null,billing_status_name.not.in.(Billed,Paid,Not Applicable)");
      break;
    case "unassigned":
      q = q.is("assigned_to", null).not("status_category", "in", "(closed,cancelled)");
      break;
    case "completed_month":
      q = q.eq("status_is_completed", true).gte("completion_date", monthStartISO());
      break;
    case "blocked":
      q = q.eq("is_blocked", true);
      break;
    case "at_risk":
      q = q.eq("is_at_risk", true);
      break;
    case "mine":
      q = q.eq("assigned_user_id", userId);
      break;
  }

  if (f.q) {
    const s = safe(f.q);
    if (s) {
      q = q.or(
        `cr_number.ilike.%${s}%,title.ilike.%${s}%,source_item_id.ilike.%${s}%,description.ilike.%${s}%`,
      );
    }
  }
  return q as T;
}

export const FLAG_LABELS: Record<string, string> = {
  open: "Open CRs",
  completed: "Completed",
  overdue: "Overdue",
  stale: "Stale",
  high: "High / Critical priority",
  approval_pending: "Approval pending",
  dev: "In development",
  testing: "In testing",
  billing_pending: "Billing pending",
  unassigned: "Unassigned",
  completed_month: "Completed this month",
  blocked: "Blocked",
  at_risk: "At risk",
  mine: "My CRs",
};
