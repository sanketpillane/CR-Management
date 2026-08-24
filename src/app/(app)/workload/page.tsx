import { requireUser } from "@/lib/auth";
import { getMasters } from "@/lib/data";
import { PageHeader, EmptyState } from "@/components/ui/misc";
import { QuerySelect } from "@/components/query-controls";

export default async function WorkloadPage({
  searchParams,
}: {
  searchParams: Promise<{ project?: string; client?: string }>;
}) {
  const { supabase } = await requireUser();
  const sp = await searchParams;
  const masters = await getMasters(supabase);
  const { data } = await supabase.rpc("get_owner_workload", {
    p_project_id: sp.project || undefined,
    p_client_id: sp.client || undefined,
  });
  const rows = data ?? [];
  const max = Math.max(1, ...rows.map((r) => Number(r.open_count)));

  return (
    <div>
      <PageHeader
        title="Workload & Delivery"
        subtitle="Owner-level load for balancing — not for scoring"
        action={
          <div className="flex gap-2">
            <QuerySelect name="client" allLabel="All clients" className="w-44" options={masters.clients.map((c) => ({ value: c.id, label: c.name }))} />
            <QuerySelect name="project" allLabel="All projects" className="w-52" options={masters.projects.map((p) => ({ value: p.id, label: p.name }))} />
          </div>
        }
      />
      {rows.length === 0 ? (
        <EmptyState title="No workload data" />
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead className="border-b border-[var(--color-border)] bg-slate-50">
              <tr>
                <th className="th">Owner</th>
                <th className="th w-1/3">Open load</th>
                <th className="th text-right">Open</th>
                <th className="th text-right">Overdue</th>
                <th className="th text-right">Completed</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {rows.map((r, i) => (
                <tr key={i} className="hover:bg-slate-50">
                  <td className="td font-medium text-slate-700">{r.owner_name}</td>
                  <td className="td">
                    <div className="h-2 w-full rounded-full bg-slate-100">
                      <div
                        className="h-2 rounded-full bg-indigo-500"
                        style={{ width: `${(Number(r.open_count) / max) * 100}%` }}
                      />
                    </div>
                  </td>
                  <td className="td text-right tabular-nums">{Number(r.open_count)}</td>
                  <td className="td text-right tabular-nums text-red-600">{Number(r.overdue_count)}</td>
                  <td className="td text-right tabular-nums text-emerald-600">{Number(r.completed_count)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
