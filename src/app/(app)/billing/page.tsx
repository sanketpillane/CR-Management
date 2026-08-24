import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { getMasters } from "@/lib/data";
import { PageHeader, EmptyState } from "@/components/ui/misc";
import { QuerySelect } from "@/components/query-controls";
import { DotBadge } from "@/components/ui/badge";
import { minutesToHours } from "@/lib/format";

export default async function BillingPage({
  searchParams,
}: {
  searchParams: Promise<{ project?: string }>;
}) {
  const { supabase } = await requireUser();
  const sp = await searchParams;
  const masters = await getMasters(supabase);

  let query = supabase
    .from("cr_enriched")
    .select(
      "id,cr_number,title,project_name,commercial_type,billing_status_name,billing_phase_name,status_color,actual_effort_minutes,owner_name",
    )
    .is("deleted_at", null)
    .eq("commercial_type", "Billable")
    .order("updated_at", { ascending: false });
  if (sp.project) query = query.eq("project_id", sp.project);
  const { data } = await query;
  const rows = data ?? [];

  return (
    <div>
      <PageHeader
        title="Billing"
        subtitle="Billable change requests and their billing state"
        action={
          <QuerySelect
            name="project"
            allLabel="All projects"
            className="w-56"
            options={masters.projects.map((p) => ({ value: p.id, label: p.name }))}
          />
        }
      />
      {rows.length === 0 ? (
        <EmptyState title="No billable CRs" />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px]">
              <thead className="border-b border-[var(--color-border)] bg-slate-50">
                <tr>
                  <th className="th">CR</th>
                  <th className="th">Title</th>
                  <th className="th">Project</th>
                  <th className="th">Billing Status</th>
                  <th className="th">Phase</th>
                  <th className="th">Effort</th>
                  <th className="th">Owner</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)]">
                {rows.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50">
                    <td className="td whitespace-nowrap font-mono text-xs">
                      <Link href={`/change-requests/${r.id}`} className="text-indigo-600 hover:underline">{r.cr_number}</Link>
                    </td>
                    <td className="td"><span className="line-clamp-1">{r.title}</span></td>
                    <td className="td whitespace-nowrap text-slate-500">{r.project_name}</td>
                    <td className="td whitespace-nowrap"><DotBadge name={r.billing_status_name} color="#6366f1" /></td>
                    <td className="td whitespace-nowrap text-slate-600">{r.billing_phase_name ?? "—"}</td>
                    <td className="td whitespace-nowrap text-slate-600">{minutesToHours(r.actual_effort_minutes)}</td>
                    <td className="td whitespace-nowrap text-slate-600">{r.owner_name ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
