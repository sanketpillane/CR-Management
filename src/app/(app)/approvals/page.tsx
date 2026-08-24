import { requireUser } from "@/lib/auth";
import { getMasters } from "@/lib/data";
import { PageHeader, EmptyState } from "@/components/ui/misc";
import { QuerySelect } from "@/components/query-controls";
import { CrTable, CR_ENRICHED_COLUMNS, type CrRow } from "@/components/cr-table";

export default async function ApprovalsPage({
  searchParams,
}: {
  searchParams: Promise<{ project?: string }>;
}) {
  const { supabase } = await requireUser();
  const sp = await searchParams;
  const masters = await getMasters(supabase);

  let query = supabase
    .from("cr_enriched")
    .select(CR_ENRICHED_COLUMNS)
    .is("deleted_at", null)
    .eq("approval_status_name", "Pending")
    .order("eta", { ascending: true });
  if (sp.project) query = query.eq("project_id", sp.project);
  const { data } = await query;
  const rows = (data ?? []) as unknown as CrRow[];

  return (
    <div>
      <PageHeader
        title="Approvals"
        subtitle="Change requests pending approval"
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
        <EmptyState title="Nothing pending approval" description="All caught up." />
      ) : (
        <CrTable rows={rows} />
      )}
    </div>
  );
}
