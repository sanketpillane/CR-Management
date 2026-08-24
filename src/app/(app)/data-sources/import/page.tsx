import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireUser, canWrite } from "@/lib/auth";
import { PageHeader } from "@/components/ui/misc";
import { ImportWizard } from "@/components/import-wizard";

export default async function ImportPage() {
  const { supabase, profile } = await requireUser();
  if (!canWrite(profile.role)) redirect("/data-sources");
  const { data: projects } = await supabase
    .from("projects").select("id,name").eq("is_active", true).order("name");

  return (
    <div>
      <Link href="/data-sources" className="mb-3 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700">
        <ArrowLeft className="h-4 w-4" /> Data Sources
      </Link>
      <PageHeader title="Import Change Requests" subtitle="Upload → map columns → validate → import" />
      <ImportWizard projects={projects ?? []} />
    </div>
  );
}
