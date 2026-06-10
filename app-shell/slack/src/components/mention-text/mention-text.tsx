/**
 * MentionText
 *
 * Parses text containing @mentions and renders them as clickable links.
 * When clicked, triggers onMentionClick with the username.
 */

import { memo, Fragment } from 'react';

interface MentionTextProps {
  text: string;
  onMentionClick?: (username: string) => void;
}

// Regex to match @Username patterns (letters, spaces, hyphens)
const MENTION_REGEX = /@([A-Za-z][\w\s-]*[A-Za-z\w])/g;

export const MentionText = memo(function MentionText({
  text,
  onMentionClick,
}: MentionTextProps) {
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;

  // Find all @mentions in the text
  text.replace(MENTION_REGEX, (match, username, offset) => {
    // Add text before the mention
    if (offset > lastIndex) {
      parts.push(text.substring(lastIndex, offset));
    }

    // Add the clickable mention
    parts.push(
      <button
        key={`mention-${offset}`}
        onClick={() => onMentionClick?.(username)}
        style={{
          background: 'rgb(var(--dt_color-plt-aubergine-95))',
          color: 'var(--dt_color-content-hgl-1)',
          border: 'none',
          padding: '0 2px',
          cursor: 'pointer',
          fontFamily: 'inherit',
          fontSize: 'inherit',
          fontWeight: 700,
          borderRadius: '2px',
          textDecoration: 'none',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.textDecoration = 'underline';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.textDecoration = 'none';
        }}
      >
        {match}
      </button>
    );

    lastIndex = offset + match.length;
    return match;
  });

  // Add any remaining text after the last mention
  if (lastIndex < text.length) {
    parts.push(text.substring(lastIndex));
  }

  return <>{parts}</>;
});
