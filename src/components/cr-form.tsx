"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Combobox } from "@/components/ui/combobox";
import { useToast } from "@/components/ui/toast";
import type { Masters } from "@/lib/data";
import type { Database } from "@/lib/database.types";
import { createChangeRequest, updateChangeRequest } from "@/app/(app)/change-requests/actions";

type CrRow = Database["public"]["Tables"]["change_requests"]["Row"];

type FormState = Record<string, string>;

function initFromRow(row?: Partial<CrRow>): FormState {
  const f: FormState = {};
  const keys = [
    "title", "description", "client_id", "project_id", "requirement_type_id",
    "commercial_type", "priority_id", "status_id", "assigned_to", "team_lead_id",
    "project_manager_id", "team_id", "group_id", "business_vertical_id",
    "application_id", "module_id", "date_raised", "development_start_date", "eta",
    "completion_date", "estimated_effort_minutes", "actual_effort_minutes",
    "approval_status_id", "testing_status_id", "billing_status_id", "billing_phase_id",
    "source_item_id", "source_owner_name", "deployment_date", "client_signoff_date",
    "blocked_reason", "is_at_risk", "is_blocked", "tags",
  ];
  for (const k of keys) {
    const v = (row as Record<string, unknown> | undefined)?.[k];
    f[k] = v == null ? "" : String(v);
  }
  return f;
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="label">{label}</label>
      {children}
    </div>
  );
}

