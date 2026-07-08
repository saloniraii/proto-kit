# Experience Foundry (XF)

**A foundational platform for scalable, high-confidence prototyping at Salesforce**

---

## Problem

Designers creating static mockups has long been a limitation. Stakeholders and engineers struggle to evaluate ideas that don't move, breathe, or reflect real-world conditions. Vibe coding has opened the door to rich, interactive prototypes, but without shared infrastructure, the output is fragmented: built on fake data, siloed, hard to share, and impossible to maintain. The result is "prototype soup." Engineering can't trust what's handed off, and good thinking gets lost.

We now have the opportunity to bring prototypes to life in a scalable manner, built on realistic data and simulations that let you interact with a design as a real end user would.

## What We're Proposing

A pilot program that establishes foundational accelerators for vibe-coded prototyping, enabling designers to efficiently and consistently translate ideas into high-quality, interactive prototypes built on realistic Salesforce data.

A key byproduct of this effort is establishing a "Definition of Ready": a point where a high-confidence interactive prototype, validated through feedback from real users or AI-simulated personas, exists before production code investment begins.

## Who It's For

- **Pilot:** A subset of UX designers
- Anyone who wants to participate (avoid being gatekeepers or precious)
- **Broader rollout:** UX org-wide, then potentially cross-functional partners (PM, Engineering, PMM, etc.)

## The Pieces *(draft and subject to change)*

### Foundational Elements

The infrastructure that everything else builds on. Four core capabilities:

- **Secure hosting.** Prototypes need to live somewhere accessible and secure. That could be inside a Salesforce org, as a standalone hosted experience, in a messaging channel, or other containers. When starting a project through the Accelerator Home, the creator chooses how the prototype will be hosted based on the use case.
- **Realistic data.** Prototypes should reflect real data shapes, not lorem ipsum in isolated moments. This means leveraging existing data sources across Salesforce (SE demo orgs, customer reference data from teams like Q3) and supplementing with synthetic data that mirrors real customer patterns. The goal is to design within the broader context of a customer's Salesforce instance, not around it.
- **Simulation events.** The ability to trigger real-world scenarios so you can feel what the design does under pressure. This includes expected business events (a new lead comes in, a case escalates, a deal closes), unexpected friction (something goes wrong, a user makes a mistake, an admin misconfigures something), time-based progression (first 10 hours, 10 days, 10 months), and intra-day rhythm (what does the experience look like first thing in the morning vs. midday vs. end of day). Simple flows are expected. The unexpected is where a design is really tested.
- **Design system themes and assets.** Design system components, tokens, and themes are available as raw materials for any prototype. This ensures that when a project calls for higher fidelity, creators are building with the real design language rather than approximating it.
- **Shareable links.** Configurable links so the sharer controls what the recipient experiences. They can drop someone into a specific moment in the prototype, start them at the context page, or let them explore freely. Every prototype should be one link away from any stakeholder.

### Accelerator Home

A launchpad which becomes the starting point for every new effort. When spinning up a project, the creator makes a series of decisions that shape how the prototype comes to life:

