interface ListSendEmailPreviewProps {
  mode: 'idle' | 'generating' | 'preview';
  subject: string;
  preheader: string;
  html: string;
  audienceName: string;
  audienceSize: number;
  /** Preview device — constrains the email body width to simulate a phone. */
  device?: 'desktop' | 'mobile';
  /** When provided, renders a desktop/mobile toggle in the preview header. */
  onDeviceChange?: (device: 'desktop' | 'mobile') => void;
}

export function ListSendEmailPreview({
  mode,
  subject,
  preheader,
  html,
  audienceName,
  audienceSize,
  device = 'desktop',
  onDeviceChange,
}: ListSendEmailPreviewProps) {

  if (mode === 'idle') {
    return (
      <div style={containerStyle}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
          {/* Mail icon */}
          <svg width="48" height="48" viewBox="0 0 48 48" fill="none" style={{ opacity: 0.45 }}>
            <rect x="6" y="12" width="36" height="24" rx="3" stroke="var(--content-tertiary)" strokeWidth="2" fill="none" />
            <path d="M6 15l18 12 18-12" stroke="var(--content-tertiary)" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <p style={{
            fontFamily: 'var(--font-sans)',
            fontSize: 'var(--text-base)',
            color: 'var(--content-secondary)',
            margin: 0,
          }}>
            Your email preview will appear here
          </p>
        </div>
      </div>
    );
  }

  if (mode === 'generating') {
    return (
      <div style={containerStyle}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
          {/* Bouncing dots */}
          <div style={{ display: 'flex', gap: 4 }}>
            {[0, 1, 2].map(i => (
              <div key={i} style={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                background: '#0F2D5A',
                animation: `listSendBounce 1.2s ${i * 0.2}s ease-in-out infinite`,
              }} />
            ))}
          </div>
          <p style={{
            fontFamily: 'var(--font-sans)',
            fontSize: 'var(--text-base)',
            color: '#0F2D5A',
            fontWeight: 600,
            margin: 0,
          }}>
            Drafting your email…
          </p>
          <style>{`
            @keyframes listSendBounce {
              0%, 80%, 100% { transform: scale(0.6); opacity: 0.4; }
              40% { transform: scale(1); opacity: 1; }
            }
          `}</style>
        </div>
      </div>
    );
  }

  // preview mode
  const formattedSize = audienceSize.toLocaleString();

  return (
    <div style={{
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      borderLeft: '1px solid var(--outline-secondary)',
      background: '#f4f7fb',
      minHeight: 0,
    }}>
      {/* Email chrome header */}
      <div style={{
        background: '#fff',
        borderBottom: '1px solid var(--outline-secondary)',
        padding: '12px 20px',
        flexShrink: 0,
        display: 'flex',
        flexDirection: 'column',
        gap: '6px',
      }}>
        {onDeviceChange && (
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '2px' }}>
            <div style={{
              display: 'inline-flex',
              border: '1px solid var(--outline-secondary)',
              borderRadius: '6px',
              overflow: 'hidden',
            }}>
              {(['desktop', 'mobile'] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => onDeviceChange(d)}
                  style={{
                    border: 'none',
                    padding: '5px 10px',
                    fontFamily: 'var(--font-sans)',
                    fontSize: '12px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    background: device === d ? 'var(--color-ocean-50)' : '#fff',
                    color: device === d ? '#fff' : 'var(--content-secondary)',
                  }}
                  aria-pressed={device === d}
                  title={d === 'desktop' ? 'Desktop preview' : 'Mobile preview'}
                >
                  {d === 'desktop' ? (
                    <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
                      <rect x="1.5" y="2.5" width="13" height="9" rx="1" stroke="currentColor" strokeWidth="1.3" />
                      <path d="M5.5 14h5M8 11.5V14" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
                    </svg>
                  ) : (
                    <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
                      <rect x="4.5" y="1.5" width="7" height="13" rx="1.5" stroke="currentColor" strokeWidth="1.3" />
                      <path d="M7 12.5h2" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
                    </svg>
                  )}
                </button>
              ))}
            </div>
          </div>
        )}
        <div style={{ display: 'flex', gap: '8px', alignItems: 'baseline' }}>
          <span style={labelStyle}>From</span>
          <span style={valueStyle}>FinPath AI &lt;campaigns@finpath.ai&gt;</span>
        </div>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'baseline' }}>
          <span style={labelStyle}>To</span>
          <span style={valueStyle}>{audienceName} ({formattedSize} contacts)</span>
        </div>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'baseline' }}>
          <span style={labelStyle}>Subject</span>
          <span style={{ ...valueStyle, fontWeight: 700 }}>{subject}</span>
        </div>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'baseline' }}>
          <span style={labelStyle}>Preheader</span>
          <span style={{ ...valueStyle, color: 'var(--content-tertiary)' }}>{preheader}</span>
        </div>
      </div>

      {/* Email body iframe */}
      <div style={{
        flex: 1,
        position: 'relative',
        overflow: 'auto',
        display: 'flex',
        justifyContent: 'center',
        padding: device === 'mobile' ? '24px 0' : 0,
      }}>
        <iframe
          srcDoc={html}
          sandbox="allow-same-origin"
          style={{
            width: device === 'mobile' ? '390px' : '100%',
            maxWidth: '100%',
            height: '100%',
            minHeight: '500px',
            border: device === 'mobile' ? '1px solid var(--outline-secondary)' : 'none',
            borderRadius: device === 'mobile' ? '12px' : 0,
            display: 'block',
            background: '#fff',
            flexShrink: 0,
          }}
          title="Email preview"
        />
      </div>
    </div>
  );
}

const containerStyle: React.CSSProperties = {
  flex: 1,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  background: '#f4f7fb',
  borderLeft: '1px solid var(--outline-secondary)',
};

const labelStyle: React.CSSProperties = {
  fontFamily: 'var(--font-sans)',
  fontSize: '12px',
  fontWeight: 700,
  color: 'var(--content-secondary)',
  minWidth: '68px',
  textTransform: 'uppercase',
  letterSpacing: '0.04em',
};

const valueStyle: React.CSSProperties = {
  fontFamily: 'var(--font-sans)',
  fontSize: '13px',
  color: 'var(--content-primary)',
};
