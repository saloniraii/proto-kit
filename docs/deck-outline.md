# XF Presentation Deck Outline

---

## Section 1: Set the Stage

### Slide 1 — Title
- Experience Foundry (XF)
- A foundational platform for scalable, high-confidence prototyping at Salesforce
- **Visual:** Clean, minimal. XF name and tagline centered. Consider a subtle background image of a Salesforce interface with a prototype overlay hinted at, or just strong typography on a dark background. Let the name land.

### Slide 2 — The Problem
- Static mockups don't move, breathe, or reflect real-world conditions
- Vibe coding opened the door, but without shared infrastructure the output is fragmented
- The result: "prototype soup" — fake data, siloed work, impossible to maintain, hard to trust
- **Visual:** A "before" collage showing the fragmentation: scattered Figma thumbnails, Slack message snippets, random repo links, a static mockup with lorem ipsum, a broken shareable link. Messy by design. Could also be a simple diagram: multiple independent prototype efforts with no connections between them, each with its own data source, hosting, and sharing method.

### Slide 3 — The Opportunity
- Stop debating what a design might feel like. Let people feel it.
- Stakeholders experience the prototype on their own, without a designer walking them through it. Design becomes the source of truth, not a reference that engineering reinterprets.
- We've gone from "designers can't code" to "designers can build anything." Now we need the infrastructure to make that sustainable.
- A "Definition of Ready": high-confidence interactive prototypes, validated before production code begins.
- **Visual:** Contrast to slide 2. A single clean prototype embedded in a real Salesforce org with real data visible, a user interacting with it. Or a simple before/after split: left side shows a static mockup with lorem ipsum, right side shows the same design alive with realistic data in a Salesforce context.

---

## Section 2: Already in Motion

### Slide 4 — This Is Already Happening
- 250+ people adopting vibe coding organically
- Early adopters are already building impressive interactive prototypes
- [Links/screenshots of existing experiments from across the org]
- **Visual:** A grid or mosaic of real screenshots from existing prototypes people have built. Let the work speak for itself. Include the "250+" number as a large callout. If you can get 4-6 diverse examples (different product areas, fidelity levels), it shows the breadth of adoption. Consider making each screenshot clickable/linkable in the actual presentation.

### Slide 5 — But Without Infrastructure...
- Each effort reinvents the wheel: its own data, hosting, sharing
- Good thinking gets lost in Figma files, Slack threads, personal repos
- The question isn't whether people will vibe code — it's whether they'll do it well
- **Visual:** Take the same grid from slide 4 and draw disconnected lines between them, each with its own siloed stack beneath it (data, hosting, sharing). Or a simple diagram showing 5 independent prototype efforts, each with duplicate infrastructure underneath. The waste becomes obvious visually.

---

## Section 3: What We're Proposing

### Slide 6 — XF in One Line
- Think YouTube, but for prototypes
- A place to create, discover, interact with, and engage with design work
- **Visual:** YouTube logo/interface on the left, XF concept on the right. Keep it simple. Or just the line "Think YouTube, but for prototypes" in large typography with a subtle YouTube-to-XF transition visual. This slide should be fast and memorable. Let the analogy do the work.

### Slide 7 — How It All Fits Together (YouTube Analogy Table)
- YouTube to XF mapping table
- Visual that makes the system click in one glance
- **Visual:** The comparison table from the one-pager, but designed as a polished two-column layout. Left column has YouTube concepts with recognizable YouTube UI snippets (the browse feed, the player controls, the description area). Right column has the XF equivalents with rough concept sketches or wireframes. The familiarity of YouTube makes the XF system instantly understandable.

---

## Section 4: The Pieces

### Slide 8 — Foundational Elements (P0)

**Slide title:** "The Infrastructure Everything Else Builds On"

**Copy:**
The shared infrastructure that powers every prototype. Without this, each effort reinvents the wheel on its own.

- Secure hosting across Salesforce orgs, standalone experiences, and messaging channels
- Realistic data from existing sources (SE demo orgs, Q3) supplemented with synthetic data
- Simulation events: business triggers, unexpected friction, time progression, intra-day rhythm
- Design system themes and assets as ready-to-use raw materials
- Shareable links where the sharer controls what the recipient experiences

**Visual:** An architectural layer diagram. Foundational Elements as a wide base layer at the bottom with five pillars or blocks rising from it, each labeled with an icon. Everything else in the system sits on top of this base. Alternatively, five icons in a horizontal row with short labels beneath each. Keep it structural and grounded since this is the infrastructure slide.

### Slide 9 — Accelerator Home

**Slide title:** "The Starting Point for Every New Effort"

**Copy:**
A launchpad where creators make the decisions that shape how a prototype comes to life. Every project starts here.

- Shell and container selection (Salesforce org, standalone, messaging channel)
- Fidelity level matched to the maturity of the concept
- Research-backed persona selection
- Data profile: industry, company size, record volume
- Scenario and JTBD seeding
- PRD or brief import
- Project metadata and tags for Gallery discoverability
- Success criteria
- Fork from existing work in the Gallery

