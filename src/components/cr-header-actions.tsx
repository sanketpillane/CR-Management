"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Pencil, Trash2 } from "lucide-react";
import { Combobox } from "@/components/ui/combobox";
import { useToast } from "@/components/ui/toast";
import { updateChangeRequest, softDeleteChangeRequest } from "@/app/(app)/change-requests/actions";

export function CrHeaderActions({
  crId,
  statusId,
  statuses,
  canWrite,
  isAdmin,
}: {
  crId: string;
  statusId: string;
  statuses: { id: string; name: string }[];
  canWrite: boolean;
  isAdmin: boolean;
}) {
  const router = useRouter();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function changeStatus(id: string) {
    setBusy(true);
    setError(null);
    const res = await updateChangeRequest(crId, { status_id: id });
    setBusy(false);
    if (res?.error) { setError(res.error); toast({ type: "error", message: res.error }); }
    else { toast({ message: "Status updated" }); router.refresh(); }
  }

  async function remove() {
    if (!confirm("Soft-delete this CR? It will be hidden from lists but retained for audit.")) return;
    await softDeleteChangeRequest(crId);
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <div className="flex items-center gap-2">
        {canWrite && (
          <Combobox
            className="w-52"
            value={statusId}
            disabled={busy}
            onChange={(v) => changeStatus(v)}
            options={statuses.map((s) => ({ value: s.id, label: s.name }))}
          />
        )}
        {canWrite && (
          <Link href={`/change-requests/${crId}/edit`} className="btn-secondary">
            <Pencil className="h-4 w-4" /> Edit
          </Link>
        )}
        {isAdmin && (
          <button onClick={remove} className="btn-danger" title="Delete">
            <Trash2 className="h-4 w-4" />
          </button>
        )}
      </div>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
