# Change Request Tracking Application — Project Plan

## 1. Project Overview

Build a centralized **Change Request Tracking Application** to replace project-wise Excel trackers with a structured, searchable, auditable, and analytics-driven system.

The application should support multiple clients, projects, business verticals, teams, applications, and CR trackers while providing one common platform for:

- Change Request tracking
- Status updates
- Ownership
- Development progress
- Testing
- Approvals
- Billing
- Comments
- Attachments
- Reporting
- Dashboards
- Excel / Sheet imports
- Audit history

The application should be simple to operate and should not try to copy Excel directly. Excel/Sheets should act as data sources, while the application database becomes the main source of truth.

---

## 2. Core Product Goals

1. Maintain all Change Requests in one application.
2. Support multiple projects and business units.
3. Import data from multiple Excel/CSV/Sheet sources.
4. Standardize different project CR formats into one common structure.
5. Provide role-based access.
6. Track complete CR lifecycle.
7. Maintain historical updates instead of overwriting comments.
8. Provide management and project dashboards.
9. Track billable and non-billable CRs.
10. Identify overdue, stale, blocked, and approval-pending CRs.
11. Maintain complete audit history.
12. Allow filtered Excel export whenever required.


---

# 2A. Technology & Backend Direction

## Frontend

The frontend can be implemented using a modern web framework such as:

- Next.js
- TypeScript
- Component-based UI
- Responsive desktop-first interface

The frontend should consume Supabase directly where safe and use server-side/API logic where privileged operations are required.

---

## Backend Platform — Supabase

Use **Supabase as the primary backend platform**.

Supabase should provide:

- PostgreSQL database
- Authentication
- Row Level Security (RLS)
- Storage
- Realtime capability where useful
- Database functions / RPC
- Edge Functions where server-side logic is required
- Audit-friendly relational data model

The application database in Supabase becomes the **main source of truth** after data import.

Excel/CSV/Sheets are treated as input, synchronization, or reporting sources rather than the main operational database.

---

# 2B. Supabase MCP Usage

The project will be connected to Supabase through **MCP**.

The AI coding agent should assume that a valid Supabase MCP connection will be provided.

Use the connected Supabase MCP wherever possible for:

- Inspecting the current database schema
- Creating tables
- Creating or updating relationships
- Creating indexes
- Creating database enums or lookup structures
- Creating RLS policies
- Reviewing database metadata
- Creating migrations
- Running safe SQL changes
- Inspecting existing policies
- Validating schema changes
- Creating or updating database functions where appropriate
- Reviewing storage buckets and backend configuration

The agent should **not invent the current database state**.

Before changing the backend, inspect the existing Supabase project through MCP and make incremental changes.

Do not delete or destructively modify existing tables/data unless explicitly required.

---

# 2C. Supabase Backend Architecture

Use Supabase in the following logical structure:

```text
Next.js Application
        |
        |
        v
Supabase Auth
        |
        v
PostgreSQL Database
        |
        +---- Change Requests
        +---- Projects / Masters
        +---- Comments / Updates
        +---- Approvals
        +---- Testing
        +---- Billing
        +---- Effort Logs
        +---- Audit Logs
        +---- Import Records
        |
        +---- Storage
        |       |
        |       +---- CR Attachments
        |       +---- Import Files
        |       +---- Approval Evidence
        |       +---- Testing Evidence
        |
        +---- Edge Functions / RPC
                |
                +---- Import Processing
                +---- Notifications
                +---- Complex Validations
                +---- Scheduled / Background Logic
```

---

# 2D. Supabase Authentication

Use **Supabase Auth** for application login.

Initial authentication requirements:

- Email/password login
- Password reset
- Session management
- Logout
- Protected routes

Keep the authentication layer flexible enough for future SSO if required.

Application user information should be stored separately from the Supabase Auth user.

Suggested relationship:

```text
auth.users
    |
    v
profiles
```

The `profiles` table should contain application-level information such as:

- User ID
- Name
- Email
- Role
- Active / Inactive
- Team
- Reporting Manager
- Created Date
- Updated Date

Do not use authentication metadata as the main application authorization model.

---

# 2E. Role-Based Access Using RLS

Use **Row Level Security (RLS)** for backend authorization.

The frontend must not be trusted to enforce access by itself.

