import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireUser, canWrite } from "@/lib/auth";
import { getMasters } from "@/lib/data";
import { PageHeader } from "@/components/ui/misc";
import { CrForm } from "@/components/cr-form";

export default async function EditCrPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { supabase, profile } = await requireUser();
  if (!canWrite(profile.role)) redirect(`/change-requests/${id}`);

  const [{ data: cr }, masters] = await Promise.all([
    supabase.from("change_requests").select("*").eq("id", id).maybeSingle(),
    getMasters(supabase),
  ]);
  if (!cr) notFound();

  return (
    <div className="mx-auto max-w-4xl">
      <Link href={`/change-requests/${id}`} className="mb-3 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700">
        <ArrowLeft className="h-4 w-4" /> Back to CR
      </Link>
      <PageHeader title={`Edit ${cr.cr_number}`} />
      <CrForm masters={masters} mode="edit" crId={id} initial={cr} />
    </div>
  );
}
