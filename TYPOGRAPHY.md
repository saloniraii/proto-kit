# Typography System

Complete typography system extracted from the [Slack Desktop Kit Type Ramp](https://www.figma.com/design/Kstn5T5UMZoHG9KH7WAlGP/Desktop---Slack-Kit?node-id=7564-44609).

## Type Ramp

| Name        | Size | Line Height | Weights                   | CSS Token             | Line Height Token       |
|-------------|------|-------------|---------------------------|-----------------------|-------------------------|
| **Headline**| 28px | 34px        | Black (900)               | `--text-headline`     | `--leading-headline`    |
| **Title**   | 22px | 30px        | Black (900)               | `--text-title`        | `--leading-title`       |
| **Subtitle**| 18px | 24px        | Black (900), Bold (700), Regular (400) | `--text-subtitle` | `--leading-subtitle` |
| **Large Body** | 18px | 27px     | Black (900), Bold (700), Regular (400) | `--text-large-body` | `--leading-large-body` |
| **Body**    | 15px | 22px        | Black (900), Bold (700), Regular (400) | `--text-base` | `--leading-base` |
| **Caption** | 13px | 18px        | Bold (700), Regular (400) | `--text-caption`      | `--leading-caption`     |
| **Micro**   | 12px | 18px        | Bold (700), Regular (400) | `--text-micro`        | `--leading-micro`       |

## Font Family

Primary font: **Lato**

```css
--font-sans: 'Lato', -apple-system, BlinkMacSystemFont, 'Segoe UI', ...
--font-mono: 'Monaco', 'Menlo', 'Consolas', 'Courier New', monospace
```

## Font Weights

```css
--weight-regular: 400  /* Regular/Normal */
--weight-bold: 700     /* Bold */
--weight-black: 900    /* Black/Heavy */
```

## Usage

### React Components

```tsx
import { Typography, Headline, Title, Body, Caption } from './components/atoms/Typography';

// Using the base Typography component
<Typography variant="body" weight="bold">Bold text</Typography>

// Using convenience components
<Headline>Page Title</Headline>
<Title>Section Header</Title>
<Body>Regular paragraph text</Body>
<Caption>Timestamp or metadata</Caption>
```

### Direct CSS Custom Properties

```tsx
<div style={{
  fontSize: 'var(--text-base)',
  lineHeight: 'var(--leading-base)',
  fontWeight: 'var(--weight-regular)',
}}>
  Manual typography styling
</div>
```

## Typography Component Props

### `Typography` Props

```typescript
interface TypographyProps {
  variant?: 'headline' | 'title' | 'subtitle' | 'large-body' | 'body' | 'caption' | 'micro';
  weight?: 'regular' | 'bold' | 'black';
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'p' | 'span' | 'div' | 'label';
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}
```

### Convenience Components

Each convenience component has a preset variant and default weight:

- `<Headline>` → variant="headline", weight="black", as="h1"
- `<Title>` → variant="title", weight="black", as="h2"
- `<Subtitle>` → variant="subtitle", weight="black" (configurable), as="h3"
- `<LargeBody>` → variant="large-body", weight="regular" (configurable), as="p"
- `<Body>` → variant="body", weight="regular" (configurable), as="p"
- `<Caption>` → variant="caption", weight="regular" (configurable), as="span"
- `<Micro>` → variant="micro", weight="regular" (configurable), as="span"

## Common Patterns

### Message with Timestamp

```tsx
<div>
  <Body weight="bold">Jane Doe</Body>
  <Body>This is my message content</Body>
  <Caption style={{ color: 'var(--content-tertiary)' }}>2:34 PM</Caption>
</div>
```

### Channel Header

```tsx
<div>
  <Title># general</Title>
  <Body>Company-wide announcements</Body>
</div>
```

### Workspace Title

```tsx
<Headline>My Workspace</Headline>
<Subtitle weight="regular">Design Team • 47 members</Subtitle>
```

### Button Text

```tsx
<Body weight="bold" as="span">Send Message</Body>
```

### Form Labels

```tsx
<Caption weight="bold" as="label">Email Address</Caption>
```

## Design Tokens Reference

All typography tokens are defined in `src/styles/tokens.css`:

### Size Tokens
```css
--text-micro: 12px;
--text-caption: 13px;
--text-base: 15px;
--text-large-body: 18px;
--text-subtitle: 18px;
--text-title: 22px;
--text-headline: 28px;
```

### Line Height Tokens
```css
--leading-micro: 18px;
--leading-caption: 18px;
--leading-base: 22px;
--leading-large-body: 27px;
--leading-subtitle: 24px;
--leading-title: 30px;
--leading-headline: 34px;
```

### Weight Tokens
```css
--weight-regular: 400;
--weight-bold: 700;
--weight-black: 900;
```

## Testing

View the complete type ramp demo at the dev server (http://localhost:5173) which shows:
- All variants with all available weights
- Real-world usage examples
- Visual comparison to Figma specs

## Important Notes

1. **Lato Font**: Make sure the Lato font is loaded (via Google Fonts or local files)
2. **Semantic Colors**: Always use semantic color tokens (`--content-primary`, `--content-secondary`) for text colors
3. **Line Heights**: Slack uses specific line heights for each size - always use the matching token
4. **Weight Availability**: Not all weights are available for all sizes (see table above)

## Related Files

- `src/styles/tokens.css` - Token definitions
- `src/components/atoms/Typography.tsx` - Component implementation
- `src/components/demo/TypeRampDemo.tsx` - Visual demo
- `CLAUDE.md` - Project guidelines and design system overview
