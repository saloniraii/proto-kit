## Overview

All of the icons are SVG files placed in `/src/shared/icons`.
We are using the open-source [Evericons](http://www.evericons.com/) package.

If you want to see all icons available, check the [Storybook](https://app.spiff.com/storybook/path=/story/components-icons--icons) page.

**Important**: All icons from `/images` are deprecated and they will be removed as we replace them with the new icons.

### Usage

```jsx
import AlarmSnoozeIcon from "shared/icons/time/alarm-snooze.svg?react"

const Button = () => (
  <button>
    <AlarmSnoozeIcon />
  </button>
)
```

## How it works

[vite-plugin-svgr](https://github.com/pd4d10/vite-plugin-svgr#readme) allows us to import SVGs as React components. We are providing a [custom template](https://react-svgr.com/docs/custom-templates/) (check `.svgrrc.js`) to wrap the SVG component in our HOC Icon component (`/src/shared/icons/Icon.tsx`) that handles consistent styling for our icons, accepting custom props like `size`, `color`, etc.
If you need to add props to the icons or change existing styling, please keep it consistent across all icons and make the changes in the Icon component. Do NOT change the SVGR template unless necessary.

### Typescript

The `src/shared/icons/index.d.ts` tell Typescript that any .svg file from the shared/icons module should be interpreted as an Icon component. When you import an icon as in the example above, you'll notice that Typescript recognize the default export as an Icon component and will provide intellisense for the correct props (`size`, `color`, etc).

## Custom icons

The custom icons should look consistent with the Evericons package and follow the same standards:

```jsx
<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24">
  <path fill-rule="evenodd" d="..." />
</svg>
```

- Place a custom icon inside the respective category folder (should match the same category and name from [Figma Iconography](https://www.figma.com/file/3FmDpIHNrG9hjn1t6LZmBC/Spiff-Design-System---Flow?node-id=1126%3A6180)).
- Use the `viewBox="0 0 24 24"`.
- The `width` and `height` attributes will be ignored. To keep it consistent with the files from Evericons, you can use `width="24"` and `height="24"`.
- **DO NOT** add a fill/stroke color directly to the .svg file, we use the `currentColor` approach to change the icon color through CSS as needed. (Except for Brand icons, see below)

## Brand icons

The brand icons should have inline fill/stroke colors to keep their visual identity:

```jsx
<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24">
  <path d="..." fill="#B179F4" />
</svg>
```

- Place them inside the brand/ folder.
- Use the `viewBox="0 0 24 24"`.
- The `width` and `height` attributes will be ignored. To keep it consistent with the files from Evericons, you can use `width="24"` and `height="24"`.
- **DO** add any fill/stroke color directly to the .svg file to make sure the icon keeps the essence of the brand visual identity, so the `color` prop will be ignored.