**Visual:** A concept wireframe of the launchpad UI. Show it as a setup wizard or form with the key decision points as steps or fields: shell selection dropdown, fidelity toggle (wireframe/mid-fi/production), persona picker, data profile selector. Or a flow diagram showing the creator's journey from "new project" through each decision point. If you can build an actual prototype of this screen, even better since it becomes a self-referential demo.

### Slide 10 — Prototype Context Bar

**Slide title:** "The Control Layer — and a Mark of Provenance"

**Copy:**
A consistent control layer that accompanies every prototype, giving viewers the ability to experience the design from multiple angles. Its presence signals that the work was built with rigor.

- Persona switching
- Scenario triggers and simulation events
- Time progression and timelapse: jump to any point in time, or press play and observe how the experience unfolds — driven by AI persona agents who use the prototype the way a real user would
- Device swapping (mobile, desktop, WhatsApp)
- Version navigation
- Entry point to the Origin Story via progressive disclosure

**Visual:** An annotated wireframe or mockup of the bar itself, sitting above or alongside a prototype. Call out each control with a short label: persona switcher, scenario trigger, time slider (Day 0 / Day 10 / Day 100), device selector, version navigator, Story link. Show the progressive disclosure: a small "Story" icon that expands to a summary card. If possible, show the same prototype in two states side by side, switched to different personas or time periods via the bar.

### Slide 11 — Unified Gallery

**Slide title:** "One Place for All Design Work"

**Copy:**
A searchable, tagged collection where every prototype, experiment, and vision piece lives. Work is clearly categorized and its status is always visible, so anyone can see what exists, where it stands, and what's ready to build on. No more work lost in Figma files, Slack threads, or personal repos.

- Vision work, release work, experiments, and inspiration all live in one place
- Tagged by team, product area, work type, and status (exploring, validated, handed off, shipped)
- Search and filter to find relevant work across the org
- Fork or build on existing prototypes
- Discoverable from the moment a project is created

**Visual:** A concept of the gallery browse view. A grid of prototype cards, each showing a thumbnail, title, team, work type tag (vision/release/experiment), and status badge. Show filter/search UI at the top. This should feel like browsing a well-organized library. Lean on the YouTube browse/home feed visual language. Cards with thumbnails, metadata, and tags. Could include a search bar with example queries like "Service Cloud vision" or "Mobile experiments."

### Slide 12 — Origin Story "Behind the Design"

**Slide title:** "The Story Writes Itself"

**Copy:**
Every prototype gets an Origin Story, auto-generated from the design process itself. If the designer does nothing beyond building the prototype, a useful Story still exists. Three audiences, one artifact: engineering handoff, onboarding, and leadership visibility.

- Problem framing and goals
- Inspiration and references
- What was explored and discarded
- Key design decisions and reasoning
- Feedback from users, stakeholders, and AI evaluations
- Contributors and status
- Version snapshots
- Source material: conversation logs, PRDs, prototype history

**Visual:** A concept of the story detail page. Show it as a rich document with sections: problem statement at the top, a timeline of exploration with static snapshots, key decisions called out, contributor avatars, status badge. On one side, show the raw inputs flowing in (conversation log snippet, PRD excerpt, version snapshot) and on the other side, the compiled Story output. This "inputs to artifact" visual makes the auto-generation concept tangible. Could also show the progressive disclosure: a small summary card (as seen from the Context Bar) expanding into the full Story view.

### Slide 13 — Spotlight

**Slide title:** "Keeping the Organization Connected"

**Copy:**
A weekly highlight that keeps the organization connected to the work as it takes shape. Early on, it builds momentum. Over time, it becomes a lightweight visibility channel for leadership and cross-functional partners.

- Surfaces recent prototypes, experiments, and milestones
- Who built it, what it explores, link to try it
- No digging through project channels or requesting updates

**Visual:** A mockup of what a Spotlight email or Slack post looks like. A curated card with a featured prototype thumbnail, a one-liner on what it explores, who built it, and a "try it" link. Keep it lightweight and appealing. Could show 2-3 stacked Spotlight entries to convey the weekly rhythm. Alternatively, a simple newsletter/digest layout with 3 featured items and brief descriptions.

---

## Section 5: Validation and Ways of Working

### Slide 14 — Feedback and Validation

**Slide title:** "Validated Before a Line of Production Code"

**Copy:**
Prototypes built on XF can be validated through two paths before any engineering investment. The result is a "Definition of Ready" where confidence exists before production code begins.

- Real user testing and design partnerships on realistic prototypes
- AI agent personas running automated heuristic evaluations
- Click counts, friction identification, accessibility flagging
- Continuous, scalable, repeatable

