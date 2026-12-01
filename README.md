# GrowthFlow AI – End-to-End B2B Demand Generation & Marketing Automation Platform

> **Independent Portfolio Project Disclosure:** GrowthFlow AI is an independent B2B SaaS demand generation portfolio prototype inspired by Salescode.ai's Growth Marketing business. It demonstrates a hypothetical go-to-market campaign for an **AI Sales Agent for FMCG/CPG businesses**. It is **not** an official Salescode.ai website or product, and seeded/simulated campaign metrics do **not** represent achieved historical results.

---

## Live Deployment & Repository

- **Production URL (Vercel):** https://growthflow-demand-generation.vercel.app
  *(Note: Vercel Deployment Protection / Vercel Authentication is enabled on the project team `jainyadul-2706s-projects`.)*
- **GitHub Repository:** Not yet pushed — `gh` CLI is not installed/authenticated in this environment, and `https://github.com/Yadul12/growthflow-demand-generation.git` does not exist yet. Local Git branch `main` is initialized and committed with all source code, migrations, and n8n workflows.

To publish the public GitHub repository from your machine:

```bash
# Option 1: Using GitHub CLI (after installing & authenticating `gh auth login`)
gh repo create growthflow-demand-generation --public --source=. --remote=origin --push

# Option 2: After creating an empty public repo named `growthflow-demand-generation` on GitHub
git remote add origin https://github.com/Yadul12/growthflow-demand-generation.git
git push -u origin main
```

---

## Architecture & Tech Stack

- **Framework:** Next.js 15 App Router + TypeScript + React 19
- **Styling & UI:** Tailwind CSS + custom shadcn-style UI primitives (`src/components/ui`)
- **Charts & Visualizations:** Recharts (Channel Performance, Lead Source Donut, Budget Allocation, Funnel Analytics)
- **Database & Auth:** Supabase PostgreSQL (`supabase/migrations/001_initial_schema.sql`) & Supabase Auth with complete Demo Mode fallback (seeded `.example` dataset + browser local persistence)
- **Workflow Automation:** Exportable **n8n** workflow JSON blueprints (`n8n/workflows/*.json`) + live webhook dispatch or transparent Simulation Mode
- **AI Integration:** OpenAI / Gemini API support with automatic deterministic 7-factor rule-based fallback (zero fabricated company data)
- **Email Delivery:** Resend email abstraction with mandatory opt-in consent checks and Preview/Test mode
- **Reporting & Testing:** CSV export endpoints, jsPDF + jspdf-autotable executive PDF generator, Vitest unit tests

---

## 12 Implemented Modules

1. **Executive Growth Dashboard (`/`)**: Live-calculated KPIs (Visitors, Leads, MQLs, SQLs, Opportunities, Customers, Expenditure, CPL, CAC, MQL-to-SQL %, Attributed Pipeline, Campaign ROI), Channel Performance bar chart, Campaign-wise Funnel table, Lead Source Breakdown, Recent Leads, and Workflow Execution Status.
2. **Product Launch Workspace (`/gtm`)**: Full B2B GTM strategy for an FMCG/CPG AI Sales Agent including Positioning, ICP, 5 distinct Buyer Personas (`Chief Sales Officer`, `VP Sales`, `Head of Distribution`, `Commercial Director`, `CIO / CTO`), pain points, value proposition pillars (tagged `Public Basis` / `Hypothesis` / `Illustrative`), channel strategy, budget allocation, and 12-week launch timeline.
3. **Landing Page Builder & Live Landing Page (`/landing-builder` & `/landing`)**: Responsive enterprise SaaS landing page with 9 sections (Hero, Product Overview, Challenges, Capabilities, Interactive AI Sales Agent Conversation Demo, Illustrative Benefits, Use Cases, FAQs, and Live Validated Demo Request Form), Variant A/B experimentation (`?variant=variant_a` / `variant_b`), editable headlines/CTAs/SEO metadata, and Desktop/Tablet/Mobile preview.
4. **Lead Capture Engine (`/leads`)**: Multi-channel capture via Landing Page, Demo Request Form, Webinar Registration, Bulk CSV Import (with downloadable sample CSV and duplicate report), UTM Campaign Link Builder, and External Webhook endpoint (`POST /api/webhooks/lead-capture`).
5. **AI Lead Enrichment & Qualification (`/qualification`)**: 7-factor ICP scoring engine (`0–100`), MQL/SQL eligibility, transparent reasoning from supplied fields only, recommended next action, suggested sales approach, editable factor weights, and deterministic fallback.
6. **CRM & Sales Handoff (`/crm`)**: Interactive Kanban & Table pipeline across all 9 stages (`New Lead` → `Enriched` → `Marketing Qualified` → `Sales Qualified` → `Discovery Scheduled` → `Demo Scheduled` → `Opportunity` → `Won` / `Lost`), owner assignment, deal value, follow-up dates, notes, activity log, qualification history, and one-click Automated Sales Handoff.
7. **n8n Automation Engine (`/automations`)**: Visual workflow inspector, JSON viewer, `.json` download, test trigger runner, and execution log for:
   - `workflow-a-lead-capture.json` (Workflow A: New Lead Capture)
   - `workflow-b-lead-qualification.json` (Workflow B: Lead Qualification)
   - `workflow-c-nurture-automation.json` (Workflow C: Nurture Automation)
   - `workflow-d-sales-handoff.json` (Workflow D: Sales Handoff)
