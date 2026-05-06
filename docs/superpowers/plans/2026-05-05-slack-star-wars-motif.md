# Slack Star-Wars Motif Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Retheme the Slack app-shell prototype's color palette to a "Rebel Alliance" Star Wars motif by adding three new primitive palettes and remapping the semantic tokens to use them, in both light and dark mode.

**Architecture:** Pure CSS-token edit confined to a single file (`app-shell/slack/src/styles/tokens.css`). No component code, no build config, no new files. Three new primitive palettes (`--color-rebel-space-*`, `--color-rebel-orange-*`, `--color-rebel-sand-*`) added alongside existing primitives (which stay intact for full reversibility). Semantic tokens (`--base-*`, `--surface-*`, `--container-*`, `--content-*`, `--outline-*`) remapped to point at the new primitives where they govern *chrome* (backgrounds, accent, text). Semantic-state primitives (jade=success, flamingo=danger, sunflower=warning) deliberately preserved.

**Tech Stack:** CSS custom properties (CSS variables), Vite 6 dev server (already configured in app-shell/slack), `prefers-color-scheme: dark` media query for theme switching.

**Spec:** [docs/superpowers/specs/2026-05-05-slack-star-wars-motif-design.md](../specs/2026-05-05-slack-star-wars-motif-design.md)

---

## Note on TDD adaptation

This is a CSS-only change in a prototype that has no test framework configured. The "test" for each task is **visual verification in a running browser** — start the dev server, load the app, confirm the expected colors render. Each task therefore ends with a verification step (start dev server if not running, refresh browser, look at the right region of the page) instead of a `pytest` invocation.

---

## File Structure

**Modified:**
- `app-shell/slack/src/styles/tokens.css` — the only file changed by this plan. Tasks add lines and edit existing lines, organized into logical sections that match the file's existing structure.

**Why one file:** The token file is the sole source of color truth in this app-shell. Components reference the semantic tokens by name (`var(--content-primary)` etc.) so a token-only retheme requires no component edits. This is a deliberate test of whether the design-token architecture holds up — if the retheme can be done in one file, it does.

---

## Task 1: Add `--color-rebel-space-*` primitive palette

**Files:**
- Modify: `app-shell/slack/src/styles/tokens.css` — append after the `--color-aubergine-*` block (currently ending around line 146)

- [ ] **Step 1: Locate the insertion point**

Run: `grep -n "Color Palette - Aubergine" app-shell/slack/src/styles/tokens.css`
Expected: returns a line number around 134 indicating the start of the aubergine block.

Then run: `grep -n "Constants" app-shell/slack/src/styles/tokens.css`
Expected: returns a line number around 148 — this is where we insert *before*.

- [ ] **Step 2: Insert the rebel-space palette**

Use the Edit tool to insert the new block immediately before the `/* Constants */` comment. The `old_string` is the marker block we found in step 1; `new_string` adds the new palette ahead of it.

```css
/* Color Palette - Rebel Space (Deep Navy) */
  --color-rebel-space-0: #e6ebf2;
  --color-rebel-space-5: #c9d3e0;
  --color-rebel-space-10: #a3b3c7;
  --color-rebel-space-20: #7a8fa9;
  --color-rebel-space-30: #5a7291;
  --color-rebel-space-40: #3f597c;
  --color-rebel-space-50: #2c4668;
  --color-rebel-space-60: #1f3a5f;
  --color-rebel-space-70: #152642;
  --color-rebel-space-80: #0f1e35;
  --color-rebel-space-90: #0a1628;
  --color-rebel-space-100: #050b14;

  /* Constants */
```

(The trailing `/* Constants */` line is intentional — it's the existing line we're inserting *before*, kept in the new_string so the Edit tool finds a unique anchor.)

- [ ] **Step 3: Verify the palette was inserted correctly**

Run: `grep -c "color-rebel-space-" app-shell/slack/src/styles/tokens.css`
Expected: `12` (one count per shade).

Then run: `grep -n "color-rebel-space-90" app-shell/slack/src/styles/tokens.css`
Expected: one line, with value `#0a1628`.

