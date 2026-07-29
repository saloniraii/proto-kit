# Warroom Bubble Map Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a Warroom hero to the top of the Overview tab: a US bubble map where live agent conversations pulse and idle ones sit static, a live signals feed that swaps to an account spotlight on selection (with real actions such as Escalate to seller), and a People view that groups the same population into lanes by intent or by source.

**Architecture:** Port the `WarroomCard` subtree from the React prototype at `~/Documents/protos/exp/browser-hub/src/v5/HubV5.tsx` into six LWC modules plus one data module. The map is rendered **declaratively** (`for:each` over precomputed dot geometry inside a static-viewBox SVG) rather than imperatively with d3-selection, because the viewBox is fixed at 640x400 and scales with CSS. That removes the need for `lwc:dom="manual"`, ResizeObserver, and a redraw loop, and it lets every color and every animation live in CSS where SLDS tokens and `light-dark()` already work. d3-geo is used once at module load to project lng/lat pairs and to emit the map path strings.

**Tech Stack:** Lightning Web Components, SLDS 2 design tokens, `d3-geo`, `topojson-client`, `us-atlas`, CSS keyframes, CSS `light-dark()`

## Global Constraints

- Warroom is the first visualization in the Overview tab, directly under `ui-page-header`.
- All data is mock data in `src/modules/data/warroom/`, following the existing `getAll*` fixture pattern.
- Light and dark mode must both work. Dark mode is the `slds-color-scheme_dark` class on `<body>`, so colors must come from SLDS tokens or `light-dark()`, never from hardcoded single-mode hex in JS.
- No color values in JS. The map colors by CSS class, not by inline `fill`.
- Respect `prefers-reduced-motion: reduce` by freezing the pulse.
- Do not use em dashes in user-visible text.
- Do not create a git commit unless the user explicitly requests one.

---

### Task 1: Geo foundation

**Files:**
- Modify: `app-shell/lex-slds/package.json`
- Create: `app-shell/lex-slds/src/modules/data/warroom/usGeo.js`

**Interfaces:**
- Produces: `US_GEO = { width: 640, height: 400, nationPath: string, statesPath: string }` and `project(lng, lat): { x, y } | null`

- [ ] **Step 1: Add the geo dependencies**

```bash
npm install d3-geo topojson-client us-atlas
```

from `app-shell/lex-slds`. These are public-registry packages, so the default public-npm path applies and no Nexus setup is needed.

- [ ] **Step 2: Measure the atlas payload**

Check the size of `node_modules/us-atlas/states-10m.json`. If it is under roughly 300KB, import it directly. If it is around 1MB (likely), do not ship it at runtime: write a one-shot script that reads it, simplifies to the two path strings, and emits them into `usGeo.js` as literals, then move `us-atlas` and `topojson-client` to `devDependencies`. Record which route was taken in a comment at the top of `usGeo.js`.

- [ ] **Step 3: Build the geo module**

```js
import { geoAlbersUsa, geoPath } from 'd3-geo';
import { feature, mesh } from 'topojson-client';
import usTopo from 'us-atlas/states-10m.json';

const WIDTH = 640;
const HEIGHT = 400;

const statesFc = feature(usTopo, usTopo.objects.states);
const projection = geoAlbersUsa().fitExtent(
    [[24, 32], [WIDTH - 24, HEIGHT - 40]],
    statesFc
);
const path = geoPath(projection);

export const US_GEO = {
    width: WIDTH,
    height: HEIGHT,
    // Outer silhouette only.
    nationPath: path(mesh(usTopo, usTopo.objects.states, (a, b) => a === b)) || '',
    // Internal state borders, drawn faintly under the dots.
    statesPath: path(mesh(usTopo, usTopo.objects.states, (a, b) => a !== b)) || ''
};

export function project(lng, lat) {
    const c = projection([lng, lat]);
    return c ? { x: c[0], y: c[1] } : null;
}
```

The extent and 640x400 logical size match the prototype exactly, so ported lng/lat values land in the same place. Unlike the prototype, we also emit `statesPath`, because a faint state mesh reads better than a bare silhouette against a filled land shape in light mode.