**Visual:** Two lanes side by side. Left lane: "Human validation" showing a user testing a prototype (or a usability session setup with a prototype on screen). Right lane: "AI validation" showing an AI agent persona walking through a flow with annotations (click count, friction points flagged, heuristic scores). The two lanes converge into a "validated prototype" outcome. This makes the dual validation approach concrete.

### Slide 15 — New Ways of Working

**Slide title:** "The Differentiator Is the Thinking"

**Copy:**
This isn't only about new tools. When models can make any idea come to life, the differentiator is the quality and depth of the thinking behind the idea. XF provides the infrastructure. The organization must also invest in the craft.

- New skills and competencies for designers
- New processes for prototyping, validation, and handoff
- Infrastructure enables, but the thinking differentiates

**Visual:** A Venn diagram or balance scale. One side: "Infrastructure" (tools, platform, data). Other side: "Craft" (skills, process, thinking). The overlap or balance point is where XF lives. Or a simple two-column layout: "What XF provides" (left) and "What the designer brings" (right). This slide should feel reflective and human, not technical. Could also use a quote-style layout with the key line in large text.

---

## Section 6: The Plan

### Slide 16 — Who It's For
- Pilot: a subset of UX designers + anyone who wants to participate
- Broader rollout: UX org-wide, then potentially cross-functional partners
- **Visual:** Concentric circles or expanding rings. Inner ring: "Pilot cohort" (small group). Middle ring: "UX org-wide." Outer ring: "Cross-functional partners (PM, Eng, PMM)." Shows the expansion path without making it feel exclusive. The "anyone who wants to participate" note could be a callout that bridges between rings.

### Slide 17 — Timeline and Milestones
- MVP (60 days): Foundational elements
- DVS (April 23): Share progress
- Pilot (60-120 days): Accelerator Home, Story, Gallery, Spotlight
- V2+ (120+ days): Broader rollout, new shells, themes
- **Visual:** A horizontal timeline with four phases as blocks or milestones along a line. Each phase has its label, timeframe, and key deliverables listed below. DVS on April 23 should have a flag or marker since it's a fixed date. Color-code or size the blocks to show relative scope. Keep it clean and scannable.

### Slide 18 — Team
- Founding team: 2-3 people + DPM support
- Pilot cohort, Tiger Teams, Broader council
- **Visual:** An org-style diagram but lightweight. Founding team at the center, Pilot cohort surrounding them, Tiger Teams as spokes connected to specific workstreams, Broader council as an advisory ring. Or simply four cards in a row, each with the group name, role description, and rough size. Keep it human: if you have names for the founding team, include headshots.

### Slide 19 — What Success Looks Like (60 Days)
- Explorations embedded in Salesforce orgs repeatably
- Shareable links to stakeholders
- Realistic, refreshed data
- Simulations triggering real-world scenarios
- **Visual:** A checklist or scorecard format. Five clear success criteria, each with a checkbox. Feels tangible and measurable. Or show a "day in the life" scenario: a designer embeds a prototype, shares a link, a stakeholder opens it and sees real data and triggers a simulation. A short storyboard (3-4 frames) that makes the 60-day outcome feel real rather than abstract.

---

## Section 7: Close

### Slide 20 — Why Now
- Technology is approachable today in a way it wasn't before
- Without shared infrastructure now, fragmented work becomes the default
- DVS on April 23 gives us a natural milestone
- **Visual:** A simple fork-in-the-road diagram. One path: "Act now" leading to aligned, high-quality prototyping at scale. Other path: "Wait" leading to more fragmentation, eroded trust with engineering, duplicated effort. Or a window-of-opportunity visual: the DVS date as a marker on a timeline with "we are here" called out. Keep the urgency visual but not alarmist.

### Slide 21 — External Inspiration
- Shopify (Gallery, Launchpad)
- [Any other references worth showing]
- **Visual:** Screenshots or screen recordings from Shopify's gallery and launchpad experiences. Side-by-side with how XF's equivalents could look. If there are other inspirations (Vercel's dashboard, Linear's project views, Notion's gallery databases), include those as a small reference grid. Let the quality of the inspiration set the bar for what XF aspires to.

### Slide 22 — Open Questions
- Technology durability
- Theme strategy
- Platform collaboration
- Rollout gates
- Q3 data leverage
- **Visual:** Keep this text-forward and conversational. A simple list with enough whitespace to invite discussion. Could use a "parking lot" metaphor visually (sticky notes on a board) to signal these are live questions, not blockers. Or a clean table with two columns: "Question" and "Why it matters." This slide should slow the room down and invite dialogue.

### Slide 23 — Call to Action / Discussion
- What we need to move forward
- [Tailor to audience: ask for headcount, alignment, feedback, etc.]
- **Visual:** Minimal. One strong line of text with the ask. "We need X to make this real." Below it, 2-3 specific asks (headcount, executive sponsorship, access to orgs, etc.). This slide should feel direct and confident. Leave space for conversation. No clutter.
