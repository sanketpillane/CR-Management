# CR Management System

A centralized **Change Request (CR) management & tracking** platform that replaces
scattered, project-wise Excel trackers with a structured, searchable, auditable and
analytics-driven system.

Built with **Next.js 16 (App Router, TypeScript, Tailwind CSS v4)** and **Supabase**
(PostgreSQL, Auth, Row Level Security, Storage) as the single source of truth.

---

## ✨ Features

**Tracking & workflow**
- Full CR lifecycle with configurable statuses, priority, approval, testing & billing states
- Auto-generated per-project CR numbers (e.g. `CR-MO-00042`)
- Development updates, effort logs, structured comments, attachments, related CRs
- Tags, delivery/sign-off dates, risk & blocked flags, multi-module support
- Immutable, database-driven **audit trail** + in-app **notifications** (realtime)

**People & access**
- Email/password auth, password reset, protected routes
- **Role + project-based access** enforced entirely by Postgres **RLS**
- Admin-managed **Team Members** list for assignment (login optional; can link to a user)

**Insight & productivity**
- Dashboard: 14 KPIs + status/priority/trend charts + owner workload (filterable, drill-down)
- CR list: search, saved views, sortable & pickable columns, pagination, **bulk actions**
- **Command palette** (⌘/Ctrl-K) for instant CR search & navigation
- Excel/CSV **import wizard** (upload → map → validate → import) and filtered **Excel export**
- Toasts, skeleton loading states, **dark mode**, responsive layout, reduced-motion aware

---

## 🧱 Tech Stack

| Layer     | Technology                                                    |
| --------- | ------------------------------------------------------------- |
| Frontend  | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4 |
| Charts    | Recharts                                                      |
| Backend   | Supabase — PostgreSQL 15, Auth, RLS, Storage, RPC             |
| Excel/CSV | ExcelJS (server-side parse & generate)                        |
| Icons     | lucide-react                                                  |

---

## 📁 Project Structure

```
supabase/
  migrations/            # Ordered SQL migrations — source of truth for the schema
  seed.sql               # Development seed (admin user + baseline lookups)
src/
  app/
    (auth)/              # login, forgot-password, reset-password
    (app)/               # authenticated shell + all feature pages
      change-requests/   # list, detail (9 tabs), create, edit, server actions
      admin/             # users, team-members, master data
      api/               # import (parse/commit) + Excel export route handlers
  components/            # UI primitives, app shell, CR table/form/detail, charts
  lib/
    supabase/            # browser + server clients, session proxy
    auth.ts / roles.ts   # server auth guards + client-safe role helpers
    data.ts              # master-data fetch helper
    cr-query.ts          # shared CR filter parsing/application
    database.types.ts    # generated Supabase types
  proxy.ts               # Next 16 proxy — session refresh + route protection
```

---

## 🚀 Getting Started

### 1. Prerequisites
- Node.js 20+ and npm
- A Supabase project

### 2. Install
```bash
npm install
```

### 3. Environment
Copy the example and fill in your Supabase values:
```bash
cp .env.example .env.local
```
```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_publishable_or_anon_key
# Optional, server-only. Never prefix with NEXT_PUBLIC_.
# SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```
Values live under **Supabase → Project Settings → API**. The browser only ever uses the
public anon/publishable key; every access path is gated by RLS.

### 4. Database
Apply the ordered migrations in `supabase/migrations/` (via the Supabase CLI or SQL editor):
```bash
supabase link --project-ref YOUR_PROJECT_REF
supabase db push
```
Then load development seed data (admin account + baseline lookups):
```bash
supabase db execute --file supabase/seed.sql   # or paste into the SQL editor
```
> The seed is idempotent and must **not** be run against production.

### 5. Run
```bash
npm run dev      # http://localhost:3000
npm run build    # production build
npm start
```

**Default admin:** `admin@crtrack.dev` / `Password123!` (first-ever signup also becomes admin).

---

## 🗄️ Migrations

| File                         | Contents |
| ---------------------------- | -------- |
| `0001_auth_and_profiles`     | private authz schema, `app_role`, profiles, project_members, helpers |
| `0002_project_masters`       | clients, projects, hierarchy, configurable status lookups |
| `0003_change_requests`       | core CR table + CR-number generator |
| `0004_comments_and_updates`  | dev updates, comments, relationships, effort logs |
| `0005_approvals_testing_billing` | workflow tables, attachments, validation |
| `0006_import_system`         | data sources, import batches/rows, mapping templates |
| `0007_audit_and_notifications` | immutable audit log + triggers, notifications |
| `0008_rls_policies`          | RLS on every table (project/role/ownership scoped) |
| `0009_indexes_and_views`     | indexes, `cr_enriched` view, dashboard/analytics RPCs |
| `0010_storage`               | private buckets + project-scoped object policies |
| `0011_cr_enhancements`       | tags, delivery dates, risk/blocked, multi-module (`cr_modules`) |
| `0012_effort_kpi`            | total/estimated effort in the dashboard summary |
| `0013_team_members`          | team member list + `assigned_to` assignment model |

---

## 🔒 Security Model

- **RLS on every `public` table.** Authorization is computed by `SECURITY DEFINER`
  helpers in a non-exposed `private` schema (`is_admin`, `can_read_project`,
  `can_write_cr`, …) — fast and recursion-free.
- **Least privilege:** browser uses only the anon key; admin/master writes and role
  changes are admin-only and guarded against privilege escalation.
- **Private storage** buckets; object access mirrors the related project's authorization.
- **Immutable audit** rows written by triggers (no user write policies).
- Run `supabase db advisors` after schema changes.

---

## ☁️ Deployment (Vercel)

1. Push to GitHub and import into Vercel.
2. Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` (and optionally
   `SUPABASE_SERVICE_ROLE_KEY`).
3. In Supabase **Auth → URL Configuration**, add the deployed URL to the redirect
   allow-list (for password-reset links).
4. Deploy. Migrations are applied to Supabase separately (see above).

---

## 📜 License

Internal project — all rights reserved.
