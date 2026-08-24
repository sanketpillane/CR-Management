import Link from "next/link";
import { Plus } from "lucide-react";
import { requireUser, canWrite } from "@/lib/auth";
import { getMasters } from "@/lib/data";
import { parseCrFilters, applyCrFilters, FLAG_LABELS } from "@/lib/cr-query";
import { PAGE_SIZE } from "@/lib/constants";
import { CR_ENRICHED_COLUMNS, type CrRow } from "@/components/cr-table";
import { CrDataTable } from "@/components/cr-data-table";
import { Pagination } from "@/components/pagination";
import { PageHeader, EmptyState } from "@/components/ui/misc";
import { QuerySearch, QuerySelect, ResetFilters } from "@/components/query-controls";
import { ExportButton } from "@/components/export-button";

const SAVED_VIEWS: { flag?: string; label: string }[] = [
  { label: "All" },
  { flag: "mine", label: "My CRs" },
  { flag: "open", label: "Open" },
  { flag: "high", label: "High Priority" },
  { flag: "overdue", label: "Overdue" },
  { flag: "approval_pending", label: "Approval Pending" },
  { flag: "dev", label: "In Development" },
  { flag: "testing", label: "Testing" },
  { flag: "billing_pending", label: "Billing Pending" },
  { flag: "blocked", label: "Blocked" },
  { flag: "at_risk", label: "At Risk" },
  { flag: "stale", label: "Stale" },
  { flag: "unassigned", label: "Unassigned" },
  { flag: "completed_month", label: "Completed / Month" },
];

const HEALTH_OPTIONS = ["On Track", "At Risk", "Overdue", "Severely Overdue", "Completed"];

export default async function ChangeRequestsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const { supabase, user, profile } = await requireUser();
  const sp = await searchParams;
  const filters = parseCrFilters(sp);
  const page = Math.max(1, parseInt(sp.page ?? "1", 10) || 1);
  const masters = await getMasters(supabase);

  const SORTABLE = new Set([
    "cr_number", "title", "project_name", "status_name", "priority_sort", "owner_name",
    "source_owner_name", "date_raised", "eta", "commercial_type", "billing_status_name",
    "approval_status_name", "updated_at", "days_since_update",
  ]);
  const sortCol = SORTABLE.has(sp.sort ?? "") ? (sp.sort as string) : "updated_at";
  const ascending = sp.dir === "asc";

  let query = supabase
    .from("cr_enriched")
    .select(CR_ENRICHED_COLUMNS, { count: "exact" })
    .order(sortCol, { ascending, nullsFirst: false });
  query = applyCrFilters(query, filters, user.id);
  query = query.range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);

  const { data, count } = await query;
  const rows = (data ?? []) as unknown as CrRow[];
  const total = count ?? 0;

  return (
    <div>
      <PageHeader
        title="Change Requests"
        subtitle={filters.flag ? FLAG_LABELS[filters.flag] : "All change requests you can access"}
        action={
          canWrite(profile.role) ? (
            <Link href="/change-requests/new" className="btn-primary">
              <Plus className="h-4 w-4" /> New CR
            </Link>
          ) : null
        }
      />

      {/* Saved views */}
      <div className="mb-4 flex flex-wrap gap-2">
        {SAVED_VIEWS.map((v) => {
          const active = (filters.flag ?? "") === (v.flag ?? "");
          const href = v.flag ? `/change-requests?flag=${v.flag}` : "/change-requests";
          return (
            <Link
              key={v.label}
              href={href}
              className={`badge px-3 py-1 ring-1 ${
                active
                  ? "bg-indigo-600 text-white ring-indigo-600"
                  : "bg-white text-slate-600 ring-slate-200 hover:bg-slate-50"
              }`}
            >
              {v.label}
            </Link>
          );
        })}
      </div>

      {/* Filters */}
      <div className="card mb-4 grid gap-2 p-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
        <div className="sm:col-span-2 xl:col-span-2">
          <QuerySearch placeholder="Search CR #, title, source id…" />
        </div>
        <QuerySelect name="client" allLabel="All clients" options={masters.clients.map((c) => ({ value: c.id, label: c.name }))} />
        <QuerySelect name="project" allLabel="All projects" options={masters.projects.map((p) => ({ value: p.id, label: p.name }))} />
        <QuerySelect name="status" allLabel="All statuses" options={masters.statuses.map((s) => ({ value: s.id, label: s.name }))} />
        <QuerySelect name="priority" allLabel="All priorities" options={masters.priorities.map((p) => ({ value: p.id, label: p.name }))} />
        <QuerySelect name="assignee" allLabel="All assignees" options={masters.teamMembers.map((p) => ({ value: p.id, label: p.name }))} />
        <QuerySelect name="health" allLabel="All health" options={HEALTH_OPTIONS.map((h) => ({ value: h, label: h }))} />
        <div className="flex items-center gap-2">
          <ResetFilters />
          <ExportButton />
        </div>
      </div>

      {rows.length === 0 ? (
        <EmptyState
          title="No change requests found"
          description="Adjust filters, create a new CR, or import a tracker."
        />
      ) : (
        <>
          <CrDataTable rows={rows} masters={masters} canWrite={canWrite(profile.role)} />
          <Pagination total={total} page={page} pageSize={PAGE_SIZE} />
        </>
      )}
    </div>
  );
}
