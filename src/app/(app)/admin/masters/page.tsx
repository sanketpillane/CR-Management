import { requireAdmin } from "@/lib/auth";
import { PageHeader } from "@/components/ui/misc";
import { MastersManager } from "@/components/admin/masters-manager";

export default async function AdminMastersPage() {
  const { supabase } = await requireAdmin();

  const [clients, projects, priorities, reqTypes, phases, groups, verticals, teams] =
    await Promise.all([
      supabase.from("clients").select("id,name,is_active").order("name"),
      supabase.from("projects").select("id,name,cr_prefix,client_id").order("name"),
      supabase.from("priorities").select("id,name,is_active").order("sort_order"),
      supabase.from("requirement_types").select("id,name,is_active").order("sort_order"),
      supabase.from("billing_phases").select("id,name,is_active").order("sort_order"),
      supabase.from("groups").select("id,name,is_active").order("name"),
      supabase.from("business_verticals").select("id,name,is_active").order("name"),
      supabase.from("teams").select("id,name,is_active").order("name"),
    ]);

  return (
    <div>
      <PageHeader title="Master Data" subtitle="Configure clients, projects and lookups" />
      <MastersManager
        clients={clients.data ?? []}
        projects={projects.data ?? []}
        lookups={{
          priorities: priorities.data ?? [],
          requirement_types: reqTypes.data ?? [],
          billing_phases: phases.data ?? [],
          groups: groups.data ?? [],
          business_verticals: verticals.data ?? [],
          teams: teams.data ?? [],
        }}
      />
    </div>
  );
}
