import type { Database } from "@/lib/database.types";

// Client-safe role helpers (no server-only imports). Server auth lives in @/lib/auth.
export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type AppRole = Database["public"]["Enums"]["app_role"];

export const ROLE_LABELS: Record<AppRole, string> = {
  admin: "Admin",
  delivery_lead: "Delivery Lead",
  project_manager: "Project Manager",
  team_lead: "Team Lead",
  business_analyst: "Business Analyst",
  developer: "Developer",
  qa: "QA / Tester",
  finance: "Finance",
  management: "Management",
  client: "Client",
};

/** Roles that may create/edit CRs within their projects. */
export const WRITE_ROLES: AppRole[] = [
  "admin",
  "delivery_lead",
  "project_manager",
  "team_lead",
  "business_analyst",
  "developer",
  "qa",
  "finance",
];

export function canWrite(role: AppRole): boolean {
  return WRITE_ROLES.includes(role);
}