---

### Task 2: Warroom data module

**Files:**
- Create: `app-shell/lex-slds/src/modules/data/warroom/warroom.js`

**Interfaces:**
- Produces: `getWarroomAccounts()`, `getSignalEvents()`, `getSpotlightForAccount(id)`, `getVisitors()`, `INTENT_LANES`, `SOURCE_LANES`

- [ ] **Step 1: Port the account fixtures**

25 accounts, ids `wa1` through `wa25`, shape:

```js
{
    id: 'wa1',
    name: 'workday.com',
    lng: -121.87,
    lat: 37.66,
    tone: 'hot',        // hot | active | warm | cold
    region: 'SF Bay',
    arr: '$3.1M'
}
```

Tone distribution from the prototype: 3 hot, 8 active, 7 warm, 7 cold. Hot and active are the live ones, so 11 dots pulse.

- [ ] **Step 2: Port the signal events**

9 events, shape:

```js
{
    id: 'sg1',
    timestamp: '3s ago',
    accountId: 'wa14',           // optional; rows without it are not clickable
    signalText: 'clicked the pricing page after Email 2',
    stamp: 'Warm_Inbound · Intent: High',
    agent: 'Orchestrator',       // Orchestrator | Writer | Dialer | Coach | Prospector
    responseText: 'responded with tailored pricing matrix',
    latencyMs: 380,
    isFresh: true
}
```

- [ ] **Step 3: Build per-account spotlights**

The prototype uses one shared workday template and overlays only name, city, tier, and ARR, so every account shows the same conversation. That is too thin once the panel carries real actions. Author a small library of 4 or 5 distinct spotlight bodies (cadence position, agent roster, activity timeline, live conversation) and deterministically assign one per account by index, then overlay the account identity on top. Shape:

```js
{
    account: 'workday.com',
    city: 'Pleasanton',
    tier: 'Enterprise',
    arr: '$3.1M ARR',
    cadence: { current: 5, total: 7, pct: 71 },
    agents: [
        { id: 'wr-a1', name: 'Writer', tone: 'info', status: 'Recovery message drafted, awaiting Coach', age: '12m' },
        { id: 'wr-a2', name: 'Dialer', tone: 'danger', status: 'Day 5 call was skipped 47m ago', age: '47m', stalled: true }
    ],
    activity: [
        { id: 'ac1', age: '12m', kind: 'linkedin', text: 'Recovery touch drafted for Michelle Jones' }
    ],
    conversation: {
        channel: 'LinkedIn',
        meta: 'Michelle Jones · VP Revenue Operations',
        message: '...'
    }
}
```

- [ ] **Step 4: Port the People fixtures**

15 visitors, 3 per intent lane, shape:

```js
{
    id: 'v-bi-3',
    name: 'Jonathan Cruz',
    company: 'Lucas Select',
    agoLabel: '14 secs',
    industry: 'Retail',
    employees: '5K-10K',
    path: '/pricing',
    intent: 'buying',       // target | buying | research | ad | pipeline
    source: 'marketing',    // marketing | prospecting
    status: 'active'        // idle | viewing | active
}
```

`source` is new. The prototype has no such field, and the People view needs it to support grouping by how the person was found.

```js
export const INTENT_LANES = [
    { id: 'target', label: 'Target Account' },
    { id: 'buying', label: 'High Buying Intent' },
    { id: 'research', label: 'High Research Intent' },
    { id: 'ad', label: 'Ad Clickthroughs' },
    { id: 'pipeline', label: 'Open Pipeline' }
];

export const SOURCE_LANES = [
    { id: 'marketing', label: 'Marketing Sourced' },
    { id: 'prospecting', label: 'Found by Prospecting' }
];
```

Lane accent colors are not in the data module. They are CSS classes keyed off the lane id, so they can respond to color scheme.

---

### Task 3: `ui-warroom-map`

