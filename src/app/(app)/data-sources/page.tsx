import Link from "next/link";
import { Upload } from "lucide-react";
import { requireUser, canWrite } from "@/lib/auth";
import { PageHeader, EmptyState } from "@/components/ui/misc";
import { formatDateTime } from "@/lib/format";

const STATUS_STYLES: Record<string, string> = {
  completed: "bg-emerald-50 text-emerald-700",
  completed_with_errors: "bg-amber-50 text-amber-700",
  failed: "bg-red-50 text-red-700",
  mapping_required: "bg-slate-100 text-slate-600",
};

export default async function DataSourcesPage() {
  const { supabase, profile } = await requireUser();
  const { data: batches } = await supabase
    .from("import_batches")
    .select("id,file_name,status,total_rows,imported_rows,invalid_rows,duplicate_rows,created_at, projects(name)")
    .order("created_at", { ascending: false })
    .limit(50);

  const list = batches ?? [];

  return (
    <div>
      <PageHeader
        title="Data Sources"
        subtitle="Import CR trackers from Excel / CSV"
        action={
          canWrite(profile.role) ? (
            <Link href="/data-sources/import" className="btn-primary">
              <Upload className="h-4 w-4" /> New Import
            </Link>
          ) : null
        }
      />

      <h2 className="mb-2 text-sm font-semibold text-slate-700">Import History</h2>
      {list.length === 0 ? (
        <EmptyState
          title="No imports yet"
          description="Upload an Excel or CSV tracker to bring existing CRs into the system."
          action={canWrite(profile.role) ? <Link href="/data-sources/import" className="btn-primary">Start import</Link> : undefined}
        />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px]">
              <thead className="border-b border-[var(--color-border)] bg-slate-50">
                <tr>
                  <th className="th">File</th>
                  <th className="th">Project</th>
                  <th className="th">Status</th>
                  <th className="th text-right">Total</th>
                  <th className="th text-right">Imported</th>
                  <th className="th text-right">Dupes</th>
                  <th className="th text-right">Invalid</th>
                  <th className="th">When</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)]">
                {list.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50">
                    <td className="td font-medium text-slate-700">{b.file_name}</td>
                    <td className="td text-slate-500">{(b as { projects?: { name?: string } }).projects?.name}</td>
                    <td className="td">
                      <span className={`badge ${STATUS_STYLES[b.status] ?? "bg-slate-100 text-slate-600"}`}>
                        {b.status.replace(/_/g, " ")}
                      </span>
                    </td>
                    <td className="td text-right tabular-nums">{b.total_rows}</td>
                    <td className="td text-right tabular-nums text-emerald-600">{b.imported_rows}</td>
                    <td className="td text-right tabular-nums text-amber-600">{b.duplicate_rows}</td>
                    <td className="td text-right tabular-nums text-red-600">{b.invalid_rows}</td>
                    <td className="td whitespace-nowrap text-slate-500">{formatDateTime(b.created_at)}</td>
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
