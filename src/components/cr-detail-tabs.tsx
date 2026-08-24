"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import type { Masters } from "@/lib/data";
import { formatDate, formatDateTime, minutesToHours, timeAgo } from "@/lib/format";
import { COMMENT_TYPES, RELATIONSHIP_TYPES, DOCUMENT_TYPES } from "@/lib/constants";
import { DotBadge } from "@/components/ui/badge";
import { Combobox } from "@/components/ui/combobox";
import { useToast } from "@/components/ui/toast";
import {
  addComment,
  addDevUpdate,
  addEffort,
  addTestingRecord,
  addApprovalRecord,
  addBillingRecord,
  addAttachment,
  addRelationship,
} from "@/app/(app)/change-requests/actions";

/* eslint-disable @typescript-eslint/no-explicit-any */
type Any = any;

const TABS = [
  "Overview", "Development", "Testing", "Approvals",
  "Comments", "Billing", "Attachments", "Related", "Activity",
] as const;

export function CrDetailTabs({
  cr,
  masters,
  canWrite,
  data,
}: {
  cr: Any;
  masters: Masters;
  canWrite: boolean;
  data: {
    comments: Any[];
    updates: Any[];
    effort: Any[];
    testing: Any[];
    approvals: Any[];
    billing: Any[];
    attachments: Any[];
    relationships: Any[];
    audit: Any[];
  };
}) {
  const [tab, setTab] = useState<(typeof TABS)[number]>("Overview");

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-1 border-b border-[var(--color-border)]">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`-mb-px border-b-2 px-3 py-2 text-sm font-medium transition-colors ${
              tab === t
                ? "border-indigo-600 text-indigo-700"
                : "border-transparent text-slate-500 hover:text-slate-700"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === "Overview" && <Overview cr={cr} />}
      {tab === "Development" && <Development cr={cr} updates={data.updates} effort={data.effort} canWrite={canWrite} />}
      {tab === "Testing" && <Testing cr={cr} rows={data.testing} masters={masters} canWrite={canWrite} />}
      {tab === "Approvals" && <Approvals cr={cr} rows={data.approvals} masters={masters} canWrite={canWrite} />}
      {tab === "Comments" && <Comments cr={cr} rows={data.comments} canWrite={canWrite} />}
      {tab === "Billing" && <Billing cr={cr} rows={data.billing} masters={masters} canWrite={canWrite} />}
      {tab === "Attachments" && <Attachments cr={cr} rows={data.attachments} canWrite={canWrite} />}
      {tab === "Related" && <Related cr={cr} rows={data.relationships} canWrite={canWrite} />}
      {tab === "Activity" && <Activity rows={data.audit} />}
    </div>
  );
}

/* ------------------------------- helpers -------------------------------- */

function useAction() {
  const router = useRouter();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function run(fn: () => Promise<{ error?: string } | void>, after?: () => void) {
    setBusy(true);
    setError(null);
    const res = await fn();
    setBusy(false);
    if (res && "error" in res && res.error) {
      setError(res.error);
      toast({ type: "error", message: res.error });
    } else {
      after?.();
      toast({ message: "Saved" });
      router.refresh();
    }
  }
  return { busy, error, run };
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5 border-b border-slate-100 py-2">
      <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">{label}</dt>
      <dd className="text-sm text-slate-700">{value ?? "—"}</dd>
    </div>
  );
}

function ErrorMsg({ error }: { error: string | null }) {
  if (!error) return null;
  return <p className="rounded bg-red-50 px-2 py-1 text-xs text-red-700">{error}</p>;
}

/* ------------------------------- Overview ------------------------------- */