- **Shell and container.** Select the shell or container that best fits the use case (a Salesforce org, a standalone experience, a messaging channel, etc.) and the appropriate hosting is established from that selection.
- **Fidelity and design system adherence.** Choose the level of visual fidelity to apply. Early explorations might use a wireframe theme to test ideas without visual distraction. Validated concepts moving toward alignment step up to higher fidelity with tighter design system compliance. Work heading toward handoff or stakeholder review should match production-level fidelity. The principle is that fidelity should match the maturity and validation stage of the concept being explored, not default to high-polish from the start.
- **Persona selection.** Choose which research-backed user persona(s) the prototype is designed for. These carry through to the Prototype Context Bar's persona switching and feed into the Story's context.
- **Data profile.** Define what kind of data should populate the prototype: industry vertical, company size, record volume, maturity of the customer's Salesforce setup. This shapes which data sources from the Foundational Elements get applied.
- **Scenario and JTBD seeding.** Define the jobs-to-be-done or user scenarios the prototype will address. These seed the simulation events and give the Story its problem framing from the start.
- **PRD or brief import.** Import an existing PRD or brief to seed the prototype's context, goals, and constraints from day one. This also becomes source material for the auto-generated Story.
- **Project metadata.** Product area, work type (vision, release, experiment), tags, and contributors. Captured at creation time so the prototype is discoverable in the Gallery from the moment it exists, not after someone remembers to tag it later.
- **Success criteria.** Define what the prototype is trying to validate. This gives the work a clear finish line and feeds into the Feedback and Validation layer.
- **Starting from existing work.** Instead of starting from scratch, creators can fork or build on top of something already in the Gallery, adapting it for a new scenario or product area. This reinforces the Gallery's value as a shared body of work.

### Prototype Context Bar

A consistent control layer that accompanies every prototype. Shows project details, allows persona switching, triggers scenario events, including time-based scenarios (e.g. Day 0 / Day 10 / Day 100) to see how a design evolves with use over time, with a timelapse simulation mode that lets you press play and watch how the interface behaves, fills with data, and changes over time. Swaps device containers (mobile, desktop, WhatsApp, etc.) and includes versioning to navigate the prototype's evolution. The Prototype Context Bar is also the entry point to the Story: a subtle link surfaces a glanceable summary (title, status, contributors, problem statement) without leaving the prototype, and from there the viewer can expand into the full detail view. The prototype is always the primary experience; the Story supports it but never competes with it.

Its presence also serves as a mark of provenance, signaling that the work was built on shared infrastructure, grounded in realistic data, and shaped by design expertise, research-backed personas, and established UX patterns. As prototyping becomes more accessible across the organization, the Prototype Context Bar becomes a visible indicator of rigor: not a gate, but a trust signal that helps stakeholders distinguish work rooted in deep user understanding from explorations that may lack that foundation.

### Unified Gallery

A searchable, tagged collection of all work produced through XF. Every prototype, experiment, and vision piece lives here, browsable by team, product area, work type (vision, release, experiment), status, and more. Solves the recurring problem of design work getting lost in Figma files, Slack threads, or personal repos. The Gallery makes the full body of work visible and discoverable, so teams can learn from what's already been explored, avoid duplicating effort, and build on each other's thinking.

### Origin Story "Behind the Design"

The detail layer behind every prototype in the Gallery, accessible through the Prototype Context Bar via progressive disclosure. If the Gallery is the browse experience, the Story is what you see when you go deeper into a specific piece of work. It gives the full picture: the problem or opportunity that kicked it off, the inspiration and references that shaped the direction, what was explored and discarded, the key design decisions and why they were made, feedback received from users or stakeholders or AI evaluations, the goals and success metrics the design is targeting, who contributed, and where the work stands (exploring, validated, handed off, shipped). Static snapshots of previous versions are included so the evolution is visible without needing to maintain older interactive builds.

The Story should be auto-generated as the designer works. Conversation logs from Cursor or Claude Code, PRDs, inspiration fed to the agent, snapshots of in-flight work, prototype version history, etc all become source material that the system compiles into a standalone artifact alongside the prototype. If the designer does nothing beyond creating the prototype, a useful Story should still exist. At any point they can edit, refine, or add to it, but the default is that the process of building the prototype produces the Story on its own. The result serves three audiences equally: engineering teams getting full handoff context, new team members onboarding into the history, and leadership staying connected to the thinking without needing a walkthrough.

### Spotlight

A weekly highlight that keeps the organization connected to the work as it takes shape. Each spotlight surfaces recent prototypes, experiments, or milestones, giving visibility into what teams are building and learning. Early on, this builds awareness and momentum while the program establishes itself. Over time, it becomes a lightweight way for leadership and cross-functional partners to stay informed without needing to dig through project channels or request updates.