- [ ] **Step 4: Commit**

```bash
git add app-shell/slack/src/styles/tokens.css
git commit -m "rev/shawns-awesome-project/sbutterfield/slack-star-wars: add --color-rebel-space primitive palette"
```

---

## Task 2: Add `--color-rebel-orange-*` primitive palette

**Files:**
- Modify: `app-shell/slack/src/styles/tokens.css` — append immediately after the `--color-rebel-space-*` block from Task 1

- [ ] **Step 1: Insert the rebel-orange palette**

Use the Edit tool. The `old_string` is the last line of the rebel-space block plus the `/* Constants */` line; the `new_string` keeps the rebel-space line, inserts the new palette, then keeps `/* Constants */`.

`old_string`:
```css
  --color-rebel-space-100: #050b14;

  /* Constants */
```

`new_string`:
```css
  --color-rebel-space-100: #050b14;

  /* Color Palette - Rebel Orange (Heroic Accent) */
  --color-rebel-orange-0: #fff1e8;
  --color-rebel-orange-5: #ffdfcd;
  --color-rebel-orange-10: #fbc9ae;
  --color-rebel-orange-20: #f6ae87;
  --color-rebel-orange-30: #f09966;
  --color-rebel-orange-40: #f4a261;
  --color-rebel-orange-50: #e8844c;
  --color-rebel-orange-60: #d4621e;
  --color-rebel-orange-70: #b24f0f;
  --color-rebel-orange-80: #8f3e07;
  --color-rebel-orange-90: #6c2f04;
  --color-rebel-orange-100: #4a2002;

  /* Constants */
```

- [ ] **Step 2: Verify**

Run: `grep -c "color-rebel-orange-" app-shell/slack/src/styles/tokens.css`
Expected: `12`.

Run: `grep -n "color-rebel-orange-50" app-shell/slack/src/styles/tokens.css`
Expected: one line, value `#e8844c`.

- [ ] **Step 3: Commit**

```bash
git add app-shell/slack/src/styles/tokens.css
git commit -m "rev/shawns-awesome-project/sbutterfield/slack-star-wars: add --color-rebel-orange primitive palette"
```

---

## Task 3: Add `--color-rebel-sand-*` primitive palette

**Files:**
- Modify: `app-shell/slack/src/styles/tokens.css` — append immediately after the `--color-rebel-orange-*` block from Task 2

- [ ] **Step 1: Insert the rebel-sand palette**

Use the Edit tool.

`old_string`:
```css
  --color-rebel-orange-100: #4a2002;

  /* Constants */
```

`new_string`:
```css
  --color-rebel-orange-100: #4a2002;

  /* Color Palette - Rebel Sand (Warm Neutral) */
  --color-rebel-sand-0: #fdfaf1;
  --color-rebel-sand-5: #fbf4e3;
  --color-rebel-sand-10: #f5ebd3;
  --color-rebel-sand-20: #eadbb8;
  --color-rebel-sand-30: #d9c28e;
  --color-rebel-sand-40: #c9a876;
  --color-rebel-sand-50: #b08f5e;
  --color-rebel-sand-60: #8b6f47;
  --color-rebel-sand-70: #6b5434;
  --color-rebel-sand-80: #4e3c23;
  --color-rebel-sand-90: #332614;
  --color-rebel-sand-100: #1c140b;

  /* Constants */
```

- [ ] **Step 2: Verify**

Run: `grep -c "color-rebel-sand-" app-shell/slack/src/styles/tokens.css`
Expected: `12`.

Run: `grep -n "color-rebel-sand-5\b" app-shell/slack/src/styles/tokens.css`
Expected: one line, value `#fbf4e3`.

- [ ] **Step 3: Commit**

```bash
git add app-shell/slack/src/styles/tokens.css
git commit -m "rev/shawns-awesome-project/sbutterfield/slack-star-wars: add --color-rebel-sand primitive palette"
```

---

## Task 4: Remap light-mode `--base-*` semantic tokens

**Files:**
- Modify: `app-shell/slack/src/styles/tokens.css` — section "LIGHT MODE - Semantic Tokens" → "Base Colors"

