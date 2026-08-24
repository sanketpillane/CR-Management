"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ROLE_LABELS } from "@/lib/roles";
import type { Database } from "@/lib/database.types";
import { updateProfileRole, setProfileActive } from "@/app/(app)/admin/actions";
import { Avatar } from "@/components/ui/misc";

type Role = Database["public"]["Enums"]["app_role"];
type P = { id: string; full_name: string; email: string; role: Role; is_active: boolean };

const ROLES = Object.keys(ROLE_LABELS) as Role[];

export function UsersTable({ profiles, currentUserId }: { profiles: P[]; currentUserId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);

  async function change(id: string, role: Role) {
    setBusy(id);
    await updateProfileRole(id, role);
    setBusy(null);
    router.refresh();
  }
  async function toggle(id: string, active: boolean) {
    setBusy(id);
    await setProfileActive(id, active);
    setBusy(null);
    router.refresh();
  }

  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px]">
          <thead className="border-b border-[var(--color-border)] bg-slate-50">
            <tr>
              <th className="th">User</th>
              <th className="th">Email</th>
              <th className="th">Role</th>
              <th className="th">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border)]">
            {profiles.map((p) => (
              <tr key={p.id} className="hover:bg-slate-50">
                <td className="td">
                  <div className="flex items-center gap-2">
                    <Avatar name={p.full_name} />
                    <span className="font-medium text-slate-800">{p.full_name}</span>
                    {p.id === currentUserId && <span className="badge bg-indigo-50 text-indigo-600">you</span>}
                  </div>
                </td>
                <td className="td text-slate-500">{p.email}</td>
                <td className="td">
                  <select
                    className="input max-w-48"
                    value={p.role}
                    disabled={busy === p.id}
                    onChange={(e) => change(p.id, e.target.value as Role)}
                  >
                    {ROLES.map((r) => (
                      <option key={r} value={r}>{ROLE_LABELS[r]}</option>
                    ))}
                  </select>
                </td>
                <td className="td">
                  <button
                    onClick={() => toggle(p.id, !p.is_active)}
                    disabled={busy === p.id}
                    className={`badge ${p.is_active ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}
                  >
                    {p.is_active ? "Active" : "Inactive"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
