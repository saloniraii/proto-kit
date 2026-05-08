import { useEffect, useRef, useState } from 'react';

interface PagePreviewProps {
  mode: 'idle' | 'generating' | 'preview' | 'html-editor';
  html: string;
  htmlEditorContent: string;
  onHtmlEditorChange: (v: string) => void;
  onHtmlRender: () => void;
  onElementClick?: (info: { tagName: string; innerText: string; rect: DOMRect }) => void;
  editTarget?: EditTarget | null;
  onEditCommit?: (newText: string) => void;
  onEditCancel?: () => void;
}

export interface EditTarget {
  innerText: string;
  rect: { top: number; left: number; width: number; height: number };
}

export function PagePreview({
  mode,
  html,
  htmlEditorContent,
  onHtmlEditorChange,
  onHtmlRender,
  onElementClick,
  editTarget,
  onEditCommit,
  onEditCancel,
}: PagePreviewProps) {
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

  if (mode === 'idle') {
    return (
      <div style={{
        width: '100%', height: '100%',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: '#f4f7fb',
      }}>
        <p style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-base)', color: 'var(--content-secondary)' }}>
          Your page preview will appear here.
        </p>
      </div>
    );
  }

  if (mode === 'generating') {
    return (
      <div style={{
        width: '100%', height: '100%',
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        background: '#f4f7fb', gap: '20px',
      }}>
        <div style={{
          width: '44px', height: '44px',
          border: '4px solid #e4ecf5',
          borderTopColor: '#0F2D5A',
          borderRadius: '50%',
          animation: 'spin 0.8s linear infinite',
        }} />
        <p style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-base)', color: '#0F2D5A', fontWeight: 600 }}>
          Generating your page…
        </p>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (mode === 'html-editor') {
    return (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column' }}>
        <div style={{
          background: '#1e2330', flex: 1, display: 'flex', flexDirection: 'column',
          padding: '16px', gap: '12px', minHeight: 0,
        }}>
          <p style={{ fontFamily: 'var(--font-sans)', fontSize: '13px', color: '#8a9bb5', margin: 0 }}>
            Paste your HTML below and click Render to preview.
          </p>
          <textarea
            value={htmlEditorContent}
            onChange={e => onHtmlEditorChange(e.target.value)}
            spellCheck={false}
            style={{
              flex: 1,
              background: '#13161f',
              color: '#a8d8f0',
              fontFamily: 'var(--font-mono)',
              fontSize: '13px',
              lineHeight: '1.6',
              border: '1px solid #2e3448',
              borderRadius: '6px',
              padding: '14px',
              resize: 'none',
              outline: 'none',
              minHeight: 0,
            }}
          />
          <button
            onClick={onHtmlRender}
            style={{
              alignSelf: 'flex-start',
              background: '#F5A623',
              color: '#fff',
              border: 'none',
              borderRadius: '6px',
              padding: '8px 20px',
              fontSize: '14px',
              fontWeight: 700,
              cursor: 'pointer',
              fontFamily: 'var(--font-sans)',
            }}
          >
            Render
          </button>
        </div>
      </div>
    );
  }

  // preview mode
  const iframeRect = containerRef.current?.getBoundingClientRect();
  const toolbarTop = editTarget && iframeRect
    ? editTarget.rect.top - 44
    : undefined;
  const toolbarLeft = editTarget && iframeRect
    ? editTarget.rect.left
    : undefined;

  return (
    <div ref={containerRef} style={{ width: '100%', height: '100%', position: 'relative' }}>
      <iframe
        ref={iframeRef}
        srcDoc={html}
        sandbox="allow-scripts allow-same-origin"
        style={{ width: '100%', height: '100%', border: 'none', display: 'block' }}
        title="Page preview"
      />

      {/* Floating edit toolbar */}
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
            gap: '2px',
            padding: '4px 6px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
            zIndex: 10,
            flexWrap: 'wrap',
            maxWidth: '420px',
          }}
        >
          {/* Edit text inline */}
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
          <button onClick={() => onEditCommit?.(editText)} style={toolbarBtnStyle('#4A90E2')}>Save</button>
          <button onClick={onEditCancel} style={toolbarBtnStyle('#555')}>✕</button>
        </div>
      )}
    </div>
  );
}

function toolbarBtnStyle(bg: string): React.CSSProperties {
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