- [ ] **Step 1: Apply the remap**

Use the Edit tool.

`old_string`:
```css
  /* Base Colors */
  --base-primary: var(--color-white);
  --base-secondary: var(--color-gray-0);
  --base-tertiary: var(--color-gray-5);
  --base-inverse-primary: var(--color-gray-100);
  --base-modal: rgba(29, 28, 29, 0.70);
  --base-highlight-1: var(--color-lagoon-0);
  --base-highlight-2: var(--color-jade-0);
  --base-highlight-3: var(--color-sunflower-0);
  --base-important: var(--color-flamingo-0);
  --base-inverse-highlight-1: var(--color-ocean-70);
  --base-inverse-highlight-2: var(--color-jade-70);
  --base-inverse-highlight-3: var(--color-sunflower-40);
  --base-inverse-important: var(--color-flamingo-60);
```

`new_string`:
```css
  /* Base Colors — Rebel Alliance motif */
  --base-primary: var(--color-rebel-sand-5);
  --base-secondary: var(--color-rebel-sand-0);
  --base-tertiary: var(--color-rebel-sand-10);
  --base-inverse-primary: var(--color-rebel-space-70);
  --base-modal: rgba(10, 22, 40, 0.70);
  --base-highlight-1: var(--color-rebel-orange-0);
  --base-highlight-2: var(--color-jade-0);
  --base-highlight-3: var(--color-sunflower-0);
  --base-important: var(--color-flamingo-0);
  --base-inverse-highlight-1: var(--color-rebel-orange-50);
  --base-inverse-highlight-2: var(--color-jade-70);
  --base-inverse-highlight-3: var(--color-sunflower-40);
  --base-inverse-important: var(--color-flamingo-60);
```

Note: `--base-modal` is recolored from gray-with-alpha to navy-with-alpha so the modal-overlay tint matches the deep-space backdrop.

- [ ] **Step 2: Visual verification**

If dev server is not already running:

```bash
cd app-shell/slack && npm install && npm run dev
```

Then open http://localhost:5173 in a browser. With the OS in **light mode**, you should see:
- Cream-colored main background (instead of pure white)
- Dark-navy sidebar (instead of black/aubergine)

Note: this task only changes `--base-*`, so text colors are still using the gray scale — that's expected and gets fixed in Task 6.

- [ ] **Step 3: Commit**

```bash
git add app-shell/slack/src/styles/tokens.css
git commit -m "rev/shawns-awesome-project/sbutterfield/slack-star-wars: remap light-mode --base-* tokens to rebel palette"
```

---

## Task 5: Remap light-mode `--surface-*` and `--container-*` semantic tokens

**Files:**
- Modify: `app-shell/slack/src/styles/tokens.css` — sections "Surface Colors" and "Container Colors" within light mode block

- [ ] **Step 1: Remap surface tokens**

Use the Edit tool.

`old_string`:
```css
  /* Surface Colors */
  --surface-primary: rgba(29, 28, 29, 0.06);
  --surface-secondary: rgba(29, 28, 29, 0.25);
  --surface-highlight-1: rgba(54, 197, 240, 0.13);
  --surface-highlight-2: rgba(76, 200, 148, 0.25);
  --surface-highlight-3: rgba(255, 198, 0, 0.18);
  --surface-important: rgba(255, 129, 170, 0.13);
  --surface-inverse: rgba(255, 255, 255, 0.18);
  --surface-inverse-highlight-3: rgba(170, 128, 0, 0.70);
```

`new_string`:
```css
  /* Surface Colors — Rebel Alliance motif */
  --surface-primary: rgba(10, 22, 40, 0.06);
  --surface-secondary: rgba(10, 22, 40, 0.25);
  --surface-highlight-1: rgba(232, 132, 76, 0.13);
  --surface-highlight-2: rgba(76, 200, 148, 0.25);
  --surface-highlight-3: rgba(255, 198, 0, 0.18);
  --surface-important: rgba(255, 129, 170, 0.13);
  --surface-inverse: rgba(251, 244, 227, 0.18);
  --surface-inverse-highlight-3: rgba(170, 128, 0, 0.70);
```

