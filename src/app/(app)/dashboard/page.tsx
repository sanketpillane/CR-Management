import { requireUser } from "@/lib/auth";
import { getMasters } from "@/lib/data";
import { KpiCard } from "@/components/ui/kpi-card";
import { PageHeader, SectionTitle, EmptyState } from "@/components/ui/misc";
import { QuerySelect } from "@/components/query-controls";
import { DistributionPie, MonthlyTrend } from "@/components/charts/dashboard-charts";
import { CrTable, CR_ENRICHED_COLUMNS, type CrRow } from "@/components/cr-table";

type SummaryJson = {
  total: number; open: number; completed: number; overdue: number;
  high_priority: number; approval_pending: number; dev_in_progress: number;
  testing_pending: number; billing_pending: number; unassigned: number;
  stale: number; completed_this_month: number; blocked: number; at_risk: number;
  total_effort_minutes: number; estimated_effort_minutes: number;
};

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ project?: string; client?: string }>;
}) {
  const { supabase } = await requireUser();
  const sp = await searchParams;
  const projectId = sp.project || undefined;
  const clientId = sp.client || undefined;
  const args = { p_project_id: projectId, p_client_id: clientId };

  const carry = new URLSearchParams();
  if (projectId) carry.set("project", projectId);
  if (clientId) carry.set("client", clientId);
  const link = (flag: string) => {
    const p = new URLSearchParams(carry);
    p.set("flag", flag);
    return `/change-requests?${p.toString()}`;
  };

  const [summaryRes, statusRes, prioRes, trendRes, workloadRes, masters, recentRes] =
    await Promise.all([
      supabase.rpc("get_dashboard_summary", args),
      supabase.rpc("get_cr_status_distribution", args),
      supabase.rpc("get_cr_priority_distribution", args),
      supabase.rpc("get_monthly_trend", { ...args, p_months: 6 }),
      supabase.rpc("get_owner_workload", args),
      getMasters(supabase),
      (() => {
        let q = supabase
          .from("cr_enriched")
          .select(CR_ENRICHED_COLUMNS)
          .is("deleted_at", null)
          .order("updated_at", { ascending: false })
          .limit(8);
        if (projectId) q = q.eq("project_id", projectId);
        if (clientId) q = q.eq("client_id", clientId);
        return q;
      })(),
    ]);

  const s = (summaryRes.data as SummaryJson) ?? ({} as SummaryJson);
  const statusData = (statusRes.data ?? []).map((r) => ({
    name: r.status_name ?? "—",
    value: Number(r.cr_count),
    color: r.color,
  }));
  const prioData = (prioRes.data ?? []).map((r) => ({
    name: r.priority_name ?? "—",
    value: Number(r.cr_count),
    color: r.color,
  }));
  const trend = (trendRes.data ?? []).map((r) => ({
    month: new Date(r.month as string).toLocaleDateString("en-GB", { month: "short" }),
    raised: Number(r.raised),
    completed: Number(r.completed),
  }));
  const workload = (workloadRes.data ?? []).slice(0, 6);
  const recent = (recentRes.data ?? []) as unknown as CrRow[];

  return (
    <div>
      <PageHeader
        title="Dashboard"
        subtitle="Change request health across your portfolio"
        action={
          <div className="flex gap-2">
            <QuerySelect
              name="client"
              allLabel="All clients"
              className="w-44"
              options={masters.clients.map((c) => ({ value: c.id, label: c.name }))}
            />
            <QuerySelect
              name="project"
              allLabel="All projects"
              className="w-52"
              options={masters.projects.map((p) => ({ value: p.id, label: p.name }))}
            />
          </div>
        }
      />

      <div className="stagger grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
        <KpiCard label="Total CRs" value={s.total ?? 0} href={`/change-requests?${carry}`} />
        <KpiCard label="Open" value={s.open ?? 0} href={link("open")} tone="primary" />
        <KpiCard label="Completed" value={s.completed ?? 0} href={link("completed")} tone="success" />
        <KpiCard label="Overdue" value={s.overdue ?? 0} href={link("overdue")} tone="danger" />
        <KpiCard label="High / Critical" value={s.high_priority ?? 0} href={link("high")} tone="warning" />
        <KpiCard label="Approval Pending" value={s.approval_pending ?? 0} href={link("approval_pending")} tone="warning" />
        <KpiCard label="Dev In Progress" value={s.dev_in_progress ?? 0} href={link("dev")} />
        <KpiCard label="Testing Pending" value={s.testing_pending ?? 0} href={link("testing")} />
        <KpiCard label="Billing Pending" value={s.billing_pending ?? 0} href={link("billing_pending")} tone="warning" />
        <KpiCard label="Unassigned" value={s.unassigned ?? 0} href={link("unassigned")} tone="danger" />
        <KpiCard label="Stale CRs" value={s.stale ?? 0} href={link("stale")} tone="warning" />
        <KpiCard label="Blocked" value={s.blocked ?? 0} href={link("blocked")} tone="danger" />
        <KpiCard label="At Risk" value={s.at_risk ?? 0} href={link("at_risk")} tone="warning" />
        <KpiCard label="Completed / Month" value={s.completed_this_month ?? 0} href={link("completed_month")} tone="success" />
        <KpiCard
          label="Total Effort"
          value={`${Math.round((s.total_effort_minutes ?? 0) / 60).toLocaleString()} h`}
          tone="primary"
        />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <div className="card p-4">
          <SectionTitle title="By Status" />
          <DistributionPie data={statusData} />
        </div>
        <div className="card p-4">
          <SectionTitle title="By Priority" />
          <DistributionPie data={prioData} />
        </div>
        <div className="card p-4">
          <SectionTitle title="Raised vs Completed (6 mo)" />
          <MonthlyTrend data={trend} />
        </div>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-1">
          <SectionTitle title="Owner Workload" />
          <div className="card overflow-hidden">
            <table className="w-full">
              <thead className="border-b border-[var(--color-border)] bg-slate-50">
                <tr>
                  <th className="th">Owner</th>
                  <th className="th text-right">Open</th>
                  <th className="th text-right">Overdue</th>
                  <th className="th text-right">Done</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)]">
                {workload.length === 0 ? (
                  <tr><td className="td text-slate-400" colSpan={4}>No data</td></tr>
                ) : (
                  workload.map((w, i) => (
                    <tr key={i} className="hover:bg-slate-50">
                      <td className="td">{w.owner_name}</td>
                      <td className="td text-right tabular-nums">{Number(w.open_count)}</td>
                      <td className="td text-right tabular-nums text-red-600">{Number(w.overdue_count)}</td>
                      <td className="td text-right tabular-nums text-emerald-600">{Number(w.completed_count)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-2">
          <SectionTitle title="Recently Updated" />
          {recent.length === 0 ? (
            <EmptyState title="No change requests yet" description="Create a CR or import a tracker to get started." />
          ) : (
            <CrTable rows={recent} />
          )}
        </div>
      </div>
    </div>
  );
}
