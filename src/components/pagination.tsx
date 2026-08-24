"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

export function Pagination({
  total,
  page,
  pageSize,
}: {
  total: number;
  page: number;
  pageSize: number;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const pages = Math.max(1, Math.ceil(total / pageSize));

  function go(p: number) {
    const next = new URLSearchParams(params.toString());
    if (p <= 1) next.delete("page");
    else next.set("page", String(p));
    router.replace(`${pathname}?${next.toString()}`);
  }

  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);

  return (
    <div className="mt-3 flex items-center justify-between text-sm text-slate-600">
      <span>
        {from}–{to} of {total}
      </span>
      <div className="flex gap-2">
        <button className="btn-secondary" disabled={page <= 1} onClick={() => go(page - 1)}>
          Previous
        </button>
        <span className="flex items-center px-2 text-slate-500">
          Page {page} / {pages}
        </span>
        <button className="btn-secondary" disabled={page >= pages} onClick={() => go(page + 1)}>
          Next
        </button>
      </div>
    </div>
  );
}
