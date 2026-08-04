# Plan — Partner Cloud Admin Redesign

**Project:** `p/pc-setup-audit`
**Owner:** abrar@salesforce.com
**Started:** 2026-08-05
**See also:** [BRIEF.md](./BRIEF.md) — the leadership brief this plan executes.

---

## Phasing strategy

Each phase = **one rev branch** that publishes to gh-pages so leadership can review
incrementally. Each phase is self-contained and defensible on its own — if scope is
cut after Phase 4, the prior deliverables still stand.

Every screen, task, and recommendation is tested against the primary design question:

> **"Why does an admin need to do this?"**

Design frameworks applied throughout:
- Jakob Nielsen's Heuristics
- Don Norman
- Jobs-to-be-Done
- Progressive Disclosure
- Cognitive Load Theory
- Mental Models
- Enterprise UX best practices

---

## Phase 0 — Framing *(done)*

- **Branch:** `p/pc-setup-audit`
- **Output:** `BRIEF.md`, scaffolding, `PLAN.md` (this file).

## Phase 1 — Discovery & Research

- **Branch:** `rev/pc-setup-audit/Abrar/research-discovery`
- **Deliverables:**
  - `findings.md` — cross-referenced research across Salesforce Help, Trailhead,
    Architects Documentation, PRM Documentation, Experience Cloud Documentation,
    Salesforce Go, Release Notes, UX Guidelines, SLDS.
  - `community-signals.md` — Reddit, StackExchange, SalesforceBen, G2, Gartner
    pain-point sweep with quotes and links.
  - `sources.md` — annotated bibliography with source-type classification (official
    Salesforce / implementation best practice / customer pain point / community
    workaround / enterprise pattern).
  - Product Overview section.
- **Format:** Markdown + citation tables. No visuals yet — that's Phase 2.

## Phase 2 — Current-State Audit

- **Branch:** `rev/pc-setup-audit/Abrar/current-state-audit`
- **Deliverables:**
  - Screen-by-screen inventory of the admin surface (Setup, Salesforce Go, Partner
    Licenses, Partner Accounts, Partner Roles, Partner Users, Contacts, Accounts,
    Experience Cloud, Experience Builder, Partner Site, Sharing Rules, Profiles,
    Permission Sets, Role Hierarchy, Partner Member Management, Publishing, Login,
    Authentication, Invitation, Maintenance, Reporting).
  - For each screen: purpose, business objective, why it exists, who performs it,
    frequency, dependencies, inputs, outputs, backend systems, connected objects,
    technical constraints, current UX, current mental model, pain points, cognitive
    load, admin frustration, business impact, risk, opportunities.
  - Current End-to-End Journey Map.
  - Service Blueprint.
  - Information Architecture diagram.
  - Current-State System Architecture diagram.
  - Cognitive Walkthrough narrative.
- **Format:** Markdown + Mermaid/SVG diagrams. Optionally hosted in the `lex-slds`
  shell as clickable current-state screens for the preview.

## Phase 3 — Competitive Benchmark

- **Branch:** `rev/pc-setup-audit/Abrar/competitive-benchmark`
- **Deliverables:**
  - Comparative teardown of admin/partner-management experience against:
    Microsoft Dynamics, HubSpot, Oracle, SAP, ServiceNow, GitHub Enterprise, Okta,
    Google Workspace Admin, Azure.
  - Dimensions: setup time, self-service depth, opinionated defaults, AI presence,
    security model, dependency handling, learning curve.
  - Comparison matrices + narrative call-outs of what each competitor does *better*
    than Salesforce, and where Salesforce leads.
- **Format:** Markdown + comparison matrices, presentation-ready.

## Phase 4 — Opportunity Synthesis

- **Branch:** `rev/pc-setup-audit/Abrar/opportunity-matrix`
- **Deliverables:**
  - For every admin task from Phase 2, answer: can this disappear / can platform
    automate / can AI complete / can defaults eliminate / can business users own /
    should this become background automation.
  - Opportunity Matrix — Quick Wins / Medium-Term / Long-Term Vision.
  - Automation Opportunity Matrix — effort × impact heatmap.
  - Admin-to-Business Responsibility Shift diagrams.
  - Opportunity Heatmap across the Partner Cloud surface.
  - Prioritization Matrix.
- **Format:** Markdown + heatmap SVGs + tables.

## Phase 5 — Future-State Design

- **Branch:** `rev/pc-setup-audit/Abrar/future-state-prototype`
- **Deliverables:**
  - Reimagined Partner Cloud admin experience:
    - AI Setup Assistant
    - Dependency Auto-Detection
    - Auto Configuration
    - Progressive Disclosure model
    - Opinionated Defaults
    - Contextual Guidance
    - One-click Configuration
    - Business-user-first workflows
    - Role-based setup
    - Health Dashboard
    - Operational Insights
  - **Interactive prototype in `lex-slds` app-shell** — clickable, publishable via
    `publish preview`.
  - Design narrative doc explaining every design decision and its evidence base.
- **Format:** LWC + SLDS prototype + narrative markdown.

## Phase 6 — North Star + Executive Report

- **Branch:** `rev/pc-setup-audit/Abrar/north-star-report`
- **Deliverables:**
  - Executive Summary.
  - Product Overview (updated from Phase 1).
  - North Star Vision — Partner Cloud 3–5 years from now, rebuilt AI-first from
    scratch.
  - Presentation-ready doc that pulls forward the strongest artifacts from every
    prior phase into a single leadership-facing narrative.
- **Format:** Markdown, presentation-ready. Deliverable is what Product Leadership
  actually reads.

---

## Publishing cadence

Every rev publishes to gh-pages at:

```
https://git.soma.salesforce.com/pages/scg-design-engineering/proto-kit/pc-setup-audit/<rev>/
```

Leadership can review Phases 1–4 as pure content revs (Markdown files render on the
per-rev landing page). Phases 5 and 6 include interactive shells.

## Scope note

This is a real consulting engagement's worth of work — comparable to what a 3–5
person team would do over 6–10 weeks. Each phase is a substantial session.
