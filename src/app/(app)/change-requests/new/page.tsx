import { redirect } from "next/navigation";
import { requireUser, canWrite } from "@/lib/auth";
import { getMasters } from "@/lib/data";
import { PageHeader } from "@/components/ui/misc";
import { CrForm } from "@/components/cr-form";

export default async function NewCrPage() {
  const { supabase, profile } = await requireUser();
  if (!canWrite(profile.role)) redirect("/change-requests");
  const masters = await getMasters(supabase);

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader title="New Change Request" subtitle="Create a change request record" />
      <CrForm masters={masters} mode="create" />
    </div>
  );
}
