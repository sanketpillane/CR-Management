"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChevronUp, ChevronDown, Columns3, X } from "lucide-react";
import clsx from "clsx";
import type { CrRow } from "@/components/cr-table";
import type { Masters } from "@/lib/data";
import { DotBadge, HealthBadge } from "@/components/ui/badge";
import { Combobox } from "@/components/ui/combobox";
import { useToast } from "@/components/ui/toast";
import { formatDate, timeAgo } from "@/lib/format";
import { bulkUpdateChangeRequests } from "@/app/(app)/change-requests/actions";

type Col = {
  key: string;
  label: string;
  sort?: string; // cr_enriched column to order by
  defaultOn: boolean;
  render: (cr: CrRow) => React.ReactNode;
  cellClass?: string;
};

const COLUMNS: Col[] = [
  { key: "cr_number", label: "CR", sort: "cr_number", defaultOn: true, cellClass: "font-mono text-xs font-medium",
    render: (cr) => <Link href={`/change-requests/${cr.id}`} className="text-indigo-600 hover:underline">{cr.cr_number}</Link> },
  { key: "title", label: "Title", sort: "title", defaultOn: true,
    render: (cr) => <Link href={`/change-requests/${cr.id}`} className="line-clamp-1 font-medium text-slate-800 hover:underline dark:text-slate-100">{cr.title}</Link> },
  { key: "project", label: "Project", sort: "project_name", defaultOn: true, render: (cr) => cr.project_name ?? "—" },
  { key: "status", label: "Status", sort: "status_name", defaultOn: true, render: (cr) => <DotBadge name={cr.status_name} color={cr.status_color} /> },
  { key: "priority", label: "Priority", sort: "priority_sort", defaultOn: true, render: (cr) => <DotBadge name={cr.priority_name} color={cr.priority_color} /> },
  { key: "assignee", label: "Assignee", sort: "assigned_member_name", defaultOn: true, render: (cr) => cr.assigned_member_name ?? "Unassigned" },
  { key: "source_owner", label: "Source Owner", sort: "source_owner_name", defaultOn: false, render: (cr) => cr.source_owner_name ?? "—" },
  { key: "date_raised", label: "Raised", sort: "date_raised", defaultOn: false, render: (cr) => formatDate(cr.date_raised) },
  { key: "eta", label: "ETA", sort: "eta", defaultOn: true, render: (cr) => formatDate(cr.eta) },
  { key: "commercial", label: "Commercial", sort: "commercial_type", defaultOn: false, render: (cr) => cr.commercial_type ?? "—" },
  { key: "billing", label: "Billing", sort: "billing_status_name", defaultOn: false, render: (cr) => cr.billing_status_name ?? "—" },
  { key: "approval", label: "Approval", sort: "approval_status_name", defaultOn: false, render: (cr) => cr.approval_status_name ?? "—" },
  { key: "health", label: "Health", defaultOn: true,
    render: (cr) => (
      <div className="flex items-center gap-1">
        <HealthBadge health={cr.health} />
        {cr.is_blocked && <span className="badge bg-red-50 text-red-700 ring-1 ring-red-200">Blocked</span>}
        {!cr.is_blocked && cr.is_at_risk && <span className="badge bg-amber-50 text-amber-700 ring-1 ring-amber-200">At risk</span>}
      </div>
    ) },
  { key: "updated", label: "Updated", sort: "updated_at", defaultOn: true, render: (cr) => timeAgo(cr.updated_at) },
];

const STORAGE_KEY = "cr-visible-cols";

