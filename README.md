<h1 align="center">Dayflow</h1>
<p align="center">
  <img src="./docs/banner.png" alt="Dayflow banner" width="100%" />
</p>
<p align="center">
  <strong>A role-aware human resource management platform for focused employee operations and HR oversight.</strong>
</p>

<p align="center">
  <a href="#technology"><img src="https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=next.js&logoColor=white" alt="Next.js 16" /></a>
  <a href="#technology"><img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" /></a>
  <a href="#technology"><img src="https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" /></a>
  <a href="#technology"><img src="https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white" alt="Supabase" /></a>
</p>

<p align="center">
  <a href="#screens">Screens</a> &bull; <a href="#features">Features</a> &bull; <a href="#getting-started">Getting started</a> &bull; <a href="#project-structure">Project structure</a>
</p>

---

## Overview

Dayflow brings the everyday HR workflow into one polished workspace: attendance, leave, employee records, compensation details, and role-aware administration. Employees have a clear self-service experience, while HR teams gain the company-wide context and controls they need to keep work moving.

The application is built as a full-stack Next.js App Router application. Supabase provides authentication, PostgreSQL storage, and row-level access controls; Next.js Server Actions coordinate sensitive writes on the server.

## Architecture at a glance

```mermaid
flowchart TD
    Visitor[Employee or HR user] --> Auth[Authentication pages]
    Auth --> AuthActions[Auth server actions]
    AuthActions --> SupabaseAuth[Supabase Auth]

    Visitor --> Proxy[Next.js proxy and session refresh]
    Proxy --> RoleCheck{Authenticated role}
    RoleCheck -->|Employee| EmployeePortal[Employee portal]
    RoleCheck -->|HR| HRPortal[HR portal]

    subgraph Employee[Employee workspace]
        EmployeePortal --> EmployeeDashboard[Dashboard]
        EmployeePortal --> EmployeeAttendance[Attendance]
        EmployeePortal --> EmployeeLeave[Leave requests]
        EmployeePortal --> EmployeeProfile[Tabbed profile and salary]
    end

    subgraph HR[HR workspace]
        HRPortal --> HRDashboard[Workforce status dashboard]
        HRPortal --> HRAttendance[Company attendance]
        HRPortal --> HRLeave[Leave approvals]
        HRPortal --> HREmployees[Employee profiles]
    end

    EmployeeAttendance --> Actions[Server actions]
    EmployeeLeave --> Actions
    EmployeeProfile --> Actions
    HRAttendance --> Actions
    HRLeave --> Actions
    HREmployees --> Actions

    Actions --> Database[(Supabase PostgreSQL)]
    Actions --> Storage[Supabase Storage: avatars]
    Database --> RLS[Row Level Security]
```

Dayflow keeps the browser interface, protected server operations, and managed platform services clearly separated. The proxy restores the authenticated session before protected routes are served, while Server Actions validate the current user before creating attendance records, updating profiles, or processing leave decisions.

## Screens

The following product tour shows how Dayflow presents the right information and actions for each role. The shared top bar remains available throughout the application, providing contextual navigation, attendance controls, notifications, and quick access to the user profile.

| Screen | Primary user | Purpose |
| --- | --- | --- |
| Employee dashboard | Employee | Start daily work and reach common self-service actions quickly. |
| Leave management | Employee | Submit leave and follow every request through its approval lifecycle. |
| Professional profile | Employee / HR | Maintain work identity, role information, skills, and certifications. |
| Private profile | Employee / HR | Maintain the personal data needed for an accurate employee record. |
| Salary information | Employee / HR | Present compensation in a transparent annual and monthly CTC view. |
| Workforce dashboard | HR | Monitor the current work status of the whole organisation. |
| Leave request management | HR | Review, decide, and retain a clear record of time-off requests. |

### Employee workspace

#### Employee dashboard

<p align="center">
  <img src="./docs/emloyee-dashboard.png" alt="Employee dashboard with quick access to profile, attendance and leave management" width="88%" />
</p>

<p align="center"><em>Figure 1 — The employee dashboard brings together the most frequent self-service actions and daily updates.</em></p>

