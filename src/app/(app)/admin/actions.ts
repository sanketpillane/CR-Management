"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/lib/database.types";

/* eslint-disable @typescript-eslint/no-explicit-any */

const LOOKUP_TABLES = [
  "priorities",
  "requirement_types",
  "billing_phases",
  "groups",
  "business_verticals",
  "teams",
  "approval_statuses",
  "testing_statuses",
  "billing_statuses",
] as const;
type LookupTable = (typeof LOOKUP_TABLES)[number];

async function admin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");
  return supabase;
}

export async function updateProfileRole(
  id: string,
  role: Database["public"]["Enums"]["app_role"],
): Promise<{ error?: string }> {
  const supabase = await admin();
  const { error } = await supabase.from("profiles").update({ role }).eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/admin/users");
  return {};
}

export async function setProfileActive(id: string, isActive: boolean): Promise<{ error?: string }> {
  const supabase = await admin();
  const { error } = await supabase.from("profiles").update({ is_active: isActive }).eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/admin/users");
  return {};
}

export async function createClientRecord(name: string, code?: string): Promise<{ error?: string }> {
  const supabase = await admin();
  const { error } = await supabase.from("clients").insert({ name, code: code || null });
  if (error) return { error: error.message };
  revalidatePath("/admin/masters");
  return {};
}

export async function createProjectRecord(
  clientId: string,
  name: string,
  code: string | undefined,
  crPrefix: string,
): Promise<{ error?: string }> {
  const supabase = await admin();
  const { error } = await supabase
    .from("projects")
    .insert({ client_id: clientId, name, code: code || null, cr_prefix: crPrefix || "CR" });
  if (error) return { error: error.message };
  revalidatePath("/admin/masters");
  return {};
}

export async function createTeamMember(
  name: string,
  email?: string,
  userId?: string,
): Promise<{ error?: string }> {
  const supabase = await admin();
  const { error } = await supabase.from("team_members").insert({
    name,
    email: email || null,
    user_id: userId || null,
  });
  if (error) return { error: error.message };
  revalidatePath("/admin/team-members");
  return {};
}

export async function updateTeamMember(
  id: string,
  patch: { name?: string; email?: string | null; user_id?: string | null; is_active?: boolean },
): Promise<{ error?: string }> {
  const supabase = await admin();
  const clean: Database["public"]["Tables"]["team_members"]["Update"] = {};
  if (patch.name !== undefined) clean.name = patch.name;
  if (patch.email !== undefined) clean.email = patch.email || null;
  if (patch.user_id !== undefined) clean.user_id = patch.user_id || null;
  if (patch.is_active !== undefined) clean.is_active = patch.is_active;
  const { error } = await supabase.from("team_members").update(clean).eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/admin/team-members");
  return {};
}

export async function addLookup(table: LookupTable, name: string): Promise<{ error?: string }> {
  if (!LOOKUP_TABLES.includes(table)) return { error: "Invalid table" };
  const supabase = await admin();
  const { error } = await (supabase.from(table as any) as any).insert({ name });
  if (error) return { error: error.message };
  revalidatePath("/admin/masters");
  return {};
}

export async function setLookupActive(
  table: LookupTable,
  id: string,
  isActive: boolean,
): Promise<{ error?: string }> {
  if (!LOOKUP_TABLES.includes(table)) return { error: "Invalid table" };
  const supabase = await admin();
  const { error } = await (supabase.from(table as any) as any)
    .update({ is_active: isActive })
    .eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/admin/masters");
  return {};
}
