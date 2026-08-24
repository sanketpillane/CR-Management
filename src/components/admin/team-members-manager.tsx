"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, UserRound } from "lucide-react";
import { Combobox } from "@/components/ui/combobox";
import { useToast } from "@/components/ui/toast";
import { createTeamMember, updateTeamMember } from "@/app/(app)/admin/actions";

type Member = { id: string; name: string; email: string | null; user_id: string | null; is_active: boolean };
type Profile = { id: string; full_name: string; email: string };

export function TeamMembersManager({ members, profiles }: { members: Member[]; profiles: Profile[] }) {
  const router = useRouter();
  const toast = useToast();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [userId, setUserId] = useState("");
  const [busy, setBusy] = useState(false);

  const profileName = (id: string | null) => profiles.find((p) => p.id === id)?.full_name;

  async function add(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setBusy(true);
    const res = await createTeamMember(name.trim(), email, userId);
    setBusy(false);
    if (res.error) toast({ type: "error", message: res.error });
    else {
      toast({ message: "Team member added" });
      setName(""); setEmail(""); setUserId("");
      router.refresh();
    }
  }

  async function toggle(m: Member) {
    const res = await updateTeamMember(m.id, { is_active: !m.is_active });
    if (res.error) toast({ type: "error", message: res.error });
    else { toast({ message: m.is_active ? "Deactivated" : "Activated" }); router.refresh(); }
  }

  async function link(m: Member, uid: string) {
    const res = await updateTeamMember(m.id, { user_id: uid || null });
    if (res.error) toast({ type: "error", message: res.error });
    else { toast({ message: "Updated login link" }); router.refresh(); }
  }

  return (
    <div className="space-y-6">
      <section className="card p-4">
        <h3 className="mb-3 text-sm font-semibold text-slate-700 dark:text-slate-200">Add team member</h3>
        <form onSubmit={add} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <input className="input" placeholder="Name *" value={name} onChange={(e) => setName(e.target.value)} required />
          <input className="input" placeholder="Email (optional)" value={email} onChange={(e) => setEmail(e.target.value)} />
          <Combobox
            value={userId}
            onChange={setUserId}
            options={profiles.map((p) => ({ value: p.id, label: `${p.full_name} (${p.email})` }))}
            placeholder="Link login user (optional)"
            clearable
          />
          <button className="btn-primary" disabled={busy}><Plus className="h-4 w-4" /> Add member</button>
        </form>
        <p className="mt-2 text-xs text-slate-500">
          Members need not have a login. Optionally link a login user so their assigned CRs show under &quot;My CRs&quot;.
        </p>
      </section>

      <section className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px]">
            <thead className="border-b border-[var(--color-border)] bg-slate-50 dark:bg-slate-800/60">
              <tr>
                <th className="th">Member</th>
                <th className="th">Email</th>
                <th className="th">Linked login</th>
                <th className="th">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {members.length === 0 && (
                <tr><td className="td text-slate-400" colSpan={4}>No team members yet.</td></tr>
              )}
              {members.map((m) => (
                <tr key={m.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="td font-medium text-slate-800 dark:text-slate-100">
                    <span className="flex items-center gap-2"><UserRound className="h-4 w-4 text-slate-400" />{m.name}</span>
                  </td>
                  <td className="td text-slate-500">{m.email ?? "—"}</td>
                  <td className="td">
                    <Combobox
                      className="w-56"
                      value={m.user_id ?? ""}
                      onChange={(v) => link(m, v)}
                      options={profiles.map((p) => ({ value: p.id, label: p.full_name }))}
                      placeholder={profileName(m.user_id) ?? "Not linked"}
                      clearable
                    />
                  </td>
                  <td className="td">
                    <button
                      onClick={() => toggle(m)}
                      className={`badge ${m.is_active ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}
                    >
                      {m.is_active ? "Active" : "Inactive"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
