# Global Agent Header Controls Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add visual-only Contacts, Settings, and Refresh controls to the right side of the Global Agent Hub header while keeping the segmented view switcher centered.

**Architecture:** Extend the existing `ui-global-agent-hub-header` template with a third header-row child containing Lightning base components. Preserve the existing three-column `minmax(0, 1fr) auto minmax(0, 1fr)` grid so the new controls occupy the right flexible column and the segmented control stays at the true horizontal midpoint.

**Tech Stack:** Lightning Web Components, Lightning Base Components, SLDS 2 design tokens, CSS Grid

## Global Constraints

- The controls are visual only and must not change page state or dispatch events.
- The center segmented control must remain horizontally centered.
- Use `lightning-combobox`, `lightning-button-group`, and `lightning-button-icon`.
- Use SLDS spacing, color, and border tokens.
- Do not use em dashes in user-visible text.
- Do not create a git commit unless the user explicitly requests one.

---

### Task 1: Add right-side header controls

**Files:**
- Modify: `app-shell/lex-slds/src/modules/ui/globalAgentHubHeader/globalAgentHubHeader.html`
- Modify: `app-shell/lex-slds/src/modules/ui/globalAgentHubHeader/globalAgentHubHeader.js`
- Modify: `app-shell/lex-slds/src/modules/ui/globalAgentHubHeader/globalAgentHubHeader.css`

**Interfaces:**
- Consumes: existing `.gah-header__row` grid and `viewTabs` segmented-control data.
- Produces: `objectOptions: Array<{ label: string, value: string }>` and static `_selectedObject = 'contacts'` for `lightning-combobox`.

- [ ] **Step 1: Add static object data**

Add the following members to `GlobalAgentHubHeader`:

```js
_selectedObject = 'contacts';

get objectOptions() {
    return [{ label: 'Contacts', value: 'contacts' }];
}
```

No change handler is added because the controls are visual only.

- [ ] **Step 2: Add the right-side controls**

After `.gah-view-tabs` and before the end of `.gah-header__row`, add:

```html
<div class="gah-header__controls" aria-label="Object controls">
    <span class="gah-header__controls-label">Object</span>
    <lightning-combobox
        class="gah-header__object-picker"
        label="Object"
        variant="label-hidden"
        value={_selectedObject}
        options={objectOptions}
        dropdown-alignment="right">
    </lightning-combobox>
    <lightning-button-group>
        <lightning-button-icon
            icon-name="utility:settings"
            variant="border-filled"
            alternative-text="Settings"
            title="Settings">
        </lightning-button-icon>
        <lightning-button-icon
            icon-name="utility:refresh"
            variant="border-filled"
            alternative-text="Refresh"
            title="Refresh">
        </lightning-button-icon>
    </lightning-button-group>
</div>
```

- [ ] **Step 3: Place and style the controls**

Add the following CSS:

```css
.gah-header__controls {
    min-width: 0;
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: var(--slds-g-spacing-2, 0.5rem);
}

.gah-header__controls-label {
    color: var(--slds-g-color-on-surface-2, #444444);
    font-size: var(--slds-g-font-scale-base, 0.8125rem);
    white-space: nowrap;
}

.gah-header__object-picker {
    width: 12rem;
    flex: 0 1 12rem;
}
```

The existing row remains:

```css
grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
```

This places the trigger in column 1, segmented switcher in column 2, and controls in column 3.

- [ ] **Step 4: Verify diagnostics**

Run IDE diagnostics against:

```text
app-shell/lex-slds/src/modules/ui/globalAgentHubHeader/globalAgentHubHeader.html
app-shell/lex-slds/src/modules/ui/globalAgentHubHeader/globalAgentHubHeader.js
app-shell/lex-slds/src/modules/ui/globalAgentHubHeader/globalAgentHubHeader.css
```

Expected: no new diagnostics.

- [ ] **Step 5: Run the production build**

Run:

```bash
npm run build
```

from:

```text
app-shell/lex-slds
```

Expected: Vite build completes successfully.

- [ ] **Step 6: Visually verify**

Open the Sales Command Center and verify:

1. Agentforce title and agent dropdown remain on the left.
2. Overview, Monitor, and Optimize remain at the true center.
3. Object, Contacts, Settings, and Refresh render on the right.
4. The controls do not overlap the title or segmented switcher.
5. The agent dropdown and segmented tab navigation continue to work.