export function CrForm({
  masters,
  mode,
  crId,
  initial,
}: {
  masters: Masters;
  mode: "create" | "edit";
  crId?: string;
  initial?: Partial<CrRow>;
}) {
  const router = useRouter();
  const toast = useToast();
  const [f, setF] = useState<FormState>(() => {
    const base = initFromRow(initial);
    if (mode === "create") {
      if (!base.status_id && masters.statuses[0]) base.status_id = masters.statuses[0].id;
      if (!base.date_raised) base.date_raised = new Date().toISOString().slice(0, 10);
    }
    return base;
  });
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const set = (k: string, v: string) => setF((p) => ({ ...p, [k]: v }));

  // Cascading options.
  const projects = useMemo(
    () => masters.projects.filter((p) => !f.client_id || p.client_id === f.client_id),
    [masters.projects, f.client_id],
  );
  const applications = useMemo(
    () => masters.applications.filter((a) => !f.project_id || a.project_id === f.project_id),
    [masters.applications, f.project_id],
  );
  const modules = useMemo(
    () => masters.modules.filter((m) => !f.application_id || m.application_id === f.application_id),
    [masters.modules, f.application_id],
  );

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!f.title || !f.client_id || !f.project_id || !f.status_id) {
      setError("Title, client, project and status are required.");
      return;
    }
    setSaving(true);
    const payload = {
      ...f,
      estimated_effort_minutes: f.estimated_effort_minutes ? Number(f.estimated_effort_minutes) : null,
      actual_effort_minutes: f.actual_effort_minutes ? Number(f.actual_effort_minutes) : null,
      commercial_type: (f.commercial_type || null) as CrRow["commercial_type"],
      tags: f.tags ? f.tags.split(",").map((t) => t.trim()).filter(Boolean) : [],
      is_at_risk: f.is_at_risk === "true",
      is_blocked: f.is_blocked === "true",
    } as Database["public"]["Tables"]["change_requests"]["Insert"];

    const res =
      mode === "create"
        ? await createChangeRequest(payload)
        : await updateChangeRequest(crId!, payload);
    setSaving(false);
    if (res?.error) {
      setError(res.error);
      toast({ type: "error", message: res.error });
    } else if (mode === "edit") {
      toast({ message: "Change request updated" });
      router.push(`/change-requests/${crId}`);
    }
    // create() redirects on success.
  }

  const sel = (k: string, opts: { value: string; label: string }[], placeholder: string) => (
    <Combobox value={f[k]} onChange={(v) => set(k, v)} options={opts} placeholder={placeholder} clearable />
  );

  const people = masters.profiles.map((p) => ({ value: p.id, label: p.full_name }));
  const teamMembers = masters.teamMembers.map((p) => ({ value: p.id, label: p.name }));

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      {error && (
        <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 ring-1 ring-red-200">
          {error}
        </div>
      )}

      <section className="card p-4">
        <h3 className="mb-3 text-sm font-semibold text-slate-700">Details</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Field label="Title *">
              <input className="input" value={f.title} onChange={(e) => set("title", e.target.value)} required />
            </Field>
          </div>
          <div className="sm:col-span-2">
            <Field label="Description">
              <textarea className="input min-h-24" value={f.description} onChange={(e) => set("description", e.target.value)} />
            </Field>
          </div>
          <Field label="Client *">
            {sel("client_id", masters.clients.map((c) => ({ value: c.id, label: c.name })), "Select client")}
          </Field>
          <Field label="Project *">
            {sel("project_id", projects.map((p) => ({ value: p.id, label: p.name })), "Select project")}
          </Field>
          <Field label="Requirement Type">
            {sel("requirement_type_id", masters.requirementTypes.map((r) => ({ value: r.id, label: r.name })), "—")}
          </Field>
          <Field label="Commercial Type">
            {sel("commercial_type", [{ value: "Billable", label: "Billable" }, { value: "Non-Billable", label: "Non-Billable" }], "—")}
          </Field>
          <Field label="Priority">
            {sel("priority_id", masters.priorities.map((p) => ({ value: p.id, label: p.name })), "—")}
          </Field>
          <Field label="Status *">
            {sel("status_id", masters.statuses.map((s) => ({ value: s.id, label: s.name })), "Select status")}
          </Field>
        </div>
      </section>

      <section className="card p-4">
        <h3 className="mb-3 text-sm font-semibold text-slate-700">Assignment</h3>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Field label="Assignee">{sel("assigned_to", teamMembers, "Unassigned")}</Field>
          <Field label="Team Lead">{sel("team_lead_id", people, "—")}</Field>
          <Field label="Project Manager">{sel("project_manager_id", people, "—")}</Field>
          <Field label="Team">{sel("team_id", masters.teams.map((t) => ({ value: t.id, label: t.name })), "—")}</Field>
          <Field label="Group">{sel("group_id", masters.groups.map((g) => ({ value: g.id, label: g.name })), "—")}</Field>
          <Field label="Business Vertical">{sel("business_vertical_id", masters.verticals.map((v) => ({ value: v.id, label: v.name })), "—")}</Field>
          <Field label="Application">{sel("application_id", applications.map((a) => ({ value: a.id, label: a.name })), "—")}</Field>
          <Field label="Module">{sel("module_id", modules.map((m) => ({ value: m.id, label: m.name })), "—")}</Field>
        </div>
      </section>

      <section className="card p-4">
        <h3 className="mb-3 text-sm font-semibold text-slate-700">Timeline & Effort</h3>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Field label="Date Raised"><input type="date" className="input" value={f.date_raised} onChange={(e) => set("date_raised", e.target.value)} /></Field>
          <Field label="Development Start"><input type="date" className="input" value={f.development_start_date} onChange={(e) => set("development_start_date", e.target.value)} /></Field>
          <Field label="ETA"><input type="date" className="input" value={f.eta} onChange={(e) => set("eta", e.target.value)} /></Field>
          <Field label="Completion Date"><input type="date" className="input" value={f.completion_date} onChange={(e) => set("completion_date", e.target.value)} /></Field>
          <Field label="Deployment / Go-live Date"><input type="date" className="input" value={f.deployment_date} onChange={(e) => set("deployment_date", e.target.value)} /></Field>
          <Field label="Client Sign-off Date"><input type="date" className="input" value={f.client_signoff_date} onChange={(e) => set("client_signoff_date", e.target.value)} /></Field>
          <Field label="Estimated Effort (min)"><input type="number" min={0} className="input" value={f.estimated_effort_minutes} onChange={(e) => set("estimated_effort_minutes", e.target.value)} /></Field>
          <Field label="Actual Effort (min)"><input type="number" min={0} className="input" value={f.actual_effort_minutes} onChange={(e) => set("actual_effort_minutes", e.target.value)} /></Field>
        </div>
      </section>

      <section className="card p-4">
        <h3 className="mb-3 text-sm font-semibold text-slate-700">Tags & Flags</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Tags (comma-separated)">
            <input className="input" placeholder="e.g. 1A, phase-1, urgent" value={f.tags} onChange={(e) => set("tags", e.target.value)} />
          </Field>
          <Field label="Original Owner (from source)">
            <input className="input" value={f.source_owner_name} onChange={(e) => set("source_owner_name", e.target.value)} />
          </Field>
          <div className="flex items-end gap-6">
            <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700">
              <input type="checkbox" className="h-4 w-4 rounded border-slate-300" checked={f.is_at_risk === "true"} onChange={(e) => set("is_at_risk", e.target.checked ? "true" : "")} />
              At risk
            </label>
            <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700">
              <input type="checkbox" className="h-4 w-4 rounded border-slate-300" checked={f.is_blocked === "true"} onChange={(e) => set("is_blocked", e.target.checked ? "true" : "")} />
              Blocked
            </label>
          </div>
          <Field label="Blocked Reason">
            <input className="input" value={f.blocked_reason} onChange={(e) => set("blocked_reason", e.target.value)} />
          </Field>
        </div>
      </section>

      <section className="card p-4">
        <h3 className="mb-3 text-sm font-semibold text-slate-700">Workflow & Source</h3>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Field label="Approval Status">{sel("approval_status_id", masters.approvalStatuses.map((a) => ({ value: a.id, label: a.name })), "—")}</Field>
          <Field label="Testing Status">{sel("testing_status_id", masters.testingStatuses.map((t) => ({ value: t.id, label: t.name })), "—")}</Field>
          <Field label="Billing Status">{sel("billing_status_id", masters.billingStatuses.map((b) => ({ value: b.id, label: b.name })), "—")}</Field>
          <Field label="Billing Phase">{sel("billing_phase_id", masters.billingPhases.map((b) => ({ value: b.id, label: b.name })), "—")}</Field>
          <Field label="Source Item ID"><input className="input" value={f.source_item_id} onChange={(e) => set("source_item_id", e.target.value)} /></Field>
        </div>
      </section>

      <div className="flex justify-end gap-2">
        <button type="button" className="btn-secondary" onClick={() => router.back()}>Cancel</button>
        <button type="submit" className="btn-primary" disabled={saving}>
          {saving ? "Saving…" : mode === "create" ? "Create CR" : "Save changes"}
        </button>
      </div>
    </form>
  );
}