8. **AI Marketing Content Studio (`/content-studio`)**: Generates editable variations across 9 B2B formats (LinkedIn posts, product announcements, cold emails, nurture sequences, webinar invites, ad copy, landing copy, case-study outlines, sales collateral) with persona, tone, and objective controls.
9. **Campaign Management (`/campaigns`)**: Campaign CRUD across LinkedIn, Email, Search, SEO, Webinars, and Events with budget utilization, ownership, status controls, and content calendar. Explicitly discloses that external ad-platform APIs are not connected unless authenticated.
10. **Marketing Funnel Analytics (`/analytics`)**: Interactive filtering by Date Range, Campaign, Channel, and Industry across the 6-stage funnel with step-by-step conversion rates, CPL, CAC, Pipeline Value, and Campaign ROI.
11. **Email Integration (`/email`)**: Template manager, live lead-merged preview, single-recipient Preview/Test/Resend dispatch with strict opt-in enforcement (never sends bulk messages automatically).
12. **Exports & Reporting (`/reports`)**: Interactive views and CSV downloads for Campaign, Lead Qualification, Lead-Source, Marketing Funnel, and Automation Execution reports, plus one-click Executive PDF Report export.

---

## Local Setup

```bash
npm install
cp .env.example .env.local   # Optional: leave empty for full Demo + Simulation mode
npm run dev
```

Open `http://localhost:3000` for the GrowthFlow AI workspace, and `http://localhost:3000/landing` for the public campaign landing page.

### Optional Supabase Setup

1. Create a Supabase project and run `supabase/migrations/001_initial_schema.sql` in the SQL Editor.
2. Optionally run `supabase/seed.sql` to populate the initial `.example` demo records.
3. Add `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` to `.env.local` (or Vercel Environment Variables).

### Importing n8n Workflows

Import any JSON file in `n8n/workflows/` into your n8n instance, set the `GROWTHFLOW_API_URL` environment variable in n8n to your deployed URL, and configure `N8N_WEBHOOK_BASE_URL` in `.env.local` / Vercel.

---

## Verification Commands & Observed Test Evidence

```bash
npm run typecheck   # tsc --noEmit -> Passed (0 errors)
npm run lint        # next lint -> Passed (0 warnings or errors)
npm test            # vitest run -> Passed (4 test files, 12/12 tests)
npm run build       # next build -> Passed (30/30 routes compiled)
```

- **Local Production Smoke Test (`next start -p 3055`):** Verified `HTTP 200` on `/`, `/landing`, `/gtm`, `/crm`, `/analytics`, `/api/bootstrap`, `/api/automations/workflows`, `/api/reports/export?type=funnel`; verified `POST /api/leads` lead creation + `HTTP 409` duplicate email rejection, `POST /api/qualification/score`, `POST /api/automations/trigger`, `POST /api/content/generate`, and `POST /api/email/send` (`opted_in` allowed vs `opted_out` `HTTP 403` blocked).
- **Live Vercel Production Verification (`vercel curl` against `https://growthflow-demand-generation.vercel.app`):** Verified `HTTP 200 OK` on `/`, `/landing`, `/gtm`, `/crm`, `/analytics`, `/api/bootstrap`, `/api/automations/workflows`, and `POST /api/leads` returning `fitScore: 81` (`isMql: true`, `crmStage: "Sales Qualified"`) with simulated Workflows A & B logged.