function Overview({ cr }: { cr: Any }) {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="card p-4">
        <h3 className="mb-2 text-sm font-semibold text-slate-700">Summary</h3>
        {cr.description ? (
          <p className="mb-3 whitespace-pre-wrap text-sm text-slate-600">{cr.description}</p>
        ) : (
          <p className="mb-3 text-sm text-slate-400">No description.</p>
        )}
        <dl>
          <Row label="Client" value={cr.client_name} />
          <Row label="Project" value={cr.project_name} />
          <Row label="Application" value={cr.application_name} />
          <Row label="Modules" value={cr.modules_all || cr.module_name || "—"} />
          <Row label="Group / Vertical" value={[cr.group_name, cr.business_vertical_name].filter(Boolean).join(" / ") || "—"} />
          <Row label="Requirement Type" value={cr.requirement_type_name} />
          <Row label="Commercial Type" value={cr.commercial_type} />
          <Row
            label="Tags"
            value={
              cr.tags && cr.tags.length ? (
                <span className="flex flex-wrap gap-1">
                  {cr.tags.map((t: string) => (
                    <span key={t} className="badge bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200">{t}</span>
                  ))}
                </span>
              ) : "—"
            }
          />
        </dl>
      </div>

      <div className="card p-4">
        <h3 className="mb-2 text-sm font-semibold text-slate-700">Tracking</h3>
        <dl>
          <Row label="Assignee" value={cr.assigned_member_name ?? "Unassigned"} />
          <Row label="Original Owner (source)" value={cr.source_owner_name} />
          <Row label="Team Lead / PM" value={[cr.team_lead_name, cr.project_manager_name].filter(Boolean).join(" / ") || "—"} />
          <Row label="Priority" value={<DotBadge name={cr.priority_name} color={cr.priority_color} />} />
          <Row label="Approval / Testing / Billing" value={[cr.approval_status_name, cr.testing_status_name, cr.billing_status_name].filter(Boolean).join(" · ") || "—"} />
          <Row label="Date Raised / ETA" value={`${formatDate(cr.date_raised)}  →  ${formatDate(cr.eta)}`} />
          <Row label="Completion" value={formatDate(cr.completion_date)} />
          <Row label="Deployment / Client Sign-off" value={`${formatDate(cr.deployment_date)}  ·  ${formatDate(cr.client_signoff_date)}`} />
          <Row label="Effort (est / act)" value={`${minutesToHours(cr.estimated_effort_minutes)} / ${minutesToHours(cr.actual_effort_minutes)}`} />
          <Row label="Metrics" value={`Age ${cr.cr_age_days ?? "—"}d · Since update ${cr.days_since_update ?? "—"}d`} />
          {cr.is_blocked && <Row label="Blocked" value={<span className="text-red-600">{cr.blocked_reason || "Yes"}</span>} />}
          {cr.is_at_risk && <Row label="At Risk" value={<span className="text-amber-600">Yes</span>} />}
          <Row label="Source Item ID" value={cr.source_item_id} />
        </dl>
      </div>
    </div>
  );
}

/* ------------------------------ Development ------------------------------ */

