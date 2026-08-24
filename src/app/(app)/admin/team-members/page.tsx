import { requireAdmin } from "@/lib/auth";
import { PageHeader } from "@/components/ui/misc";
import { TeamMembersManager } from "@/components/admin/team-members-manager";

export default async function AdminTeamMembersPage() {
  const { supabase } = await requireAdmin();
  const [members, profiles] = await Promise.all([
    supabase.from("team_members").select("id,name,email,user_id,is_active").order("name"),
    supabase.from("profiles").select("id,full_name,email").eq("is_active", true).order("full_name"),
  ]);

  return (
    <div>
      <PageHeader title="Team Members" subtitle="Admin-managed list used for CR assignment" />
      <TeamMembersManager members={members.data ?? []} profiles={profiles.data ?? []} />
    </div>
  );
}
