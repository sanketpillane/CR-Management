"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { Combobox } from "@/components/ui/combobox";
import {
  createClientRecord,
  createProjectRecord,
  addLookup,
  setLookupActive,
} from "@/app/(app)/admin/actions";

type Named = { id: string; name: string; is_active?: boolean };
type LookupKey =
  | "priorities" | "requirement_types" | "billing_phases"
  | "groups" | "business_verticals" | "teams";

export function MastersManager({
  clients,
  projects,
  lookups,
}: {
  clients: Named[];
  projects: { id: string; name: string; cr_prefix: string; client_id: string }[];
  lookups: Record<LookupKey, Named[]>;
}) {
  const router = useRouter();
  const refresh = () => router.refresh();

  return (
    <div className="space-y-6">
      <ClientsSection clients={clients} onDone={refresh} />
      <ProjectsSection clients={clients} projects={projects} onDone={refresh} />
      <div className="grid gap-6 lg:grid-cols-2">
        <LookupSection title="Priorities" table="priorities" rows={lookups.priorities} onDone={refresh} />
        <LookupSection title="Requirement Types" table="requirement_types" rows={lookups.requirement_types} onDone={refresh} />
        <LookupSection title="Billing Phases" table="billing_phases" rows={lookups.billing_phases} onDone={refresh} />
        <LookupSection title="Groups" table="groups" rows={lookups.groups} onDone={refresh} />
        <LookupSection title="Business Verticals" table="business_verticals" rows={lookups.business_verticals} onDone={refresh} />
        <LookupSection title="Teams" table="teams" rows={lookups.teams} onDone={refresh} />
      </div>
    </div>
  );
}

function useErr() {
  const [error, setError] = useState<string | null>(null);
  return { error, setError };
}

function ClientsSection({ clients, onDone }: { clients: Named[]; onDone: () => void }) {
  const { error, setError } = useErr();
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  return (
    <section className="card p-4">
      <h3 className="mb-3 text-sm font-semibold text-slate-700">Clients</h3>
      <form
        className="mb-3 flex flex-wrap gap-2"
        onSubmit={async (e) => {
          e.preventDefault();
          const res = await createClientRecord(name, code);
          if (res.error) setError(res.error);
          else { setName(""); setCode(""); setError(null); onDone(); }
        }}
      >
        <input className="input max-w-xs" placeholder="Client name" value={name} onChange={(e) => setName(e.target.value)} required />
        <input className="input max-w-32" placeholder="Code" value={code} onChange={(e) => setCode(e.target.value)} />
        <button className="btn-primary"><Plus className="h-4 w-4" /> Add</button>
      </form>
      {error && <p className="mb-2 text-xs text-red-600">{error}</p>}
      <div className="flex flex-wrap gap-2">
        {clients.map((c) => (
          <span key={c.id} className="badge bg-slate-50 text-slate-600 ring-1 ring-slate-200">{c.name}</span>
        ))}
      </div>
    </section>
  );
}

function ProjectsSection({
  clients, projects, onDone,
}: {
  clients: Named[];
  projects: { id: string; name: string; cr_prefix: string; client_id: string }[];
  onDone: () => void;
}) {
  const { error, setError } = useErr();
  const [clientId, setClientId] = useState("");
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [prefix, setPrefix] = useState("CR");
  return (
    <section className="card p-4">
      <h3 className="mb-3 text-sm font-semibold text-slate-700">Projects</h3>
      <form
        className="mb-3 flex flex-wrap gap-2"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!clientId) { setError("Select a client"); return; }
          const res = await createProjectRecord(clientId, name, code, prefix);
          if (res.error) setError(res.error);
          else { setName(""); setCode(""); setPrefix("CR"); setError(null); onDone(); }
        }}
      >
        <Combobox
          className="w-48"
          value={clientId}
          onChange={setClientId}
          options={clients.map((c) => ({ value: c.id, label: c.name }))}
          placeholder="Client…"
        />
        <input className="input max-w-xs" placeholder="Project name" value={name} onChange={(e) => setName(e.target.value)} required />
        <input className="input max-w-28" placeholder="Code" value={code} onChange={(e) => setCode(e.target.value)} />
        <input className="input max-w-32" placeholder="CR prefix" value={prefix} onChange={(e) => setPrefix(e.target.value)} title="e.g. CR-MO" />
        <button className="btn-primary"><Plus className="h-4 w-4" /> Add</button>
      </form>
      {error && <p className="mb-2 text-xs text-red-600">{error}</p>}
      <div className="space-y-1">
        {projects.map((p) => (
          <div key={p.id} className="flex items-center justify-between text-sm">
            <span className="text-slate-700">{p.name}</span>
            <span className="font-mono text-xs text-slate-400">{p.cr_prefix}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

function LookupSection({
  title, table, rows, onDone,
}: {
  title: string;
  table: LookupKey;
  rows: Named[];
  onDone: () => void;
}) {
  const { error, setError } = useErr();
  const [name, setName] = useState("");
  return (
    <section className="card p-4">
      <h3 className="mb-3 text-sm font-semibold text-slate-700">{title}</h3>
      <form
        className="mb-3 flex gap-2"
        onSubmit={async (e) => {
          e.preventDefault();
          const res = await addLookup(table, name);
          if (res.error) setError(res.error);
          else { setName(""); setError(null); onDone(); }
        }}
      >
        <input className="input" placeholder={`Add ${title.toLowerCase()}…`} value={name} onChange={(e) => setName(e.target.value)} required />
        <button className="btn-primary"><Plus className="h-4 w-4" /></button>
      </form>
      {error && <p className="mb-2 text-xs text-red-600">{error}</p>}
      <div className="flex flex-wrap gap-2">
        {rows.map((r) => (
          <button
            key={r.id}
            onClick={async () => { await setLookupActive(table, r.id, !r.is_active); onDone(); }}
            className={`badge ring-1 ${r.is_active ? "bg-slate-50 text-slate-600 ring-slate-200" : "bg-slate-100 text-slate-400 line-through ring-slate-200"}`}
            title="Toggle active"
          >
            {r.name}
          </button>
        ))}
      </div>
    </section>
  );
}