export function CrDataTable({
  rows,
  masters,
  canWrite,
}: {
  rows: CrRow[];
  masters: Masters;
  canWrite: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const toast = useToast();

  const sort = params.get("sort") ?? "updated_at";
  const dir = params.get("dir") === "asc" ? "asc" : "desc";

  const [visible, setVisible] = useState<Record<string, boolean>>(
    () => Object.fromEntries(COLUMNS.map((c) => [c.key, c.defaultOn])),
  );
  const [pickerOpen, setPickerOpen] = useState(false);
  const pickerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setVisible((v) => ({ ...v, ...JSON.parse(raw) }));
    } catch { /* ignore */ }
  }, []);

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (pickerRef.current && !pickerRef.current.contains(e.target as Node)) setPickerOpen(false);
    }
    if (pickerOpen) document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [pickerOpen]);

  function toggleCol(key: string) {
    setVisible((v) => {
      const next = { ...v, [key]: !v[key] };
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* ignore */ }
      return next;
    });
  }

  function setSort(col: string) {
    const nextDir = sort === col && dir === "asc" ? "desc" : "asc";
    const next = new URLSearchParams(params.toString());
    next.set("sort", col);
    next.set("dir", nextDir);
    router.replace(`${pathname}?${next.toString()}`);
  }

  const shownCols = COLUMNS.filter((c) => visible[c.key]);

  // ---- selection ----
  const [selected, setSelected] = useState<Set<string>>(new Set());
  useEffect(() => { setSelected(new Set()); }, [rows]);
  const allChecked = rows.length > 0 && selected.size === rows.length;
  function toggleAll() {
    setSelected(allChecked ? new Set() : new Set(rows.map((r) => r.id)));
  }
  function toggleOne(id: string) {
    setSelected((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });
  }

  return (
    <div>
      <div className="mb-2 flex justify-end">
        <div className="relative" ref={pickerRef}>
          <button className="btn-secondary" onClick={() => setPickerOpen((o) => !o)}>
            <Columns3 className="h-4 w-4" /> Columns
          </button>
          {pickerOpen && (
            <div className="animate-pop card absolute right-0 z-40 mt-1 w-52 p-2 shadow-lg">
              {COLUMNS.map((c) => (
                <label key={c.key} className="flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 text-sm hover:bg-slate-50 dark:hover:bg-slate-800">
                  <input type="checkbox" className="h-4 w-4 rounded border-slate-300" checked={!!visible[c.key]} onChange={() => toggleCol(c.key)} />
                  {c.label}
                </label>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] border-collapse">
            <thead className="sticky top-0 z-10 border-b border-[var(--color-border)] bg-slate-50 dark:bg-slate-800/60">
              <tr>
                {canWrite && (
                  <th className="th w-10">
                    <input type="checkbox" className="h-4 w-4 rounded border-slate-300" checked={allChecked} onChange={toggleAll} aria-label="Select all" />
                  </th>
                )}
                {shownCols.map((c) => (
                  <th key={c.key} className="th">
                    {c.sort ? (
                      <button onClick={() => setSort(c.sort!)} className="flex items-center gap-1 hover:text-slate-700 dark:hover:text-slate-200">
                        {c.label}
                        {sort === c.sort && (dir === "asc" ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />)}
                      </button>
                    ) : c.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {rows.map((cr) => (
                <tr key={cr.id} className={clsx("transition-colors duration-150 hover:bg-indigo-50/40 dark:hover:bg-indigo-500/5", selected.has(cr.id) && "bg-indigo-50/60 dark:bg-indigo-500/10")}>
                  {canWrite && (
                    <td className="td">
                      <input type="checkbox" className="h-4 w-4 rounded border-slate-300" checked={selected.has(cr.id)} onChange={() => toggleOne(cr.id)} aria-label={`Select ${cr.cr_number}`} />
                    </td>
                  )}
                  {shownCols.map((c) => (
                    <td key={c.key} className={clsx("td whitespace-nowrap", c.cellClass)}>{c.render(cr)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {canWrite && selected.size > 0 && (
        <BulkBar
          ids={[...selected]}
          masters={masters}
          onClear={() => setSelected(new Set())}
          onDone={(msg) => { toast({ message: msg }); setSelected(new Set()); router.refresh(); }}
          onError={(msg) => toast({ type: "error", message: msg })}
        />
      )}
    </div>
  );
}

function BulkBar({
  ids, masters, onClear, onDone, onError,
}: {
  ids: string[];
  masters: Masters;
  onClear: () => void;
  onDone: (msg: string) => void;
  onError: (msg: string) => void;
}) {
  const [statusId, setStatusId] = useState("");
  const [assignedTo, setAssignedTo] = useState("");
  const [priorityId, setPriorityId] = useState("");
  const [busy, setBusy] = useState(false);

  async function apply() {
    if (!statusId && !assignedTo && !priorityId) { onError("Pick a field to update"); return; }
    setBusy(true);
    const res = await bulkUpdateChangeRequests(ids, {
      status_id: statusId || undefined,
      assigned_to: assignedTo || undefined,
      priority_id: priorityId || undefined,
    });
    setBusy(false);
    if (res.error) onError(res.error);
    else onDone(`Updated ${res.count ?? ids.length} change request(s)`);
  }

  return (
    <div className="animate-in fixed bottom-4 left-1/2 z-40 flex -translate-x-1/2 flex-wrap items-center gap-2 rounded-xl border border-[var(--color-border)] bg-white p-2 shadow-2xl dark:bg-slate-900">
      <span className="px-2 text-sm font-medium text-slate-700 dark:text-slate-200">{ids.length} selected</span>
      <Combobox className="w-40" value={statusId} onChange={setStatusId} placeholder="Set status" clearable
        options={masters.statuses.map((s) => ({ value: s.id, label: s.name }))} />
      <Combobox className="w-44" value={assignedTo} onChange={setAssignedTo} placeholder="Assign to" clearable
        options={masters.teamMembers.map((p) => ({ value: p.id, label: p.name }))} />
      <Combobox className="w-36" value={priorityId} onChange={setPriorityId} placeholder="Set priority" clearable
        options={masters.priorities.map((p) => ({ value: p.id, label: p.name }))} />
      <button className="btn-primary" onClick={apply} disabled={busy}>{busy ? "Applying…" : "Apply"}</button>
      <button className="btn-ghost" onClick={onClear} aria-label="Clear selection"><X className="h-4 w-4" /></button>
    </div>
  );
}
