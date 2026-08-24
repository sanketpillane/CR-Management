"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/lib/database.types";

type CrInsert = Database["public"]["Tables"]["change_requests"]["Insert"];
type CrUpdate = Database["public"]["Tables"]["change_requests"]["Update"];

async function currentUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");
  return { supabase, userId: user.id };
}

function clean<T extends Record<string, unknown>>(obj: T): T {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) out[k] = v === "" ? null : v;
  return out as T;
}

export async function createChangeRequest(input: CrInsert): Promise<{ error?: string }> {
  const { supabase, userId } = await currentUser();
  const payload = clean({ ...input, created_by: userId, updated_by: userId });
  const { data, error } = await supabase
    .from("change_requests")
    .insert(payload as CrInsert)
    .select("id")
    .single();
  if (error) return { error: error.message };
  revalidatePath("/change-requests");
  redirect(`/change-requests/${data.id}`);
}

export async function updateChangeRequest(
  id: string,
  patch: CrUpdate,
): Promise<{ error?: string }> {
  const { supabase, userId } = await currentUser();
  const { error } = await supabase
    .from("change_requests")
    .update(clean({ ...patch, updated_by: userId }) as CrUpdate)
    .eq("id", id);
  if (error) return { error: error.message };
  revalidatePath(`/change-requests/${id}`);
  revalidatePath("/change-requests");
  return {};
}

export async function bulkUpdateChangeRequests(
  ids: string[],
  patch: { status_id?: string; assigned_to?: string | null; priority_id?: string },
): Promise<{ error?: string; count?: number }> {
  const { supabase, userId } = await currentUser();
  if (!ids.length) return { error: "No rows selected" };
  const clean: CrUpdate = { updated_by: userId };
  if (patch.status_id) clean.status_id = patch.status_id;
  if (patch.priority_id) clean.priority_id = patch.priority_id;
  if (patch.assigned_to !== undefined) clean.assigned_to = patch.assigned_to || null;
  const { error, count } = await supabase
    .from("change_requests")
    .update(clean, { count: "exact" })
    .in("id", ids);
  if (error) return { error: error.message };
  revalidatePath("/change-requests");
  return { count: count ?? ids.length };
}

export async function softDeleteChangeRequest(id: string): Promise<{ error?: string }> {
  const { supabase, userId } = await currentUser();
  const { error } = await supabase
    .from("change_requests")
    .update({ deleted_at: new Date().toISOString(), updated_by: userId })
    .eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/change-requests");
  redirect("/change-requests");
}

export async function addComment(
  crId: string,
  commentType: Database["public"]["Enums"]["comment_type"],
  body: string,
): Promise<{ error?: string }> {
  const { supabase, userId } = await currentUser();
  if (!body.trim()) return { error: "Comment is empty" };
  const { error } = await supabase
    .from("cr_comments")
    .insert({ cr_id: crId, comment_type: commentType, body, created_by: userId });
  if (error) return { error: error.message };
  revalidatePath(`/change-requests/${crId}`);
  return {};
}

export async function addDevUpdate(
  crId: string,
  fields: {
    current_status?: string;
    work_completed?: string;
    next_action?: string;
    effort_minutes?: number | null;
    blocker?: string;
    revised_eta?: string | null;
    comment?: string;
  },
): Promise<{ error?: string }> {
  const { supabase, userId } = await currentUser();
  const { error } = await supabase
    .from("cr_updates")
    .insert(clean({ ...fields, cr_id: crId, created_by: userId }));
  if (error) return { error: error.message };
  revalidatePath(`/change-requests/${crId}`);
  return {};
}

export async function addEffort(
  crId: string,
  minutes: number,
  workDate: string,
  notes?: string,
): Promise<{ error?: string }> {
  const { supabase, userId } = await currentUser();
  const { error } = await supabase.from("effort_logs").insert({
    cr_id: crId,
    user_id: userId,
    minutes,
    work_date: workDate,
    notes: notes || null,
    created_by: userId,
  });
  if (error) return { error: error.message };
  revalidatePath(`/change-requests/${crId}`);
  return {};
}

export async function addTestingRecord(
  crId: string,
  fields: Omit<Database["public"]["Tables"]["cr_testing"]["Insert"], "cr_id">,
): Promise<{ error?: string }> {
  const { supabase } = await currentUser();
  const { error } = await supabase
    .from("cr_testing")
    .insert(clean({ ...fields, cr_id: crId }));
  if (error) return { error: error.message };
  revalidatePath(`/change-requests/${crId}`);
  return {};
}

export async function addApprovalRecord(
  crId: string,
  fields: Omit<Database["public"]["Tables"]["cr_approvals"]["Insert"], "cr_id">,
): Promise<{ error?: string }> {
  const { supabase, userId } = await currentUser();
  const { error } = await supabase
    .from("cr_approvals")
    .insert(clean({ ...fields, cr_id: crId, requested_by: fields.requested_by ?? userId }));
  if (error) return { error: error.message };
  revalidatePath(`/change-requests/${crId}`);
  return {};
}

export async function addBillingRecord(
  crId: string,
  fields: Omit<Database["public"]["Tables"]["cr_billing"]["Insert"], "cr_id">,
): Promise<{ error?: string }> {
  const { supabase } = await currentUser();
  const { error } = await supabase
    .from("cr_billing")
    .insert(clean({ ...fields, cr_id: crId }));
  if (error) return { error: error.message };
  revalidatePath(`/change-requests/${crId}`);
  return {};
}

export async function addAttachment(
  crId: string,
  fields: {
    storage_path: string;
    file_name: string;
    document_type: Database["public"]["Enums"]["attachment_document_type"];
    mime_type?: string | null;
    size_bytes?: number | null;
  },
): Promise<{ error?: string }> {
  const { supabase, userId } = await currentUser();
  const { error } = await supabase
    .from("cr_attachments")
    .insert({ ...fields, cr_id: crId, uploaded_by: userId });
  if (error) return { error: error.message };
  revalidatePath(`/change-requests/${crId}`);
  return {};
}

export async function addRelationship(
  crId: string,
  relatedCrId: string,
  relationshipType: Database["public"]["Enums"]["relationship_type"],
): Promise<{ error?: string }> {
  const { supabase, userId } = await currentUser();
  const { error } = await supabase.from("cr_relationships").insert({
    cr_id: crId,
    related_cr_id: relatedCrId,
    relationship_type: relationshipType,
    created_by: userId,
  });
  if (error) return { error: error.message };
  revalidatePath(`/change-requests/${crId}`);
  return {};
}
