import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/database.types";

export type DB = SupabaseClient<Database>;

/** Fetch all master/lookup rows needed by CR forms and filters (RLS-scoped). */
export async function getMasters(supabase: DB) {
  const [
    clients,
    projects,
    statuses,
    priorities,
    approvalStatuses,
    testingStatuses,
    billingStatuses,
    billingPhases,
    requirementTypes,
    groups,
    verticals,
    teams,
    applications,
    modules,
    profiles,
    teamMembers,
  ] = await Promise.all([
    supabase.from("clients").select("id,name").eq("is_active", true).order("name"),
    supabase.from("projects").select("id,name,client_id,cr_prefix").eq("is_active", true).order("name"),
    supabase.from("cr_statuses").select("id,name,category,color,sort_order,is_completed").eq("is_active", true).order("sort_order"),
    supabase.from("priorities").select("id,name,color,sort_order").eq("is_active", true).order("sort_order"),
    supabase.from("approval_statuses").select("id,name,sort_order").eq("is_active", true).order("sort_order"),
    supabase.from("testing_statuses").select("id,name,is_passed,sort_order").eq("is_active", true).order("sort_order"),
    supabase.from("billing_statuses").select("id,name,sort_order").eq("is_active", true).order("sort_order"),
    supabase.from("billing_phases").select("id,name,sort_order").eq("is_active", true).order("sort_order"),
    supabase.from("requirement_types").select("id,name,sort_order").eq("is_active", true).order("sort_order"),
    supabase.from("groups").select("id,name").eq("is_active", true).order("name"),
    supabase.from("business_verticals").select("id,name").eq("is_active", true).order("name"),
    supabase.from("teams").select("id,name").eq("is_active", true).order("name"),
    supabase.from("applications").select("id,name,project_id").eq("is_active", true).order("name"),
    supabase.from("modules").select("id,name,application_id").eq("is_active", true).order("name"),
    supabase.from("profiles").select("id,full_name,role").eq("is_active", true).order("full_name"),
    supabase.from("team_members").select("id,name,user_id").eq("is_active", true).order("name"),
  ]);

  return {
    clients: clients.data ?? [],
    projects: projects.data ?? [],
    statuses: statuses.data ?? [],
    priorities: priorities.data ?? [],
    approvalStatuses: approvalStatuses.data ?? [],
    testingStatuses: testingStatuses.data ?? [],
    billingStatuses: billingStatuses.data ?? [],
    billingPhases: billingPhases.data ?? [],
    requirementTypes: requirementTypes.data ?? [],
    groups: groups.data ?? [],
    verticals: verticals.data ?? [],
    teams: teams.data ?? [],
    applications: applications.data ?? [],
    modules: modules.data ?? [],
    profiles: profiles.data ?? [],
    teamMembers: teamMembers.data ?? [],
  };
}

export type Masters = Awaited<ReturnType<typeof getMasters>>;
