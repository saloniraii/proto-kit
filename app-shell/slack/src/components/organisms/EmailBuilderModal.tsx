import React, { useState } from 'react';

interface EmailBuilderModalProps {
  isOpen?: boolean;
  onClose?: () => void;
}

interface BrandTheme {
  id: string;
  name: string;
  colors: string[];
}

const BRAND_THEMES: BrandTheme[] = [
  {
    id: 'default',
    name: 'Default',
    colors: ['#1d9bd1', '#4b4e52', '#1d1c1d', '#ae8370', '#f8f8f8'],
  },
  {
    id: 'earth',
    name: 'Earth',
    colors: ['#2d5016', '#7cb342', '#a5d6a7', '#6d4c41', '#f1f1f1'],
  },
  {
    id: 'royal',
    name: 'Royal',
    colors: ['#673ab7', '#9575cd', '#1d1c1d', '#b0bec5', '#fafafa'],
  },
];

export function EmailBuilderModal({ isOpen = true, onClose }: EmailBuilderModalProps) {
  const [selectedBrand, setSelectedBrand] = useState<string>('default');
  const [aiPrompt, setAiPrompt] = useState<string>('');

  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        padding: '20px',
      }}
    >
      {/* Modal Container */}
      <div
        style={{
          backgroundColor: 'var(--base-primary, #fff)',
          borderRadius: 'var(--radius-lg, 8px)',
          width: '100%',
          maxWidth: '1200px',
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: '20px 24px',
            borderBottom: '1px solid var(--outline-tertiary, #e8e8e8)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <svg
              width="18"
              height="18"
              viewBox="0 0 20 20"
              fill="currentColor"
              style={{ color: 'var(--content-secondary, #616061)' }}
            >
              <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
              <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
            </svg>
            <span
              style={{
                fontSize: 'var(--text-base, 15px)',
                fontWeight: 700,
                color: 'var(--content-primary, #1d1c1d)',
              }}
            >
              &lt;Email Name Here&gt;
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button
              style={{
                background: 'transparent',
                border: '1px solid var(--outline-tertiary, #ddd)',
                padding: '6px 12px',
                borderRadius: 'var(--radius-sm, 4px)',
                fontSize: 'var(--text-sm, 13px)',
                fontWeight: 700,
                color: 'var(--content-primary, #1d1c1d)',
                cursor: 'pointer',
              }}
            >
              Share
            </button>
            <button
              onClick={onClose}
              style={{
                background: 'transparent',
                border: 'none',
                padding: '6px',
                cursor: 'pointer',
                color: 'var(--content-secondary, #616061)',
                borderRadius: 'var(--radius-sm, 4px)',
              }}
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                <path d="M4.646 4.646a.5.5 0 01.708 0L8 7.293l2.646-2.647a.5.5 0 01.708.708L8.707 8l2.647 2.646a.5.5 0 01-.708.708L8 8.707l-2.646 2.647a.5.5 0 01-.708-.708L7.293 8 4.646 5.354a.5.5 0 010-.708z" />
              </svg>
            </button>
          </div>
        </div>

        {/* Email Info Section */}
        <div
          style={{
            padding: '16px 24px',
            backgroundColor: 'var(--surface-primary, #f8f8f8)',
            borderBottom: '1px solid var(--outline-tertiary, #e8e8e8)',
            display: 'flex',
            gap: '12px',
          }}
        >
          <div
            style={{
              width: '36px',
              height: '36px',
              borderRadius: 'var(--radius-sm, 4px)',
              backgroundColor: '#4a56e2',
              color: 'white',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 'var(--text-sm, 14px)',
              fontWeight: 700,
              flexShrink: 0,
            }}
          >
            EM
          </div>
          <div style={{ flex: 1 }}>
            <div>
              <span
                style={{
                  fontSize: 'var(--text-base, 15px)',
                  fontWeight: 700,
                  color: 'var(--content-primary, #1d1c1d)',
                }}
              >
                Erin Meadows
              </span>
              <span
                style={{
                  fontSize: 'var(--text-sm, 13px)',
                  color: 'var(--content-secondary, #616061)',
                  marginLeft: '4px',
                }}
              >
                &lt;erin.meadows@acme.com&gt;
              </span>
            </div>
            <div
              style={{
                fontSize: 'var(--text-sm, 13px)',
                color: 'var(--content-secondary, #616061)',
                marginTop: '2px',
              }}
            >
              to Astrocraft Support
            </div>
            <div
              style={{
                fontSize: 'var(--text-base, 15px)',
                color: 'var(--content-primary, #1d1c1d)',
                lineHeight: 1.5,
                marginTop: '8px',
              }}
            >
              Hi there, I bought a Wizmo 2000 last month and the battery won't hold a charge. It dies in 20 minutes. I need it working before a trip next week. Can you help or send a replacement?
            </div>
          </div>
          <div
            style={{
              fontSize: 'var(--text-xs, 12px)',
              color: 'var(--content-secondary, #616061)',
            }}
          >
            8:01 AM
          </div>
        </div>

        {/* Modal Body */}
        <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
          {/* Left Panel */}
          <div
            style={{
              width: '400px',
              borderRight: '1px solid var(--outline-tertiary, #e8e8e8)',
              backgroundColor: 'var(--base-primary, white)',
              overflowY: 'auto',
              padding: '24px',
            }}
          >
            {/* Insert Element Section */}
            <div style={{ marginBottom: '32px' }}>
              <div
                style={{
                  fontSize: 'var(--text-sm, 13px)',
                  fontWeight: 700,
                  color: 'var(--content-primary, #1d1c1d)',
                  marginBottom: '8px',
                }}
              >
                Insert Element
              </div>
              <div
                style={{
                  fontSize: 'var(--text-sm, 13px)',
                  color: 'var(--content-secondary, #616061)',
                  marginBottom: '16px',
                }}
              >
                Drag any element to add or simply click any element on the Preview
              </div>

              {/* Element Grid */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(5, 1fr)',
                  gap: '8px',
                  marginBottom: '16px',
                }}
              >
                {[
                  { label: 'Paragraph', icon: 'M' },
                  { label: 'Button', icon: 'B' },
                  { label: 'Heading', icon: 'H' },
                  { label: 'List', icon: 'L' },
                  { label: 'Section', icon: 'S' },
                ].map((item) => (
                  <button
                    key={item.label}
                    style={{
                      background: 'var(--base-primary, white)',
                      border: '1px solid var(--outline-tertiary, #ddd)',
                      borderRadius: 'var(--radius-sm, 4px)',
                      padding: '12px 8px',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '6px',
                    }}
                  >
                    <div
                      style={{
                        width: '24px',
                        height: '24px',
                        color: '#1264a3',
                        fontWeight: 700,
                      }}
                    >
                      {item.icon}
                    </div>
                    <span
                      style={{
                        fontSize: 'var(--text-xs, 12px)',
                        color: 'var(--content-primary, #1d1c1d)',
                        textAlign: 'center',
                      }}
                    >
                      {item.label}
                    </span>
                  </button>
                ))}
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, 1fr)',
                  gap: '8px',
                }}
              >
                {[
                  { label: 'Image', icon: 'I' },
                  { label: 'Divider', icon: '—' },
                ].map((item) => (
                  <button
                    key={item.label}
                    style={{
                      background: 'var(--base-primary, white)',
                      border: '1px solid var(--outline-tertiary, #ddd)',
                      borderRadius: 'var(--radius-sm, 4px)',
                      padding: '12px 8px',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '6px',
                    }}
                  >
                    <div
                      style={{
                        width: '24px',
                        height: '24px',
                        color: '#1264a3',
                        fontWeight: 700,
                      }}
                    >
                      {item.icon}
                    </div>
                    <span
                      style={{
                        fontSize: 'var(--text-xs, 12px)',
                        color: 'var(--content-primary, #1d1c1d)',
                        textAlign: 'center',
                      }}
                    >
                      {item.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Brand Section */}
            <div style={{ marginBottom: '32px' }}>
              <div
                style={{
                  fontSize: 'var(--text-sm, 13px)',
                  fontWeight: 700,
                  color: 'var(--content-primary, #1d1c1d)',
                  marginBottom: '12px',
                }}
              >
                Brand
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: '12px',
                  marginBottom: '12px',
                }}
              >
                {BRAND_THEMES.map((theme) => (
                  <button
                    key={theme.id}
                    onClick={() => setSelectedBrand(theme.id)}
                    style={{
                      border:
                        selectedBrand === theme.id
                          ? '2px solid #1264a3'
                          : '2px solid transparent',
                      borderRadius: 'var(--radius-sm, 4px)',
                      padding: '8px',
                      cursor: 'pointer',
                      background: 'var(--base-primary, white)',
                    }}
                  >
                    <div style={{ display: 'flex', gap: '4px', marginBottom: '6px' }}>
                      {theme.colors.map((color, i) => (
                        <div
                          key={i}
                          style={{
                            width: '20px',
                            height: '20px',
                            borderRadius: '50%',
                            backgroundColor: color,
                            border: '2px solid white',
                            boxShadow: '0 0 0 1px #ddd',
                          }}
                        />
                      ))}
                    </div>
                    <div
                      style={{
                        fontSize: 'var(--text-sm, 13px)',
                        color: 'var(--content-primary, #1d1c1d)',
                        fontWeight: 500,
                      }}
                    >
                      {theme.name}
                    </div>
                  </button>
                ))}
              </div>

              <button
                style={{
                  width: '100%',
                  background: 'transparent',
                  border: '1px solid var(--outline-tertiary, #ddd)',
                  padding: '8px 12px',
                  borderRadius: 'var(--radius-sm, 4px)',
                  fontSize: 'var(--text-sm, 13px)',
                  fontWeight: 700,
                  color: 'var(--content-primary, #1d1c1d)',
                  cursor: 'pointer',
                }}
              >
                Create/Upload Brand
              </button>
            </div>

            {/* AI Editing Section */}
            <div>
              <div
                style={{
                  fontSize: 'var(--text-sm, 13px)',
                  fontWeight: 700,
                  color: 'var(--content-primary, #1d1c1d)',
                  marginBottom: '8px',
                }}
              >
                AI Editing
              </div>
              <div
                style={{
                  fontSize: 'var(--text-sm, 13px)',
                  color: 'var(--content-secondary, #616061)',
                  marginBottom: '16px',
                }}
              >
                Select any element to invoke an AI change you want
              </div>

              <textarea
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                placeholder="Generate what you want - e.g. 'friendly promo intro for a summer sale"
                style={{
                  width: '100%',
                  border: '1px solid var(--outline-tertiary, #ddd)',
                  borderRadius: 'var(--radius-sm, 4px)',
                  padding: '10px',
                  fontSize: 'var(--text-sm, 13px)',
                  fontFamily: 'inherit',
                  resize: 'vertical',
                  minHeight: '80px',
                  marginBottom: '12px',
                }}
              />

              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  style={{
                    background: 'white',
                    border: '1px solid #1264a3',
                    color: '#1264a3',
                    padding: '8px 12px',
                    borderRadius: 'var(--radius-sm, 4px)',
                    fontSize: 'var(--text-sm, 13px)',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                  }}
                >
                  <span>⚡</span>
                  Generate/Refine
                </button>
                <button
                  style={{
                    background: 'white',
                    border: '1px solid var(--outline-tertiary, #ddd)',
                    padding: '8px 12px',
                    borderRadius: 'var(--radius-sm, 4px)',
                    fontSize: 'var(--text-sm, 13px)',
                    fontWeight: 700,
                    color: 'var(--content-primary, #1d1c1d)',
                    cursor: 'pointer',
                  }}
                >
                  Undo
                </button>
              </div>
            </div>
          </div>

          {/* Right Panel - Email Preview */}
          <div
            style={{
              flex: 1,
              backgroundColor: 'var(--surface-primary, #f8f8f8)',
              overflowY: 'auto',
              padding: '24px',
            }}
          >
            <div
              style={{
                fontSize: '11px',
                fontWeight: 700,
                color: 'var(--content-secondary, #616061)',
                letterSpacing: '0.5px',
                marginBottom: '16px',
              }}
            >
              EMAIL PREVIEW
            </div>

            {/* Email Content */}
            <div
              style={{
                background: 'var(--base-primary, white)',
                borderRadius: 'var(--radius-sm, 4px)',
                border: '1px solid var(--outline-tertiary, #e8e8e8)',
                padding: '32px',
              }}
            >
              {/* Email Header */}
              <div
                style={{
                  background: '#fff4e6',
                  padding: '24px',
                  margin: '-32px -32px 24px -32px',
                  borderRadius: '4px 4px 0 0',
                }}
              >
                <h1
                  style={{
                    fontSize: '24px',
                    fontWeight: 700,
                    color: 'var(--content-primary, #1d1c1d)',
                    margin: 0,
                  }}
                >
                  Summer Sale – 20% Off All Plans!
                </h1>
              </div>

              <p style={{ marginBottom: 0 }}>Hi there,</p>

              <p style={{ lineHeight: 1.6 }}>
                We're excited to announce our biggest sale of the season! For a limited time, enjoy 20% off all plans when you upgrade or renew. Whether you're looking to grow your business, streamline your workflow, or unlock premium features, now is the perfect time to make the move.
              </p>

              <p style={{ lineHeight: 1.6 }}>
                This offer won't last long, so take advantage of these savings while you can. Our team is here to help you find the plan that fits your needs.
              </p>

              <p style={{ lineHeight: 1.6 }}>
                Don't miss out—your upgraded experience is just a click away!
              </p>

              <a
                href="#"
                style={{
                  display: 'inline-block',
                  background: '#ff6f2c',
                  color: 'white',
                  padding: '12px 32px',
                  borderRadius: 'var(--radius-sm, 4px)',
                  textDecoration: 'none',
                  fontSize: 'var(--text-base, 15px)',
                  fontWeight: 700,
                  margin: '24px 0',
                }}
              >
                Shop Now
              </a>

              <div
                style={{
                  fontSize: 'var(--text-xs, 12px)',
                  color: '#868686',
                  textAlign: 'center',
                  marginTop: '32px',
                  paddingTop: '24px',
                  borderTop: '1px solid var(--outline-tertiary, #e8e8e8)',
                }}
              >
                © 2026 Your Company
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div
          style={{
            padding: '20px 24px',
            borderTop: '1px solid var(--outline-tertiary, #e8e8e8)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <button
            onClick={onClose}
            style={{
              background: 'white',
              border: '1px solid var(--outline-tertiary, #ddd)',
              padding: '8px 16px',
              borderRadius: 'var(--radius-sm, 4px)',
              fontSize: 'var(--text-sm, 13px)',
              fontWeight: 700,
              color: 'var(--content-primary, #1d1c1d)',
              cursor: 'pointer',
            }}
          >
            Close
          </button>
          <button
            style={{
              background: '#007a5a',
              color: 'white',
              border: 'none',
              padding: '8px 16px',
              borderRadius: 'var(--radius-sm, 4px)',
              fontSize: 'var(--text-sm, 13px)',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            Save Email
          </button>
        </div>
      </div>
    </div>
  );
}
