/**
 * App rail icons — Fluent 2 system icons at 24px (#616161 idle,
 * #5B5FC7 active). Chat / Copilot / OneDrive use the canonical
 * Fluent React glyphs from `@fluentui/react-icons` per the Fluent 2
 * iconography spec (https://fluent2.microsoft.design/iconography).
 *
 * Active-state treatment is the Fluent 2 "Filled" variant — every
 * rail icon swaps from its Regular outline (idle, gray) to its
 * Filled silhouette (active, brand purple) so the selected nav
 * destination reads as a solid brand-purple glyph on top of the
 * canonical brand-purple selection bar.  Fluent system icons use
 * their `*24Filled` counterparts; the custom SVGs (Activity bell,
 * Calendar, Calls phone, Apps plus-square) toggle `fill` on the
 * main shape path.
 *
 * The Salesforce row is the only rail icon whose idle state is
 * brand-purple (rather than gray):
 *   - Idle    → SVG cloud outline (3-bump silhouette, brand-purple
 *               stroke, no fill).
 *   - Active  → brand cloud PNG painted brand-purple via a CSS
 *               mask (the full-bleed Salesforce silhouette).
 * Keeps the Salesforce row visually anchored to the brand at all
 * times (it's the only third-party connector on the rail), while
 * giving the idle state the "outline-only" treatment requested in
 * the prototype review.
 */
import type { CSSProperties } from 'react'
import {
  Chat24Regular,
  Chat24Filled,
  CloudArrowUp24Regular,
  CloudArrowUp24Filled,
  Sparkle24Regular,
  Sparkle24Filled,
} from '@fluentui/react-icons'
import sfIcon from '../assets/salesforce/sf-icon.png'

function strokeColor(active?: boolean) {
  return active ? 'text-teams-brand' : 'text-teams-icon'
}

/**
 * CSS mask helper — paints a monochrome PNG with a flat color driven
 * by `bg-*` Tailwind classes (the PNG's alpha channel acts as the
 * mask, so the visible "ink" is whatever background color is set on
 * the element, e.g. `bg-teams-brand`). Used by `IconSalesforce` to
 * recolor the brand cloud PNG into the Teams design-system purple.
 */
function pngMaskStyle(src: string): CSSProperties {
  return {
    WebkitMaskImage: `url(${src})`,
    maskImage: `url(${src})`,
    WebkitMaskRepeat: 'no-repeat',
    maskRepeat: 'no-repeat',
    WebkitMaskSize: 'contain',
    maskSize: 'contain',
    WebkitMaskPosition: 'center',
    maskPosition: 'center',
  }
}

export function IconActivity({ active }: { active?: boolean }) {
  const c = strokeColor(active)
  return (
    <svg className={`size-6 shrink-0 ${c}`} viewBox="0 0 24 24" fill="none" aria-hidden>
      {/*
        Bell — Fluent Alert metaphor.  The bell body switches to
        `fill="currentColor"` when active so the silhouette reads
        as a solid brand-purple bell (matches the Fluent 2
        `Alert24Filled` treatment).  The bell clapper sits below
        the bell body so it remains visible against the chrome
        background in both states.
      */}
      <path
        d="M6 10a6 6 0 1 1 12 0v3.5l1.2 2.3a.8.8 0 0 1-.7 1.2H5.5a.8.8 0 0 1-.7-1.2L6 13.5V10Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
        fill={active ? 'currentColor' : 'none'}
      />
      <path
        d="M10 19a2 2 0 0 0 4 0"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  )
}

/** Fluent system Chat glyph — Regular outline (idle) or Filled silhouette (active). */
export function IconChat({ active }: { active?: boolean }) {
  const c = strokeColor(active)
  const Glyph = active ? Chat24Filled : Chat24Regular
  return <Glyph className={`size-6 shrink-0 ${c}`} aria-hidden />
}

/**
 * Microsoft Copilot rail mark — Fluent system `Sparkle` glyph, the
 * canonical line-icon representation of Microsoft Copilot in Fluent
 * 2 surfaces.  Swaps to the Filled silhouette when active.
 */
export function IconMicrosoftCopilot({ active }: { active?: boolean }) {
  const c = strokeColor(active)
  const Glyph = active ? Sparkle24Filled : Sparkle24Regular
  return <Glyph className={`size-6 shrink-0 ${c}`} aria-hidden />
}

