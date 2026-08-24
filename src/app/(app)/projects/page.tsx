import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { PageHeader, EmptyState } from "@/components/ui/misc";

export default async function ProjectsPage() {
  const { supabase } = await requireUser();

  const { data: projects } = await supabase
    .from("projects")
    .select("id,name,code,cr_prefix,is_active, clients(name)")
    .order("name");

  const list = projects ?? [];

  // Per-project open CR counts (head-only, RLS-scoped).
  const counts = await Promise.all(
    list.map(async (p) => {
      const { count } = await supabase
        .from("cr_enriched")
        .select("id", { count: "exact", head: true })
        .eq("project_id", p.id)
        .is("deleted_at", null)
        .not("status_category", "in", "(closed,cancelled)");
      return { id: p.id, open: count ?? 0 };
    }),
  );
  const openById = Object.fromEntries(counts.map((c) => [c.id, c.open]));

  return (
    <div>
      <PageHeader title="Projects" subtitle="Projects you can access" />
      {list.length === 0 ? (
        <EmptyState title="No projects" description="Ask an admin to create a project." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((p) => (
            <Link
              key={p.id}
              href={`/change-requests?project=${p.id}`}
              className="card p-4 transition-shadow hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-slate-800">{p.name}</h3>
                {!p.is_active && <span className="badge bg-slate-100 text-slate-500">Inactive</span>}
              </div>
              <p className="mt-1 text-sm text-slate-500">
                {(p as { clients?: { name?: string } }).clients?.name}
              </p>
              <div className="mt-3 flex items-center justify-between text-sm">
                <span className="font-mono text-xs text-slate-400">{p.cr_prefix}</span>
                <span className="text-indigo-600">{openById[p.id]} open CRs →</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