The `rgb(10,22,40)` is the navy `#0a1628` in decimal. The `rgb(232,132,76)` is rebel-orange-50 `#e8844c` in decimal. The `rgb(251,244,227)` is rebel-sand-5 `#fbf4e3` in decimal — used for surface-inverse so that white-on-dark surfaces tint as cream rather than pure white.

- [ ] **Step 2: Remap container tokens**

Use the Edit tool.

`old_string`:
```css
  /* Container Colors */
  --container-primary: var(--color-white);
  --container-secondary: var(--color-gray-0);
```

`new_string`:
```css
  /* Container Colors — Rebel Alliance motif */
  --container-primary: var(--color-rebel-sand-5);
  --container-secondary: var(--color-rebel-sand-0);
```

- [ ] **Step 3: Visual verification**

If dev server is not running, start it (see Task 4 step 2). Refresh the browser. Hover/click states (which use `--surface-*`) should now have warm-orange tints instead of cyan/blue tints.

- [ ] **Step 4: Commit**

```bash
git add app-shell/slack/src/styles/tokens.css
git commit -m "rev/shawns-awesome-project/sbutterfield/slack-star-wars: remap light-mode --surface-* and --container-* tokens"
```

---

## Task 6: Remap light-mode `--content-*` and `--outline-*` semantic tokens

**Files:**
- Modify: `app-shell/slack/src/styles/tokens.css` — sections "Content (Text) Colors" and "Outline (Border) Colors" within light mode block

- [ ] **Step 1: Remap content tokens**

Use the Edit tool.

`old_string`:
```css
  /* Content (Text) Colors */
  --content-primary: var(--color-gray-100);
  --content-secondary: var(--color-gray-70);
  --content-tertiary: var(--color-gray-60);
  --content-highlight-1: var(--color-ocean-70);
  --content-highlight-2: var(--color-jade-70);
  --content-highlight-3: var(--color-sunflower-90);
  --content-important: var(--color-flamingo-70);
  --content-inverse-primary: var(--color-white);
  --content-inverse-secondary: var(--color-gray-20);
  --content-inverse-highlight-1: var(--color-ocean-10);
  --content-inverse-highlight-2: var(--color-jade-30);
  --content-inverse-highlight-3: var(--color-sunflower-20);
  --content-inverse-important: var(--color-flamingo-20);
```

`new_string`:
```css
  /* Content (Text) Colors — Rebel Alliance motif */
  --content-primary: var(--color-rebel-space-90);
  --content-secondary: var(--color-rebel-space-50);
  --content-tertiary: var(--color-rebel-space-40);
  --content-highlight-1: var(--color-rebel-orange-60);
  --content-highlight-2: var(--color-jade-70);
  --content-highlight-3: var(--color-sunflower-90);
  --content-important: var(--color-flamingo-70);
  --content-inverse-primary: var(--color-rebel-sand-10);
  --content-inverse-secondary: var(--color-rebel-sand-40);
  --content-inverse-highlight-1: var(--color-rebel-orange-10);
  --content-inverse-highlight-2: var(--color-jade-30);
  --content-inverse-highlight-3: var(--color-sunflower-20);
  --content-inverse-important: var(--color-flamingo-20);
```

- [ ] **Step 2: Remap outline tokens**

Use the Edit tool.

`old_string`:
```css
  /* Outline (Border) Colors */
  --outline-primary: var(--color-gray-50);
  --outline-secondary: rgba(94, 93, 96, 0.45);
  --outline-tertiary: rgba(94, 93, 96, 0.13);
  --outline-highlight-1: var(--color-ocean-70);
  --outline-highlight-1-secondary: rgba(14, 157, 211, 0.20);
  --outline-highlight-2: var(--color-jade-70);
  --outline-highlight-2-secondary: rgba(0, 122, 90, 0.10);
  --outline-highlight-3: var(--color-sunflower-60);
  --outline-highlight-3-secondary: rgba(241, 185, 0, 0.20);
  --outline-important: var(--color-flamingo-60);
  --outline-important-secondary: rgba(224, 30, 90, 0.30);
  --outline-inverse-primary: rgba(248, 248, 248, 0.85);
  --outline-inverse-secondary: rgba(248, 248, 248, 0.55);
  --outline-inverse-tertiary: rgba(248, 248, 248, 0.20);
```

