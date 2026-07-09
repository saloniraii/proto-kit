/**
 * AudienceCard Molecule
 *
 * Inline card displayed in a chat message stream showing an audience result.
 * Shows audience name, criteria summary, and estimated size.
 * Max width: 400px. No type badge — users don't care about dynamic/static distinction.
 */

interface SampleContact {
  name: string;
  email: string;
  company: string;
}

interface AudienceCardProps {
  name: string;
  criteria: string;
  estimatedSize: number;
  sampleContacts?: SampleContact[];
  onClick?: () => void;
}

/** Format a number with locale-aware thousands separators */
function formatCount(n: number): string {
  return n.toLocaleString();
}

export function AudienceCard({
  name,
  criteria,
  estimatedSize,
  sampleContacts,
  onClick,
}: AudienceCardProps) {
  return (
    <div
      onClick={onClick}
      style={{
        maxWidth: '400px',
        width: '100%',
        border: '1px solid var(--outline-secondary)',
        borderRadius: '8px',
        backgroundColor: 'var(--surface-highlight-1)',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        cursor: onClick ? 'pointer' : 'default',
        fontFamily: 'var(--font-sans)',
      }}
      onMouseEnter={
        onClick
          ? (e) => {
              (e.currentTarget as HTMLDivElement).style.boxShadow =
                '0 1px 4px rgba(0,0,0,0.08)';
            }
          : undefined
      }
      onMouseLeave={
        onClick
          ? (e) => {
              (e.currentTarget as HTMLDivElement).style.boxShadow = 'none';
            }
          : undefined
      }
    >
      {/* Top section: icon + name */}
      <div
        style={{
          display: 'flex',
          gap: '10px',
          alignItems: 'center',
          padding: '12px 14px 8px 14px',
        }}
      >
        {/* People icon */}
        <div
          style={{
            width: '28px',
            height: '28px',
            borderRadius: '6px',
            backgroundColor: 'var(--color-ocean-50)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M5.5 8C6.88071 8 8 6.88071 8 5.5C8 4.11929 6.88071 3 5.5 3C4.11929 3 3 4.11929 3 5.5C3 6.88071 4.11929 8 5.5 8Z"
              fill="white"
            />
            <path
              d="M10.5 8C11.6046 8 12.5 7.10457 12.5 6C12.5 4.89543 11.6046 4 10.5 4C9.39543 4 8.5 4.89543 8.5 6C8.5 7.10457 9.39543 8 10.5 8Z"
              fill="white"
            />
            <path
              d="M1 12.5C1 10.567 2.567 9 4.5 9H6.5C8.433 9 10 10.567 10 12.5V13H1V12.5Z"
              fill="white"
            />
            <path
              d="M10.5 9C12.157 9 13.5 10.343 13.5 12V13H10.5V12.5C10.5 11.257 10.043 10.118 9.293 9.243C9.67 9.087 10.076 9 10.5 9Z"
              fill="white"
            />
          </svg>
        </div>

        {/* Audience name */}
        <p
          style={{
            fontWeight: 700,
            fontSize: '15px',
            lineHeight: '20px',
            color: 'var(--content-primary)',
            margin: 0,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {name}
        </p>
      </div>

      {/* Middle: criteria */}
      <div style={{ padding: '0 14px 10px 14px' }}>
        <p
          style={{
            fontSize: '13px',
            lineHeight: '18px',
            fontWeight: 400,
            color: 'var(--content-secondary)',
            margin: 0,
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {criteria}
        </p>
      </div>

      {/* Bottom: estimated size */}
      <div
        style={{
          padding: '10px 14px 12px 14px',
          borderTop: '1px solid var(--outline-secondary)',
          display: 'flex',
          flexDirection: 'column',
          gap: '6px',
        }}
      >
        <span
          style={{
            fontSize: '12px',
            lineHeight: '16px',
            fontWeight: 400,
            color: 'var(--content-secondary)',
            margin: 0,
          }}
        >
          Est. audience
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span
            style={{
              fontSize: '15px',
              lineHeight: '20px',
              fontWeight: 700,
              color: 'var(--content-primary)',
            }}
          >
            {formatCount(estimatedSize)} contacts
          </span>
          {/* Subtle bar indicator */}
          <div
            style={{
              flex: 1,
              height: '4px',
              borderRadius: '2px',
              backgroundColor: 'var(--outline-secondary)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${Math.min(100, Math.max(10, (estimatedSize / 10000) * 100))}%`,
                height: '100%',
                borderRadius: '2px',
                backgroundColor: 'var(--color-jade-60)',
              }}
            />
          </div>
        </div>
      </div>

      {/* Sample contacts preview */}
      {sampleContacts && sampleContacts.length > 0 && (
        <div
          style={{
            padding: '0 14px 12px 14px',
            display: 'flex',
            flexDirection: 'column',
            gap: '0',
          }}
        >
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--outline-secondary)' }}>
                <th style={{ textAlign: 'left', padding: '6px 6px 6px 0', fontWeight: 600, color: 'var(--content-secondary)' }}>Name</th>
                <th style={{ textAlign: 'left', padding: '6px 6px', fontWeight: 600, color: 'var(--content-secondary)' }}>Email</th>
                <th style={{ textAlign: 'left', padding: '6px 0 6px 6px', fontWeight: 600, color: 'var(--content-secondary)' }}>Company</th>
              </tr>
            </thead>
            <tbody>
              {sampleContacts.map((contact, i) => (
                <tr key={i} style={{ borderBottom: i < sampleContacts.length - 1 ? '1px solid var(--outline-secondary)' : 'none' }}>
                  <td style={{ padding: '5px 6px 5px 0', color: 'var(--content-primary)', whiteSpace: 'nowrap' }}>{contact.name}</td>
                  <td style={{ padding: '5px 6px', color: 'var(--content-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '120px' }}>{contact.email}</td>
                  <td style={{ padding: '5px 0 5px 6px', color: 'var(--content-secondary)', whiteSpace: 'nowrap' }}>{contact.company}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