## How It All Fits Together

Think YouTube, but for prototypes. YouTube is a place to create, discover, watch, and engage with videos. XF is a place to create, discover, interact with, and engage with design work through prototypes.

| YouTube | XF |
|---------|-----|
| Browse/home feed | Gallery (tagged, searchable, filterable) |
| Video player | The prototype itself (interactive, not passive) |
| Player controls | Prototype Context Bar (personas, scenarios, devices, versions) |
| Description, credits, related | Story (auto-generated context, progressive disclosure) |
| Trending / featured | Spotlight (weekly highlights) |
| YouTube Studio (creator tools) | Accelerator Home (start a new project, pick fidelity) |

## External Inspiration

- Shopify (Gallery, Launchpad)

## Feedback and Validation

Prototypes built on XF can be put in front of real end users for usability testing and design partnerships, enabling realistic feedback before engineering investment. Over time, AI agent personas can also run automated heuristic evaluations: walking through flows, counting clicks, and identifying friction. This adds a layer of continuous, scalable validation.

## New Ways of Working

This isn't only about new tools. Designers will need to invest in new skills, new processes, and new competencies. When models can make any idea come to life, the differentiator becomes the quality and depth of the thinking behind the idea. XF provides the infrastructure, but the organization must also encourage and enable new ways of working to get the most from it.

## What Success Looks Like (60 Days)

- A subset of the pieces are live and functional
- Explorations can be embedded into actual Salesforce orgs in a repeatable, sustainable way
- Shareable links allow stakeholders to experience prototypes directly
- Orgs are populated with realistic data that is refreshed and never stale
- Simulations trigger real-world scenarios so you can feel what it's like to use the proposed design

## Timeline and Milestones

| Phase | Target | Focus |
|-------|--------|-------|
| **MVP** | 60 days | Foundational elements (Salesforce Org, Fresh Data, Scripts to trigger simulation) |
| **DVS** | April 23 | Share progress: process, tools, early results |
| **Pilot** | 60-120 days | Accelerator Home, Story, Gallery, Spotlight |
| **V2+** | 120+ days | Extend to more teams. Explore new shells, themes, broader rollout |

## Why Now

The technology to do this is approachable today in a way it wasn't before. Adoption is already happening organically across 250+ people. The question isn't whether people will vibe code, it's whether they'll do it well. Without shared infrastructure and governance now, fragmented work becomes the default and erodes trust with engineering partners. DVS on April 23 gives us a natural milestone to share early progress.

## Already in Motion

This work isn't starting from zero. Designers across the organization have already been experimenting with interactive prototypes, each finding their own path. These early efforts are part of what made the opportunity visible: they proved that vibe-coded prototypes can change how stakeholders experience design work. What they also revealed is that without shared infrastructure, each effort reinvents the wheel independently: its own data, its own hosting, its own way of sharing. XF aims to turn these individual sparks into a sustainable practice, giving early adopters a foundation to build on and making it easier for the next wave to start.

## Team

- **Founding team:** 2–3 people + DPM support, one time zone
- **Pilot cohort:** Testing, feedback, and iteration
- **Tiger Teams:** Aligned to specific workstreams, each paired with an experiment
- **Broader council:** Steering and cross-functional input as the effort matures

## Open Questions / Risks / Parking Lot

- **Technology durability:** Process must be durable even as underlying tools change; assume technology swaps will happen over time
- **Theme strategy:** When does a prototype need to look like a production theme vs. staying in wireframe?
- **Platform collaboration:** Alignment with Foundations / Platform teams on shared infrastructure (orgs, hosting, shells)
- **Rollout gates:** What criteria trigger expansion from pilot to broader adoption?
- How might we leverage the data shapes and examples that Q3 holds
- **Future:** Once the foundational tools are in place, they should enable new work streams to explore and experiment with app shells and experiences not yet available in Salesforce.
