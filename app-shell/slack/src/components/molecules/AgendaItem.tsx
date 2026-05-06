import { Button } from '../atoms/Button';

interface AgendaItemProps {
  time: string;
  title: string;
  meta: string;
  attendees: { name: string; color: string }[];
  onPrepClick: () => void;
}

function initials(name: string) {
  return name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
}

export function AgendaItem({ time, title, meta, attendees, onPrepClick }: AgendaItemProps) {
  return (
    <div
      style={{
        padding: '12px 14px',
        display: 'flex',
        alignItems: 'flex-start',
        gap: '12px',
        borderBottom: '1px solid var(--outline-tertiary)',
      }}
    >
      <span style={{ fontFamily: 'var(--font-sans)', fontWeight: 700, fontSize: '12px', color: 'var(--content-tertiary)', whiteSpace: 'nowrap', minWidth: '60px', paddingTop: '2px' }}>
        {time}
      </span>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontFamily: 'var(--font-sans)', fontWeight: 700, fontSize: '13px', color: 'var(--content-primary)', marginBottom: '2px' }}>
          {title}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: 'var(--content-tertiary)' }}>
          <span style={{ display: 'flex' }}>
            {attendees.map((a, i) => (
              <span
                key={i}
                style={{
                  width: '18px',
                  height: '18px',
                  borderRadius: '4px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '8px',
                  fontWeight: 700,
                  color: '#ffffff',
                  backgroundColor: a.color,
                  marginRight: '-2px',
                  border: '1px solid var(--color-white)',
                }}
              >
                {initials(a.name)}
              </span>
            ))}
          </span>
          <span>{meta}</span>
        </div>
      </div>

      <Button size="sm" variant="secondary" onClick={onPrepClick}>
        📋 Prep
      </Button>
    </div>
  );
}
