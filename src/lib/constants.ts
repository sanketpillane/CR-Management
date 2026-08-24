import {
  LayoutDashboard,
  ClipboardList,
  FolderKanban,
  CheckSquare,
  Receipt,
  Users,
  BarChart3,
  Database,
  Settings,
  type LucideIcon,
} from "lucide-react";
import type { AppRole } from "@/lib/roles";

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  roles?: AppRole[]; // when set, only these roles see the item
};

export const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/change-requests", label: "Change Requests", icon: ClipboardList },
  { href: "/projects", label: "Projects", icon: FolderKanban },
  { href: "/approvals", label: "Approvals", icon: CheckSquare },
  { href: "/billing", label: "Billing", icon: Receipt },
  { href: "/workload", label: "Workload", icon: Users },
  { href: "/reports", label: "Reports", icon: BarChart3 },
  { href: "/data-sources", label: "Data Sources", icon: Database },
  { href: "/admin", label: "Administration", icon: Settings, roles: ["admin"] },
];

/** CR health -> badge styling. */
export const HEALTH_STYLES: Record<string, string> = {
  "On Track": "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
  "At Risk": "bg-amber-50 text-amber-700 ring-1 ring-amber-200",
  Overdue: "bg-orange-50 text-orange-700 ring-1 ring-orange-200",
  "Severely Overdue": "bg-red-50 text-red-700 ring-1 ring-red-200",
  Completed: "bg-slate-100 text-slate-600 ring-1 ring-slate-200",
};

export const COMMENT_TYPES = [
  "general",
  "internal",
  "client",
  "development",
  "testing",
  "approval",
  "billing",
] as const;

export const RELATIONSHIP_TYPES = [
  "related",
  "parent",
  "child",
  "duplicate_of",
  "blocked_by",
  "depends_on",
] as const;

export const DOCUMENT_TYPES = [
  "requirement",
  "fsd",
  "screenshot",
  "email",
  "approval",
  "testing_evidence",
  "uat_evidence",
  "deployment_evidence",
  "billing_document",
  "other",
] as const;

export const PAGE_SIZE = 25;