**Files:**
- Create: `app-shell/lex-slds/src/modules/ui/warroomMap/warroomMap.js`
- Create: `app-shell/lex-slds/src/modules/ui/warroomMap/warroomMap.html`
- Create: `app-shell/lex-slds/src/modules/ui/warroomMap/warroomMap.css`

**Interfaces:**
- Consumes: `@api accounts`, `@api selectedId`
- Produces: `accountselect` event, `detail: { accountId }`, bubbles and composed

- [ ] **Step 1: Precompute dot geometry in the setter**

Project once when `accounts` is set, not per render. Each dot carries everything the template needs, including its own class string, so the template stays free of expressions:

```js
{
    id: 'wa1',
    name: 'workday.com',
    translate: 'translate(412.4, 168.9)',
    radius: 6,
    pulses: true,
    groupClass: 'warroom-map__dot warroom-map__dot_hot is-selected'
}
```

Radius by tone: hot 6, active 5, warm 4, cold 4, and 7 when selected. Pulse only when tone is hot or active.

- [ ] **Step 2: Template**

```html
<svg class="warroom-map__svg" viewBox="0 0 640 400" role="presentation" focusable="false">
    <path class="warroom-map__land" d={geo.nationPath}></path>
    <path class="warroom-map__states" d={geo.statesPath}></path>
    <template for:each={regionLabels} for:item="label">
        <text key={label.id} class="warroom-map__region" x={label.x} y={label.y}>{label.text}</text>
    </template>
    <template for:each={dots} for:item="dot">
        <g key={dot.id} class={dot.groupClass} transform={dot.translate} data-id={dot.id} onclick={handleDotClick}>
            <circle if:true={dot.pulses} class="warroom-map__pulse" r={dot.radius}></circle>
            <circle if:true={dot.selected} class="warroom-map__ring" r={dot.ringRadius}></circle>
            <circle class="warroom-map__core" r={dot.radius}></circle>
        </g>
    </template>
</svg>
```

Each dot group is translated, and its circles sit at `cx=0, cy=0`. That matters for Step 4: a CSS `scale()` on the pulse ring then grows from the dot center with no `transform-origin` gymnastics.

- [ ] **Step 3: Keyboard access**

SVG shapes are not reliably focusable. Render a visually hidden list of buttons after the SVG, one per account, each dispatching the same `accountselect`. Wrap it in `.slds-assistive-text` and give the map an `aria-label` describing the count.

- [ ] **Step 4: Pulse animation in CSS**

```css
@keyframes warroom-pulse {
    0% { transform: scale(1); opacity: 0.55; }
    100% { transform: scale(2.4); opacity: 0; }
}

.warroom-map__pulse {
    fill: none;
    stroke: currentColor;
    stroke-width: 1;
    animation: warroom-pulse 2.4s linear infinite;
}

.warroom-map__dot_hot .warroom-map__pulse {
    animation-duration: 1.8s;
}

@media (prefers-reduced-motion: reduce) {
    .warroom-map__pulse { animation: none; opacity: 0.35; }
}
```

Hot pulses at 1.8s, active at 2.4s, matching the prototype's SMIL timings. Using `currentColor` on both the pulse and the core means one `color` declaration per tone class drives the whole dot.

- [ ] **Step 5: Tone and surface colors**

One block, easy to retune:

```css
.warroom-map__dot_hot     { color: var(--slds-g-color-error-container-1, #ea001e); }
.warroom-map__dot_active  { color: var(--slds-g-color-accent-container-2, #0250d9); }
.warroom-map__dot_warm    { color: var(--slds-g-color-warning-container-1, #fe9339); }
.warroom-map__dot_cold    { color: var(--slds-g-color-on-surface-3, #939393); }

.warroom-map__land   { fill: light-dark(rgb(243, 243, 243), rgb(46, 46, 46)); stroke: none; }
.warroom-map__states { fill: none; stroke: light-dark(rgb(201, 201, 201), rgb(68, 68, 68)); stroke-width: 0.5; }
```

The `light-dark()` border pair matches the existing convention at `salesCommandCenter.css:127`. Note this deviates from the prototype, which used blue for hot, green for active, and no land fill at all. See Open Questions.

