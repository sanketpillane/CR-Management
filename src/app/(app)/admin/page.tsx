import Link from "next/link";
import { Users, Database as DbIcon, UsersRound } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { PageHeader } from "@/components/ui/misc";

export default async function AdminPage() {
  await requireAdmin();
  return (
    <div>
      <PageHeader title="Administration" subtitle="Manage users and master data" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Link href="/admin/users" className="card p-5 transition-shadow hover:shadow-md">
          <Users className="h-6 w-6 text-indigo-600" />
          <h3 className="mt-3 font-semibold text-slate-800">Users & Roles</h3>
          <p className="mt-1 text-sm text-slate-500">Assign application roles and activate/deactivate users.</p>
        </Link>
        <Link href="/admin/team-members" className="card p-5 transition-shadow hover:shadow-md">
          <UsersRound className="h-6 w-6 text-indigo-600" />
          <h3 className="mt-3 font-semibold text-slate-800 dark:text-slate-100">Team Members</h3>
          <p className="mt-1 text-sm text-slate-500">Manage the assignable member list (login optional).</p>
        </Link>
        <Link href="/admin/masters" className="card p-5 transition-shadow hover:shadow-md">
          <DbIcon className="h-6 w-6 text-indigo-600" />
          <h3 className="mt-3 font-semibold text-slate-800 dark:text-slate-100">Master Data</h3>
          <p className="mt-1 text-sm text-slate-500">Clients, projects, priorities, statuses and other lookups.</p>
        </Link>
      </div>
    </div>
  );
}
