"use client";

import { useState } from "react";
import Link from "next/link";
import { UploadCloud, CheckCircle2 } from "lucide-react";
import { Combobox } from "@/components/ui/combobox";

type Field = { key: string; label: string; required?: boolean; syn: string[] };

const APP_FIELDS: Field[] = [
  { key: "title", label: "Title", required: true, syn: ["title", "summary", "description", "subject", "cr title"] },
  { key: "source_item_id", label: "Source Item ID", syn: ["item id", "id", "ticket", "ref", "cr id", "item"] },
  { key: "description", label: "Description", syn: ["development description", "description", "details", "notes"] },
  { key: "status", label: "CR Status", syn: ["status", "cr status", "state"] },
  { key: "priority", label: "Priority", syn: ["priority", "severity"] },
  { key: "requirement_type", label: "Requirement Type", syn: ["requirement tpe", "requirement type", "type", "category"] },
  { key: "group", label: "Group", syn: ["group"] },
  { key: "business_vertical", label: "Business Vertical", syn: ["business vertical", "vertical"] },
  { key: "team", label: "Team", syn: ["team"] },
  { key: "application", label: "Application", syn: ["application", "app"] },
  { key: "module", label: "Module", syn: ["module"] },
  { key: "owner_email", label: "Owner (email)", syn: ["owner email", "assignee email"] },
  { key: "owner_name", label: "Owner (name)", syn: ["ownership", "owner", "assignee", "assigned to"] },
  { key: "commercial_type", label: "Commercial Type", syn: ["request type bill", "commercial", "billable", "commercial type"] },
  { key: "billing_status", label: "Billing Status", syn: ["billing status", "billing"] },
  { key: "billing_phase", label: "Billing Phase", syn: ["billed in phase", "phase"] },
  { key: "approval_status", label: "Approval Status", syn: ["approval status", "approval"] },
  { key: "date_raised", label: "Date Raised", syn: ["date raised", "raised", "created", "logged"] },
  { key: "development_start_date", label: "Development Start", syn: ["development start", "dev start", "start date"] },
  { key: "eta", label: "ETA", syn: ["eta", "due", "target", "planned"] },
  { key: "completion_date", label: "Completion Date", syn: ["completion", "completed", "closed"] },
  { key: "deployment_date", label: "Deployment Date", syn: ["deployment", "go-live", "go live", "release date"] },
  { key: "client_signoff_date", label: "Client Sign-off Date", syn: ["sign-off", "sign off", "uat", "acceptance"] },
  { key: "actual_effort_minutes", label: "Effort (HH:MM or min)", syn: ["effort", "actual", "spent"] },
  { key: "tags", label: "Tags", syn: ["tags", "labels"] },
  { key: "internal_dev_comment", label: "Internal Dev Comment", syn: ["internal development", "internal dev"] },
  { key: "internal_testing_comment", label: "Internal Testing Comment", syn: ["internal testing"] },
];

function guess(headers: string[]): Record<string, string> {
  const m: Record<string, string> = {};
  for (const f of APP_FIELDS) {
    const hit = headers.find((h) => f.syn.some((s) => h.toLowerCase().trim() === s))
      ?? headers.find((h) => f.syn.some((s) => h.toLowerCase().includes(s)));
    if (hit) m[f.key] = hit;
  }
  return m;
}

type Result = { total: number; imported: number; invalid: number; duplicate: number };