`new_string`:
```css
  /* Outline (Border) Colors — Rebel Alliance motif */
  --outline-primary: var(--color-rebel-space-30);
  --outline-secondary: rgba(31, 58, 95, 0.45);
  --outline-tertiary: rgba(31, 58, 95, 0.13);
  --outline-highlight-1: var(--color-rebel-orange-50);
  --outline-highlight-1-secondary: rgba(232, 132, 76, 0.20);
  --outline-highlight-2: var(--color-jade-70);
  --outline-highlight-2-secondary: rgba(0, 122, 90, 0.10);
  --outline-highlight-3: var(--color-sunflower-60);
  --outline-highlight-3-secondary: rgba(241, 185, 0, 0.20);
  --outline-important: var(--color-flamingo-60);
  --outline-important-secondary: rgba(224, 30, 90, 0.30);
  --outline-inverse-primary: rgba(245, 235, 211, 0.85);
  --outline-inverse-secondary: rgba(245, 235, 211, 0.55);
  --outline-inverse-tertiary: rgba(245, 235, 211, 0.20);
```

The `rgb(31,58,95)` is rebel-space-60 `#1f3a5f` in decimal. The `rgb(245,235,211)` is rebel-sand-10 `#f5ebd3` in decimal.

- [ ] **Step 3: Visual verification (light mode)**

Refresh the browser. With OS in light mode you should now see:
- Body text in dark navy (not pure black)
- Sidebar text in cream/aged paper (not pure white)
- Active channel pill in rebel-orange
- Mention indicators in rebel-orange
- Success pills (✓ synced) STILL in green — confirms semantic-state colors preserved
- Danger/warning indicators STILL in their original red/yellow — confirms semantic-state colors preserved

- [ ] **Step 4: Commit**

```bash
git add app-shell/slack/src/styles/tokens.css
git commit -m "rev/shawns-awesome-project/sbutterfield/slack-star-wars: remap light-mode --content-* and --outline-* tokens"
```

---

## Task 7: Remap dark-mode `--base-*` semantic tokens

**Files:**
- Modify: `app-shell/slack/src/styles/tokens.css` — section "DARK MODE - Semantic Tokens" → "Base Colors" (inside the `@media (prefers-color-scheme: dark)` block)

- [ ] **Step 1: Apply the remap**

Use the Edit tool.

`old_string`:
```css
    /* Base Colors */
    --base-primary: var(--color-gray-5);
    --base-secondary: var(--color-gray-5);
    --base-tertiary: var(--color-gray-10);
    --base-inverse-primary: var(--color-gray-10);
    --base-modal: rgba(16, 18, 20, 0.60);
    --base-highlight-1: var(--color-lagoon-0);
    --base-highlight-2: var(--color-jade-0);
    --base-highlight-3: var(--color-sunflower-0);
    --base-important: var(--color-flamingo-0);
    --base-inverse-highlight-1: var(--color-lagoon-20);
    --base-inverse-highlight-2: var(--color-jade-20);
    --base-inverse-highlight-3: var(--color-sunflower-20);
    --base-inverse-important: var(--color-flamingo-30);
```

`new_string`:
```css
    /* Base Colors — Rebel Alliance motif */
    --base-primary: var(--color-rebel-space-90);
    --base-secondary: var(--color-rebel-space-80);
    --base-tertiary: var(--color-rebel-space-70);
    --base-inverse-primary: var(--color-rebel-space-100);
    --base-modal: rgba(5, 11, 20, 0.60);
    --base-highlight-1: var(--color-rebel-orange-0);
    --base-highlight-2: var(--color-jade-0);
    --base-highlight-3: var(--color-sunflower-0);
    --base-important: var(--color-flamingo-0);
    --base-inverse-highlight-1: var(--color-rebel-orange-40);
    --base-inverse-highlight-2: var(--color-jade-20);
    --base-inverse-highlight-3: var(--color-sunflower-20);
    --base-inverse-important: var(--color-flamingo-30);
```

