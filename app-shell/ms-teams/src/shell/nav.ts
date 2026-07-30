export type ShellNavId =
  | 'activity'
  | 'chat'
  | 'teams'
  | 'calendar'
  | 'calls'
  | 'files'
  | 'salesforce'
  | 'compliance'
  | 'moreApps'
  | 'apps'
  | 'copilot'

export type NavItem = {
  id: ShellNavId
  label: string
  badge?: boolean
}

/**
 * Order matches Tableau × Teams AppBar (Figma 2819:78652) with three
 * tweaks for the Salesforce demo:
 *
 *   - Calendar promoted above Copilot (the `'teams'` row) so meeting
 *     surfaces are reachable without scrolling past Copilot.
 *   - The legacy "Files" row is rebadged as "OneDrive" — the main
 *     stage now renders a OneDrive-styled landing page when this
 *     row is selected.
 *   - OneDrive sits directly above Copilot so the "documents I
 *     touched" surface lives in the upper Microsoft 365 cluster
 *     instead of below Calls.
 */
export const APP_RAIL_ITEMS: NavItem[] = [
  { id: 'activity', label: 'Activity' },
  { id: 'chat', label: 'Chat' },
  { id: 'calendar', label: 'Calendar' },
  { id: 'files', label: 'OneDrive' },
  { id: 'teams', label: 'Copilot' },
  { id: 'calls', label: 'Calls' },
  { id: 'salesforce', label: 'Salesforce' },
  /*
   * IT Compliance Agent Personal App — sits alongside Salesforce as a
   * pinned third-party personal-app tab.  The full multi-persona
   * surface renders inside {@link ComplianceAgentStage} when this row
   * is selected; no PrimaryRail (parallels Salesforce/apps).
   */
  { id: 'compliance', label: 'Compliance' },
  { id: 'moreApps', label: '' },
  { id: 'apps', label: 'Apps' },
]
