"use client";

import { useCallback, useEffect, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";

export type Option = { value: string; label: string };

function useSetParam() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  return useCallback(
    (updates: Record<string, string | null>) => {
      const next = new URLSearchParams(params.toString());
      for (const [k, v] of Object.entries(updates)) {
        if (v === null || v === "") next.delete(k);
        else next.set(k, v);
      }
      // Any filter change resets pagination.
      if (!("page" in updates)) next.delete("page");
      router.replace(`${pathname}?${next.toString()}`);
    },
    [router, pathname, params],
  );
}

export function QuerySelect({
  name,
  options,
  allLabel = "All",
  className,
}: {
  name: string;
  options: Option[];
  allLabel?: string;
  className?: string;
}) {
  const params = useSearchParams();
  const setParam = useSetParam();
  const value = params.get(name) ?? "";
  return (
    <select
      className={`input ${className ?? ""}`}
      value={value}
      onChange={(e) => setParam({ [name]: e.target.value || null })}
    >
      <option value="">{allLabel}</option>
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

export function QuerySearch({ placeholder = "Search…" }: { placeholder?: string }) {
  const params = useSearchParams();
  const setParam = useSetParam();
  const [value, setValue] = useState(params.get("q") ?? "");
  const [, startTransition] = useTransition();

  useEffect(() => {
    setValue(params.get("q") ?? "");
  }, [params]);

  useEffect(() => {
    const t = setTimeout(() => {
      const current = params.get("q") ?? "";
      if (value !== current) startTransition(() => setParam({ q: value || null }));
    }, 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return (
    <div className="relative">
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
      <input
        className="input pl-9"
        placeholder={placeholder}
        value={value}
        onChange={(e) => setValue(e.target.value)}
      />
    </div>
  );
}

export function ResetFilters({ keep = [] }: { keep?: string[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const hasFilters = [...params.keys()].some((k) => !keep.includes(k));
  if (!hasFilters) return null;
  return (
    <button
      className="btn-ghost text-sm"
      onClick={() => {
        const next = new URLSearchParams();
        keep.forEach((k) => {
          const v = params.get(k);
          if (v) next.set(k, v);
        });
        router.replace(`${pathname}?${next.toString()}`);
      }}
    >
      Clear filters
    </button>
  );
}
