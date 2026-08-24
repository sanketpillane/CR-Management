import Link from "next/link";
import { DotBadge, HealthBadge } from "@/components/ui/badge";
import { formatDate, timeAgo } from "@/lib/format";

export type CrRow = {
  id: string;
  cr_number: string;
  title: string;
  project_name: string | null;
  client_name: string | null;
  status_name: string | null;
  status_color: string | null;
  priority_name: string | null;
  priority_color: string | null;
  owner_name: string | null;
  assigned_member_name?: string | null;
  eta: string | null;
  health: string | null;
  days_since_update: number | null;
  updated_at: string | null;
  is_blocked?: boolean | null;
  is_at_risk?: boolean | null;
  date_raised?: string | null;
  commercial_type?: string | null;
  billing_status_name?: string | null;
  approval_status_name?: string | null;
  source_owner_name?: string | null;
};

export function CrTable({ rows }: { rows: CrRow[] }) {
  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[880px] border-collapse">
          <thead className="sticky top-0 z-10 border-b border-[var(--color-border)] bg-slate-50 dark:bg-slate-800/60">
            <tr>
              <th className="th">CR</th>
              <th className="th">Title</th>
              <th className="th">Project</th>
              <th className="th">Status</th>
              <th className="th">Priority</th>
              <th className="th">Assignee</th>
              <th className="th">ETA</th>
              <th className="th">Health</th>
              <th className="th">Updated</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border)]">
            {rows.map((cr) => (
              <tr key={cr.id} className="transition-colors duration-150 hover:bg-indigo-50/40 dark:hover:bg-indigo-500/5">
                <td className="td whitespace-nowrap font-mono text-xs font-medium text-indigo-600">
                  <Link href={`/change-requests/${cr.id}`} className="hover:underline">
                    {cr.cr_number}
                  </Link>
                </td>
                <td className="td max-w-xs">
                  <Link href={`/change-requests/${cr.id}`} className="line-clamp-1 font-medium text-slate-800 hover:underline dark:text-slate-100">
                    {cr.title}
                  </Link>
                </td>
                <td className="td whitespace-nowrap text-slate-500">{cr.project_name ?? "—"}</td>
                <td className="td whitespace-nowrap">
                  <DotBadge name={cr.status_name} color={cr.status_color} />
                </td>
                <td className="td whitespace-nowrap">
                  <DotBadge name={cr.priority_name} color={cr.priority_color} />
                </td>
                <td className="td whitespace-nowrap text-slate-600">{cr.assigned_member_name ?? "Unassigned"}</td>
                <td className="td whitespace-nowrap text-slate-600">{formatDate(cr.eta)}</td>
                <td className="td whitespace-nowrap">
                  <div className="flex items-center gap-1">
                    <HealthBadge health={cr.health} />
                    {cr.is_blocked && <span className="badge bg-red-50 text-red-700 ring-1 ring-red-200">Blocked</span>}
                    {!cr.is_blocked && cr.is_at_risk && <span className="badge bg-amber-50 text-amber-700 ring-1 ring-amber-200">At risk</span>}
                  </div>
                </td>
                <td className="td whitespace-nowrap text-slate-500">{timeAgo(cr.updated_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export const CR_ENRICHED_COLUMNS =
  "id,cr_number,title,project_name,client_name,status_name,status_color,priority_name,priority_color,owner_name,assigned_member_name,eta,health,days_since_update,updated_at,is_blocked,is_at_risk,date_raised,commercial_type,billing_status_name,approval_status_name,source_owner_name";
