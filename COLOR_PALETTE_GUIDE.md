# Slack Color Palette Implementation Guide

This documents how the Slack Foundations color palette was extracted from Figma and implemented as CSS custom properties. Use this to reproduce the full palette in a forked project.

---

## Source

**Figma File:** [Foundations — Slack Kit](https://www.figma.com/design/hL2w0OnC8bneGgaHblyGpT/%E2%9C%85-Foundations---Slack-Kit?node-id=2422-575)  
**Page:** Palettes (node `2422:575`)  
**Modes:** Light Mode + Dark Mode (separate sections on the same page)

---

## Palette Structure

### Naming Convention

```css
--color-{palette}-{shade}
```

### Shade Scale (per palette)

Each palette has **12 stops**:
```
0, 5, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100
```
- `0` = lightest (backgrounds, highlights)
- `50` = mid-tone (default brand weight)
- `100` = darkest (deep accents, darkest text on that hue)

### Full Palette List (20 palettes)

| Palette | Hue Family | Common Use |
|---------|-----------|------------|
| `gray` | Neutral | Backgrounds, borders, text |
| `jade` | Green | Success, confirmations, primary CTAs |
| `rose` | Red/Pink | Errors, danger buttons |
| `paprika` | Orange | Warm accents |
| `ocean` | Blue | Links, highlights, info |
| `lagoon` | Cyan | Secondary highlights, selections |
| `flamingo` | Magenta/Pink | Important, badges, alerts |
| `sunflower` | Yellow | Warnings, gold accents |
| `aubergine` | Deep Purple | Workspace chrome, Slack brand |
| `horchata` | Warm Tan/Brown | Earthy accents |
| `grass` | Yellow-Green | Nature, growth |
| `cilantro` | True Green | Deep greens |
| `mojito` | Mint Green | Fresh accents |
| `aquarium` | Teal | Calm, medical |
| `indigo` | Blue-Violet | Depth, formality |
| `tomato` | Red-Orange | Alerts, urgency |
| `tangerine` | Orange | Energy, warmth |
| `campfire` | Amber/Orange | Cozy, notifications |
| `honeycomb` | Gold | Tags, status indicators |
| `sangria` | Mauve/Berry | Rich accents |

Plus constants: `--color-white: #ffffff` and `--color-black: #000000`

**Total primitives:** 20 palettes × 12 shades + 2 constants = **242 tokens**

---

## Implementation: `src/styles/tokens.css`

### Primitives (`:root`)

Each palette follows this pattern:

```css
:root {
  /* Color Palette - {Name} ({Description}) */
  --color-{name}-0: #{lightest};
  --color-{name}-5: #{...};
  --color-{name}-10: #{...};
  --color-{name}-20: #{...};
  --color-{name}-30: #{...};
  --color-{name}-40: #{...};
  --color-{name}-50: #{mid};
  --color-{name}-60: #{...};
  --color-{name}-70: #{...};
  --color-{name}-80: #{...};
  --color-{name}-90: #{...};
  --color-{name}-100: #{darkest};
}
```

### Full Hex Values

#### Gray
```css
--color-gray-0: #f8f8f8;
--color-gray-5: #eaeaea;
--color-gray-10: #d7d7da;
--color-gray-20: #cbcccf;
--color-gray-30: #b5b5ba;
--color-gray-40: #9a9a9f;
--color-gray-50: #77757a;
--color-gray-60: #5e5d60;
--color-gray-70: #454447;
--color-gray-80: #333133;
--color-gray-90: #262426;
--color-gray-100: #1d1c1d;
```

#### Jade (Green — Success / Primary)
```css
--color-jade-0: #e3fff3;
--color-jade-5: #c3f6e0;
--color-jade-10: #a5edce;
--color-jade-20: #74dbaf;
--color-jade-30: #4cc894;
--color-jade-40: #2eb67d;
--color-jade-50: #20a271;
--color-jade-60: #178f65;
--color-jade-70: #007a5a;
--color-jade-80: #0e674d;
--color-jade-90: #0c5340;
--color-jade-100: #0a4032;
```

#### Rose (Red/Pink — Danger)
```css
--color-rose-0: #ffe8ea;
--color-rose-5: #ffdde0;
--color-rose-10: #ffd1d6;
--color-rose-20: #ffb6bd;
--color-rose-30: #fa9da6;
--color-rose-40: #fa7c86;
--color-rose-50: #f2606a;
--color-rose-60: #d9454d;
--color-rose-70: #bb2c33;
--color-rose-80: #921d21;
--color-rose-90: #790a0d;
--color-rose-100: #590001;
```

#### Paprika (Orange)
```css
--color-paprika-0: #fff0eb;
--color-paprika-5: #fbdfd5;
--color-paprika-10: #f4c9b9;
--color-paprika-20: #e8a991;
--color-paprika-30: #de8969;
--color-paprika-40: #dc724b;
--color-paprika-50: #d65d30;
--color-paprika-60: #cc4b1b;
--color-paprika-70: #bb3c0c;
--color-paprika-80: #a23004;
--color-paprika-90: #842500;
--color-paprika-100: #611b00;
```

#### Ocean (Blue — Links / Info)
```css
--color-ocean-0: #e6f5fe;
--color-ocean-5: #c2e6fd;
--color-ocean-10: #9ed6fa;
--color-ocean-20: #73bdf3;
--color-ocean-30: #54a9ea;
--color-ocean-40: #3b97dd;
--color-ocean-50: #2985cd;
--color-ocean-60: #1b74b9;
--color-ocean-70: #1264a3;
--color-ocean-80: #0b4c8c;
--color-ocean-90: #093a73;
--color-ocean-100: #122a59;
```

#### Lagoon (Cyan)
```css
--color-lagoon-0: #e3f8ff;
--color-lagoon-5: #c1f0fe;
--color-lagoon-10: #9fe8fd;
--color-lagoon-20: #67d7f8;
--color-lagoon-30: #36c5f0;
--color-lagoon-40: #1cb6eb;
--color-lagoon-50: #0e9dd3;
--color-lagoon-60: #0487be;
--color-lagoon-70: #0071a4;
--color-lagoon-80: #0b527b;
--color-lagoon-90: #1c405f;
--color-lagoon-100: #0d2e45;
```

#### Flamingo (Magenta/Pink — Important)
```css
--color-flamingo-0: #ffe8ef;
--color-flamingo-5: #ffd6e4;
--color-flamingo-10: #ffc4d9;
--color-flamingo-20: #ffa3c2;
--color-flamingo-30: #ff81aa;
--color-flamingo-40: #fa5f90;
--color-flamingo-50: #ef3e75;
--color-flamingo-60: #e01e5a;
--color-flamingo-70: #c01343;
--color-flamingo-80: #9e0b2e;
--color-flamingo-90: #7b041c;
--color-flamingo-100: #59000f;
```

#### Sunflower (Yellow — Warning)
```css
--color-sunflower-0: #fffae0;
--color-sunflower-5: #fff4b8;
--color-sunflower-10: #ffec81;
--color-sunflower-20: #ffd738;
--color-sunflower-30: #ffc600;
--color-sunflower-40: #f1b900;
--color-sunflower-50: #dea900;
--color-sunflower-60: #c79600;
--color-sunflower-70: #aa8000;
--color-sunflower-80: #8b6800;
--color-sunflower-90: #6b5000;
--color-sunflower-100: #4d3900;
```

#### Aubergine (Deep Purple — Brand)
```css
--color-aubergine-0: #f9edff;
--color-aubergine-5: #f6e4ff;
--color-aubergine-10: #f4daff;
--color-aubergine-20: #eabdfb;
--color-aubergine-30: #df9ff4;
--color-aubergine-40: #d389e7;
--color-aubergine-50: #c474d3;
--color-aubergine-60: #a350af;
--color-aubergine-70: #83388a;
--color-aubergine-80: #611f69;
--color-aubergine-90: #4a154b;
--color-aubergine-100: #39063a;
```

#### Horchata (Warm Tan/Brown)
```css
--color-horchata-0: #f4ede4;
--color-horchata-5: #ecdecc;
--color-horchata-10: #e3ceb5;
--color-horchata-20: #d1b18b;
--color-horchata-30: #bf9668;
--color-horchata-40: #ae7f4d;
--color-horchata-50: #9c6c39;
--color-horchata-60: #8a5b2a;
--color-horchata-70: #784c1f;
--color-horchata-80: #663f18;
--color-horchata-90: #543312;
--color-horchata-100: #42280d;
```

#### Grass (Yellow-Green)
```css
--color-grass-0: #f4ffdb;
--color-grass-5: #e5f5b8;
--color-grass-10: #d2eb8c;
--color-grass-20: #b4d758;
--color-grass-30: #9bc339;
--color-grass-40: #85af26;
--color-grass-50: #729c1a;
--color-grass-60: #608813;
--color-grass-70: #50740e;
--color-grass-80: #40600a;
--color-grass-90: #324c08;
--color-grass-100: #243806;
```

#### Cilantro (True Green)
```css
--color-cilantro-0: #f0ffe9;
--color-cilantro-5: #d7f5c8;
--color-cilantro-10: #c0ecaa;
--color-cilantro-20: #94d874;
--color-cilantro-30: #6fc54a;
--color-cilantro-40: #50b12a;
--color-cilantro-50: #379e15;
--color-cilantro-60: #228b07;
--color-cilantro-70: #137700;
--color-cilantro-80: #0b6400;
--color-cilantro-90: #045100;
--color-cilantro-100: #003d00;
```

#### Mojito (Mint Green)
```css
--color-mojito-0: #e9ffec;
--color-mojito-5: #d0f6d7;
--color-mojito-10: #b8eec2;
--color-mojito-20: #87dc9b;
--color-mojito-30: #60ca7e;
--color-mojito-40: #43b868;
--color-mojito-50: #2fa659;
--color-mojito-60: #22954d;
--color-mojito-70: #1a8343;
--color-mojito-80: #1a713c;
--color-mojito-90: #185f34;
--color-mojito-100: #004522;
```

#### Aquarium (Teal)
```css
--color-aquarium-0: #e3ffff;
--color-aquarium-5: #c5f6f7;
--color-aquarium-10: #a9edef;
--color-aquarium-20: #78d7dd;
--color-aquarium-30: #53bfc9;
--color-aquarium-40: #37a8b6;
--color-aquarium-50: #2392a2;
--color-aquarium-60: #167d8e;
--color-aquarium-70: #0d6a7b;
--color-aquarium-80: #085867;
--color-aquarium-90: #054753;
--color-aquarium-100: #033640;
```

#### Indigo (Blue-Violet)
```css
--color-indigo-0: #f0f3fc;
--color-indigo-5: #dce3fa;
--color-indigo-10: #c8d4f8;
--color-indigo-20: #a0b3f3;
--color-indigo-30: #7d95eb;
--color-indigo-40: #5f7be1;
--color-indigo-50: #4864d2;
--color-indigo-60: #3651c0;
--color-indigo-70: #2840a9;
--color-indigo-80: #1e328f;
--color-indigo-90: #112377;
--color-indigo-100: #091861;
```

#### Tomato (Red-Orange)
```css
--color-tomato-0: #ffebeb;
--color-tomato-5: #ffd6d5;
--color-tomato-10: #ffc2be;
--color-tomato-20: #fe9c92;
--color-tomato-30: #f77c69;
--color-tomato-40: #ed6246;
--color-tomato-50: #de4e2b;
--color-tomato-60: #c73c1c;
--color-tomato-70: #ad2e12;
--color-tomato-80: #92220c;
--color-tomato-90: #781a09;
--color-tomato-100: #611307;
```

#### Tangerine (Orange)
```css
--color-tangerine-0: #ffede5;
--color-tangerine-5: #ffe3d6;
--color-tangerine-10: #fed4be;
--color-tangerine-20: #fbb895;
--color-tangerine-30: #f89b6c;
--color-tangerine-40: #f28045;
--color-tangerine-50: #e96825;
--color-tangerine-60: #dc540c;
--color-tangerine-70: #c84600;
--color-tangerine-80: #ac3d00;
--color-tangerine-90: #8b3200;
--color-tangerine-100: #662500;
```

#### Campfire (Amber/Orange)
```css
--color-campfire-0: #fff2e0;
--color-campfire-5: #fde2be;
--color-campfire-10: #fbcc91;
--color-campfire-20: #f6b465;
--color-campfire-30: #ed9027;
--color-campfire-40: #de7a0d;
--color-campfire-50: #cf6c02;
--color-campfire-60: #bc6000;
--color-campfire-70: #a85300;  /* NOTE: was missing in original extraction */
--color-campfire-80: #864300;
--color-campfire-90: #683400;
--color-campfire-100: #4d2600;
```

#### Honeycomb (Gold)
```css
--color-honeycomb-0: #fcf2d9;
--color-honeycomb-5: #fde3aa;
--color-honeycomb-10: #ffd57e;
--color-honeycomb-20: #f4c360;
--color-honeycomb-30: #ecb22e;
--color-honeycomb-40: #e19b06;
--color-honeycomb-50: #d38d00;
--color-honeycomb-60: #c07f00;
--color-honeycomb-70: #a86e00;
--color-honeycomb-80: #8e5b00;
--color-honeycomb-90: #734900;
--color-honeycomb-100: #593900;
```

#### Sangria (Mauve/Berry)
```css
--color-sangria-0: #fff0f6;
--color-sangria-5: #fae1ec;
--color-sangria-10: #f6d2e2;
--color-sangria-20: #edb4ce;
--color-sangria-30: #e296b9;
--color-sangria-40: #d378a3;
--color-sangria-50: #c05b8c;
--color-sangria-60: #b4497e;
--color-sangria-70: #943364;
--color-sangria-80: #7c2852;
--color-sangria-90: #5e1237;
--color-sangria-100: #4d0025;
```

---

## Semantic Token Layer

Primitives are never used directly in components. Instead, semantic tokens reference them for meaning:

### Light Mode (`:root`)

```css
:root {
  /* Base (backgrounds) */
  --base-primary: var(--color-white);
  --base-secondary: var(--color-gray-0);
  --base-tertiary: var(--color-gray-5);
  --base-inverse-primary: var(--color-gray-100);
  --base-modal: rgba(29, 28, 29, 0.70);
  --base-highlight-1: var(--color-lagoon-0);
  --base-highlight-2: var(--color-jade-0);
  --base-highlight-3: var(--color-sunflower-0);
  --base-important: var(--color-flamingo-0);

  /* Surface (overlays, selections) */
  --surface-primary: rgba(29, 28, 29, 0.06);
  --surface-secondary: rgba(29, 28, 29, 0.25);
  --surface-highlight-1: rgba(54, 197, 240, 0.13);
  --surface-highlight-2: rgba(76, 200, 148, 0.25);
  --surface-highlight-3: rgba(255, 198, 0, 0.18);
  --surface-important: rgba(255, 129, 170, 0.13);

  /* Container (cards, panels) */
  --container-primary: var(--color-white);
  --container-secondary: var(--color-gray-0);

  /* Content (text) */
  --content-primary: var(--color-gray-100);
  --content-secondary: var(--color-gray-70);
  --content-tertiary: var(--color-gray-60);
  --content-highlight-1: var(--color-ocean-70);     /* links */
  --content-highlight-2: var(--color-jade-70);      /* success text */
  --content-highlight-3: var(--color-sunflower-90); /* warning text */
  --content-important: var(--color-flamingo-70);    /* error text */
  --content-inverse-primary: var(--color-white);

  /* Outline (borders) */
  --outline-primary: var(--color-gray-50);
  --outline-secondary: rgba(94, 93, 96, 0.45);
  --outline-tertiary: rgba(94, 93, 96, 0.13);
  --outline-highlight-1: var(--color-ocean-70);
  --outline-highlight-2: var(--color-jade-70);
  --outline-important: var(--color-flamingo-60);
}
```

### Dark Mode (`@media (prefers-color-scheme: dark)`)

Same token names, different values — darker backgrounds, lighter text, adjusted highlight colors for contrast on dark surfaces.

---

## How to Reproduce in a Fork

### Step 1: Copy the primitives

Copy all `--color-*` variables from the `:root` block into your `tokens.css`. This gives you the full 242-token primitive palette.

### Step 2: Add the semantic layer

Copy both the light mode `:root` semantic tokens and the `@media (prefers-color-scheme: dark)` block. These provide the indirection that makes dark mode automatic.

### Step 3: Usage rules

1. **Never use primitives directly in components** — always use semantic tokens
2. Exception: Block Kit button variants reference primitive jade/rose directly for the green/red treatment (these are fixed-color brand elements, not theme-dependent)
3. Prefer semantic tokens: `--content-primary` not `--color-gray-100`
4. If you need a color that doesn't have a semantic token, create one that references the primitive

### Step 4: Verify completeness

```bash
# Count primitive tokens (expect ~242)
grep "^  --color-" src/styles/tokens.css | wc -l

# List all palette names
grep "^  --color-" src/styles/tokens.css | sed 's/:.*//' | sed 's/.*--color-//' | sed 's/-[0-9]*$//' | sort -u

# Check each palette has 12 shades
for p in gray jade rose paprika ocean lagoon flamingo sunflower aubergine horchata grass cilantro mojito aquarium indigo tomato tangerine campfire honeycomb sangria; do
  count=$(grep "^  --color-${p}-" src/styles/tokens.css | wc -l)
  echo "$p: $count shades"
done
```

### Known Gap

`--color-campfire-70` was missing in the original extraction — interpolate between campfire-60 (`#bc6000`) and campfire-80 (`#864300`). Approximate value: `#a85300`.

---

## Figma Extraction Process

1. Open the [Foundations Figma file](https://www.figma.com/design/hL2w0OnC8bneGgaHblyGpT/%E2%9C%85-Foundations---Slack-Kit)
2. Navigate to the **Palettes** page (node `2422:575`)
3. Select a palette swatch → Inspect panel shows the fill hex value
4. Each palette is laid out as a vertical column of 12 color swatches (0–100)
5. Light Mode and Dark Mode are side-by-side sections
6. The semantic token mappings come from the **Styles** page in the same file
