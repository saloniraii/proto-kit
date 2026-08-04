---
description: Component import path conventions — always use @slack/components/ absolute paths
globs: "**/*.tsx,**/*.ts"
alwaysApply: false
paths:
  - "src/**/*.tsx"
  - "src/**/*.ts"
---

# Component Import Conventions

## Absolute imports only

Always use the `@slack/components/` alias for importing other components. Never use relative paths like `../` or `./` for cross-component imports.

```tsx
/* Good */
import { ViewHeader } from '@slack/components/view-header/view-header';
import ChannelTabBar from '@slack/components/channel-tab-bar/channel-tab-bar';
import { SvgIcon } from '@lib/slack-kit/svg-icon/svg-icon';

/* Bad */
import { ViewHeader } from '../../view-header/view-header';
import ChannelTabBar from '../channel-tab-bar/channel-tab-bar';
```

## Exceptions

- **CSS module imports** stay relative (same directory): `import styles from './component.module.css';`
- **Sibling file imports** within the same component directory can be relative: `import { helper } from './utils';`

## Path aliases

| Alias | Maps to |
|-------|---------|
| `@slack/components/*` | `./src/components/*` |
| `@lib/slack-kit/*` | `./src/lib/slack-kit/*` |

## Why

This matches the webapp pattern, makes imports greppable, and avoids brittle relative paths that break when files move.