Suggested access model:

### Admin
Can manage all data.

### Delivery Lead
Can access projects assigned to their portfolio.

### Project Manager
Can access/manage assigned projects.

### Team Lead
Can access relevant team CRs.

### Business Analyst
Can create and update requirement-related CR data.

### Developer
Can access assigned CRs and update development-related data.

### QA / Tester
Can update testing-related records.

### Finance
Can access billing-related information.

### Management
Read-only dashboard/reporting access.

### Client
Future optional restricted access.

The agent should implement policies based on project membership, role, and ownership rather than only checking a role name.

---

# 2F. Project Membership Model

Do not directly hard-code project visibility into each page.

Create a membership model such as:

```text
project_members
```

Suggested fields:

- id
- project_id
- user_id
- project_role
- is_active
- created_at

This allows a single user to participate in multiple projects with different responsibilities.

Example:

```text
User A
  - MOFSL -> Delivery Lead
  - Sakthi -> Project Manager
```

---

# 2G. Recommended Core Supabase Tables

The AI agent should create a relational database structure similar to the following.

## Identity & Access

- `profiles`
- `roles` if roles are configurable
- `project_members`

## Master Data

- `clients`
- `projects`
- `groups`
- `business_verticals`
- `teams`
- `applications`
- `modules`
- `requirement_types`
- `priorities`
- `billing_phases`

## Change Request Core

- `change_requests`
- `cr_updates`
- `cr_comments`
- `cr_relationships`
- `effort_logs`

## Workflow

- `cr_approvals`
- `cr_testing`
- `cr_billing`

## Files

- `cr_attachments`

## Imports

- `data_sources`
- `import_batches`
- `import_rows`
- `column_mappings`

## System

- `notifications`
- `audit_logs`

The agent may adjust table names when needed, but the relational separation should be preserved.

Do not create one oversized `change_requests` table containing all comments, approvals, billing, and testing history.

---

# 2H. Change Request Table Direction

The main `change_requests` table should contain the current summary/state of a CR.

Suggested fields include:

- id
- cr_number
- source_item_id
- title
- description
- client_id
- project_id
- group_id
- business_vertical_id
- team_id
- application_id
- module_id
- requirement_type_id
- commercial_type
- priority
- status
- owner_id
- team_lead_id
- project_manager_id
- date_raised
- development_start_date
- eta
- completion_date
- estimated_effort_minutes
- actual_effort_minutes
- approval_status
- testing_status
- billing_status
- billing_phase_id
- source_id
- source_last_synced_at
- created_by
- updated_by
- created_at
- updated_at
- deleted_at

Use UUIDs as internal primary keys.

Keep human-readable CR numbers separately.

---

# 2I. Status Storage

Status values should be consistent and controlled.

For MVP, statuses can be implemented using:

- PostgreSQL enums, or
- controlled master tables

Prefer master tables if administrators may need to configure workflows later.

Keep these independently managed:

- CR Status
- Approval Status
- Testing Status
- Billing Status
- Priority

Do not combine them into one generic status field.

---

# 2J. Audit Logging

Maintain an immutable `audit_logs` table.

Track important changes such as:

- CR created
- CR updated
- Owner changed
- Status changed
- Priority changed
- ETA changed
- Approval updated
- Testing updated
- Billing updated
- Attachment uploaded
- CR reopened

Suggested audit fields:

- id
- entity_type
- entity_id
- action
- field_name
- old_value
- new_value
- changed_by
- changed_at
- metadata

Audit rows should not be editable by regular users.

Where practical, use database-level logic/triggers for critical audit records instead of relying only on frontend events.

---

# 2K. Supabase Storage

Use Supabase Storage for uploaded files.

Suggested buckets:

```text
cr-attachments
import-files
```

Files can be organized internally using paths such as:

```text
cr-attachments/{project_id}/{cr_id}/{file_name}
```

Possible attachment categories:

- Requirement
- FSD
- Screenshot
- Email
- Approval
- Testing Evidence
- UAT Evidence
- Deployment Evidence
- Billing Document
- Other

Storage access must follow the same project/user authorization rules as the related CR.

Do not expose files publicly by default.

---

# 2L. Import Architecture in Supabase

For Excel/CSV import, follow this flow:

