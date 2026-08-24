"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, CornerDownLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { NAV_ITEMS } from "@/lib/constants";
import type { AppRole } from "@/lib/roles";

type CrHit = { id: string; cr_number: string; title: string };

export function CommandPalette({ role }: { role: AppRole }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [hits, setHits] = useState<CrHit[]>([]);
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const navCommands = useMemo(
    () => NAV_ITEMS.filter((i) => !i.roles || i.roles.includes(role)),
    [role],
  );

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      }
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (open) {
      setQ("");
      setHits([]);
      setActive(0);
      const t = setTimeout(() => inputRef.current?.focus(), 20);
      return () => clearTimeout(t);
    }
  }, [open]);

  useEffect(() => {
    const s = q.trim();
    if (!s) { setHits([]); return; }
    const clean = s.replace(/[,()]/g, " ");
    const t = setTimeout(async () => {
      const supabase = createClient();
      const { data } = await supabase
        .from("cr_enriched")
        .select("id,cr_number,title")
        .is("deleted_at", null)
        .or(`cr_number.ilike.%${clean}%,title.ilike.%${clean}%,source_item_id.ilike.%${clean}%`)
        .limit(8);
      setHits((data ?? []) as CrHit[]);
      setActive(0);
    }, 200);
    return () => clearTimeout(t);
  }, [q]);

  const navFiltered = useMemo(() => {
    const s = q.trim().toLowerCase();
    return s ? navCommands.filter((n) => n.label.toLowerCase().includes(s)) : navCommands;
  }, [q, navCommands]);

  type Item = { kind: "cr" | "nav"; id: string; label: string; sub?: string; href: string };
  const items: Item[] = [
    ...hits.map((h) => ({ kind: "cr" as const, id: h.id, label: h.title, sub: h.cr_number, href: `/change-requests/${h.id}` })),
    ...navFiltered.map((n) => ({ kind: "nav" as const, id: n.href, label: n.label, sub: "Go to", href: n.href })),
  ];

  const go = useCallback((href: string) => { setOpen(false); router.push(href); }, [router]);

  function onKey(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") { setActive((a) => Math.min(a + 1, items.length - 1)); e.preventDefault(); }
    else if (e.key === "ArrowUp") { setActive((a) => Math.max(a - 1, 0)); e.preventDefault(); }
    else if (e.key === "Enter") { const it = items[active]; if (it) go(it.href); }
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[90] flex items-start justify-center bg-slate-900/40 p-4 pt-[12vh]" onClick={() => setOpen(false)}>
      <div className="animate-pop card w-full max-w-xl overflow-hidden p-0 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-2 border-b border-[var(--color-border)] px-3">
          <Search className="h-4.5 w-4.5 text-slate-400" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={onKey}
            placeholder="Search CRs or jump to a page…"
            className="w-full bg-transparent py-3 text-sm text-slate-800 outline-none placeholder:text-slate-400 dark:text-slate-100"
          />
          <kbd className="rounded border border-[var(--color-border)] px-1.5 py-0.5 text-[10px] text-slate-400">ESC</kbd>
        </div>
        <ul className="max-h-80 overflow-y-auto py-1">
          {items.length === 0 && (
            <li className="px-3 py-6 text-center text-sm text-slate-400">
              {q ? "No results" : "Type to search change requests…"}
            </li>
          )}
          {items.map((it, i) => (
            <li
              key={it.kind + it.id}
              onMouseEnter={() => setActive(i)}
              onClick={() => go(it.href)}
              className={`flex cursor-pointer items-center justify-between gap-3 px-3 py-2 text-sm ${
                i === active ? "bg-indigo-50 dark:bg-indigo-500/10" : ""
              }`}
            >
              <div className="min-w-0">
                <p className="truncate font-medium text-slate-800 dark:text-slate-100">{it.label}</p>
                {it.sub && <p className="text-xs text-slate-400">{it.kind === "cr" ? it.sub : it.sub}</p>}
              </div>
              {i === active && <CornerDownLeft className="h-4 w-4 shrink-0 text-slate-400" />}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
