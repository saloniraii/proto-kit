# spiff-appshell

App-shell for use inside [proto-kit](https://git.soma.salesforce.com/scg-design-engineering/proto-kit).

Contains: layout primitives, design system, generic UI components (dropdowns, modals, tables, tooltips, banners, forms, etc.), routing scaffolding, styles.

**Not** contained: Spiff domain code (plans, statements, commissions, formulas, obligations, custom fields/metrics, permissions/policies logic, GraphQL queries, redux slices). Domain-adjacent modules (`redux`, `apollo`, `history`, `o11y`, `policies`, `feature flags`) are stubbed as no-ops so imports resolve. Projects wire real behavior per-revision.

## Layout

```
src/
├── design_system/     Base primitives (buttons, inputs, nav menu)
├── shared/            Layout + generic UI components
├── styles/            Global scss, sass abstracts, fonts, variables
├── lib/               3rd-party wrappers (react-ga)
├── utilities/         Formatters, hooks, generic helpers + stubs for policies/o11y/etc.
├── routes/            Path helper primitives
├── redux/             Stub store + slice actions
└── index.tsx          Placeholder entry; projects replace with real routes
```

## Usage inside proto-kit

Consumed as a submodule at `app-shell/spiff/` on `main`, converted to a subtree on project branches. See proto-kit root `CLAUDE.md`.

