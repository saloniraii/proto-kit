# Global Agent Header Controls

## Goal

Add visual-only object and utility controls to the right side of the Global Agent Hub header while keeping the Overview, Monitor, and Optimize switcher centered across the full header width.

## Layout

Use a three-column header row:

1. Left: existing Agentforce title and agent dropdown.
2. Center: existing Overview, Monitor, and Optimize segmented control.
3. Right: new object and utility controls.

The left and right columns use equal flexible widths. The center column uses its intrinsic width, ensuring that the segmented control remains at the true horizontal midpoint.

## Controls

The right-side group contains:

- An "Object" label.
- A Lightning combobox displaying "Contacts".
- A bordered Settings icon button.
- A bordered Refresh icon button.

These controls are visual only. They do not change page state or dispatch events.

## Components

Use Lightning base components:

- `lightning-combobox`
- `lightning-button-group`
- `lightning-button-icon`

The controls remain inside `ui-global-agent-hub-header`. No new component or data module is needed.

## Styling

- Match the compact height and border treatment shown in the reference.
- Align all right-side controls vertically with the title and segmented control.
- Prevent the title or controls from overlapping the centered segmented control.
- Use SLDS spacing, color, and border tokens.
- Preserve the current responsive truncation behavior for the agent title.

## Verification

- Confirm the segmented control remains centered at common desktop widths.
- Confirm the title and right-side controls do not overlap the segmented control.
- Confirm the Contacts value, Settings icon, and Refresh icon render.
- Confirm the existing agent dropdown and segmented tab navigation still work.
