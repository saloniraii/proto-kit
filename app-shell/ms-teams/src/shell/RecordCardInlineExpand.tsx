/**
 * Shared chrome for the "inline expand" experience on the
 * current-explore adaptive record cards (Lead / Account / Contact /
 * Opportunity / Account Plan). When `inlineExpand` is enabled on the
 * card it renders this footer instead of opening the right-rail
 * detail panel — clicking the button toggles the card between a
 * compact preview and a fully-expanded body that mirrors the
 * right-rail panel's field set.
 *
 * Kept here (rather than in any one card file) so every adaptive
 * card shares the same chevron, button styling, and divider
 * treatment — and so visual updates only have to happen in a single
 * place.
 */

import type { ReactNode } from 'react'
import { Button } from '@fluentui/react-components'
import { ChevronDown16Regular } from '@fluentui/react-icons'

function InlineExpandChevron({ open }: { open: boolean }) {
  return (
    <ChevronDown16Regular
      className={`shrink-0 transition-transform duration-200 ${
        open ? 'rotate-180' : ''
      }`}
    />
  )
}

type FooterProps = {
  /** Toggle state — `true` when the inline body is expanded. */
  open: boolean
  /** Handler — toggles the card between collapsed and expanded. */
  onToggle: () => void
  /**
   * Object type the card represents — used to build the
   * `aria-label` (e.g. "Expand Account details").
   */
  recordTypeLabel: string
  /** When `true` the card is rendered inside a chat bubble (tighter padding). */
  embedded?: boolean
  /** Optional extra footer affordances — rendered to the right of the toggle. */
  trailing?: ReactNode
}

/**
 * Bottom-of-card "Show more / Show less" footer used by the current-
 * explore adaptive record cards. Styled to match the legacy stacked
 * / factset footer (light-gray strip, chevron-on-the-right button)
 * so the affordance reads as a familiar pattern.
 */
export function RecordCardInlineExpandFooter({
  open,
  onToggle,
  recordTypeLabel,
  embedded,
  trailing,
}: FooterProps) {
  const padX = embedded ? 'px-4' : 'px-6'
  const padY = embedded ? 'py-2.5' : 'py-3'
  return (
    <footer
      className={`flex flex-wrap items-center gap-2 bg-[#f5f5f5] ${padX} ${padY}`}
      onClick={(event) => event.stopPropagation()}
    >
      <Button
        appearance="outline"
        iconPosition="after"
        icon={<InlineExpandChevron open={open} />}
        onClick={onToggle}
        aria-expanded={open}
        aria-label={open ? `Collapse ${recordTypeLabel} details` : `Expand ${recordTypeLabel} details`}
      >
        {open ? 'Show less' : 'Show more'}
      </Button>
      {trailing}
    </footer>
  )
}