- [ ] **Step 2: Visual verification (dark mode)**

Switch your OS to dark mode (macOS: System Settings → Appearance → Dark). Refresh the browser. You should see:
- Deep space-navy main background
- Even darker sidebar (rebel-space-100, near-black)
- Active channel pill in rebel-orange (lighter `-40` shade for dark-bg contrast)

Text colors are still using the gray scale until Task 9 fixes them — body text will look wrong (near-black on dark navy = unreadable). That's expected at this stage.

- [ ] **Step 3: Commit**

```bash
git add app-shell/slack/src/styles/tokens.css
git commit -m "rev/shawns-awesome-project/sbutterfield/slack-star-wars: remap dark-mode --base-* tokens to rebel palette"
```

---

## Task 8: Remap dark-mode `--surface-*` and `--container-*` semantic tokens

**Files:**
- Modify: `app-shell/slack/src/styles/tokens.css` — sections "Surface Colors" and "Container Colors" within dark mode block

- [ ] **Step 1: Remap surface tokens**

Use the Edit tool.

`old_string`:
```css
    /* Surface Colors */
    --surface-primary: rgba(248, 248, 248, 0.06);
    --surface-secondary: rgba(248, 248, 248, 0.25);
    --surface-highlight-1: rgba(3, 102, 150, 0.25);
    --surface-highlight-2: rgba(16, 111, 77, 0.33);
    --surface-highlight-3: rgba(255, 198, 0, 0.18);
    --surface-important: rgba(180, 21, 65, 0.25);
    --surface-inverse: rgba(255, 255, 255, 0.18);
    --surface-inverse-highlight-3: rgba(160, 115, 0, 0.18);
```

`new_string`:
```css
    /* Surface Colors — Rebel Alliance motif */
    --surface-primary: rgba(245, 235, 211, 0.06);
    --surface-secondary: rgba(245, 235, 211, 0.25);
    --surface-highlight-1: rgba(244, 162, 97, 0.20);
    --surface-highlight-2: rgba(16, 111, 77, 0.33);
    --surface-highlight-3: rgba(255, 198, 0, 0.18);
    --surface-important: rgba(180, 21, 65, 0.25);
    --surface-inverse: rgba(245, 235, 211, 0.18);
    --surface-inverse-highlight-3: rgba(160, 115, 0, 0.18);
```

The `rgb(245,235,211)` is rebel-sand-10 — surface tints in dark mode are cream-colored rather than pure white. The `rgb(244,162,97)` is rebel-orange-40.

- [ ] **Step 2: Remap container tokens**

Use the Edit tool.

`old_string`:
```css
    /* Container Colors */
    --container-primary: var(--color-gray-10);
    --container-secondary: var(--color-gray-10);
```

`new_string`:
```css
    /* Container Colors — Rebel Alliance motif */
    --container-primary: var(--color-rebel-space-80);
    --container-secondary: var(--color-rebel-space-70);
```

The two values intentionally diverge (`-80` for primary, `-70` for secondary) so containers visually lift above the base rebel-space-90 background. The original code had both at gray-10 — a minor improvement.

- [ ] **Step 3: Visual verification (dark mode)**

Refresh the browser in dark mode. Hover and active states should tint warm orange. Floating containers (modals, popovers if present) should show navy backgrounds slightly lighter than the page background.

- [ ] **Step 4: Commit**

```bash
git add app-shell/slack/src/styles/tokens.css
git commit -m "rev/shawns-awesome-project/sbutterfield/slack-star-wars: remap dark-mode --surface-* and --container-* tokens"
```

---

## Task 9: Remap dark-mode `--content-*` and `--outline-*` semantic tokens

**Files:**
- Modify: `app-shell/slack/src/styles/tokens.css` — sections "Content (Text) Colors" and "Outline (Border) Colors" within dark mode block

- [ ] **Step 1: Remap content tokens**

Use the Edit tool. Note: this task fixes the legacy bug where `--content-primary` was set to `--color-gray-100` (near-black) in BOTH light and dark mode in the original tokens — the spec calls this out explicitly.

