"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import clsx from "clsx";
import { Menu, X, Search, LogOut, GitPullRequestArrow } from "lucide-react";
import { NAV_ITEMS } from "@/lib/constants";
import { ROLE_LABELS, type Profile } from "@/lib/roles";
import { Avatar } from "@/components/ui/misc";
import { NotificationsBell } from "@/components/shell/notifications-bell";
import { ThemeToggle } from "@/components/shell/theme-toggle";
import { CommandPalette } from "@/components/shell/command-palette";
import { ToastProvider } from "@/components/ui/toast";
import { createClient } from "@/lib/supabase/client";

export function AppShell({
  profile,
  children,
}: {
  profile: Profile;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");

  const items = NAV_ITEMS.filter(
    (i) => !i.roles || i.roles.includes(profile.role),
  );

  async function signOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  function submitSearch(e: React.FormEvent) {
    e.preventDefault();
    router.push(`/change-requests?q=${encodeURIComponent(q)}`);
  }

  return (
    <ToastProvider>
    <div className="flex h-dvh overflow-hidden">
      <CommandPalette role={profile.role} />
      {/* Sidebar */}
      <aside
        className={clsx(
          "fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col border-r border-[var(--color-border)] bg-white transition-transform duration-200 ease-out md:static md:translate-x-0 dark:bg-slate-900",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-16 shrink-0 items-center gap-2 border-b border-[var(--color-border)] px-5">
          <GitPullRequestArrow className="h-6 w-6 text-indigo-600" />
          <span className="text-base font-semibold text-slate-900 dark:text-slate-100">CR Tracker</span>
        </div>
        <nav className="flex flex-1 flex-col gap-1 overflow-y-auto p-3">
          {items.map((item) => {
            const active =
              pathname === item.href || pathname.startsWith(item.href + "/");
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={clsx(
                  "group relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-150",
                  active
                    ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100",
                )}
              >
                {active && (
                  <span className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-indigo-600" />
                )}
                <Icon className={clsx("h-4.5 w-4.5 transition-transform duration-150 group-hover:scale-110", active && "text-indigo-600")} />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>

      {open && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/30 md:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Main column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="z-20 flex h-16 shrink-0 items-center gap-3 border-b border-[var(--color-border)] bg-white/90 px-4 backdrop-blur dark:bg-slate-900/80">
          <button
            className="btn-ghost md:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <form onSubmit={submitSearch} className="relative hidden max-w-md flex-1 sm:block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search CRs by number, title, source id…"
              className="input pl-9"
            />
          </form>

          <div className="ml-auto flex items-center gap-3">
            <ThemeToggle />
            <NotificationsBell userId={profile.id} />
            <div className="flex items-center gap-2">
              <Avatar name={profile.full_name} />
              <div className="hidden leading-tight sm:block">
                <div className="text-sm font-medium text-slate-800 dark:text-slate-100">{profile.full_name}</div>
                <div className="text-xs text-slate-500">{ROLE_LABELS[profile.role]}</div>
              </div>
            </div>
            <button onClick={signOut} className="btn-ghost" title="Sign out">
              <LogOut className="h-4.5 w-4.5" />
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          <div key={pathname} className="animate-in">
            {children}
          </div>
        </main>
      </div>
    </div>
    </ToastProvider>
  );
}
