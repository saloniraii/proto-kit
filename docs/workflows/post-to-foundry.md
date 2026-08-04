# Flow — Post to Foundry

Validates proto-kit's `loom.json` metadata against Foundry's schema, walks the user through filling any missing required fields conversationally, and hands off a ready-to-paste JSON package they apply in their already-SSO'd browser. Covers **creating** a new gallery entry and **updating** an existing one.

**User says:** "post to foundry," "post this to Foundry," "add this to the gallery," "share to foundry," "update my foundry entry," "push updates to foundry," "refresh my foundry post."

> **Claude does not submit anything to Foundry.** Foundry is behind Salesforce SSO and there is no browser-automation tool here, so this flow *validates, completes, and hands off* — it never claims a post went live. The user pastes the block into Foundry themselves.

## Conversational metadata model

Unlike the old approach (ask-everything-upfront), this flow is **ambient and incremental:**

1. **Project creation** ([create-new-project.md](create-new-project.md)) seeds a minimal `loom.json` with title + description, everything else empty.
2. **As you work together**, when clouds/surfaces/topics/status come up naturally, offer: *"Should I note this in your project details?"* → write to `loom.json` immediately (like memory writes).
3. **When the user says "post to foundry"**, validate `loom.json` against Foundry's required-field schema, report what's complete vs missing, and **walk through the gaps conversationally** — one field at a time, user can pause/skip/resume.
4. **User pastes images into chat** → you save them to `docs/foundry-assets/<project>/images/` and add entries to `loom.json` `gallery.screenshots[]`.

The result: by the time they ask to publish, most fields are already filled — you're just confirming and completing, not interrogating from scratch.

## What this flow touches — and what it never touches