`old_string`:
```css
    /* Content (Text) Colors */
    --content-primary: var(--color-gray-100);
    --content-secondary: var(--color-gray-70);
    --content-tertiary: var(--color-gray-60);
    --content-highlight-1: var(--color-lagoon-60);
    --content-highlight-2: var(--color-jade-60);
    --content-highlight-3: var(--color-sunflower-60);
    --content-important: var(--color-flamingo-60);
    --content-inverse-primary: var(--color-gray-100);
    --content-inverse-secondary: var(--color-gray-70);
    --content-inverse-highlight-1: var(--color-lagoon-60);
    --content-inverse-highlight-2: var(--color-jade-60);
    --content-inverse-highlight-3: var(--color-sunflower-60);
    --content-inverse-important: var(--color-flamingo-60);
```

`new_string`:
```css
    /* Content (Text) Colors — Rebel Alliance motif (also fixes upstream content-primary bug) */
    --content-primary: var(--color-rebel-sand-10);
    --content-secondary: var(--color-rebel-sand-40);
    --content-tertiary: var(--color-rebel-sand-50);
    --content-highlight-1: var(--color-rebel-orange-40);
    --content-highlight-2: var(--color-jade-60);
    --content-highlight-3: var(--color-sunflower-60);
    --content-important: var(--color-flamingo-60);
    --content-inverse-primary: var(--color-rebel-sand-10);
    --content-inverse-secondary: var(--color-rebel-sand-40);
    --content-inverse-highlight-1: var(--color-rebel-orange-40);
    --content-inverse-highlight-2: var(--color-jade-60);
    --content-inverse-highlight-3: var(--color-sunflower-60);
    --content-inverse-important: var(--color-flamingo-60);
```

- [ ] **Step 2: Remap outline tokens**

Use the Edit tool.

`old_string`:
```css
    /* Outline (Border) Colors */
    --outline-primary: var(--color-gray-50);
    --outline-secondary: rgba(121, 124, 129, 0.50);
    --outline-tertiary: rgba(121, 124, 129, 0.30);
    --outline-highlight-1: var(--color-lagoon-60);
    --outline-highlight-1-secondary: rgba(48, 126, 192, 0.20);
    --outline-highlight-2: var(--color-jade-50);
    --outline-highlight-2-secondary: rgba(99, 194, 154, 0.20);
    --outline-highlight-3: var(--color-sunflower-50);
    --outline-highlight-3-secondary: rgba(179, 130, 0, 0.20);
    --outline-important: var(--color-flamingo-50);
    --outline-important-secondary: rgba(217, 76, 117, 0.25);
    --outline-inverse-primary: var(--color-gray-50);
    --outline-inverse-secondary: rgba(121, 124, 129, 0.50);
    --outline-inverse-tertiary: rgba(121, 124, 129, 0.30);
```

`new_string`:
```css
    /* Outline (Border) Colors — Rebel Alliance motif */
    --outline-primary: var(--color-rebel-space-40);
    --outline-secondary: rgba(122, 143, 169, 0.50);
    --outline-tertiary: rgba(122, 143, 169, 0.30);
    --outline-highlight-1: var(--color-rebel-orange-40);
    --outline-highlight-1-secondary: rgba(244, 162, 97, 0.20);
    --outline-highlight-2: var(--color-jade-50);
    --outline-highlight-2-secondary: rgba(99, 194, 154, 0.20);
    --outline-highlight-3: var(--color-sunflower-50);
    --outline-highlight-3-secondary: rgba(179, 130, 0, 0.20);
    --outline-important: var(--color-flamingo-50);
    --outline-important-secondary: rgba(217, 76, 117, 0.25);
    --outline-inverse-primary: var(--color-rebel-space-40);
    --outline-inverse-secondary: rgba(122, 143, 169, 0.50);
    --outline-inverse-tertiary: rgba(122, 143, 169, 0.30);
```

The `rgb(122,143,169)` is rebel-space-20 `#7a8fa9` in decimal — used for translucent borders so they read as muted navy rather than gray.