**Screen walkthrough.** The first screen an employee sees is intentionally action-oriented. The primary cards create short, obvious paths to the three tasks that recur throughout the workday: keeping a profile current, recording attendance, and requesting time away. The shared top bar complements these cards with navigation, account access, notifications, and the employee's current attendance state.

The activity area gives updates and reminders a stable home on the dashboard, reducing the chance that an employee misses a relevant HR message. This layout positions Dayflow as a working dashboard rather than a passive information page: the employee can identify the next task, complete it, and return to the same familiar starting point.

**Key details visible in the screen:**

- High-priority self-service actions are grouped before secondary information.
- The dark, high-contrast interface supports fast scanning during a busy workday.
- Recent activity provides context without competing with the employee's primary actions.

The employee dashboard is the starting point for everyday self-service. It groups the most common tasks—reviewing a profile, recording attendance, and requesting leave—into clear, high-visibility entry points. The activity area gives employees a simple place to review important reminders and recent updates without having to navigate across modules.

#### Leave management

<p align="center">
  <img src="./docs/employee-leave.png" alt="Employee leave management page with a request form and approval history" width="88%" />
</p>

<p align="center"><em>Figure 2 — The leave workspace combines request submission with a transparent approval history.</em></p>

**Screen walkthrough.** This page puts submission and visibility together. The left-side form guides an employee through selecting Paid, Sick, or Unpaid leave, choosing the requested dates, and adding an optional reason. The layout keeps the request concise while capturing the information HR needs to review it consistently.

The history table occupies the other side of the workspace so an employee can confirm what has already been submitted before creating a new request. Its status indicators make the approval lifecycle explicit: a request can be pending HR review, approved, or rejected. This avoids a separate email-based follow-up process and gives the employee a dependable source of truth.

**Key details visible in the screen:**

- A structured request form standardises the data received by HR.
- The history view preserves leave type, date range, and decision status together.
- Status badges distinguish in-progress requests from final outcomes at a glance.

This view combines request creation and history in a single workflow. An employee selects a leave category, specifies the requested dates, and may add a short reason. The adjacent history table keeps the decision process transparent by displaying every request and its current pending, approved, or rejected status.

#### Professional profile

<p align="center">
  <img src="./docs/employee-professional-info.png" alt="Employee professional profile tab with role, skills and certifications" width="88%" />
</p>

<p align="center"><em>Figure 3 — Professional information captures the employee's role, work context, skills, and credentials.</em></p>

**Screen walkthrough.** The Professional tab is the employee's work identity in Dayflow. It groups the details a manager or HR team member needs to understand someone's place in the organisation: job profile, department, manager, location, work summary, skills, and certifications. The arrangement prevents these operational details from being buried among private profile fields.

Skills and certifications are managed as lists rather than a single free-form paragraph. This gives authorised users a practical way to add current capabilities and remove outdated entries. The job-profile control connects an approved role to the correct department and salary framework; after a non-HR employee establishes their job profile, the selection is locked to preserve the integrity of that record.

**Key details visible in the screen:**

- Job and organisation details appear alongside capability information.
- Skills and certifications can evolve as the employee gains experience.
- Role selection creates a controlled, consistent foundation for downstream HR data.

The Professional tab is the employee's work identity in Dayflow. It brings together job title, department, manager, location, professional summary, skills, and certifications. Authorised users can maintain these details directly, including adding or removing skills and credentials. The job-profile selection also establishes the linked department and compensation framework for an employee.

#### Private profile

<p align="center">
  <img src="./docs/employee-private-info.png" alt="Employee private profile tab for personal contact and identity information" width="88%" />
</p>

<p align="center"><em>Figure 4 — Private information keeps personal contact and identity records separate from work data.</em></p>

**Screen walkthrough.** The Private tab gives personal data a dedicated location inside the same profile experience. Contact information, address details, date of birth, nationality, and related identity fields can be reviewed or maintained without mixing them with work-specific information. This separation makes the profile easier to navigate and supports cleaner HR record management.

The profile header carries the employee's avatar, name, and role context across the tabs. Avatar upload is backed by Supabase Storage, improving recognition in people-focused areas of the product such as the HR workforce dashboard. The result is a more human directory while preserving a structured source of employee data.

**Key details visible in the screen:**

- Private records are separated from professional details without creating another application area.
- Personal fields are grouped in a predictable form layout for easy maintenance.
- The avatar creates a recognisable visual identity across employee and HR views.