```text
User Upload
    |
    v
Supabase Storage
    |
    v
Create Import Batch
    |
    v
Parse File
    |
    v
Column Mapping
    |
    v
Validation
    |
    +---- Valid Rows
    |
    +---- Invalid Rows
    |
    +---- Duplicate Rows
    |
    v
Confirmed Import
    |
    v
Change Requests + Related Masters
```

Track every import using an `import_batches` table.

Suggested import states:

- Uploaded
- Mapping Required
- Validating
- Ready
- Importing
- Completed
- Completed With Errors
- Failed

Keep import errors available for user review.

---

# 2M. Import Processing

Do not process large imports entirely in the browser.

Use one of the following as appropriate:

- Next.js server-side processing
- Supabase Edge Function
- controlled backend process

The frontend should:

1. Upload file.
2. Create import session.
3. Allow column mapping.
4. Show validation results.
5. Ask user to confirm import.
6. Trigger backend import.
7. Show import result.

Design imports to support thousands of rows without browser timeout.

---

# 2N. Database Validation

Important business validations should exist on the backend.

Examples:

- Completed CR requires completion date.
- Development In Progress requires owner.
- Billable CR requires billing status.
- Approved approval status requires approval details.
- Invalid project relationships should be rejected.
- User cannot assign CR to inaccessible project member.
- Duplicate source records should be handled safely.

Frontend validation should improve UX, but it should not be the only validation layer.

---

# 2O. Database Indexing

Create indexes for frequently filtered fields.

At minimum consider:

- project_id
- client_id
- owner_id
- status
- priority
- approval_status
- testing_status
- billing_status
- date_raised
- eta
- completion_date
- updated_at
- source_id
- source_item_id

Also create suitable compound indexes after observing common query patterns.

---

# 2P. Dashboard Queries

Dashboards should query Supabase efficiently.

Avoid loading all CR records into the frontend to calculate KPIs.

Prefer:

- Aggregation queries
- Database views
- RPC/database functions
- Server-side queries

Potential backend dashboard outputs:

- CR count by status
- CR count by priority
- Open vs completed
- Approval pending
- Billing pending
- Overdue CRs
- Stale CRs
- Raised vs completed by month
- Owner workload
- Application-wise distribution
- Project-wise distribution

---

# 2Q. Realtime Usage

Supabase Realtime can be used selectively.

Possible use cases:

- New comments
- CR status changes
- Assignment changes
- Notifications

Do not make every table realtime by default.

Use realtime only where it improves user experience.

---

# 2R. Edge Functions / Server Functions

Use Supabase Edge Functions or secure server-side functions for operations that should not be executed directly from the browser.

Possible use cases:

- Excel/CSV import processing
- Notification dispatch
- External Sheet synchronization
- Scheduled stale-CR checks
- Scheduled overdue checks
- Future email/Cliq/Teams integrations
- AI-related processing
- Privileged bulk operations

Keep simple CRUD operations in normal database queries where RLS is sufficient.

---

# 2S. Environment & Security Rules

Use environment variables for Supabase configuration.

Never expose:

- Supabase service role key
- private API credentials
- external integration secrets

The browser may use the Supabase public/anon key only with proper RLS.

Service-role operations must execute only in trusted server-side code.

---

# 2T. Supabase Migration Discipline

All structural backend changes should be reproducible.

The AI agent should:

1. Inspect schema through MCP.
2. Prepare migrations.
3. Apply migrations in small logical groups.
4. Verify tables and policies.
5. Avoid manual one-off production changes.
6. Keep migrations in the project repository.
7. Never destroy production data just to simplify development.

Suggested migration grouping:

```text
001_auth_and_profiles
002_project_masters
003_change_requests
004_comments_and_updates
005_approvals_testing_billing
006_import_system
007_audit_and_notifications
008_rls_policies
009_indexes_and_views
```

Exact naming may vary.

---

# 2U. Seed / Demo Data

Provide development seed data for:

- Sample users
- Sample client
- Sample projects
- Groups
- Business verticals
- Applications
- Modules
- CR statuses
- Priorities
- Example CR records

Seed data should be clearly separated from production data.

Do not insert demo records into production automatically.

---

# 2V. Supabase MCP Instructions for the AI Agent

When the Supabase MCP is available, the agent should follow this order:

