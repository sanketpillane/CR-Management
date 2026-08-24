import clsx from "clsx";
import { HEALTH_STYLES } from "@/lib/constants";

export function Badge({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <span className={clsx("badge", className)}>{children}</span>;
}

/** Status / priority badge driven by a DB colour (hex). */
export function DotBadge({ name, color }: { name?: string | null; color?: string | null }) {
  if (!name) return <span className="text-slate-400">—</span>;
  return (
    <span className="badge bg-slate-50 text-slate-700 ring-1 ring-slate-200">
      <span
        className="h-2 w-2 rounded-full"
        style={{ backgroundColor: color ?? "#94a3b8" }}
      />
      {name}
    </span>
  );
}

export function HealthBadge({ health }: { health?: string | null }) {
  if (!health) return <span className="text-slate-400">—</span>;
  return (
    <span className={clsx("badge", HEALTH_STYLES[health] ?? "bg-slate-100 text-slate-600")}>
      {health}
    </span>
  );
}