- [ ] **Step 6: Legend**

Four legend items under the map: Hot, deal in flight. Active, cadence firing. Warm, early cadence. Cold, not enrolled. Each swatch reuses the tone class so it can never drift from the dots.

---

### Task 4: `ui-warroom-signals` and `ui-warroom-spotlight`

**Files:**
- Create: `app-shell/lex-slds/src/modules/ui/warroomSignals/warroomSignals.{js,html,css}`
- Create: `app-shell/lex-slds/src/modules/ui/warroomSpotlight/warroomSpotlight.{js,html,css}`

**Interfaces:**
- `ui-warroom-signals`: `@api events`, dispatches `accountselect`
- `ui-warroom-spotlight`: `@api spotlight`, dispatches `backtofeed` and `warroomaction` with `detail: { action, accountId }`

- [ ] **Step 1: Signals feed**

Header reading `Live signals` plus a count pill. Rows show timestamp, account name, an agent-colored dot, agent name and latency, the signal text, then the stamp badge and the response. Rows with `isFresh` get a tinted background. Rows without an `accountId` are not clickable and get no hover affordance. Max height 40rem with internal scroll.

- [ ] **Step 2: Spotlight panel**

Same footprint as the feed so the swap does not resize the card. Sections in order: header with a Back to feed ghost button, account identity, a segmented cadence bar, the active agents list with a STALLED badge where flagged, the activity timeline, and the live conversation card.

- [ ] **Step 3: Actions**

The prototype has no actions, only Back to feed. Add an action row above the conversation:

```html
<lightning-button variant="brand" label="Escalate to seller" data-action="escalate" onclick={handleAction}></lightning-button>
<lightning-button variant="neutral" label="Pause cadence" data-action="pause" onclick={handleAction}></lightning-button>
<lightning-button variant="neutral" label="Open record" data-action="open" onclick={handleAction}></lightning-button>
```

Each dispatches `warroomaction`. The parent card handles the optimistic result in Task 6.

---

### Task 5: `ui-warroom-people`

**Files:**
- Create: `app-shell/lex-slds/src/modules/ui/warroomPeople/warroomPeople.{js,html,css}`

**Interfaces:**
- Consumes: `@api visitors`, `@api groupBy` (`intent` or `source`)

- [ ] **Step 1: Lane grouping**

Derive lanes from `groupBy`. Intent gives 5 lanes, source gives 2. Compute the grouped array in the setter and cache it, following the memoized `_rows` pattern already used in `buyerEngagementAgentView`. Each lane renders a colored header bar, its cards, and a footer pill with the remaining count.

- [ ] **Step 2: Visitor card**

Avatar initial tinted with the lane accent, name, company, and time ago. A status line with a green dot when the visitor is active and gray otherwise. A stylized page preview block. The path in monospace. A two-row mini table for Industry and Employees.

- [ ] **Step 3: Skip the journey replay overlay**

The prototype's hover journey replay (rAF playhead, staggered stop cards, fixed 480px overlay) is a large amount of work for a hover state. Leave it out of the first pass and note it as a follow-up.

---

### Task 6: `ui-warroom-card`

**Files:**
- Create: `app-shell/lex-slds/src/modules/ui/warroomCard/warroomCard.{js,html,css}`

**Interfaces:**
- No `@api` inputs. Owns all Warroom state.

- [ ] **Step 1: State and layout**

State: `selectedAccountId` (null by default), `view` (`map` or `people`), `groupBy` (`intent` or `source`). Map view is a two column grid, `minmax(0, 1.55fr) minmax(0, 1fr)`, with a right border on the map column. People view fills the width.

- [ ] **Step 2: Header**

Map view: title `Warroom, live agents in action` and trailing text `{total} accounts · {live} live`, plus the view switcher. People view: title `Warroom, live visitors on your site` and trailing `{n} on your site`. Do not copy the prototype's "updated every second" line, since nothing ticks. The view switcher and the group-by control both use `lightning-radio-group` with `type="button"`, matching the SLDS radio button group already adopted in the Optimize header.

