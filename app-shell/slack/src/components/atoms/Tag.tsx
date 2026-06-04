type TagStyle =
  | 'neutral'
  | 'gray'
  | 'horchata'
  | 'honeycomb'
  | 'grass'
  | 'lagoon'
  | 'indigo'
  | 'aubergine'
  | 'flamingo'
  | 'jade'
  | 'ocean';

interface TagProps {
  children: React.ReactNode;
  tagStyle?: TagStyle;
}

const TAG_COLORS: Record<TagStyle, { bg: string; color: string }> = {
  neutral: { bg: 'var(--color-gray-5)', color: 'var(--content-primary)' },
  gray: { bg: 'var(--color-gray-10)', color: 'var(--content-primary)' },
  horchata: { bg: 'var(--color-paprika-5)', color: 'var(--color-paprika-80)' },
  honeycomb: { bg: 'var(--color-sunflower-10)', color: 'var(--color-sunflower-90)' },
  grass: { bg: 'var(--color-jade-5)', color: 'var(--color-jade-90)' },
  lagoon: { bg: 'var(--color-lagoon-10)', color: 'var(--color-lagoon-80)' },
  indigo: { bg: 'var(--color-ocean-60)', color: 'var(--color-white)' },
  aubergine: { bg: 'var(--color-aubergine-80)', color: 'var(--color-white)' },
  flamingo: { bg: 'var(--color-flamingo-50)', color: 'var(--color-white)' },
  jade: { bg: 'var(--color-jade-40)', color: 'var(--color-white)' },
  ocean: { bg: 'var(--color-ocean-50)', color: 'var(--color-white)' },
};

export type { TagStyle };

export function Tag({ children, tagStyle = 'neutral' }: TagProps) {
  const { bg, color } = TAG_COLORS[tagStyle];
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        fontFamily: 'var(--font-sans)',
        fontSize: 'var(--text-micro)',
        fontWeight: 700,
        lineHeight: 'var(--leading-micro)',
        color,
        backgroundColor: bg,
        borderRadius: '4px',
        padding: '2px 8px',
        whiteSpace: 'nowrap',
      }}
    >
      {children}
    </span>
  );
}