export function ImportWizard({ projects }: { projects: { id: string; name: string }[] }) {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [projectId, setProjectId] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [batchId, setBatchId] = useState("");
  const [headers, setHeaders] = useState<string[]>([]);
  const [total, setTotal] = useState(0);
  const [mapping, setMapping] = useState<Record<string, string>>({});
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function parse(e: React.FormEvent) {
    e.preventDefault();
    if (!projectId || !file) { setError("Select a project and a file."); return; }
    setBusy(true); setError(null);
    const fd = new FormData();
    fd.set("projectId", projectId);
    fd.set("file", file);
    const res = await fetch("/api/import/parse", { method: "POST", body: fd });
    const json = await res.json();
    setBusy(false);
    if (!res.ok) { setError(json.error ?? "Parse failed"); return; }
    setHeaders(json.headers);
    setTotal(json.total);
    setBatchId(json.batchId);
    setMapping(guess(json.headers));
    setStep(2);
  }

  async function commit() {
    setBusy(true); setError(null);
    const res = await fetch("/api/import/commit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ batchId, mapping }),
    });
    const json = await res.json();
    setBusy(false);
    if (!res.ok) { setError(json.error ?? "Import failed"); return; }
    setResult(json);
    setStep(4);
  }

  return (
    <div className="mx-auto max-w-3xl">
      <Steps step={step} />
      {error && <div className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 ring-1 ring-red-200">{error}</div>}

      {step === 1 && (
        <form onSubmit={parse} className="card space-y-4 p-5">
          <div>
            <label className="label">Project</label>
            <Combobox
              value={projectId}
              onChange={setProjectId}
              options={projects.map((p) => ({ value: p.id, label: p.name }))}
              placeholder="Select project…"
            />
          </div>
          <div>
            <label className="label">File (.xlsx or .csv)</label>
            <input type="file" accept=".xlsx,.csv" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="text-sm" required />
          </div>
          <button className="btn-primary" disabled={busy}>
            <UploadCloud className="h-4 w-4" /> {busy ? "Uploading…" : "Upload & detect columns"}
          </button>
        </form>
      )}

      {step === 2 && (
        <div className="card space-y-4 p-5">
          <p className="text-sm text-slate-600">
            Detected <b>{headers.length}</b> columns and <b>{total}</b> rows. Map source columns to CR fields.
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            {APP_FIELDS.map((f) => (
              <div key={f.key}>
                <label className="label">{f.label}{f.required && <span className="text-red-500"> *</span>}</label>
                <Combobox
                  value={mapping[f.key] ?? ""}
                  onChange={(v) => setMapping((m) => ({ ...m, [f.key]: v }))}
                  options={headers.map((h) => ({ value: h, label: h }))}
                  placeholder="— Not mapped —"
                  clearable
                />
              </div>
            ))}
          </div>
          <div className="flex justify-between">
            <button className="btn-secondary" onClick={() => setStep(1)}>Back</button>
            <button
              className="btn-primary"
              onClick={() => { if (!mapping.title) setError("Map the Title field to continue."); else { setError(null); setStep(3); } }}
            >
              Continue
            </button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="card space-y-4 p-5">
          <h3 className="text-sm font-semibold text-slate-700">Confirm import</h3>
          <p className="text-sm text-slate-600">
            {total} rows will be validated and imported. Rows without a title become invalid; rows whose Source Item ID
            already exists in this project are skipped as duplicates.
          </p>
          <div className="rounded-lg bg-slate-50 p-3 text-sm ring-1 ring-slate-200">
            {APP_FIELDS.filter((f) => mapping[f.key]).map((f) => (
              <div key={f.key} className="flex justify-between py-0.5">
                <span className="text-slate-500">{f.label}</span>
                <span className="font-mono text-xs text-slate-700">{mapping[f.key]}</span>
              </div>
            ))}
          </div>
          <div className="flex justify-between">
            <button className="btn-secondary" onClick={() => setStep(2)}>Back</button>
            <button className="btn-primary" onClick={commit} disabled={busy}>
              {busy ? "Importing…" : `Import ${total} rows`}
            </button>
          </div>
        </div>
      )}

      {step === 4 && result && (
        <div className="card space-y-4 p-6 text-center">
          <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-500" />
          <h3 className="text-lg font-semibold text-slate-800">Import complete</h3>
          <div className="grid grid-cols-4 gap-3">
            <Stat label="Total" value={result.total} />
            <Stat label="Imported" value={result.imported} tone="text-emerald-600" />
            <Stat label="Duplicates" value={result.duplicate} tone="text-amber-600" />
            <Stat label="Invalid" value={result.invalid} tone="text-red-600" />
          </div>
          <div className="flex justify-center gap-2">
            <Link href={`/change-requests?project=${projectId}`} className="btn-primary">View imported CRs</Link>
            <Link href="/data-sources" className="btn-secondary">Import history</Link>
          </div>
        </div>
      )}
    </div>
  );
}

function Stat({ label, value, tone }: { label: string; value: number; tone?: string }) {
  return (
    <div className="rounded-lg bg-slate-50 p-3 ring-1 ring-slate-200">
      <div className={`text-2xl font-semibold tabular-nums ${tone ?? "text-slate-800"}`}>{value}</div>
      <div className="text-xs text-slate-500">{label}</div>
    </div>
  );
}

function Steps({ step }: { step: number }) {
  const labels = ["Upload", "Map columns", "Confirm", "Done"];
  return (
    <div className="mb-6 flex items-center gap-2">
      {labels.map((l, i) => (
        <div key={l} className="flex flex-1 items-center gap-2">
          <div className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold ${
            step >= i + 1 ? "bg-indigo-600 text-white" : "bg-slate-200 text-slate-500"}`}>
            {i + 1}
          </div>
          <span className={`text-sm ${step >= i + 1 ? "text-slate-700" : "text-slate-400"}`}>{l}</span>
          {i < labels.length - 1 && <div className="h-px flex-1 bg-slate-200" />}
        </div>
      ))}
    </div>
  );
}
