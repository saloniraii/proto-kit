import { makeStyles, tokens } from '@fluentui/react-components'

/**
 * Phase 2 + Phase 5 of the Fluent 2 migration — semantic status tones.
 *
 * Before this module existed (and before Griffel), every status pill
 * in the prototype (Opportunity stage, Account Plan status, Lead
 * status, NEW lead pill on the Sales tab, Sales banner, etc.) baked
 * its own raw hex palette into a one-off helper. Three problems with
 * that:
 *
 *   1. Two pills with the same semantic meaning (e.g. "this thing
 *      succeeded") could end up with two different greens.
 *   2. Tailwind default colors (`emerald-100` / `green-700`) drifted
 *      visually away from Fluent 2's canonical palette
 *      (`colorPaletteGreenBackground1` / `Foreground1`).
 *   3. Every new status-bearing surface had to reinvent the wheel.
 *
 * Phase 2 (May '26) centralized the mapping behind `StatusTone` +
 * two Tailwind-class-string helpers. Phase 5 (June '26) moves the
 * helpers onto Griffel + live `tokens.colorPalette*` values so the
 * pill chrome inherits the FluentProvider theme (light / dark / HC)
 * for free instead of pinning hex literals at build time.
 *
 * The legacy `statusPillClasses` / `statusPillClassesNoRing`
 * functions have been retired — surfaces now call the Griffel hooks
 * {@link useStatusPillClasses} (ringed) or
 * {@link useStatusPillClassesNoRing} (no ring) at the top of their
 * component and index into the returned record by tone.
 *
 * Berry → Purple note: Fluent 2's React tokens don't expose the
 * "Berry" palette as top-level `tokens.colorPaletteBerry*`. The
 * closest live equivalent for the "info" tone (in-flight, queued
 * work) is `colorPalettePurple*Background2 / Foreground2`, which
 * matches the prototype's previous `#e6e7f7` / `#3d3e78` literals
 * in spirit.
 */

/** Semantic intent for a status pill — surface-agnostic. */
export type StatusTone =
  | 'success' // green   — Closed Won, Active, "Working" (positive outcome)
  | 'warning' // amber   — Negotiation, in-flight risk
  | 'danger'  // red     — Closed Lost, Unqualified, errors
  | 'info'    // berry → purple — In Progress, queued work
  | 'brand'   // teams   — Approved, "this is a teams-flavored state"
  | 'neutral' // grey    — Draft, Archived, unknown

/* -------------------------------------------------------------------------- */
/* Griffel slots                                                              */
/* -------------------------------------------------------------------------- */

/**
 * Ringed pill variant — background + foreground + 1 px inset ring.
 * Used by surfaces that float the pill on an unbordered card (e.g.
 * Opportunity stage chip, Account Plan status chip) so the ring
 * provides the silhouette contrast.
 *
 * Implemented as `box-shadow: inset 0 0 0 1px ...` rather than a
 * literal `border` so the ring doesn't take any layout box.
 */
const useStatusPillRingedSlots = makeStyles({
  success: {
    backgroundColor: tokens.colorPaletteGreenBackground1,
    color: tokens.colorPaletteGreenForeground1,
    boxShadow: `inset 0 0 0 1px ${tokens.colorPaletteGreenBorder1}`,
  },
  /*
    Warning tone — promoted from Fluent's `colorPaletteYellow*`
    pair (which read as a flat lemon yellow on white) to the
    deeper `#fef3c7` / `#92400e` "gold" pair already used by the
    Lead Status Contacted pill on the Sales-tab listview.  This
    is the same gold the Top-5 Leads icon emphasis uses, so the
    Sales-tab warning-toned chips (Account Type "Prospect",
    Opportunity Stage "Value Proposition" / "Negotiation") and
    the Contacted pill now read as one consistent visual
    language for "in-flight / needs attention" states.  Ring
    color matches the bg's slightly darker amber-200 sibling
    so the chrome still has a defined edge on lighter cards.
  */
  warning: {
    backgroundColor: '#fef3c7',
    color: '#92400e',
    boxShadow: 'inset 0 0 0 1px #fde68a',
  },
  danger: {
    backgroundColor: tokens.colorPaletteRedBackground1,
    color: tokens.colorPaletteRedForeground1,
    boxShadow: `inset 0 0 0 1px ${tokens.colorPaletteRedBorder1}`,
  },
  info: {
    backgroundColor: tokens.colorPalettePurpleBackground2,
    color: tokens.colorPalettePurpleForeground2,
    boxShadow: `inset 0 0 0 1px ${tokens.colorPalettePurpleBorderActive}`,
  },
  brand: {
    backgroundColor: tokens.colorBrandBackground2,
    color: tokens.colorBrandForeground2,
    boxShadow: `inset 0 0 0 1px ${tokens.colorBrandStroke2}`,
  },
  neutral: {
    backgroundColor: tokens.colorNeutralBackground3,
    color: tokens.colorNeutralForeground2,
    boxShadow: `inset 0 0 0 1px ${tokens.colorNeutralStroke2}`,
  },
})

/**
 * No-ring variant — background + foreground only. Used by surfaces
 * that already render their own border or sit inside a bordered
 * container (e.g. the Lead-detail-panel pill, the Sales tab list
 * view pills). Lighter visual weight than the ringed variant.
 */
const useStatusPillNoRingSlots = makeStyles({
  success: {
    backgroundColor: tokens.colorPaletteGreenBackground1,
    color: tokens.colorPaletteGreenForeground1,
  },
  /* Warning gold — see `useStatusPillRingedSlots` for the palette rationale. */
  warning: {
    backgroundColor: '#fef3c7',
    color: '#92400e',
  },
  danger: {
    backgroundColor: tokens.colorPaletteRedBackground1,
    color: tokens.colorPaletteRedForeground1,
  },
  info: {
    backgroundColor: tokens.colorPalettePurpleBackground2,
    color: tokens.colorPalettePurpleForeground2,
  },
  brand: {
    backgroundColor: tokens.colorBrandBackground2,
    color: tokens.colorBrandForeground2,
  },
  neutral: {
    backgroundColor: tokens.colorNeutralBackground3,
    color: tokens.colorNeutralForeground2,
  },
})

/* -------------------------------------------------------------------------- */
/* Public hooks                                                               */
/* -------------------------------------------------------------------------- */

/**
 * Returns the full lookup record (tone → Griffel class) for the
 * ringed pill variant. Call once at the top of a component, then
 * index into the result by tone, and combine with the shared
 * `useTeamsTypography().statusPill` slot for the type ramp:
 *
 * ```tsx
 * const typography = useTeamsTypography()
 * const pillClasses = useStatusPillClasses()
 * ...
 * <span
 *   className={`inline-flex items-center rounded-full px-2 py-0.5 ${typography.statusPill} ${pillClasses[tone]}`}
 * />
 * ```
 */
export function useStatusPillClasses(): Record<StatusTone, string> {
  return useStatusPillRingedSlots()
}

/**
 * Returns the full lookup record (tone → Griffel class) for the
 * no-ring pill variant. Same usage pattern as
 * {@link useStatusPillClasses}, just without the inset 1 px ring.
 */
export function useStatusPillClassesNoRing(): Record<StatusTone, string> {
  return useStatusPillNoRingSlots()
}
