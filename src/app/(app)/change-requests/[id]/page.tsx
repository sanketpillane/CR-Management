import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireUser, canWrite } from "@/lib/auth";
import { getMasters } from "@/lib/data";
import { DotBadge, HealthBadge } from "@/components/ui/badge";
import { CrDetailTabs } from "@/components/cr-detail-tabs";
import { CrHeaderActions } from "@/components/cr-header-actions";

export default async function CrDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { supabase, profile } = await requireUser();

  const { data: cr } = await supabase
    .from("cr_enriched")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (!cr) notFound();

  const [
    masters,
    comments,
    updates,
    effort,
    testing,
    approvals,
    billing,
    attachments,
    relationships,
    audit,
  ] = await Promise.all([
    getMasters(supabase),
    supabase.from("cr_comments").select("*, profiles:created_by(full_name)").eq("cr_id", id).order("created_at", { ascending: false }),
    supabase.from("cr_updates").select("*, profiles:created_by(full_name)").eq("cr_id", id).order("created_at", { ascending: false }),
    supabase.from("effort_logs").select("*, profiles:user_id(full_name)").eq("cr_id", id).order("work_date", { ascending: false }),
    supabase.from("cr_testing").select("*, testing_statuses(name)").eq("cr_id", id).order("created_at", { ascending: false }),
    supabase.from("cr_approvals").select("*, approval_statuses(name)").eq("cr_id", id).order("created_at", { ascending: false }),
    supabase.from("cr_billing").select("*, billing_statuses(name), billing_phases(name)").eq("cr_id", id).order("created_at", { ascending: false }),
    supabase.from("cr_attachments").select("*").eq("cr_id", id).is("deleted_at", null).order("created_at", { ascending: false }),
    supabase.from("cr_relationships").select("*, related:related_cr_id(cr_number)").eq("cr_id", id).order("created_at", { ascending: false }),
    supabase.from("audit_logs").select("*, profiles:changed_by(full_name)").eq("entity_type", "change_request").eq("entity_id", id).order("changed_at", { ascending: false }).limit(100),
  ]);

  const writable = canWrite(profile.role);

  return (
    <div>
      <Link href="/change-requests" className="mb-3 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700">
        <ArrowLeft className="h-4 w-4" /> Back to list
      </Link>

      <div className="card mb-6 flex flex-wrap items-start justify-between gap-4 p-5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-sm font-semibold text-indigo-600">{cr.cr_number}</span>
            <HealthBadge health={cr.health} />
            {cr.is_blocked && <span className="badge bg-red-50 text-red-700 ring-1 ring-red-200">Blocked</span>}
            {cr.is_at_risk && <span className="badge bg-amber-50 text-amber-700 ring-1 ring-amber-200">At risk</span>}
          </div>
          <h1 className="mt-1 text-xl font-semibold text-slate-900">{cr.title}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <DotBadge name={cr.status_name} color={cr.status_color} />
            <DotBadge name={cr.priority_name} color={cr.priority_color} />
            <span className="text-sm text-slate-500">{cr.project_name} · {cr.client_name}</span>
            <span className="text-sm text-slate-400">Assignee: {cr.assigned_member_name ?? "Unassigned"}</span>
          </div>
        </div>
        <CrHeaderActions
          crId={cr.id!}
          statusId={cr.status_id!}
          statuses={masters.statuses.map((s) => ({ id: s.id, name: s.name }))}
          canWrite={writable}
          isAdmin={profile.role === "admin"}
        />
      </div>

      <CrDetailTabs
        cr={cr}
        masters={masters}
        canWrite={writable}
        data={{
          comments: comments.data ?? [],
          updates: updates.data ?? [],
          effort: effort.data ?? [],
          testing: testing.data ?? [],
          approvals: approvals.data ?? [],
          billing: billing.data ?? [],
          attachments: attachments.data ?? [],
          relationships: relationships.data ?? [],
          audit: audit.data ?? [],
        }}
      />
    </div>
  );
}
