import { makeStyles, tokens } from '@fluentui/react-components'

/**
 * Phase 5 — Griffel hook returning the Teams type-ramp slots.
 *
 * Replaces the four Tailwind `@utility` classes added in Phase 4
 * (`text-teams-card-title`, `-record-type`, `-field-label`,
 * `-status-pill`) with Griffel-generated class names that bind
 * `line-height` and `font-weight` to live Fluent 2 tokens
 * (`tokens.lineHeightBase*` / `tokens.fontWeightSemibold`).
 *
 * Font-sizes intentionally stay as literal 13 / 15 px values:
 * Fluent 2's React type ramp jumps 12 → 14 → 16, and the
 * prototype's Phase 4 decision (Option B — "codify 13 / 15 px")
 * was to preserve the canvas-side measurements rather than snap
 * to the nearest canonical step and accept a 1 px shift on
 * every record-card title and field label. Phase 6 (if the team
 * chooses pixel-perfect Fluent compliance) can swap the literals
 * onto `tokens.fontSizeBase300` / `tokens.fontSizeBase400`; until
 * then, these slots live as a documented Teams extension of the
 * Fluent ramp.
 *
 * Token mappings:
 *
 *   - `cardTitle`   — 15 px (literal) / `lineHeightBase300`
 *                     (20 px) / `fontWeightSemibold`
 *   - `recordType`  — 13 px (literal) / `lineHeightBase200`
 *                     (16 px) / `fontWeightRegular`
 *   - `fieldLabel`  — 13 px (literal) / `lineHeightBase300`
 *                     (20 px) / `fontWeightSemibold`
 *   - `statusPill`  — 13 px (literal) / 18 px (literal, slightly
 *                     tighter than `lineHeightBase300` for compact
 *                     pill silhouettes) / `fontWeightSemibold`
 *
 * Combine the returned class with layout/colour Tailwind utilities
 * via `mergeClasses` so atomic CSS dedupes any overlapping
 * declarations cleanly.
 */
export const useTeamsTypography = makeStyles({
  cardTitle: {
    fontSize: '15px',
    lineHeight: tokens.lineHeightBase300,
    fontWeight: tokens.fontWeightSemibold,
  },
  recordType: {
    fontSize: '13px',
    lineHeight: tokens.lineHeightBase200,
    fontWeight: tokens.fontWeightRegular,
  },
  fieldLabel: {
    fontSize: '13px',
    lineHeight: tokens.lineHeightBase300,
    fontWeight: tokens.fontWeightSemibold,
  },
  statusPill: {
    fontSize: '13px',
    lineHeight: '18px',
    fontWeight: tokens.fontWeightSemibold,
  },
})
