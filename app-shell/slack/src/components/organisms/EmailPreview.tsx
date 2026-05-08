import { useEffect, useRef, useState } from 'react';
import type { EditTarget } from './PagePreview';

interface EmailPreviewProps {
  html: string;
  subject: string;
  recipients: string[];
  onElementClick?: (info: { tagName: string; innerText: string; rect: DOMRect }) => void;
  editTarget?: EditTarget | null;
  onEditCommit?: (newText: string) => void;
  onEditCancel?: () => void;
}

export function EmailPreview({
  html,
  subject,
  recipients,
  onElementClick,
  editTarget,
  onEditCommit,
  onEditCancel,
}: EmailPreviewProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [editText, setEditText] = useState('');

  useEffect(() => {
    if (editTarget) setEditText(editTarget.innerText);
  }, [editTarget]);

  useEffect(() => {
    if (iframeRef.current && html) {
      iframeRef.current.srcdoc = html;
    }
  }, [html]);

  useEffect(() => {
    function handleMessage(e: MessageEvent) {
      if (e.data?.type === 'element-click') {
        onElementClick?.({
          tagName: e.data.tagName,
          innerText: e.data.innerText,
          rect: e.data.rect,
        });
      }
    }
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [onElementClick]);

  const toolbarTop = editTarget ? Math.max(4, editTarget.rect.top - 44) : undefined;
  const toolbarLeft = editTarget ? Math.max(4, editTarget.rect.left) : undefined;

  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: '#f4f7fb' }}>
      {/* Email chrome */}
      <div style={{
        background: '#fff',
        borderBottom: '1px solid var(--outline-tertiary)',
        padding: '12px 20px',
        flexShrink: 0,
        display: 'flex',
        flexDirection: 'column',
        gap: '6px',
      }}>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'baseline' }}>
          <span style={labelStyle}>From</span>
          <span style={valueStyle}>carmen@finpath.ai</span>
        </div>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'baseline' }}>
          <span style={labelStyle}>To</span>
          <span style={valueStyle}>{recipients.join(', ') || 'No recipients selected'}</span>
        </div>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'baseline' }}>
          <span style={labelStyle}>Subject</span>
          <span style={{ ...valueStyle, fontWeight: 700 }}>{subject}</span>
        </div>
      </div>

      {/* Email iframe */}
      <div ref={containerRef} style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
        <iframe
          ref={iframeRef}
          srcDoc={html}
          sandbox="allow-scripts allow-same-origin"
          style={{ width: '100%', height: '100%', border: 'none', display: 'block' }}
          title="Email preview"
        />

        {editTarget && (
          <div
            style={{
              position: 'absolute',
              top: Math.max(4, (toolbarTop ?? 0)),
              left: Math.max(4, (toolbarLeft ?? 0)),
              background: '#1d1c1d',
              borderRadius: '6px',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              padding: '4px 6px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
              zIndex: 10,
            }}
          >
            <input
              value={editText}
              onChange={e => setEditText(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter') onEditCommit?.(editText);
                if (e.key === 'Escape') onEditCancel?.();
              }}
              autoFocus
              style={{
                background: '#2d2d2d',
                border: '1px solid #555',
                color: '#fff',
                fontFamily: 'var(--font-sans)',
                fontSize: '13px',
                borderRadius: '4px',
                padding: '4px 8px',
                width: '220px',
                outline: 'none',
              }}
            />
            <button onClick={() => onEditCommit?.(editText)} style={btnStyle('#4A90E2')}>Save</button>
            <button onClick={onEditCancel} style={btnStyle('#555')}>✕</button>
          </div>
        )}
      </div>
    </div>
  );
}

const labelStyle: React.CSSProperties = {
  fontFamily: 'var(--font-sans)',
  fontSize: '12px',
  fontWeight: 700,
  color: 'var(--content-secondary)',
  minWidth: '52px',
  textTransform: 'uppercase',
  letterSpacing: '0.04em',
};

const valueStyle: React.CSSProperties = {
  fontFamily: 'var(--font-sans)',
  fontSize: '13px',
  color: 'var(--content-primary)',
};

function btnStyle(bg: string): React.CSSProperties {
  return {
    background: bg,
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    padding: '4px 10px',
    fontSize: '12px',
    fontWeight: 700,
    cursor: 'pointer',
    fontFamily: 'var(--font-sans)',
  };
}
