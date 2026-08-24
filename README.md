# CR Tracker — Change Request Tracking Application

A centralized Change Request (CR) control center that replaces project-wise Excel
trackers with a structured, searchable, auditable, analytics-driven system.

Built on **Next.js 16 (App Router, TypeScript, Tailwind CSS v4)** with **Supabase**
(PostgreSQL, Auth, Row Level Security, Storage) as the system of record.

---

## Features (Phase 1 MVP)

- **Auth** — email/password login, password reset, protected routes (Supabase Auth).
- **Role-based + project-based access** enforced entirely in the database via RLS.
- **Dashboard** — 12 KPIs, status/priority distribution, raised-vs-completed trend,
  owner workload, recently updated CRs — all with client/project filters and drill-down.
- **Change Requests** — full CRUD, rich list with search / filters / saved views /
  pagination, and a tabbed detail page (Overview, Development, Testing, Approvals,
  Comments, Billing, Attachments, Related, Activity).
- **Auto-generated CR numbers** (`CR-MO-00001`), CR health, age & cycle-time metrics,
  overdue / stale detection.
- **Excel / CSV import** — upload → auto-detect columns → map → validate → import,
  with duplicate detection and per-row error reporting.
- **Excel export** of any filtered view.
- **Immutable audit trail** driven by database triggers.
- **In-app notifications** with realtime updates.
- **Admin** — user role management and configurable master data.

---

## Tech Stack

| Layer      | Choice                                                        |
| ---------- | ------------------------------------------------------------ |
| Frontend   | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4 |
| Charts     | Recharts                                                     |
| Backend    | Supabase (PostgreSQL 15, Auth, RLS, Storage, RPC)            |
| Excel/CSV  | ExcelJS (server-side parsing & generation)                  |
| Icons      | lucide-react                                                 |

---

## Project Structure

```
supabase/
  migrations/          # Ordered SQL migrations (source of truth for the schema)
  seed.sql             # Development seed data (users, masters, sample CRs)
src/
  app/
    (auth)/            # login, forgot-password, reset-password
    (app)/             # authenticated app shell + all feature pages
    api/               # export + import route handlers (Node runtime)
  components/          # UI primitives, app shell, CR table/form/detail, charts
  lib/
    supabase/          # browser + server clients, session proxy
    auth.ts            # server auth guards (requireUser / requireAdmin)
    roles.ts           # client-safe role constants
    data.ts            # master-data fetch helper
    cr-query.ts        # shared CR filter parsing/application
    database.types.ts  # generated Supabase types
  proxy.ts             # Next 16 proxy (session refresh + route protection)
```

---

## Prerequisites

- Node.js 20+ and npm
- A Supabase project (this repo is already wired to one via `.mcp.json`)

---

## Environment Variables

Copy `.env.example` to `.env.local` and fill in your Supabase values:

```bash
cp .env.example .env.local
```

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_publishable_or_anon_key
# Optional, server-only. Never expose with NEXT_PUBLIC_.
# SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

Find these under **Project Settings → API** in the Supabase dashboard. Only the
public anon/publishable key is used by the app — all access is gated by RLS.

---

## Database Setup

The schema is defined by ordered migrations in `supabase/migrations/`. They were
applied to the connected project via the Supabase MCP. To reproduce on a fresh
project you can either use the Supabase CLI or paste each migration into the SQL editor.

**Using the Supabase CLI:**

```bash
supabase link --project-ref YOUR_PROJECT_REF
supabase db push          # applies supabase/migrations in order
```

**Seed development data** (demo users, master data, sample CRs):

```bash
# via CLI
supabase db execute --file supabase/seed.sql
# or paste supabase/seed.sql into the SQL editor
```

> The seed is idempotent and safe to re-run. It must **not** be run against production.

Migration groups:

| File | Contents |
| ---- | -------- |
| `0001_auth_and_profiles` | private authz schema, `app_role`, profiles, project_members, helpers |
| `0002_project_masters`   | clients, projects, hierarchy, configurable status lookups |
| `0003_change_requests`   | core CR table, CR-number generator |
| `0004_comments_and_updates` | dev updates, comments, relationships, effort logs |
| `0005_approvals_testing_billing` | workflow tables, attachments, validation |
| `0006_import_system`     | data sources, import batches/rows, mapping templates |
| `0007_audit_and_notifications` | immutable audit log + triggers, notifications |
| `0008_rls_policies`      | RLS on every table (project/role/ownership scoped) |
| `0009_indexes_and_views` | indexes, `cr_enriched` view, dashboard/analytics RPCs |
| `0010_storage`           | private buckets + project-scoped object policies |

---

## Running Locally

```bash
npm install
npm run dev     # http://localhost:3000
```

Build for production:

```bash
npm run build
npm start
```

### Demo Accounts

All seeded users share the password **`Password123!`**:

| Email | Role |
| ----- | ---- |
| admin@crtrack.dev   | Admin |
| pm@crtrack.dev      | Project Manager |
| lead@crtrack.dev    | Team Lead |
| dev@crtrack.dev     | Developer |
| qa@crtrack.dev      | QA / Tester |
| finance@crtrack.dev | Finance |
| mgmt@crtrack.dev    | Management (read-only dashboards) |

---

## Security Model

- **RLS everywhere.** Every table in `public` has RLS enabled. Authorization is
  computed by `SECURITY DEFINER` helpers in a non-exposed `private` schema
  (`is_admin`, `can_read_project`, `can_write_cr`, …), keeping policies fast and
  recursion-free.
- **Least privilege.** The browser only ever uses the public anon key. Admin/master
  writes and role changes are admin-only and additionally protected by a
  role-escalation guard trigger.
- **Storage** buckets are private; object access mirrors the related project's
  authorization via path-based policies.
- **Audit** rows are immutable (no user write policies) and written by DB triggers.
- Run `supabase db advisors` (or the MCP `get_advisors`) after schema changes.

---

## Deployment (Vercel)

1. Push this repo to GitHub.
2. Import into Vercel; set `NEXT_PUBLIC_SUPABASE_URL` and
   `NEXT_PUBLIC_SUPABASE_ANON_KEY` (and optionally `SUPABASE_SERVICE_ROLE_KEY`).
3. In Supabase **Auth → URL Configuration**, add your deployed URL to the redirect
   allow-list (needed for password-reset links).
4. Deploy. Migrations are applied to Supabase separately (see Database Setup).

---

## Roadmap

Phases 2–5 (workflow automation, advanced analytics, external Sheet/Teams/Slack
integrations, and AI assistance) are described in
`CR_Tracking_Application_Project_Plan_Supabase.md`.
