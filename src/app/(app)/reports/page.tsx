import Link from "next/link";
import { Download, Eye } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { PageHeader } from "@/components/ui/misc";

const REPORTS: { title: string; description: string; flag?: string }[] = [
  { title: "Open CR Report", description: "All change requests not closed or cancelled", flag: "open" },
  { title: "Completed CR Report", description: "Change requests marked completed", flag: "completed" },
  { title: "Overdue CR Report", description: "Past ETA and not completed", flag: "overdue" },
  { title: "Stale CR Report", description: "No update for 3+ days", flag: "stale" },
  { title: "Approval Pending Report", description: "Awaiting approval decision", flag: "approval_pending" },
  { title: "Billing Pending Report", description: "Billable CRs not yet billed/paid", flag: "billing_pending" },
  { title: "High / Critical Priority", description: "High and critical priority CRs", flag: "high" },
  { title: "Unassigned CR Report", description: "Open CRs with no owner", flag: "unassigned" },
  { title: "All Change Requests", description: "Every CR you can access", flag: undefined },
];

export default async function ReportsPage() {
  await requireUser();
  const q = (flag?: string) => (flag ? `?flag=${flag}` : "");

  return (
    <div>
      <PageHeader title="Reports" subtitle="View in-app or export to Excel" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {REPORTS.map((r) => (
          <div key={r.title} className="card flex flex-col p-4">
            <h3 className="font-semibold text-slate-800">{r.title}</h3>
            <p className="mt-1 flex-1 text-sm text-slate-500">{r.description}</p>
            <div className="mt-3 flex gap-2">
              <Link href={`/change-requests${q(r.flag)}`} className="btn-secondary flex-1">
                <Eye className="h-4 w-4" /> View
              </Link>
              <a
                href={`/api/change-requests/export${q(r.flag)}`}
                className="btn-primary flex-1"
              >
                <Download className="h-4 w-4" /> Export
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