The Private tab separates personal information from professional records, making the profile easier to navigate and safer to administer. It provides an organised home for contact details, address information, date of birth, nationality, and other individual records. The avatar control at the top of the profile supports a more recognisable, human directory experience.

#### Salary information and CTC breakdown

<p align="center">
  <img src="./docs/employee-salary-info.png" alt="Employee salary tab with annual CTC and monthly compensation breakdown" width="88%" />
</p>

<p align="center"><em>Figure 5 — The salary view explains annual CTC through a clear monthly compensation breakdown.</em></p>

**Screen walkthrough.** This screen translates an annual CTC into an employee-friendly compensation view. Annual and monthly values are presented together with a structured breakdown, allowing an employee to understand how the overall package is composed instead of having to interpret a single headline number.

The screen also demonstrates Dayflow's role-aware data controls. Employees can review their own compensation but cannot modify controlled salary data; HR retains the authority to manage employee compensation. HR accounts are given a fixed HR job title, Human Resources department, and ₹12,00,000 annual CTC, ensuring that their baseline records are consistent from sign-up.

**Key details visible in the screen:**

- Annual CTC and monthly figures are displayed together for clarity.
- The breakdown provides context around the total compensation package.
- Sensitive salary fields remain governed by role-based permissions.

The Salary tab turns a single annual CTC value into an understandable compensation view. It presents annual and monthly figures together with the applicable breakdown, helping employees understand how their package is structured. Salary editing remains an HR-only responsibility, so employees can review their information without being able to alter controlled compensation data.

### HR workspace

#### Workforce dashboard

<p align="center">
  <img src="./docs/hr-dashboard.png" alt="HR workforce dashboard with employee cards and work-status indicators" width="88%" />
</p>

<p align="center"><em>Figure 6 — The HR workforce dashboard makes daily employee availability easy to scan and act on.</em></p>

**Screen walkthrough.** The HR dashboard turns daily workforce information into a people-first visual overview. Each employee card combines the person's avatar, name, job title, department, and work status so HR can understand who is available before drilling into detailed records. This is more actionable than a raw attendance export when decisions need to be made quickly.

The status treatment is designed for fast scanning. HR can distinguish present employees, people on approved leave, and absent employees without opening each profile. Search and direct profile access support the next step, making this dashboard both an operational morning view and a practical entry point for employee administration.

**Key details visible in the screen:**

- Employee cards bring identity, job context, and availability into one compact unit.
- Colour-coded states make the current staffing picture immediately readable.
- Search and profile navigation support rapid follow-up from the overview.

The HR dashboard provides a practical, people-first overview of the workforce. Each employee card surfaces the person's avatar, name, job title, department, and current daily status. Colour-coded states make it easy to distinguish who is present, on approved leave, or absent, while search and direct profile access support quick follow-up when HR needs more detail.

#### Leave request management

<p align="center">
  <img src="./docs/hr-leave-management.png" alt="HR leave request management table with approve and reject controls" width="88%" />
</p>

<p align="center"><em>Figure 7 — The HR leave queue places review context and approval controls in one operational view.</em></p>

**Screen walkthrough.** The HR leave workspace centralises the complete review queue. Each row gives the reviewer the employee identity, leave type, date range, reason, and current status needed to make an informed decision in one place. HR does not need to cross-reference a separate inbox or manually piece together the request context.

Pending requests expose clear Approve and Reject controls at the point of review. After a decision, the request remains in the table as a durable record rather than disappearing from the process. The new status is reflected back in the employee's leave history and notification experience, closing the loop between the HR decision and the employee who requested it.

**Key details visible in the screen:**

- The full leave queue is managed in a single structured workspace.
- Decision controls are available only for pending requests, preventing ambiguous repeat actions.
- Processed requests remain visible as an audit-friendly history of leave decisions.

The HR leave workspace centralises every submitted request for faster, more consistent decisions. The table shows the requesting employee, leave category, duration, reason, and current state in one place. Pending items expose clear Approve and Reject controls; processed requests remain visible as an audit-friendly record of the decision.

## Features

### Two focused portals

