# Cat Facts App — Design Spec

## Overview

A Cat Facts app added to the Slack app shell's left-hand NavBar. Users click the tab to see a funny cat image paired with a cat fact, and can cycle through them with a "Next Cat" button.

## Navigation

- New tab in `NavBar.tsx` between "Home" and "DMs"
- Tab ID: `cat-facts`
- Icon: closest paw/cat icon available, or a custom emoji fallback
- Label: "Cat Facts"

## Layout

When the `cat-facts` tab is active:

- The sidebar is **not shown** (same pattern as other non-home tabs)
- The main content area displays a vertically centered layout:
  1. Cat image — centered, max-width ~400px, rounded corners (`var(--radius-md)`)
  2. Fact card — below the image, max-width ~500px, with `var(--base-primary)` background, padded, rounded
  3. "Next Cat" button — below the card, styled as a primary action button
  4. Loading spinner — shown while fetching, replaces image+fact area

## Data Flow

1. On mount and on each "Next Cat" click, fetch in parallel:
   - `https://catfact.ninja/fact` → `{ fact: string }`
   - `https://api.thecatapi.com/v1/images/search` → `[{ url: string }]`
2. Timeout: 3 seconds per request
3. If either request fails or times out, fall back to a hardcoded array
4. Fallback cycling: simple index counter that wraps around

## Fallback Data

File: `src/data/catFactsFallback.ts`

Contains ~8 hardcoded entries, each with:
- `fact: string` — a cat fact
- `imageUrl: string` — a public-domain cat image URL

## Styling

- Follows existing design token conventions
- Dark background: inherits from app (`var(--color-aubergine-80)` region)
- Fact card: `var(--base-primary)` background, `var(--content-primary)` text, `var(--radius-md)` rounding, `16px` padding
- Button: contrasting primary style, `var(--radius-md)`, pointer cursor
- Image: `border-radius: var(--radius-md)`, `object-fit: cover`, max-height ~300px

## Files

| File | Action |
|------|--------|
| `src/components/organisms/CatFactsView.tsx` | Create — main view component |
| `src/data/catFactsFallback.ts` | Create — hardcoded fallback facts + images |
| `src/components/organisms/NavBar.tsx` | Modify — add cat-facts tab between home and dms |
| `src/App.tsx` | Modify — render CatFactsView when activeTab === 'cat-facts' |

## Success Criteria

- Cat Facts tab appears in the NavBar between Home and DMs
- Clicking it shows a cat image + fact
- "Next Cat" loads a new image + fact (from API or fallback)
- App never shows an error state to the user — fallback handles failures silently
- Existing app functionality (Home tab, conversations, detail panel) is unaffected