- [ ] **Step 3: Selection wiring**

`accountselect` from either the map or the feed sets `selectedAccountId` and swaps the right column to the spotlight. `backtofeed` clears it. Switching to People leaves the selection intact so returning to Map restores it.

- [ ] **Step 4: Action results**

Handle `warroomaction`. On escalate: flip the account into an escalated state, prepend a fresh signal event describing the escalation, and show a `lightning-toast` or inline confirmation. On pause: mark the cadence paused in the spotlight. On open record: no-op with a toast. These are prototype beats, not real integrations, so keep them local to component state.

---

### Task 7: Mount in the Overview tab

**Files:**
- Modify: `app-shell/lex-slds/src/modules/page/salesCommandCenter/salesCommandCenter.html`
- Modify: `app-shell/lex-slds/src/modules/page/salesCommandCenter/salesCommandCenter.css`

- [ ] **Step 1: Insert the card**

Insert `<ui-warroom-card></ui-warroom-card>` immediately after `</ui-page-header>` (line 148) and before `.cc-overview__top-row` (line 150). `.cc-overview` is already a flex column with `gap: var(--slds-g-spacing-4)`, so no extra spacing is needed. The page header stays as chrome above it.

- [ ] **Step 2: Confirm scroll behavior**

`.cc-overview` is the scroll container with `overflow-y: auto`. Verify the Warroom card does not force a horizontal scrollbar at narrow widths and that the map column collapses to full width below roughly 60rem.

---

### Task 8: Verify

- [ ] **Step 1: Diagnostics**

Run IDE diagnostics across every created and modified file. Expected: no new diagnostics.

- [ ] **Step 2: Build**

```bash
npm run build
```

from `app-shell/lex-slds`. Expected: Vite build completes. Note the bundle delta from the geo dependencies and confirm it matches the route chosen in Task 1 Step 2.

- [ ] **Step 3: Visual check**

1. Warroom is the first visualization in Overview, under the page header.
2. 25 dots land on plausible US cities. 11 of them pulse, the rest are static.
3. Clicking a dot or a linked signal row opens the spotlight. Back to feed returns.
4. Escalate to seller produces visible feedback and a new feed entry.
5. The People switch shows lanes, and the group-by control switches between 5 intent lanes and 2 source lanes.
6. Toggle dark mode from the shell theme switcher. Land, borders, dots, text, and card surfaces all stay legible.
7. With reduced motion enabled at the OS level, the pulse freezes.

---

## Decisions

All four open questions were settled before implementation:

1. **Dot palette:** heat scale. Red for hot, blue for active, amber for warm, gray for cold.
2. **Land treatment:** filled land plus faint state borders.
3. **Live ticking:** none, matching the prototype. The pulse animation carries the live feel.
4. **Journey replay:** deferred.

## As built

Differences from the plan worth knowing:

- The geo module lives at `data/warroomGeo/` rather than inside `data/warroom/`. LWC resolves one module per directory, so a sibling file in the fixtures folder is not importable from a component.
- `us-atlas/states-10m.json` turned out to be 114KB, so it ships at runtime and no prebake script was needed. The LWC Vite plugin has no transformer for JSON, so `vite.config.js` now excludes `node_modules/**/*.json` from that plugin.
- SLDS 2 token names do not mean what they look like. `accent-container-1` is the solid brand fill, not a tint; `error-container-1` and `warning-container-1` are pale backgrounds, not marks; `on-surface-3` is a navy accent, not a gray. Foreground marks use `error-1`, `accent-2`, `warning-1`, and `on-surface-1`; primary text uses `on-surface-2`. Tints behind text are explicit `light-dark()` pairs.
- The map spreads overlapping dots along a deterministic spiral. Eleven accounts sit in the Bay Area, which is a couple of pixels wide at country scale, so without it only one of them was visible or clickable.
- The People board pairs cards into two columns when grouped by source, since two lanes would otherwise stretch each card across half the page.