1. Inspect the existing Supabase project.
2. Identify existing tables, policies, functions, and storage buckets.
3. Compare current state with this project plan.
4. Reuse valid existing structures where appropriate.
5. Create missing schema through migrations.
6. Create indexes.
7. Configure RLS.
8. Test access for each major role.
9. Create storage buckets/policies.
10. Create sample records in development.
11. Connect frontend pages to real Supabase data.
12. Verify CRUD and workflow operations end-to-end.

Do not create mocked backend APIs once Supabase MCP is connected unless mocks are specifically needed for isolated UI development.

---

# 2W. Backend Development Priority

Backend implementation should be done in this order:

### Step 1
Supabase Auth + `profiles`

### Step 2
Clients, projects, memberships, and master data

### Step 3
Core `change_requests`

### Step 4
Comments, updates, effort logs, and attachments

### Step 5
Approval, testing, and billing

### Step 6
Audit logging

### Step 7
Excel/CSV import framework

### Step 8
Dashboard queries

### Step 9
Notifications and optional realtime

### Step 10
External Sheet integrations and AI features


---

# 3. Main Application Modules

## 3.1 Dashboard

Create a management dashboard with key CR information.

Primary KPIs:

- Total CRs
- Open CRs
- Completed CRs
- Overdue CRs
- High/Critical Priority CRs
- Approval Pending
- Development In Progress
- Testing Pending
- Billing Pending
- Unassigned CRs
- Stale CRs
- CRs Completed This Month

Dashboard filters:

- Client
- Project
- Group
- Business Vertical
- Team
- Application
- Module
- Owner
- Status
- Priority
- Date Range

Charts should support drill-down into the underlying CR list.

---

## 3.2 Change Request Management

Provide a centralized CR list.

Each CR should have a unique application-generated CR ID.

Example:

`CR-MO-1A-00001`

Important fields:

- CR ID
- Source Item ID
- Title / Description
- Client
- Project
- Group
- Business Vertical
- Team
- Application
- Module
- Requirement Type
- Commercial Type
- Priority
- CR Status
- Owner
- Team Lead
- Project Manager
- Date Raised
- Development Start Date
- ETA
- Completion Date
- Estimated Effort
- Actual Effort
- Approval Status
- Testing Status
- Billing Status
- Billing Phase
- Source Sheet
- Last Updated Date
- Created By
- Updated By

---

## 3.3 CR Detail Page

Each CR should open into a detailed working page.

Suggested sections/tabs:

- Overview
- Timeline
- Development
- Testing
- Approvals
- Comments
- Billing
- Attachments
- Related CRs
- Activity History

Avoid presenting the CR as one large Excel-style horizontal row.

---

# 4. CR Lifecycle

Use a controlled lifecycle.

Suggested primary statuses:

1. New
2. Under Assessment
3. Approval Pending
4. Approved
5. Planned
6. Development In Progress
7. Internal Testing
8. Client Testing / UAT
9. Ready for Release
10. Completed

Additional statuses:

- On Hold
- Rejected
- Cancelled
- Reopened

Keep Approval Status, Testing Status, Billing Status, and CR Status separate.

---

# 5. Approval Management

Approval status should be independent of CR status.

Suggested statuses:

- Not Required
- Pending
- Approved
- Rejected
- Rework Required

Track:

- Approval Requested Date
- Requested From
- Requested By
- Approved By
- Approval Date
- Approval Comments
- Approval Evidence / Attachment

---

# 6. Development Tracking

Track development independently from the overall CR.

Allow developers to add updates containing:

- Current Status
- Work Completed
- Next Action
- Effort Logged
- Blocker
- Revised ETA
- Development Comment

Every update should be timestamped and retained historically.

Do not overwrite previous development updates.

---

# 7. Testing Module

Testing should track:

- Testing Status
- Tester
- Testing Start Date
- Testing Completion Date
- Test Comments
- Defects / Issues
- Retesting
- Test Evidence / Attachments

Suggested statuses:

- Not Started
- In Progress
- Failed
- Retesting
- Passed

---

# 8. Comment & Collaboration System

Replace large Excel comment columns with structured comments.

Comment types:

- Internal
- Client
- Development
- Testing
- Approval
- Billing
- General

Each comment should track:

- User
- Date/Time
- Comment Type
- Comment
- Attachments
- Mentions

Support `@mentions` if practical.

---

# 9. Billing Management

Every CR should have commercial information.

Commercial Type:

- Billable
- Non-Billable

Billing Status:

- Not Applicable
- Not Yet Billed
- Billing Pending
- Submitted for Billing
- Billed
- Payment Pending
- Paid

Suggested billing fields:

- Billable Hours
- Approved Hours
- Billing Phase
- Billing Amount
- Invoice Number
- Invoice Date
- Billing Comments

Billing fields can be kept optional for the first MVP if needed.

---

# 10. Multi-Excel / Sheet Data Sources

Create a dedicated **Data Sources** module.

The system should support importing CR records from:

- Excel
- CSV
- Google Sheets
- Zoho Sheet
- Microsoft Excel / SharePoint / OneDrive in a later phase

Each data source should store:

- Source Name
- Client
- Project
- File / Sheet
- Sheet Tab
- Mapping Template
- Last Import / Sync
- Number of Records
- Successful Records
- Failed Records
- Source Status

---

# 11. Column Mapping

Different project trackers may use different column names.

Create a reusable mapping process.

Example:

| Source Column | Application Field |
|---|---|
| Item Id | Source Item ID |
| Description | CR Description |
| Group | Group |
| Business Vertical | Business Vertical |
| Date Raised | Date Raised |
| Ownership | Owner |
| Status | CR Status |
| Priority | Priority |

Allow mapping templates to be saved per source/project.

---

# 12. Import Validation

Before importing data, validate:

- Duplicate CRs
- Missing mandatory fields
- Invalid dates
- Unknown owners
- Unknown projects
- Invalid statuses
- Invalid priorities
- Invalid applications/modules

Show an import summary before final import.

Example:

- Total Rows
- Valid Rows
- Invalid Rows
- Duplicate Rows
- Skipped Rows

---

# 13. Duplicate Handling

Do not use Excel `Item Id` as the main system ID.

Maintain:

- Internal Application CR ID
- External / Source Item ID
- Source File / Sheet ID

Duplicate detection can use a combination of:

- Client
- Project
- Source
- Source Item ID

Allow manual duplicate review where required.

---

# 14. Project & Master Data

Create master data instead of free-text values.

Suggested hierarchy:

Client  
→ Project / Program  
→ Group  
→ Business Vertical  
→ Team  
→ Application  
→ Module

Additional masters:

- Users
- Roles
- Requirement Types
- Priorities
- CR Statuses
- Billing Statuses
- Approval Statuses
- Testing Statuses
- Billing Phases

---

# 15. CR List Views

Users should be able to:

- Search
- Filter
- Sort
- Group
- Select columns
- Save views
- Export
- Bulk update
- Bulk assign

Default saved views:

- All CRs
- My Open CRs
- High Priority
- Overdue
- Approval Pending
- Development In Progress
- Testing Pending
- Billing Pending
- Stale CRs
- Completed This Month
- Unassigned CRs

---

# 16. Attachments

Allow attachments at CR level.

Possible document types:

- Requirement
- FSD
- Screenshot
- Email
- Approval
- Testing Evidence
- UAT Evidence
- Deployment Evidence
- Billing Document
- Other

Track:

- File Name
- Document Type
- Uploaded By
- Upload Date
- Version

---

# 17. Activity & Audit Trail

Maintain an automatic activity timeline.

Capture actions such as:

- CR created
- Owner changed
- Priority changed
- Status changed
- ETA changed
- Comment added
- Approval updated
- Billing updated
- Testing completed
- Attachment uploaded
- CR reopened

Every audit entry should contain:

- User
- Date/Time
- Action
- Previous Value
- New Value

Audit history should not be editable by normal users.

---

# 18. Related CRs

Support CR relationships:

- Parent CR
- Child CR
- Related CR
- Duplicate Of
- Blocked By
- Depends On

This should allow one change to be linked across different applications or modules.

---

# 19. Automatic Calculations

System-generated values should include:

### CR Age
`Current Date - Date Raised`

### Development Cycle Time
`Completion Date - Development Start Date`

### Total Cycle Time
`Completion Date - Date Raised`

### ETA Variance
`Completion Date - ETA`

Automatically classify CR health:

- On Track
- At Risk
- Overdue
- Severely Overdue

---

# 20. Stale CR Detection

Flag CRs that have not received an update for a configurable number of working days.

Example:

- No update for 3+ days
- No update for 7+ days
- No update for 15+ days

Display these on dashboards and CR lists.

---

# 21. Notifications

Support notifications for important events.

Examples:

- CR assigned
- Priority changed
- Approval requested
- Approval approved/rejected
- Development started
- ETA approaching
- ETA breached
- Testing failed
- CR completed
- Billing pending
- CR stale
- CR reopened

Initial version can use in-app notifications.

Email / Zoho Cliq / Teams / Slack integrations can be added later.

---

# 22. Workload & Delivery Analytics

Provide owner/team-level analytics.

Track:

- Open CRs
- High Priority CRs
- Development In Progress
- Testing Pending
- Overdue CRs
- Completed CRs
- Logged Effort

This is intended for workload balancing and delivery visibility, not employee scoring.

---

# 23. Reporting

Required reports:

- Open CR Report
- Completed CR Report
- Overdue CR Report
- CR Aging Report
- Approval Pending Report
- Billing Pending Report
- Owner Workload Report
- Application-wise CR Report
- Project-wise CR Report
- Priority-wise CR Report
- Monthly Raised vs Completed
- Effort Report
- Stale CR Report

Allow export to Excel/CSV.

---

# 24. Roles & Permissions

Suggested roles:

### Admin
Full application access.

### Delivery Lead
Portfolio-wide dashboard and project access.

### Project Manager
Manage assigned projects and CRs.

### Team Lead
Manage team CRs.

### Business Analyst
Create/manage requirements, comments, and client-related fields.

### Developer
Manage assigned development work and effort.

### QA / Tester
Manage testing.

### Finance
Manage billing.

### Management
Dashboard and reporting read-only access.

### Client
Optional restricted access in a future phase.

Implement role-based and project-based access.

---

# 25. Basic Business Rules

Examples:

- Completed CR should require Completion Date.
- Development In Progress should require Owner.
- Billable CR should require Billing Status.
- Approved status should require approval details.
- Testing Passed should require tester/test completion details.
- ETA breach should automatically flag CR as overdue.
- Closed/Completed CR should remain available in reporting.
- Reopened CR should retain previous completion history.
- Deleted CRs should preferably be soft-deleted.

---

# 26. Search

Provide global search across:

- CR ID
- Description
- Client
- Project
- Module
- Owner
- Comments

Search results should directly open the relevant CR.

---

# 27. Excel Export

Allow users to export:

- All CRs
- Current filtered view
- Project-specific view
- Billing report
- Approval report
- Custom report

Exported columns should follow the currently selected view where practical.

---

# 28. Suggested Future AI Features

Do not prioritize these in MVP.

Future AI capabilities:

- CR automatic categorization
- CR summary generation
- Risk identification
- Delay reason summarization
- Management update generation
- Duplicate CR suggestion
- Recommended priority
- Recommended owner/team
- Historical similar CR search
- Weekly project summary
- Billing risk detection
- Stale CR explanation

AI output should assist users and should not automatically make critical workflow decisions without user confirmation.

---

# 29. Suggested Navigation

```text
Dashboard

Change Requests
  - All CRs
  - My CRs
  - Pending Actions
  - Overdue
  - Stale CRs

Projects

Approvals

Billing

Workload

Reports

Data Sources
  - Connected Sources
  - Import History
  - Mapping Templates

Administration
  - Users
  - Roles
  - Masters
  - Settings
```

---

# 30. Suggested Delivery Phases

## Phase 1 — Core MVP

Build:

- Authentication
- Users and roles
- Client/project masters
- CR CRUD
- CR list
- CR detail
- Status management
- Excel/CSV import
- Column mapping
- Basic comments
- Basic attachments
- Dashboard
- Filters
- Export
- Audit history

The objective is to replace daily Excel CR tracking.

---

## Phase 2 — Workflow & Collaboration

Add:

- Approval workflow
- Development updates
- Testing workflow
- Detailed activity timeline
- Notifications
- Related CRs
- Saved views
- Bulk actions
- Stale CR detection

---

## Phase 3 — Billing & Advanced Analytics

Add:

