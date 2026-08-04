import { FluentProvider, teamsLightTheme } from '@fluentui/react-components'
import { TeamsChrome } from './shell/TeamsChrome'

/**
 * Phase 0 of the Fluent 2 migration (see migration plan). We wrap the
 * entire app in `FluentProvider` with the Microsoft-Teams light theme
 * so any subsequently-introduced Fluent UI v9 component (Button,
 * Menu, Dialog, Tab, Input, etc.) inherits the canonical Teams design
 * tokens — colors, typography, radius, motion — instead of falling
 * back to the package's generic web theme.
 *
 * No Fluent UI components are mounted yet, so this commit is a
 * no-visible-diff prerequisite. Bundle cost is the FluentProvider +
 * tree-shaken theme tokens only; component CSS only ships once a
 * specific `<Button>` / `<Menu>` / etc. is imported.
 *
 * Tailwind continues to own layout / spacing / project-specific
 * tokens. Fluent UI's Griffel-generated styles target individual
 * component class names and do not conflict with Tailwind's atomic
 * utilities.
 */
export default function App() {
  return (
    <FluentProvider theme={teamsLightTheme}>
      <TeamsChrome />
    </FluentProvider>
  )
}
