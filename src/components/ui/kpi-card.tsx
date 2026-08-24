import Link from "next/link";
import clsx from "clsx";

export function KpiCard({
  label,
  value,
  href,
  tone = "default",
}: {
  label: string;
  value: number | string;
  href?: string;
  tone?: "default" | "primary" | "warning" | "danger" | "success";
}) {
  const toneClass = {
    default: "text-slate-900 dark:text-slate-100",
    primary: "text-indigo-600",
    warning: "text-amber-600",
    danger: "text-red-600",
    success: "text-emerald-600",
  }[tone];

  const inner = (
    <div className="card p-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</div>
      <div className={clsx("mt-2 text-3xl font-semibold tabular-nums", toneClass)}>{value}</div>
    </div>
  );

  return href ? (
    <Link href={href} className="block">
      {inner}
    </Link>
  ) : (
    inner
  );
}