- [ ] **Step 3: Visual verification (dark mode)**

Refresh the browser in dark mode. Body text should now be cream-colored on the deep-navy background (legible — text was illegible after Task 7). Sidebar text should also be cream. Active channel pill, mentions bar, and primary buttons should show rebel-orange. Success/warning/error states should still be green/yellow/red — confirms semantic-state preservation.

- [ ] **Step 4: Commit**

```bash
git add app-shell/slack/src/styles/tokens.css
git commit -m "rev/shawns-awesome-project/sbutterfield/slack-star-wars: remap dark-mode --content-* and --outline-* tokens"
```

---

## Task 10: Final visual verification (both modes)

**Files:** None modified.

This task is a comprehensive end-to-end visual check.

- [ ] **Step 1: Confirm dev server is running**

If not running:

```bash
cd app-shell/slack && npm run dev
```

Open http://localhost:5173.

- [ ] **Step 2: Light mode pass**

Set OS to light mode. Refresh the browser. Walk through these regions and confirm each:

- **Sidebar** — dark navy (rebel-space-70 `#152642`), cream text
- **Active/selected channel** — rebel-orange-50 (`#e8844c`) background
- **Main background** — warm cream (rebel-sand-5 `#fbf4e3`)
- **Body text** — deep navy (rebel-space-90 `#0a1628`), not pure black
- **Mention indicators / @ mentions** — orange tinted backgrounds
- **Primary buttons** — orange background, navy text
- **Hover states** — warm orange tint, NOT cyan/blue
- **Success states** — green (UNCHANGED)
- **Warning states** — yellow (UNCHANGED)
- **Error states** — red/pink (UNCHANGED)

- [ ] **Step 3: Dark mode pass**

Switch OS to dark mode. Refresh the browser. Walk through:

- **Sidebar** — near-black navy (rebel-space-100 `#050b14`)
- **Main background** — deep space (rebel-space-90 `#0a1628`)
- **Body text** — aged-paper cream (rebel-sand-10 `#f5ebd3`) — must be legible
- **Active/selected channel** — rebel-orange-40 (`#f4a261`) background
- **Containers / popovers** — navy slightly lighter than the page bg
- **Hover states** — warm orange tint, NOT lagoon/blue
- **Success/warning/error states** — UNCHANGED green/yellow/red

- [ ] **Step 4: Final diff scope check**

Run: `git diff origin/p/shawns-awesome-project -- app-shell/slack/src/styles/tokens.css | head -5`
Expected: shows a diff. The diff should ONLY touch this one file (no other files in the rev).

Then run: `git diff --stat origin/p/shawns-awesome-project`
Expected: only 3 files changed across the whole rev:
1. `.gitignore` (from earlier)
2. `app-shell/slack/src/styles/tokens.css` (this work)
3. `docs/superpowers/specs/2026-05-05-slack-star-wars-motif-design.md` (from earlier)
   …plus the plan file we're using right now (`docs/superpowers/plans/2026-05-05-slack-star-wars-motif.md`) if not yet committed.

- [ ] **Step 5: Push the rev**

```bash
git push
```

Expected: pushes new commits without prompting for upstream (rev branch already tracks origin from when it was published).

---

## Self-review checklist

After running the plan, verify:

- [ ] Three new primitive palettes exist: `grep -c "color-rebel-" app-shell/slack/src/styles/tokens.css` returns `36` (12 shades × 3 palettes).
- [ ] No existing primitives renamed: `grep -c "color-ocean-" app-shell/slack/src/styles/tokens.css` still returns `12`. Same for `color-jade-`, `color-flamingo-`, `color-sunflower-`, etc.
- [ ] No leftover `var(--color-ocean-` or `var(--color-lagoon-` references remain in semantic tokens (those were the cyan/blue accents we replaced):
  ```
  grep -n "var(--color-lagoon" app-shell/slack/src/styles/tokens.css
  ```
  Expected: no matches in semantic-token sections (matches in primitive-definition section are fine — those are the source declarations).
- [ ] Light mode and dark mode both visually verified per Task 10.
- [ ] All commits pushed to origin.
