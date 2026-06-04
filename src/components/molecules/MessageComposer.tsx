/**
 * MessageComposer Molecule
 *
 * Message input composer for channels
 */

import { useState, useRef, useEffect } from 'react';
import { Icon } from '../atoms/Icon';

interface MessageComposerProps {
  channelName?: string;
  placeholder?: string;
  onSend?: (message: string) => void;
}

export function MessageComposer({ channelName, placeholder, onSend }: MessageComposerProps) {
  const [value, setValue] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const hasContent = value.trim().length > 0;

  // Auto-resize textarea
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, [value]);

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  }

  function send() {
    const trimmed = value.trim();
    if (!trimmed) return;
    onSend?.(trimmed);
    setValue('');
    // Reset height
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  }

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        justifyContent: 'flex-end',
        borderRadius: '8px',
        flexShrink: 0,
        width: '100%',
      }}
    >
      <div
        style={{
          backgroundColor: 'var(--color-white)',
          border: '1px solid var(--outline-secondary)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          justifyContent: 'flex-end',
          overflow: 'clip',
          borderRadius: '8px',
          boxShadow: '0px 1px 3px 0px rgba(0,0,0,0.08)',
          flexShrink: 0,
          width: '100%',
        }}
      >
        {/* Input area */}
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            paddingBottom: '7px',
            paddingTop: '9px',
            paddingLeft: '12px',
            paddingRight: '12px',
            flexShrink: 0,
            width: '100%',
            boxSizing: 'border-box',
          }}
        >
          <textarea
            ref={textareaRef}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder || `Message #${channelName}`}
            rows={1}
            style={{
              flex: '1 0 0',
              fontFamily: 'var(--font-sans)',
              fontWeight: 400,
              fontSize: '15px',
              lineHeight: '22px',
              minWidth: '1px',
              color: 'var(--content-primary)',
              margin: 0,
              background: 'transparent',
              border: 'none',
              outline: 'none',
              resize: 'none',
              overflow: 'hidden',
              padding: 0,
            }}
          />
        </div>

        {/* Action bar */}
        <div
          style={{
            display: 'flex',
            height: '40px',
            alignItems: 'flex-start',
            flexShrink: 0,
            width: '100%',
          }}
        >
          {/* Left actions */}
          <div
            style={{
              display: 'flex',
              gap: '4px',
              height: '40px',
              alignItems: 'center',
              paddingLeft: '8px',
              paddingRight: '4px',
              paddingTop: '4px',
              paddingBottom: '4px',
              flexShrink: 0,
            }}
          >
            {/* Plus button */}
            <div
              style={{
                borderRadius: '24px',
                flexShrink: 0,
                width: '28px',
                height: '28px',
                position: 'relative',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  left: '2px',
                  top: '2px',
                  width: '24px',
                  height: '24px',
                  backgroundColor: 'var(--color-gray-10)',
                  borderRadius: '50%',
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  left: '6px',
                  top: '6px',
                  width: '16px',
                  height: '16px',
                }}
              >
                <Icon name="plus" size={16} color="var(--content-secondary)" />
              </div>
            </div>

            {/* Text formatting */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '1px',
                borderRadius: '4px',
                flexShrink: 0,
                width: '28px',
                height: '28px',
                cursor: 'pointer',
              }}
            >
              <Icon name="text-format" size={18} color="var(--content-secondary)" />
            </div>

            {/* Emoji */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '1px',
                borderRadius: '4px',
                flexShrink: 0,
                width: '28px',
                height: '28px',
                cursor: 'pointer',
              }}
            >
              <Icon name="emoji" size={18} color="var(--content-secondary)" />
            </div>

            {/* Mention */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '1px',
                borderRadius: '4px',
                flexShrink: 0,
                width: '28px',
                height: '28px',
                cursor: 'pointer',
              }}
            >
              <Icon name="mention" size={18} color="var(--content-secondary)" />
            </div>

            {/* Divider */}
            <div
              style={{
                width: '1px',
                height: '20px',
                backgroundColor: 'var(--outline-tertiary)',
                margin: '0 4px',
              }}
            />

            {/* Video */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '1px',
                borderRadius: '4px',
                flexShrink: 0,
                width: '28px',
                height: '28px',
                cursor: 'pointer',
              }}
            >
              <Icon name="video" size={18} color="var(--content-secondary)" />
            </div>

            {/* Microphone */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '1px',
                borderRadius: '4px',
                flexShrink: 0,
                width: '28px',
                height: '28px',
                cursor: 'pointer',
              }}
            >
              <Icon name="microphone" size={18} color="var(--content-secondary)" />
            </div>

            {/* Divider */}
            <div
              style={{
                width: '1px',
                height: '20px',
                backgroundColor: 'var(--outline-tertiary)',
                margin: '0 4px',
              }}
            />

            {/* Shortcuts */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '1px',
                borderRadius: '4px',
                flexShrink: 0,
                width: '28px',
                height: '28px',
                cursor: 'pointer',
              }}
            >
              <Icon name="edit" size={18} color="var(--content-secondary)" />
            </div>
          </div>

          {/* Right - send button and more */}
          <div
            style={{
              display: 'flex',
              flex: '1 0 0',
              alignItems: 'center',
              justifyContent: 'flex-end',
              gap: '4px',
              minWidth: '1px',
              padding: '6px',
            }}
          >
            {/* Send button */}
            <div
              onClick={hasContent ? send : undefined}
              style={{
                backgroundColor: hasContent ? 'var(--color-jade-60)' : 'var(--base-primary)',
                display: 'flex',
                height: '28px',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'clip',
                borderRadius: '4px',
                flexShrink: 0,
                cursor: hasContent ? 'pointer' : 'default',
                transition: 'background-color 0.15s ease',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  height: '100%',
                  alignItems: 'center',
                  justifyContent: 'center',
                  paddingLeft: '8px',
                  paddingRight: '8px',
                }}
              >
                <Icon
                  name="send"
                  size={18}
                  color={hasContent ? 'var(--color-white)' : 'var(--content-secondary)'}
                />
              </div>
            </div>

            {/* More options (caret down) */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '1px',
                borderRadius: '4px',
                flexShrink: 0,
                width: '28px',
                height: '28px',
                cursor: 'pointer',
              }}
            >
              <Icon name="caret-down" size={18} color="var(--content-secondary)" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