- **Employee portal** for personal attendance, leave requests, profile management, and compensation details.
- **HR portal** for a searchable employee status grid, attendance visibility, profile administration, and leave approvals.
- Protected, role-aware routes redirect users to the workspace appropriate to their account.

### Attendance at a glance

- One-click check-in and check-out from the persistent top bar.
- Live daily state in the systray: ready to check in, currently checked in, or shift completed.
- Employee attendance history with work-hour and overtime calculations.
- HR attendance dashboard for organization-wide daily activity.

### Profiles built for real employee data

- Avatar upload backed by Supabase Storage.
- Tabbed **Professional**, **Private**, and **Salary** views.
- Editable skills and certifications for authorised users.
- Employee job-profile selection from a defined technical-role catalogue. The first selection sets the linked department and salary; it is then locked for the employee.
- HR accounts retain a fixed **HR** profile, **Human Resources** department, and ₹12,00,000 annual CTC.
- Salary tab with a transparent CTC breakdown and monthly figures.

### Leave workflow

- Employees can submit Paid, Sick, or Unpaid leave requests with dates and an optional reason.
- Request history exposes the current approval state.
- HR can review every request and approve or reject pending applications.
- Leave decisions appear in the notification tray for the affected employee.

### Operational clarity

- HR employee grid shows each person’s title, department, avatar, and current work status: present, on leave, or absent.
- Central notification tray surfaces employee check-ins, check-outs, and leave activity.
- Responsive dark interface built from reusable shadcn/ui primitives.

## Access and security

Dayflow layers access controls across the application and database boundary:

- Supabase Auth manages sign-in and HTTP-only session cookies.
- The `proxy.ts` request boundary refreshes sessions and protects authenticated routes.
- Server Actions validate the authenticated user before creating attendance, updating profiles, or processing leave requests.
- HR registration requires the server-only `ADMIN_SECRET` environment variable.
- Supabase Row Level Security should be enabled and configured on application tables for production use.

## Technology

| Area | Technology |
| --- | --- |
| Application framework | Next.js 16 with App Router and Turbopack |
| Language | TypeScript |
| UI | React 19, Tailwind CSS v4, shadcn/ui, Lucide |
| Server operations | Next.js Server Actions |
| Authentication and data | Supabase Auth, PostgreSQL, Row Level Security |
| File storage | Supabase Storage (avatars) |
| Deployment | Vercel |

## Getting started

### Prerequisites

- Node.js 20 or later
- npm
- A Supabase project with the application database, authentication, and an `avatars` storage bucket configured

### Install and run

```bash
git clone https://github.com/ritam-05/dayflow-hrms.git
cd dayflow-hrms
npm install
```

Create `.env.local` in the project root:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
ADMIN_SECRET=use_a_strong_private_value
```

Start the development server:

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000). Unauthenticated visitors are directed to the login page.

### Useful commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run lint` | Run ESLint |
| `npm run build` | Create a production build |
| `npm run start` | Run the production build locally |

## Production deployment

Dayflow is ready to deploy on Vercel.

1. Push the repository to GitHub.
2. Import the repository into Vercel.
3. Add `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `ADMIN_SECRET` in the Vercel project environment settings.
4. Deploy.

Use a unique, strong value for `ADMIN_SECRET`. Keep it server-side and never commit `.env.local` or production credentials.

## Project structure

```text
dayflow/
├── app/
│   ├── (auth)/                 # Login and signup routes
│   ├── actions/hrms.ts         # Attendance and profile server actions
│   ├── admin/                  # HR dashboard and management routes
│   ├── auth/actions.ts         # Authentication server actions
│   ├── employee/               # Employee self-service routes
│   ├── globals.css             # Global styles
│   ├── layout.tsx              # Root application layout
│   └── page.tsx                # Entry route
├── components/
│   ├── employees/              # HR employee status grid
│   ├── layout/                 # Shared top bar and navigation shell
│   ├── profile/                # Tabbed employee profile experience
│   └── ui/                     # Reusable shadcn/ui components
├── docs/                       # README banner and product screenshots
├── lib/
│   ├── salary-utils.ts         # Roles and CTC calculations
│   └── supabase/               # Browser, server, and middleware clients
├── public/                     # Static public assets
├── proxy.ts                    # Session refresh and route protection
└── package.json
```

<p align="center">
  Built to make every workday more aligned.
</p>