export function IconCalendar({ active }: { active?: boolean }) {
  const c = strokeColor(active)
  return (
    <svg className={`size-6 shrink-0 ${c}`} viewBox="0 0 24 24" fill="none" aria-hidden>
      {/*
        Calendar — outlined body with binders on top + header
        divider across the upper third.  When active, the body
        fills brand-purple and the inner header divider flips to
        white so it still reads against the filled surface (the
        binders extending above the rect remain brand-purple
        against the chrome background).  Matches the Fluent 2
        `CalendarLtr24Filled` treatment.
      */}
      <rect
        x="5"
        y="5.5"
        width="14"
        height="14"
        rx="1.5"
        stroke="currentColor"
        strokeWidth="1.4"
        fill={active ? 'currentColor' : 'none'}
      />
      <path d="M8 4v3.5M16 4v3.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      <path
        d="M5 10.5h14"
        stroke={active ? 'white' : 'currentColor'}
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function IconCalls({ active }: { active?: boolean }) {
  const c = strokeColor(active)
  return (
    <svg className={`size-6 shrink-0 ${c}`} viewBox="0 0 24 24" fill="none" aria-hidden>
      {/*
        Phone handset — single-path silhouette, fills brand-purple
        when active so the icon reads as a solid filled phone
        (matches the Fluent 2 `Call24Filled` treatment).
      */}
      <path
        d="M8.2 3.5h2.8l1.8 4.6-2 .9a9.5 9.5 0 0 0 4.4 4.4l.9-2 4.6 1.8v2.8a2 2 0 0 1-1.8 2c-6.6 0-12-5.4-12-12a2 2 0 0 1 2-2.3Z"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinejoin="round"
        fill={active ? 'currentColor' : 'none'}
      />
    </svg>
  )
}

/**
 * OneDrive rail mark — Fluent system `CloudArrowUp` glyph, the
 * line-icon equivalent of the OneDrive brand cloud-with-arrow shape
 * recommended by the Fluent 2 system iconography spec for system /
 * navigation surfaces (the colorful product-launch icon is reserved
 * for app launchers, not monochrome rails).  Swaps to the Filled
 * silhouette when active.
 */
export function IconFiles({ active }: { active?: boolean }) {
  const c = strokeColor(active)
  const Glyph = active ? CloudArrowUp24Filled : CloudArrowUp24Regular
  return <Glyph className={`size-6 shrink-0 ${c}`} aria-hidden />
}

/**
 * Fluent Add Square — plus in rounded square (Figma Apps tab).
 * Active state matches the Fluent 2 `AppFolder24Filled` treatment:
 * the square fills brand-purple and the plus glyph flips to white
 * so it reads as a knockout on top of the filled chip.
 */
export function IconApps({ active }: { active?: boolean }) {
  const c = strokeColor(active)
  return (
    <svg className={`size-6 shrink-0 ${c}`} viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect
        x="5"
        y="5"
        width="14"
        height="14"
        rx="2"
        stroke="currentColor"
        strokeWidth="1.4"
        fill={active ? 'currentColor' : 'none'}
      />
      <path
        d="M12 8.5v7M8.5 12h7"
        stroke={active ? 'white' : 'currentColor'}
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  )
}

/** Fluent More Horizontal */
export function IconMore({ active }: { active?: boolean }) {
  const c = strokeColor(active)
  return (
    <svg className={`size-6 shrink-0 ${c}`} viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="6" cy="12" r="1.6" fill="currentColor" />
      <circle cx="12" cy="12" r="1.6" fill="currentColor" />
      <circle cx="18" cy="12" r="1.6" fill="currentColor" />
    </svg>
  )
}

export function IconCopilot({ active }: { active?: boolean }) {
  return <IconMicrosoftCopilot active={active} />
}

/**
 * Salesforce cloud (rail icon).
 *
 * Both states render in the Teams brand purple (#5B5FC7) — the
 * Salesforce row is the only rail icon whose idle treatment is
 * brand-purple rather than the gray `#616161` the rest of the
 * rail uses, since it's the only third-party connector on the
 * rail and the brand color anchors it.
 *
 *   - Idle    → brand cloud silhouette rendered as an SVG
 *               OUTLINE (`fill="none"`, 1.5px Fluent-icon-gray
 *               `currentColor` stroke).  Path data is the
 *               canonical 4-bump Salesforce cloud sourced
 *               from `assets/cover-page/sf-logo.svg`, inlined
 *               so the icon can recolor via `currentColor`
 *               (an `<img>` reference to the SVG would be
 *               stuck on the file's hard-coded `#00A1E0`
 *               fill).  `vectorEffect="non-scaling-stroke"`
 *               keeps the stroke at a constant pixel weight
 *               regardless of the icon's render size.
 *   - Active  → same silhouette painted brand-purple via the
 *               `sf-icon.png` CSS mask (FILLED, full-bleed).
 *
 * The outline-to-fill swap is the same active/idle treatment
 * pattern used by the other Fluent rail icons (Activity, Chat,
 * Teams, etc.) — keeps `IconSalesforce` visually paired with
 * its rail siblings while preserving the brand mark across
 * both states.  Combined with the rail's brand-purple
 * selection bar and the brand-purple "Salesforce" label below
 * the icon, the active state reads unambiguously.
 */
export function IconSalesforce({ active }: { active?: boolean }) {
  if (active) {
    return (
      <span
        role="img"
        aria-hidden
        className="size-6 shrink-0 select-none bg-teams-brand"
        style={pngMaskStyle(sfIcon)}
      />
    )
  }
  return (
    <svg
      className="size-6 shrink-0 text-teams-icon"
      viewBox="0 0 80 43"
      fill="none"
      role="img"
      aria-hidden
    >
      {/*
        Iconic 4-bump Salesforce cloud silhouette, traced 1:1
        from `assets/cover-page/sf-logo.svg` so the idle
        outline matches the brand mark the active PNG renders.
        `vectorEffect="non-scaling-stroke"` decouples the
        stroke weight from the viewBox scaling — at the rail's
        24px render width, the 1.5px stroke reads identically
        to the sibling Fluent rail icons.
      */}
      <path
        d="M34.9686 4.68969C36.9031 2.62637 39.5981 1.3451 42.5773 1.3451C46.5374 1.3451 49.9937 3.60663 51.8337 6.96399C53.48 6.21104 55.2631 5.82295 57.0662 5.82516C64.2097 5.82516 70 11.8062 70 19.1854C70 26.5646 64.2097 32.5456 57.0662 32.5456C56.1928 32.5456 55.3411 32.4563 54.5175 32.2863C52.8974 35.2445 49.808 37.244 46.2638 37.244C44.7801 37.244 43.3765 36.8947 42.1278 36.2692C40.4846 40.2265 36.657 43 32.1968 43C27.5522 43 23.5926 39.99 22.0735 35.77C21.3967 35.9162 20.7068 35.9898 20.015 35.9897C14.4839 35.9903 10 31.3517 10 25.6293C9.99588 23.8159 10.456 22.033 11.3347 20.4584C12.2133 18.8837 13.4796 17.5724 15.0075 16.6551C14.3737 15.1597 14.0475 13.5466 14.0495 11.9164C14.0495 5.33469 19.2669 8.10907e-06 25.703 8.10907e-06C27.4959 -0.00213368 29.2651 0.420025 30.8723 1.23353C32.4796 2.04703 33.8815 3.22987 34.9686 4.68969Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}

/**
 * IT Compliance Agent — shield glyph used by the "Compliance"
 * personal-app row on the AppRail.  Regular outline when idle;
 * Fluent 2 "Filled" silhouette (brand purple) when active, matching
 * the same active-state treatment as the other personal-app rows.
 */
export function IconCompliance({ active }: { active?: boolean }) {
  const c = strokeColor(active)
  return (
    <svg className={`size-6 shrink-0 ${c}`} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M12 2 4 5v6c0 5.25 3.5 9.75 8 12 4.5-2.25 8-6.75 8-12V5l-8-3Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
        fill={active ? 'currentColor' : 'none'}
      />
      <path
        d="M8.5 12.2 11 14.7l4.5-5"
        stroke={active ? 'white' : 'currentColor'}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  )
}

export function IconSearch() {
  return (
    <svg className="size-5 text-teams-icon" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="10.5" cy="10.5" r="5.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M15 15l5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}
