import { requireAdmin } from "@/lib/auth";
import { PageHeader } from "@/components/ui/misc";
import { UsersTable } from "@/components/admin/users-table";

export default async function AdminUsersPage() {
  const { supabase, user } = await requireAdmin();
  const { data } = await supabase
    .from("profiles")
    .select("id,full_name,email,role,is_active")
    .order("full_name");

  return (
    <div>
      <PageHeader title="Users & Roles" subtitle="New sign-ups default to Developer; the first ever user is Admin." />
      <UsersTable profiles={data ?? []} currentUserId={user.id} />
    </div>
  );
}
