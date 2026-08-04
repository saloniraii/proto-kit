# Agent instructions — Teams prototype

## Design source (Phase 1)

1. **Layout & chrome:** [Teams UI Kit — node 10320-831825](https://www.figma.com/design/8GWf5snLniyveqeJ4oOn0v/Microsoft-Teams-UI-Kit--Community-?node-id=10320-831825)
   - File key: `8GWf5snLniyveqeJ4oOn0v`
   - Node: `10320:831825`
2. **App navigation (rail) — variants, states, spacing:** [Teams UI Kit — node 10320-863838](https://www.figma.com/design/8GWf5snLniyveqeJ4oOn0v/Microsoft-Teams-UI-Kit--Community-?node-id=10320-863838)
   - Same file key: `8GWf5snLniyveqeJ4oOn0v`
   - Node: `10320:863838` — use this for rail tabs (rest / hover / selected / badges, etc.), not ad‑hoc guesses.
3. **Tokens / icons / avatars (supporting):** Fluent Color, Fluent Icons, Fluent Avatars (links in project README / plan).
4. **Deferred:** Tableau Next × Microsoft Teams product file — do not drive this shell until explicitly re-enabled.

## Rules

- Prefer **Figma MCP** (`get_design_context`) for spacing and hierarchy before large visual rewrites.
- Keep **`main`** aligned with the canonical frame; park experiments on **`experiment/*`** branches.
- Do not add secrets to the repo; agent keys belong in env + proxy.