function Development({ cr, updates, effort, canWrite }: { cr: Any; updates: Any[]; effort: Any[]; canWrite: boolean }) {
  const { busy, error, run } = useAction();
  const [work, setWork] = useState("");
  const [next, setNext] = useState("");
  const [blocker, setBlocker] = useState("");
  const [mins, setMins] = useState("");
  const [revEta, setRevEta] = useState("");

  const { busy: ebusy, error: eerror, run: erun } = useAction();
  const [emins, setEmins] = useState("");
  const [edate, setEdate] = useState(new Date().toISOString().slice(0, 10));
  const [enotes, setEnotes] = useState("");

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div>
        {canWrite && (
          <form
            className="card mb-4 space-y-2 p-4"
            onSubmit={(e) => {
              e.preventDefault();
              run(
                () =>
                  addDevUpdate(cr.id, {
                    work_completed: work,
                    next_action: next,
                    blocker,
                    effort_minutes: mins ? Number(mins) : null,
                    revised_eta: revEta || null,
                  }),
                () => { setWork(""); setNext(""); setBlocker(""); setMins(""); setRevEta(""); },
              );
            }}
          >
            <h3 className="text-sm font-semibold text-slate-700">Add development update</h3>
            <textarea className="input" placeholder="Work completed" value={work} onChange={(e) => setWork(e.target.value)} />
            <textarea className="input" placeholder="Next action" value={next} onChange={(e) => setNext(e.target.value)} />
            <input className="input" placeholder="Blocker (optional)" value={blocker} onChange={(e) => setBlocker(e.target.value)} />
            <div className="flex gap-2">
              <input className="input" type="number" min={0} placeholder="Effort (min)" value={mins} onChange={(e) => setMins(e.target.value)} />
              <input className="input" type="date" value={revEta} onChange={(e) => setRevEta(e.target.value)} title="Revised ETA" />
            </div>
            <ErrorMsg error={error} />
            <button className="btn-primary" disabled={busy}>{busy ? "Saving…" : "Post update"}</button>
          </form>
        )}
        <h3 className="mb-2 text-sm font-semibold text-slate-700">Update history</h3>
        <div className="space-y-2">
          {updates.length === 0 && <p className="text-sm text-slate-400">No updates yet.</p>}
          {updates.map((u) => (
            <div key={u.id} className="card p-3 text-sm">
              <div className="mb-1 flex justify-between text-xs text-slate-400">
                <span>{u.profiles?.full_name ?? "Unknown"}</span>
                <span>{timeAgo(u.created_at)}</span>
              </div>
              {u.work_completed && <p className="text-slate-700"><b>Done:</b> {u.work_completed}</p>}
              {u.next_action && <p className="text-slate-700"><b>Next:</b> {u.next_action}</p>}
              {u.blocker && <p className="text-red-600"><b>Blocker:</b> {u.blocker}</p>}
              <p className="mt-1 text-xs text-slate-400">
                {u.effort_minutes ? `Effort ${minutesToHours(u.effort_minutes)}` : ""}
                {u.revised_eta ? ` · Revised ETA ${formatDate(u.revised_eta)}` : ""}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div>
        {canWrite && (
          <form
            className="card mb-4 space-y-2 p-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (!emins) return;
              erun(
                () => addEffort(cr.id, Number(emins), edate, enotes),
                () => { setEmins(""); setEnotes(""); },
              );
            }}
          >
            <h3 className="text-sm font-semibold text-slate-700">Log effort</h3>
            <div className="flex gap-2">
              <input className="input" type="number" min={0} placeholder="Minutes" value={emins} onChange={(e) => setEmins(e.target.value)} required />
              <input className="input" type="date" value={edate} onChange={(e) => setEdate(e.target.value)} />
            </div>
            <input className="input" placeholder="Notes (optional)" value={enotes} onChange={(e) => setEnotes(e.target.value)} />
            <ErrorMsg error={eerror} />
            <button className="btn-primary" disabled={ebusy}>{ebusy ? "Saving…" : "Log effort"}</button>
          </form>
        )}
        <h3 className="mb-2 text-sm font-semibold text-slate-700">Effort log</h3>
        <div className="card divide-y divide-slate-100">
          {effort.length === 0 && <p className="p-3 text-sm text-slate-400">No effort logged.</p>}
          {effort.map((e) => (
            <div key={e.id} className="flex items-center justify-between p-3 text-sm">
              <span className="text-slate-700">{minutesToHours(e.minutes)} · {formatDate(e.work_date)}</span>
              <span className="text-xs text-slate-400">{e.profiles?.full_name}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------- Testing ------------------------------- */

function Testing({ cr, rows, masters, canWrite }: { cr: Any; rows: Any[]; masters: Masters; canWrite: boolean }) {
  const { busy, error, run } = useAction();
  const [status, setStatus] = useState("");
  const [comments, setComments] = useState("");
  const [defects, setDefects] = useState("");
  const [start, setStart] = useState("");
  const [done, setDone] = useState("");

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {canWrite && (
        <form
          className="card space-y-2 p-4"
          onSubmit={(e) => {
            e.preventDefault();
            run(
              () => addTestingRecord(cr.id, {
                testing_status_id: status || null,
                comments, defects,
                start_date: start || null,
                completion_date: done || null,
              } as Any),
              () => { setStatus(""); setComments(""); setDefects(""); setStart(""); setDone(""); },
            );
          }}
        >
          <h3 className="text-sm font-semibold text-slate-700">Add testing record</h3>
          <Combobox
            value={status}
            onChange={setStatus}
            options={masters.testingStatuses.map((s) => ({ value: s.id, label: s.name }))}
            placeholder="Testing status…"
            clearable
          />
          <div className="flex gap-2">
            <input className="input" type="date" value={start} onChange={(e) => setStart(e.target.value)} title="Start" />
            <input className="input" type="date" value={done} onChange={(e) => setDone(e.target.value)} title="Completion" />
          </div>
          <textarea className="input" placeholder="Test comments" value={comments} onChange={(e) => setComments(e.target.value)} />
          <textarea className="input" placeholder="Defects / issues" value={defects} onChange={(e) => setDefects(e.target.value)} />
          <ErrorMsg error={error} />
          <button className="btn-primary" disabled={busy}>{busy ? "Saving…" : "Add record"}</button>
        </form>
      )}
      <div>
        <h3 className="mb-2 text-sm font-semibold text-slate-700">Testing history</h3>
        <div className="space-y-2">
          {rows.length === 0 && <p className="text-sm text-slate-400">No testing records.</p>}
          {rows.map((r) => (
            <div key={r.id} className="card p-3 text-sm">
              <div className="mb-1 flex justify-between">
                <span className="font-medium text-slate-700">{r.testing_statuses?.name ?? "—"}</span>
                <span className="text-xs text-slate-400">{timeAgo(r.created_at)}</span>
              </div>
              <p className="text-xs text-slate-500">{formatDate(r.start_date)} → {formatDate(r.completion_date)}</p>
              {r.comments && <p className="text-slate-600">{r.comments}</p>}
              {r.defects && <p className="text-red-600">Defects: {r.defects}</p>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------- Approvals ------------------------------ */

function Approvals({ cr, rows, masters, canWrite }: { cr: Any; rows: Any[]; masters: Masters; canWrite: boolean }) {
  const { busy, error, run } = useAction();
  const [status, setStatus] = useState("");
  const [from, setFrom] = useState("");
  const [reqDate, setReqDate] = useState("");
  const [comments, setComments] = useState("");

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {canWrite && (
        <form
          className="card space-y-2 p-4"
          onSubmit={(e) => {
            e.preventDefault();
            run(
              () => addApprovalRecord(cr.id, {
                approval_status_id: status || null,
                requested_from: from,
                requested_date: reqDate || null,
                comments,
              } as Any),
              () => { setStatus(""); setFrom(""); setReqDate(""); setComments(""); },
            );
          }}
        >
          <h3 className="text-sm font-semibold text-slate-700">Add approval record</h3>
          <Combobox
            value={status}
            onChange={setStatus}
            options={masters.approvalStatuses.map((s) => ({ value: s.id, label: s.name }))}
            placeholder="Approval status…"
            clearable
          />
          <input className="input" placeholder="Requested from" value={from} onChange={(e) => setFrom(e.target.value)} />
          <input className="input" type="date" value={reqDate} onChange={(e) => setReqDate(e.target.value)} title="Requested date" />
          <textarea className="input" placeholder="Approval comments" value={comments} onChange={(e) => setComments(e.target.value)} />
          <ErrorMsg error={error} />
          <button className="btn-primary" disabled={busy}>{busy ? "Saving…" : "Add record"}</button>
        </form>
      )}
      <div>
        <h3 className="mb-2 text-sm font-semibold text-slate-700">Approval history</h3>
        <div className="space-y-2">
          {rows.length === 0 && <p className="text-sm text-slate-400">No approval records.</p>}
          {rows.map((r) => (
            <div key={r.id} className="card p-3 text-sm">
              <div className="mb-1 flex justify-between">
                <span className="font-medium text-slate-700">{r.approval_statuses?.name ?? "—"}</span>
                <span className="text-xs text-slate-400">{timeAgo(r.created_at)}</span>
              </div>
              {r.requested_from && <p className="text-slate-600">From: {r.requested_from}</p>}
              {r.comments && <p className="text-slate-600">{r.comments}</p>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------- Comments ------------------------------ */

function Comments({ cr, rows, canWrite }: { cr: Any; rows: Any[]; canWrite: boolean }) {
  const { busy, error, run } = useAction();
  const [type, setType] = useState<(typeof COMMENT_TYPES)[number]>("general");
  const [body, setBody] = useState("");

  return (
    <div className="mx-auto max-w-2xl">
      {canWrite && (
        <form
          className="card mb-4 space-y-2 p-4"
          onSubmit={(e) => {
            e.preventDefault();
            run(() => addComment(cr.id, type, body), () => setBody(""));
          }}
        >
          <div className="flex gap-2">
            <Combobox
              className="w-40"
              value={type}
              onChange={(v) => setType(v as Any)}
              options={COMMENT_TYPES.map((t) => ({ value: t, label: t }))}
            />
            <input className="input" placeholder="Write a comment…" value={body} onChange={(e) => setBody(e.target.value)} />
            <button className="btn-primary" disabled={busy || !body.trim()}>Post</button>
          </div>
          <ErrorMsg error={error} />
        </form>
      )}
      <div className="space-y-2">
        {rows.length === 0 && <p className="text-sm text-slate-400">No comments yet.</p>}
        {rows.map((c) => (
          <div key={c.id} className="card p-3 text-sm">
            <div className="mb-1 flex items-center justify-between">
              <span className="font-medium text-slate-700">{c.profiles?.full_name ?? "Unknown"}</span>
              <span className="badge bg-slate-100 text-slate-500">{c.comment_type}</span>
            </div>
            <p className="whitespace-pre-wrap text-slate-700">{c.body}</p>
            <p className="mt-1 text-xs text-slate-400">{formatDateTime(c.created_at)}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

/* --------------------------------- Billing ------------------------------ */

function Billing({ cr, rows, masters, canWrite }: { cr: Any; rows: Any[]; masters: Masters; canWrite: boolean }) {
  const { busy, error, run } = useAction();
  const [status, setStatus] = useState("");
  const [phase, setPhase] = useState("");
  const [hours, setHours] = useState("");
  const [amount, setAmount] = useState("");
  const [invoice, setInvoice] = useState("");

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {canWrite && (
        <form
          className="card space-y-2 p-4"
          onSubmit={(e) => {
            e.preventDefault();
            run(
              () => addBillingRecord(cr.id, {
                billing_status_id: status || null,
                billing_phase_id: phase || null,
                billable_hours: hours ? Number(hours) : null,
                amount: amount ? Number(amount) : null,
                invoice_number: invoice || null,
              } as Any),
              () => { setStatus(""); setPhase(""); setHours(""); setAmount(""); setInvoice(""); },
            );
          }}
        >
          <h3 className="text-sm font-semibold text-slate-700">Add billing record</h3>
          <Combobox
            value={status}
            onChange={setStatus}
            options={masters.billingStatuses.map((s) => ({ value: s.id, label: s.name }))}
            placeholder="Billing status…"
            clearable
          />
          <Combobox
            value={phase}
            onChange={setPhase}
            options={masters.billingPhases.map((s) => ({ value: s.id, label: s.name }))}
            placeholder="Billing phase…"
            clearable
          />
          <div className="flex gap-2">
            <input className="input" type="number" step="0.01" placeholder="Billable hours" value={hours} onChange={(e) => setHours(e.target.value)} />
            <input className="input" type="number" step="0.01" placeholder="Amount" value={amount} onChange={(e) => setAmount(e.target.value)} />
          </div>
          <input className="input" placeholder="Invoice number" value={invoice} onChange={(e) => setInvoice(e.target.value)} />
          <ErrorMsg error={error} />
          <button className="btn-primary" disabled={busy}>{busy ? "Saving…" : "Add record"}</button>
        </form>
      )}
      <div>
        <h3 className="mb-2 text-sm font-semibold text-slate-700">Billing history</h3>
        <div className="space-y-2">
          {rows.length === 0 && <p className="text-sm text-slate-400">No billing records.</p>}
          {rows.map((r) => (
            <div key={r.id} className="card p-3 text-sm">
              <div className="flex justify-between">
                <span className="font-medium text-slate-700">{r.billing_statuses?.name ?? "—"}</span>
                <span className="text-xs text-slate-400">{timeAgo(r.created_at)}</span>
              </div>
              <p className="text-slate-600">
                {r.billing_phases?.name ? `${r.billing_phases.name} · ` : ""}
                {r.billable_hours ? `${r.billable_hours}h · ` : ""}
                {r.amount ? `${r.currency ?? ""} ${r.amount}` : ""}
              </p>
              {r.invoice_number && <p className="text-xs text-slate-400">Invoice {r.invoice_number}</p>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------ Attachments ----------------------------- */

function Attachments({ cr, rows, canWrite }: { cr: Any; rows: Any[]; canWrite: boolean }) {
  const router = useRouter();
  const [docType, setDocType] = useState<(typeof DOCUMENT_TYPES)[number]>("other");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function upload(file: File) {
    setBusy(true);
    setError(null);
    const supabase = createClient();
    const path = `${cr.project_id}/${cr.id}/${Date.now()}_${file.name.replace(/[^\w.\-]/g, "_")}`;
    const { error: upErr } = await supabase.storage.from("cr-attachments").upload(path, file);
    if (upErr) { setError(upErr.message); setBusy(false); return; }
    const res = await addAttachment(cr.id, {
      storage_path: path,
      file_name: file.name,
      document_type: docType,
      mime_type: file.type,
      size_bytes: file.size,
    });
    setBusy(false);
    if (res.error) setError(res.error);
    else router.refresh();
  }

  async function download(path: string) {
    const supabase = createClient();
    const { data } = await supabase.storage.from("cr-attachments").createSignedUrl(path, 60);
    if (data?.signedUrl) window.open(data.signedUrl, "_blank");
  }

  return (
    <div className="mx-auto max-w-2xl">
      {canWrite && (
        <div className="card mb-4 space-y-2 p-4">
          <h3 className="text-sm font-semibold text-slate-700">Upload attachment</h3>
          <div className="flex flex-wrap items-center gap-2">
            <Combobox
              className="w-48"
              value={docType}
              onChange={(v) => setDocType(v as Any)}
              options={DOCUMENT_TYPES.map((t) => ({ value: t, label: t.replace(/_/g, " ") }))}
            />
            <input
              type="file"
              className="text-sm"
              disabled={busy}
              onChange={(e) => { const file = e.target.files?.[0]; if (file) upload(file); e.currentTarget.value = ""; }}
            />
            {busy && <span className="text-xs text-slate-500">Uploading…</span>}
          </div>
          <ErrorMsg error={error} />
        </div>
      )}
      <div className="card divide-y divide-slate-100">
        {rows.length === 0 && <p className="p-3 text-sm text-slate-400">No attachments.</p>}
        {rows.map((a) => (
          <div key={a.id} className="flex items-center justify-between p-3 text-sm">
            <div>
              <button onClick={() => download(a.storage_path)} className="link font-medium">{a.file_name}</button>
              <p className="text-xs text-slate-400">{a.document_type.replace(/_/g, " ")} · {timeAgo(a.created_at)}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* -------------------------------- Related ------------------------------- */

function Related({ cr, rows, canWrite }: { cr: Any; rows: Any[]; canWrite: boolean }) {
  const { busy, error, run } = useAction();
  const [num, setNum] = useState("");
  const [type, setType] = useState<(typeof RELATIONSHIP_TYPES)[number]>("related");
  const [lookupErr, setLookupErr] = useState<string | null>(null);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    setLookupErr(null);
    const supabase = createClient();
    const { data } = await supabase
      .from("cr_enriched")
      .select("id")
      .eq("cr_number", num.trim())
      .maybeSingle();
    if (!data) { setLookupErr("CR number not found or not accessible."); return; }
    run(() => addRelationship(cr.id, data.id as string, type), () => setNum(""));
  }

  return (
    <div className="mx-auto max-w-2xl">
      {canWrite && (
        <form className="card mb-4 space-y-2 p-4" onSubmit={add}>
          <h3 className="text-sm font-semibold text-slate-700">Link a related CR</h3>
          <div className="flex gap-2">
            <Combobox
              className="w-40"
              value={type}
              onChange={(v) => setType(v as Any)}
              options={RELATIONSHIP_TYPES.map((t) => ({ value: t, label: t.replace(/_/g, " ") }))}
            />
            <input className="input" placeholder="CR number e.g. CR-MO-00002" value={num} onChange={(e) => setNum(e.target.value)} />
            <button className="btn-primary" disabled={busy}>Link</button>
          </div>
          <ErrorMsg error={error ?? lookupErr} />
        </form>
      )}
      <div className="card divide-y divide-slate-100">
        {rows.length === 0 && <p className="p-3 text-sm text-slate-400">No related CRs.</p>}
        {rows.map((r) => (
          <div key={r.id} className="flex items-center justify-between p-3 text-sm">
            <Link href={`/change-requests/${r.related_cr_id}`} className="link font-mono">
              {r.related?.cr_number ?? r.related_cr_id}
            </Link>
            <span className="badge bg-slate-100 text-slate-500">{r.relationship_type.replace(/_/g, " ")}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* -------------------------------- Activity ------------------------------ */

function Activity({ rows }: { rows: Any[] }) {
  return (
    <div className="mx-auto max-w-2xl">
      <div className="card divide-y divide-slate-100">
        {rows.length === 0 && <p className="p-3 text-sm text-slate-400">No activity recorded.</p>}
        {rows.map((a) => (
          <div key={a.id} className="flex items-start justify-between gap-3 p-3 text-sm">
            <div>
              <p className="text-slate-700">
                <b>{a.action.replace(/_/g, " ")}</b>
                {a.field_name ? ` — ${a.field_name}` : ""}
              </p>
              {(a.old_value || a.new_value) && (
                <p className="text-xs text-slate-500">
                  {a.old_value ?? "—"} → {a.new_value ?? "—"}
                </p>
              )}
              <p className="text-xs text-slate-400">{a.profiles?.full_name ?? "System"}</p>
            </div>
            <span className="shrink-0 text-xs text-slate-400">{formatDateTime(a.changed_at)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
