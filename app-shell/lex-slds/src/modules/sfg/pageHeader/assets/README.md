# sfg-page-header illustrations

Three self-contained 500×281 SVGs exported from the Figma "Media Asset"
component ([node 7107-1337](https://www.figma.com/design/uyQASqcELpyrsB11N4c9jS/SFGo---Component-Library?node-id=7107-1337)),
one per Lightning-theme variant:

| File | Figma variant | Node ID |
|---|---|---|
| `hero-video.svg` | Lightning + Video | 7107-1340 |
| `hero-guided-tour.svg` | Lightning + Guided Tour | 16343-8097 |
| `hero-image.svg` | Lightning + Image | 7107-1346 |

Each SVG is self-contained — the illustration, sky-blue overlay, 96px
white circle, dark-blue icon glyph, radius and (for the image variant)
outer border are all baked into the file. `pageHeader.js` imports them
with `?url` so Vite emits them as hashed static assets in `dist/`, and
the component simply renders the resolved variant as an `<img>` at the
500×281 aspect frame.

## Overriding per feature

Consumers can swap the built-in SVG for a custom hero on any feature
by passing an absolute URL through the `media-image-url` attribute on
`<sfg-page-header>`. Same 500×281 aspect frame applies.

## Cosmos theme

Only the Lightning variants are shipped today (the feature-page header
runs on Lightning). If a Cosmos surface needs the same media panel
later, drop `hero-video-cosmos.svg` / etc. here and add matching
entries to `MEDIA_SOURCES` in `pageHeader.js`.
