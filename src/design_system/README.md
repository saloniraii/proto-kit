# Flow Design System

The Flow Design System contains Spiff's carefully crafted components for composing user interfaces.

## Table of Contents

- [Useful links](#useful-links)
- [Proposed directory structure](#proposed-directory-structure)

## Useful links

- [Design System slack channel](https://spiffinc.slack.com/archives/C03A41GD8TS)
- [Flow Figma](https://www.figma.com/file/3FmDpIHNrG9hjn1t6LZmBC/Spiff-Design-System---Flow?node-id=6845%3A84829)

## Proposed directory structure

```
- scenes
- shared
- design_system
  - component_name
    - index.tsx
    - Component.tsx
    - Component.test.tsx
    - Component.module.scss
    - Component.stories.mdx
    - components
      - index.tsx
      - SubComponentOne.tsx
      - sub_component_two
        - SubComponentTwo.tsx
        - SubComponentTwo.test.tsx
        - SubComponentTwo.module.scs
    - hooks
      - index.tsx
      - useSomeHook.ts
      - useSomeHook.test.ts
    - stories
      - index.tsx
      - ExampleUsageOne.tsx
      - ExampleUsageTwo.tsx
      - Component.stories.module.scss
```