- Billing module
- Effort analytics
- Aging analytics
- Project dashboards
- Application/module analysis
- Workload dashboard
- Advanced reporting
- Scheduled reports

---

## Phase 4 — External Integrations

Add optional integrations:

- Google Sheets
- Zoho Sheet
- OneDrive / Excel
- SharePoint
- Email
- Zoho Cliq
- Microsoft Teams
- Slack

---

## Phase 5 — AI Assistance

Add:

- AI CR summaries
- Risk alerts
- Categorization
- Management summaries
- Similar CR recommendations
- Intelligent reporting

---

# 31. High-Level Data Entities

The AI agent should design the database around entities similar to:

- User
- Role
- Client
- Project
- Group
- Business Vertical
- Team
- Application
- Module
- Change Request
- CR Update
- Comment
- Approval
- Testing Record
- Billing Record
- Effort Log
- Attachment
- CR Relationship
- Data Source
- Import Batch
- Column Mapping
- Notification
- Audit Log

Do not store all CR information in a single database table.

---

# 32. UX Expectations

The application should feel like a modern project/change management tool.

UX principles:

- Clean UI
- Minimal form clutter
- Fast filtering
- Easy inline status updates
- Strong dashboard visibility
- Responsive design
- Clear status badges
- Drill-down analytics
- Simple daily update workflow
- Avoid excessive popups
- Avoid unnecessary configuration screens
- Use pagination for large datasets
- Preserve filters when navigating back from a CR

---

# 33. Scalability Expectations

Design the application so that it can handle:

- Multiple clients
- Multiple projects
- Multiple data sources
- Thousands of CRs
- Multiple teams
- Historical records
- Large comment history
- Attachments
- Future integrations

Use proper pagination, indexing, normalized relationships, and audit logging.

---

# 34. AI Agent Development Instructions

The AI coding agent should follow these principles:

1. Build the application phase-wise.
2. Start with the MVP.
3. Use Supabase as the primary backend.
4. Use the provided Supabase MCP to inspect and modify the backend.
5. Inspect the existing Supabase schema before creating or changing database objects.
6. Do not over-engineer.
7. Use reusable frontend and backend components.
8. Keep master data configurable.
9. Avoid hard-coding project/client names.
10. Keep CR status workflow configurable where practical.
11. Keep source-column mapping configurable.
12. Maintain proper PostgreSQL relational database design.
13. Use UUIDs as internal record identifiers.
14. Maintain complete audit history.
15. Preserve imported source IDs.
16. Use soft delete for important business records where appropriate.
17. Implement validation on frontend and backend.
18. Use Supabase RLS for authorization.
19. Never rely only on frontend permission checks.
20. Never expose Supabase service-role credentials in client-side code.
21. Use Supabase Storage for CR and import attachments.
22. Keep dashboards query-efficient using database/server-side aggregation.
23. Use Edge Functions/server logic only where required.
24. Design for future Sheet/API integrations.
25. Keep the architecture modular so AI features can be added later.
26. Use migrations for schema changes.
27. Create proper indexes for common CR filters.
28. Add loading, empty, success, and error states.
29. Generate safe sample/demo data for development.
30. Include a README with Supabase setup, environment variables, local setup, migrations, and deployment instructions.

---

# 35. MVP Success Criteria

The MVP is considered successful when a user can:

1. Log in.
2. Create/select a project.
3. Import an existing CR Excel/CSV tracker.
4. Map columns.
5. Validate and import CR records.
6. View all CRs in one searchable list.
7. Open a CR and update its status/details.
8. Assign a CR to an owner.
9. Add comments and attachments.
10. View historical activity.
11. Filter CRs by project/status/owner/priority.
12. View dashboard metrics.
13. Identify overdue and stale CRs.
14. Export filtered CR data back to Excel/CSV.

---

# 36. Product Direction

The final product should evolve from:

**Excel CR Tracker**

into:

**Centralized Change Request Control Center**

with:

**Supabase as the centralized backend and system of record.**

The system should focus on:

**Visibility + Accountability + Workflow + Auditability + Analytics + Billing Control + Multi-Project Tracking**

while keeping everyday CR updates simple for project teams.

The backend should remain secure, relational, scalable, and ready for future integrations through Supabase, MCP, APIs, and AI services.
