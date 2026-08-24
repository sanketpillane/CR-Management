"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Bell } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { timeAgo } from "@/lib/format";

type Notif = {
  id: string;
  title: string;
  body: string | null;
  cr_id: string | null;
  is_read: boolean;
  created_at: string;
};

export function NotificationsBell({ userId }: { userId: string }) {
  const [items, setItems] = useState<Notif[]>([]);
  const [open, setOpen] = useState(false);

  const load = useCallback(async () => {
    const supabase = createClient();
    const { data } = await supabase
      .from("notifications")
      .select("id,title,body,cr_id,is_read,created_at")
      .order("created_at", { ascending: false })
      .limit(10);
    setItems(data ?? []);
  }, []);

  useEffect(() => {
    load();
    const supabase = createClient();
    const channel = supabase
      .channel("notif-" + userId)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "notifications", filter: `user_id=eq.${userId}` },
        () => load(),
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, load]);

  const unread = items.filter((i) => !i.is_read).length;

  async function markAllRead() {
    const supabase = createClient();
    await supabase.from("notifications").update({ is_read: true }).eq("is_read", false);
    load();
  }

  return (
    <div className="relative">
      <button
        className="btn-ghost relative"
        onClick={() => setOpen((v) => !v)}
        aria-label="Notifications"
      >
        <Bell className="h-5 w-5" />
        {unread > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-semibold text-white">
            {unread}
          </span>
        )}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-30" onClick={() => setOpen(false)} />
          <div className="absolute right-0 z-40 mt-2 w-80 card p-0">
            <div className="flex items-center justify-between border-b border-[var(--color-border)] px-3 py-2">
              <span className="text-sm font-semibold text-slate-700">Notifications</span>
              {unread > 0 && (
                <button onClick={markAllRead} className="text-xs link">
                  Mark all read
                </button>
              )}
            </div>
            <div className="max-h-96 overflow-y-auto">
              {items.length === 0 ? (
                <p className="px-3 py-6 text-center text-sm text-slate-500">No notifications</p>
              ) : (
                items.map((n) => {
                  const content = (
                    <div
                      className={`px-3 py-2.5 text-sm ${n.is_read ? "" : "bg-indigo-50/40"}`}
                    >
                      <p className="font-medium text-slate-800">{n.title}</p>
                      {n.body && <p className="text-slate-500">{n.body}</p>}
                      <p className="mt-0.5 text-xs text-slate-400">{timeAgo(n.created_at)}</p>
                    </div>
                  );
                  return n.cr_id ? (
                    <Link
                      key={n.id}
                      href={`/change-requests/${n.cr_id}`}
                      onClick={() => setOpen(false)}
                      className="block border-b border-[var(--color-border)] last:border-0 hover:bg-slate-50"
                    >
                      {content}
                    </Link>
                  ) : (
                    <div key={n.id} className="border-b border-[var(--color-border)] last:border-0">
                      {content}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