- It **reads** `loom.json` at `docs/foundry-assets/<project>/loom.json`, `project.yaml`, and `.claude/execute-state.yaml`.
- It **writes** `loom.json` during the conversational walk-through (always offered, user can pause). **Committing is a separate step** (hard rule #9 — [commit-and-push.md](commit-and-push.md)).
- When user pastes images, it **writes** to `docs/foundry-assets/<project>/images/<N>-<slug>.png` and updates `loom.json` `gallery.screenshots[]`.
- It never opens a PR, never pushes, never writes an SSO secret, never marks the project `ready_for_review`.
- Against Foundry it is **read-only** — at most an unauthenticated `curl` reachability probe.

## Environment

- `GH_HOST=git.soma.salesforce.com` (export if unset).
- Foundry base URL: `https://experience-foundry-5d759c060763.herokuapp.com`.
  - Create form: `/new` with **Quick Fill with AI** affordance.
- Pages URL root (for the Prototype link): `https://git.soma.salesforce.com/pages/scg-design-engineering/proto-kit/`.
- macOS primary; clipboard via `pbcopy` (Linux/WSL: `wl-copy` or `xclip`).

## The `loom.json` manifest

Lives at `docs/foundry-assets/<project>/loom.json`. Seeded by [create-new-project.md](create-new-project.md), filled incrementally as you work with the user, validated by this flow.

**Structure:**

```json
{
  "version": "1.0",
  "title": "Mobile Work Order Scheduler",
  "description": "Redesigned mobile scheduling interface...",
  "clouds": ["service"],
  "jobPerformers": ["Field Service Technician", "Dispatcher"],
  "jobsToBeDone": ["Schedule & Dispatch Work", "Complete Work in the Field"],
  "category": "Release",
  "release": "262",
  "visibility": "public",
  "topics": ["mobile", "scheduling", "offline"],
  "surfaces": ["Mobile"],
  "designStatus": "Fully Defined",
  "contributors": {
    "design": ["Jane Smith"],
    "pm": [],
    "engineering": ["Jordan Taylor"],
    "cx": [],
    "research": [],
    "content": []
  },
  "openItems": "",
  "validationStatus": "",
  "impact": "",
  "links": {
    "prototype": "",
    "feedback": "",
    "v2om": "",
    "prd": "",
    "deck": "",
    "video": "",
    "figma": "",
    "github": ""
  },
  "gallery": {
    "screenshots": [
      {"src": "images/01-hero.png", "featured": true},
      {"src": "images/02-detail.png"}
    ]
  }
}
```

The `gallery.screenshots[]` array is populated when users paste images into chat and you save them.

## Required fields (Foundry schema)

User **must** provide before publishing:

1. **title** — Project name
2. **clouds** — Array, ≥1 from enum: "sales", "service", "marketing", "commerce", "field-service", "industries", "slack", "tableau", "platform", "data", "agentforce", "revenue-cloud", "mulesoft"
3. **category** — "Release" or "Vision"
4. **release** — Required ONLY if category is "Release"
5. **visibility** — "public" or "private"
6. **description** — 1-2 sentence summary (supports rich text HTML)
7. **surfaces** — Array of interface types (can select multiple): "Lightning" | "Mobile" | "Headless" | "Slack" | "MS Teams" | "Setup" | "Other" (custom label)
8. **designStatus** — "Gathering Info" | "First Draft" | "Fully Defined" | "Refined" | "Final"
9. **gallery.screenshots[]** — At least one image (first becomes cover)

All other fields are **optional** and can be empty arrays/strings.

## Critical validation rules (enforced by Foundry)

- **jobPerformers** — MUST pick from [valid Job Performer list](#valid-job-performers) (max 5). Anything not on list is silently dropped on import.
- **jobsToBeDone** — MUST pick from [valid Jobs to be Done list](#valid-jobs-to-be-done). Anything not on list is silently dropped.
- **clouds** — MUST use only the 12 enum values above.
- **contributors** — ONLY real individual names or empty arrays. NEVER placeholders like "TBD", team names, or group descriptions.

## Step sequence

### 1. Branch-shape gate

`current=$(git symbolic-ref --short HEAD)`. Resolve identity:

- `p/<project>` → `project` is the segment after `p/`.
- `rev/<project>/<user>/<rev>` → `project` is the 2nd segment.
- `main`, `u/*`, `bootstrap/*`, anything else → **refuse plainly**: *"Foundry posts come from a project you're working on, not from `main`/a tooling branch. Say 'work on `<project>`' first, then 'post to Foundry'."*

### 2. Read sources

- `docs/foundry-assets/<project>/loom.json`
- `project.yaml` — including any existing `foundry:` block
- `.claude/execute-state.yaml`

### 3. Validate required fields

Check `loom.json` against [required fields](#required-fields-foundry-schema):

```bash
# Pseudo-check (implement in your validation logic)
MISSING=[]
if [ -z "$title" ]; then MISSING+=("title"); fi
if [ ${#clouds[@]} -eq 0 ]; then MISSING+=("clouds (at least 1)"); fi
if [ -z "$category" ]; then MISSING+=("category"); fi
if [ "$category" = "Release" ] && [ -z "$release" ]; then MISSING+=("release"); fi
if [ -z "$visibility" ]; then MISSING+=("visibility"); fi
if [ -z "$description" ]; then MISSING+=("description"); fi
if [ ${#surfaces[@]} -eq 0 ]; then MISSING+=("surfaces (at least 1)"); fi
if [ -z "$designStatus" ]; then MISSING+=("designStatus"); fi
if [ ${#gallery.screenshots[@]} -eq 0 ]; then MISSING+=("gallery images (at least 1)"); fi
```

### 4. Report validation status

**If complete:**

```
✅ Your project metadata looks complete! Here's what will be posted to Foundry:

Title: Mobile Work Order Scheduler
Clouds: service
Category: Release · 262
Surfaces: Mobile
Design Status: Fully Defined
Gallery: 2 images (first will be cover)
Contributors: Jane Smith (design), Jordan Taylor (engineering)
Description: Redesigned mobile scheduling interface...

[List all populated fields in human-readable format]

Ready to generate the Quick Fill JSON?
```

**If missing required fields:**

```
⚠️ Missing required fields to post to Foundry:
- clouds (need at least 1)
- surfaces (need at least 1)
- gallery images (need at least 1)

Let's fill these in. We can do this now or you can say "pause" anytime and pick up later.

Starting with clouds — which Salesforce clouds does this project target?
Pick from: sales, service, marketing, commerce, field-service, industries, slack, tableau, platform, data, agentforce, revenue-cloud, mulesoft
```

### 5. Conversational walk-through for gaps

For **each missing required field**, ask conversationally, **one at a time**. User can respond:
- With the answer → write to `loom.json` immediately, move to next field
- "pause" / "skip" / "later" → stop the walk-through, save progress, tell them to say "post to foundry" again when ready
- "I don't know" → offer sensible default or mark as blank with a note

**Example dialogue:**

```
You: Which Salesforce clouds does this target? (sales, service, marketing, etc.)
User: service and field-service
You: [writes to loom.json] Got it — service, field-service. Next: what surfaces does this target? You can pick multiple: Lightning, Mobile, Slack, MS Teams, Headless, Setup, or Other?
User: Mobile
You: [writes to loom.json] Mobile it is. Design status? (Gathering Info, First Draft, Fully Defined, Refined, Final)
User: pause — I need to check with my team
You: No problem! I've saved what we have. Say "post to foundry" when you're ready to continue.
```

**For images:**

```
You: I need at least one image for the gallery (first becomes the cover). Paste an image into chat and I'll save it for you.
User: [pastes image]
You: [saves to docs/foundry-assets/<project>/images/01-hero.png, adds to loom.json] Got it — saved as the cover image. Want to add more, or is this enough?
User: that's good
```

### 6. Validate strict enums

Before generating the JSON, validate **jobPerformers** and **jobsToBeDone** against their strict lists:

```
# If user provided jobPerformers
for role in "${jobPerformers[@]}"; do
  if ! grep -Fxq "$role" valid-job-performers.txt; then
    echo "⚠️ '$role' is not in Foundry's Job Performer list and will be dropped on import."
    echo "Valid options: [show a few relevant matches]"
    echo "Want to pick from the valid list, or leave jobPerformers empty?"
  fi
done
```

Same for **jobsToBeDone**. If any invalid values, offer to correct or empty the array.

### 7. Compute prototype link

The Prototype link features the **project-branch `base` preview**:
`https://git.soma.salesforce.com/pages/scg-design-engineering/proto-kit/<project>/base/`

Confirm it exists:

```bash
git fetch origin gh-pages
git ls-tree --name-only "origin/gh-pages:<project>" | grep -q '^base/$'
```

- **Present** → use the URL
- **Absent** → warn: *"The Prototype link should point to your project branch preview, but you haven't published it yet. Want to run 'publish preview' first? Or I can leave the link blank for now."*

Write the URL to `loom.json` `links.prototype`.

### 8. Generate Quick Fill JSON

Once all required fields are filled and validated, generate the Foundry Quick Fill JSON from `loom.json`:

```json
{
  "title": "...",
  "clouds": ["..."],
  "jobPerformers": ["..."],
  "jobsToBeDone": ["..."],
  "category": "...",
  "release": "...",
  "visibility": "...",
  "description": "...",
  "topics": ["..."],
  "surfaces": ["..."],
  "designStatus": "...",
  "contributors": {...},
  "openItems": "...",
  "validationStatus": "...",
  "impact": "...",
  "links": {...},
  "imageUrls": []
}
```

**Always set `imageUrls: []`** — Foundry can't fetch from SSO-gated URLs. Images come from the user uploading the saved gallery screenshots.

### 9. Hand-off

Copy the JSON to clipboard (`pbcopy` / `wl-copy` / `xclip`) and print it. Tell the user:

```
✅ Quick Fill JSON ready! Here's how to publish to Foundry:

1. Open https://experience-foundry-5d759c060763.herokuapp.com/new
2. Expand "Quick Fill with AI"
3. Paste the JSON below into Step 2 → the form will auto-fill
4. Drag these images from your project:
   - docs/foundry-assets/<project>/images/01-hero.png (becomes cover)
   - docs/foundry-assets/<project>/images/02-detail.png
5. Review and click "Publish to Gallery"

[JSON printed here]

⚠️ I did NOT submit this — you paste, upload images, and publish.

Once it's live, paste the Foundry URL (https://experience-foundry.../project/<id>) and I'll remember it for future updates.
```

### 10. Capture the Foundry link

After user publishes and pastes the URL:

1. Parse `/project/<id>` from the URL
2. **Offer** to write to `loom.json`:
   ```json
   "foundry": {
     "id": "<id>",
     "url": "<full-url>",
     "last_synced": "2026-07-23"
   }
   ```
3. Writing is **offered, not automatic**. Committing is a separate [commit-and-push.md](commit-and-push.md) step (hard rule #9).

### 11. Update mode (if foundry.id already exists)

When `loom.json` has `foundry.id`, re-validate and regenerate the full JSON (Foundry update is a full replace). Show what changed since `last_synced`:

```
Your Foundry entry will be updated. Changes since last sync (2026-07-20):
- designStatus: "First Draft" → "Fully Defined" [changed]
- Added 1 new image [changed]
- All other fields unchanged

Ready to generate the updated JSON?
```

Then follow steps 8-10. Offer to bump `foundry.last_synced` to today after user confirms update.

## Ambient metadata collection (outside this flow)

**While you're working with the user** on their prototype, when these topics come up naturally, offer to note them in `loom.json`:

- User mentions "this is for service cloud" → *"Should I add 'service' to your project's clouds?"*
- User says "we're targeting the Summer '26 release" → *"Want me to note this as Release 262?"*
- User describes the prototype → *"That's a great description — should I save that to your project details?"*

Write immediately on confirmation. No big form, no interruption — just ambient capture. By publish time, most fields are already filled.

## Image paste handling (outside this flow)

When user pastes an image during **any** conversation:

1. Ask: *"Is this for your gallery? What should I call it?"* (e.g., "hero", "detail view", "mobile layout")
2. Save to `docs/foundry-assets/<project>/images/<N>-<slug>.png` (N = next sequence number)
3. Add entry to `loom.json` `gallery.screenshots[]`:
   ```json
   {"src": "images/<N>-<slug>.png", "featured": false}
   ```
4. If this is the **first** image, set `"featured": true` (becomes cover)
5. Commit is separate (hard rule #9)

## Valid Job Performers

(Exact names, case-sensitive, max 5):

Account Executive, Admin, Agent Builder, Analyst, Architect, Brand Ambassador, Business User, Campaign Manager, Care Coordinator, Customer, Customer Service Rep, Data Analyst, Data Engineer, Data Scientist, Demand Planner, Design Leader, Developer, Dispatcher, eCommerce Manager, Engineer, Established Rep, Field Service Admin, Field Service Manager, Field Service Technician, Field Technician, Finance, Financial Advisor, Implementation Partner, Integration Developer, IT Admin, IT Leader, Loyalty Manager, Marketer, Merchandiser, New Rep, Ops Manager, Plant Manager, Platform Engineer, Product Manager, Revenue Leader, Revenue Operations, RevOps Manager, Sales Manager, Sales Operations Analyst, Sales Ops, Sales Rep, SDR, Service Admin, Service Agent, Service Manager, Shift Supervisor, Shift Worker (deskless), Shopper, Store Associate, Supervisor, Team Member, Underwriter, UX Designer

## Valid Jobs to be Done

(Exact names, case-sensitive):

Administrative Support, Advanced Technology, Advancement, Agreements Buying & Selling, Analyze & Report, Analyze & Synthesize, Application Review & Inspection, Application Submission, Apply, Apply & Select, Approval & Issuance, Approve & Onboard, Assess and Verify, Asset Recovery, Assign & Review, Audit & Improve, Award & Contracting (Agency), Billing & Payments, Brand Management, Build (Build & Manage), Build & Develop Sales Teams, Business Development, Business Management, Capture & Record Data, Care Management & Utilization Review, Case Management, Case Management & Treatment Interventions, Claims Assessment, Claims Processing, Claims Processing & Adjudication, Client Relationship Management, Clinical Care Delivery, Clinical Development, Clinical Workflow Management, Close Out (Agency), Collaboration and Communication, Commercial — Marketing, Commercial — Sales, Complete Work in the Field, Compliance and Quality Assurance, Configure & Set Up, Connect Consumers with Suppliers (Brokers), Connected Vehicle Services, Content Management, Contract Processing, Core CRM Jobs, Cost Accounting, Cost Management & Payment Integrity, Credit Risk Management, CRM++ Jobs (Expanded beyond CRM), Customer Acquisition, Customer Experience, Customer Relations, Customer Service, Customer Service & Support, Customer Support, Decision Support, Define & Identify, Define Service Terms & Schedule, Determine and Notify, Digital Customer Experience, Disbursement (Agency), Discover or Outreach, Discovery & Pretrial, Dissemination, Distribution Management, Documentation and Reporting, Early Collections, Enable End Customers to Self-Serve, Engage & Convert, Environmental, Environmental Compliance, Equipment Maintenance, Evaluate Performance, Evaluation & Improvement of Surveillance Systems, Field Service, Finance Facilitation, Financial Reconciliation, Fleet & Commercial Sales, Foster Care & Out-of-Home Services, Fraud Prevention, Fulfill & Support, Get AI Assistance, Get Started & Onboard, Grant Opportunity Discovery & Qualification (Applicant), Health & Wellness Program Management, Hiring and Training, Improve Workflows and Processes, In-Home Services, Initiation / Intake, Intake, Intake Review & Assign, Intake & Screening, Interview & Select, Intraday Management, Inventory Management, Investigation, Investigation & Initial Response, Joint Business Planning, Judgement & Post-trial, Large Scale Projects, Learn (Measure & Optimize), Lease Termination, Local Marketing, Maintain a High Performing Operations Function, Manage Benefits, Manage Workforce Capacity, Mediating bottom-up top-down planning, Medical Affairs, Member Enrollment & Eligibility Management, Member Support & Customer Service, Monitor, Monitoring (Agency), Monitor & Manage, Monitor Operations, Negotiate & Contract, Network Management & Contracting, Nurture & Close, Offer & Clearance, Onboard, Operate (cross-cutting), Operations, Optimize Service Tools, Order & Asset Management, Outreach, Outreach & Apply, Parts & Logistics, Parts Operations, Patient Education and Engagement, Patient Management, Patient Services, Perform Service, Permanency & Case Closure, Permanency Planning, Plan, Plan (Analyze & Understand / Strategize & Plan), Plan & Implement, Plan & Manage Incentive Compensation, Portfolio Analysis, Post-Issuance Compliance & Renewal, Preclinical Development, Prepare (Applicant), Proactively Monitor & Maintain Asset, Process Management, Product Innovation, Production Management, Product & Pricing Management, Product Research & Development, Professional Development, Program Planning & Announcement (Agency), Prospect, Quality Assurance, Quality Control, Quality & Regulatory, Recall Management, Recruiting & Admissions, Regulatory Compliance & Reporting, Renewals / Recertifications / Change of Circumstance, Reporting & Documentation, Requirements & Preparation, Research & Drug Discovery, Resource Allocation to Action, Resource Mobilization & Logistics, Retail Execution, Retain, Retain & Grow Customers, Review (Agency), Review & Close, Review & Renew, Risk & Fraud Management, Run (Stage & Deploy), Safety Investigation, Sales Operations, Sales Planning bottom-up, Sales Process, Schedule & Dispatch Work, Screen & Assess, Selling Energy, Service Management, Service Operations, Serving the Customer, Set Up Asset, Smart Manufacturing, Social & Governance, Strategic Oversight and Operational Leadership, Strategic Sourcing, Strategize & Align, Strategize & Manage Operations, Student Experience, Submit (Applicant), Subscriber Lifecycle — Awareness, Subscriber Lifecycle — Conversion and Sign-ups, Subscriber Lifecycle — Onboarding and First Use, Supplier Management, Talent Management, Technical Analysis, Technical Service, Technical Support, Title Processing, Track & Pay, Training & Development, Triage Assign & Dispatch Jobs, Trial, Vehicle Remarketing, Warranty Administration, Warranty Operations

## Hard NOTs

- **Never** claim the post/update was submitted — Claude only validates, completes, and hands off.
- **Never** store or transmit an SSO secret.
- **Never** commit without user approval (hard rule #9).
- **Never** open a PR or push.
- **Never** mark the project `ready_for_review`.

## Success criteria

- User gets a validated, complete Foundry Quick Fill JSON on their clipboard and printed.
- All required fields are filled and validated against strict enums.
- Gallery images are saved to `docs/foundry-assets/<project>/images/` and referenced in `loom.json`.
- If link captured, `foundry:` block is written to `loom.json` **staged, not committed**.
- User knows they must paste JSON, upload images, and click Publish — **never** told "I posted it."

## Common failures

- **On `main` / steward branch** — refuse (step 1).
- **Missing required fields** — walk through conversationally; user can pause/resume.
- **Invalid jobPerformers / jobsToBeDone** — warn they'll be dropped; offer to correct or empty.
- **No project-branch preview** — warn; offer to publish it first or leave link blank.
- **User expects Claude to post directly** — explain SSO wall, hand-off model.
