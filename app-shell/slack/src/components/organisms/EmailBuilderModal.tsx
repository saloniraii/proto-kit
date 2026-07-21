/**
 * EmailBuilderModal Organism
 *
 * Modal for building marketing emails with element insertion, brand selection, and AI editing.
 * Uses Slack proto-kit components, tokens, and patterns only.
 */

import { useState, useRef, useEffect } from 'react';
import { Icon } from '../atoms/Icon';
import { Avatar } from '../atoms/Avatar';
import { Typography, Caption, Micro } from '../atoms/Typography';

interface EmailBuilderModalProps {
  isOpen?: boolean;
  onClose?: () => void;
}

interface BrandTheme {
  id: string;
  name: string;
  primaryColor: string;
  accentColor: string;
}

const BRAND_THEMES: BrandTheme[] = [
  {
    id: 'default',
    name: 'Default',
    primaryColor: '#1264a3',
    accentColor: '#ff6f2c',
  },
  {
    id: 'earth',
    name: 'Earth',
    primaryColor: '#2d5016',
    accentColor: '#7cb342',
  },
  {
    id: 'royal',
    name: 'Royal',
    primaryColor: '#673ab7',
    accentColor: '#9575cd',
  },
];

// Header Icon Button (from DetailPanel pattern)
function HeaderIconButton({
  icon,
  label,
  onClick,
}: {
  icon: 'close' | 'share';
  label: string;
  onClick?: () => void;
}) {
  return (
    <button
      aria-label={label}
      onClick={onClick}
      style={{
        width: '28px',
        height: '28px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        border: 'none',
        borderRadius: '4px',
        background: 'none',
        cursor: 'pointer',
        color: 'var(--content-secondary)',
        flexShrink: 0,
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.backgroundColor = 'var(--surface-primary)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.backgroundColor = 'transparent';
      }}
    >
      <Icon name={icon} size={18} color="var(--content-secondary)" />
    </button>
  );
}

// Primary Button
function PrimaryButton({
  children,
  onClick,
  variant = 'primary',
  fullWidth = false,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'success';
  fullWidth?: boolean;
}) {
  const bgColor =
    variant === 'success'
      ? 'var(--color-jade-70)'
      : variant === 'primary'
      ? 'var(--color-ocean-70)'
      : '#ffffff';
  const textColor = variant === 'secondary' ? 'var(--content-primary)' : '#ffffff';
  const borderColor = variant === 'secondary' ? 'var(--outline-tertiary)' : 'transparent';

  return (
    <button
      onClick={onClick}
      style={{
        background: bgColor,
        border: `1px solid ${borderColor}`,
        padding: '8px 16px',
        borderRadius: '4px',
        fontFamily: 'var(--font-sans)',
        fontSize: 'var(--text-caption)',
        fontWeight: 'var(--weight-bold)',
        color: textColor,
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        gap: '4px',
        width: fullWidth ? '100%' : 'auto',
        justifyContent: 'center',
      }}
      onMouseEnter={(e) => {
        if (variant === 'success') {
          e.currentTarget.style.backgroundColor = 'var(--color-jade-80)';
        } else if (variant === 'primary') {
          e.currentTarget.style.backgroundColor = 'var(--color-ocean-80)';
        } else {
          e.currentTarget.style.backgroundColor = 'var(--surface-primary)';
        }
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.backgroundColor = bgColor;
      }}
    >
      {children}
    </button>
  );
}

// Element Button for Insert Element grid
function ElementButton({
  label,
  iconName,
}: {
  label: string;
  iconName: string;
}) {
  return (
    <button
      style={{
        background: '#ffffff',
        border: '1px solid var(--outline-tertiary)',
        borderRadius: '4px',
        padding: '12px 8px',
        cursor: 'pointer',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '6px',
        flexShrink: 0,
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = 'var(--color-ocean-70)';
        e.currentTarget.style.backgroundColor = 'var(--surface-primary)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = 'var(--outline-tertiary)';
        e.currentTarget.style.backgroundColor = '#ffffff';
      }}
    >
      <div style={{ color: 'var(--color-ocean-70)' }}>
        <Icon name={iconName} size={20} />
      </div>
      <Micro weight="regular" style={{ color: 'var(--content-primary)', textAlign: 'center' }}>
        {label}
      </Micro>
    </button>
  );
}

// Inline Editable Field Component
function EditableField({
  value,
  isEditing,
  onEdit,
  onSave,
  onChange,
  multiline = false,
  variant = 'caption',
  weight = 'regular',
  style = {},
}: {
  value: string;
  isEditing: boolean;
  onEdit: () => void;
  onSave: () => void;
  onChange: (value: string) => void;
  multiline?: boolean;
  variant?: 'body' | 'caption';
  weight?: 'regular' | 'bold';
  style?: React.CSSProperties;
}) {
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      if (inputRef.current instanceof HTMLInputElement || inputRef.current instanceof HTMLTextAreaElement) {
        inputRef.current.select();
      }
    }
  }, [isEditing]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !multiline) {
      e.preventDefault();
      onSave();
    } else if (e.key === 'Escape') {
      onSave();
    }
  };

  if (isEditing) {
    const baseStyle = {
      fontFamily: 'var(--font-sans)',
      fontSize: variant === 'body' ? 'var(--text-base)' : 'var(--text-caption)',
      fontWeight: weight === 'bold' ? 'var(--weight-bold)' : 'var(--weight-regular)',
      color: 'var(--content-primary)',
      border: '1px solid var(--color-ocean-70)',
      borderRadius: '4px',
      padding: multiline ? '8px' : '4px 8px',
      outline: 'none',
      backgroundColor: '#ffffff',
      width: '100%',
      boxSizing: 'border-box' as const,
      ...style,
    };

    const selectionStyle = `
      ::selection {
        background-color: #c2e6fd;
        color: var(--content-primary);
      }
    `;

    if (multiline) {
      return (
        <>
          <style>{`textarea${selectionStyle}`}</style>
          <textarea
            ref={inputRef as React.RefObject<HTMLTextAreaElement>}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onBlur={onSave}
            onKeyDown={handleKeyDown}
            style={{ ...baseStyle, resize: 'none' as const, minHeight: '60px' }}
          />
        </>
      );
    }

    return (
      <>
        <style>{`input${selectionStyle}`}</style>
        <input
          ref={inputRef as React.RefObject<HTMLInputElement>}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onSave}
          onKeyDown={handleKeyDown}
          style={baseStyle}
        />
      </>
    );
  }

  return (
    <div
      onClick={onEdit}
      style={{
        cursor: 'pointer',
        borderRadius: '4px',
        padding: multiline ? '8px' : '2px 4px',
        margin: multiline ? '0' : '-2px -4px',
        transition: 'background-color 0.15s',
        ...style,
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.backgroundColor = 'var(--surface-primary)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.backgroundColor = 'transparent';
      }}
    >
      {variant === 'body' ? (
        <Typography variant="body" weight={weight} style={{ margin: 0 }}>
          {value}
        </Typography>
      ) : (
        <Caption weight={weight}>{value}</Caption>
      )}
    </div>
  );
}

// Modern Brand Selector Card
function BrandCard({
  theme,
  selected,
  onClick,
}: {
  theme: BrandTheme;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      style={{
        border: selected ? '2px solid var(--color-ocean-70)' : '1px solid var(--outline-tertiary)',
        borderRadius: '8px',
        padding: '16px',
        cursor: 'pointer',
        background: '#ffffff',
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        transition: 'all 0.2s',
      }}
      onMouseEnter={(e) => {
        if (!selected) {
          e.currentTarget.style.borderColor = 'var(--outline-secondary)';
          e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.08)';
        }
      }}
      onMouseLeave={(e) => {
        if (!selected) {
          e.currentTarget.style.borderColor = 'var(--outline-tertiary)';
          e.currentTarget.style.boxShadow = 'none';
        }
      }}
    >
      <div
        style={{
          display: 'flex',
          gap: '4px',
          flexShrink: 0,
        }}
      >
        <div
          style={{
            width: '32px',
            height: '32px',
            borderRadius: '6px',
            backgroundColor: theme.primaryColor,
            flexShrink: 0,
          }}
        />
        <div
          style={{
            width: '32px',
            height: '32px',
            borderRadius: '6px',
            backgroundColor: theme.accentColor,
            flexShrink: 0,
          }}
        />
      </div>
      <div style={{ flex: 1, textAlign: 'left' }}>
        <Caption weight="bold" style={{ color: 'var(--content-primary)' }}>
          {theme.name}
        </Caption>
      </div>
      {selected && (
        <div style={{ color: 'var(--color-ocean-70)' }}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
            <path d="M13.854 4.146a.5.5 0 010 .708l-7 7a.5.5 0 01-.708 0l-3-3a.5.5 0 11.708-.708L6.5 10.793l6.646-6.647a.5.5 0 01.708 0z" />
          </svg>
        </div>
      )}
    </button>
  );
}

export function EmailBuilderModal({ isOpen = true, onClose }: EmailBuilderModalProps) {
  const [selectedBrand, setSelectedBrand] = useState<string>('default');
  const [aiPrompt, setAiPrompt] = useState<string>('');
  const emailTitle = 'Summer Sale – 20% Off All Plans!';

  // Email header editable fields
  const [fromEmail, setFromEmail] = useState('erin.meadows@acme.com');
  const [toRecipient, setToRecipient] = useState('Astrocraft Support');
  const [preheader, setPreheader] = useState('Hi there, I bought a Wizmo 2000 last month and the battery won\'t hold a charge. It dies in 20 minutes. I need it working before a trip next week. Can you help or send a replacement?');

  // Edit states
  const [editingField, setEditingField] = useState<'fromEmail' | 'toRecipient' | 'preheader' | null>(null);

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
          backgroundColor: '#ffffff',
          borderRadius: '8px',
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
            borderBottom: '1px solid var(--outline-tertiary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Icon name="send" size={18} color="var(--content-secondary)" />
            <Typography variant="body" weight="bold" as="span">
              {emailTitle}
            </Typography>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <PrimaryButton variant="secondary">Share</PrimaryButton>
            <HeaderIconButton icon="close" label="Close" onClick={onClose} />
          </div>
        </div>

        {/* Email Info Section */}
        <div
          style={{
            padding: '16px 24px',
            backgroundColor: '#ffffff',
            borderBottom: '1px solid var(--outline-tertiary)',
            display: 'flex',
            gap: '12px',
          }}
        >
          <div
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '4px',
              backgroundColor: '#4a56e2',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: 'var(--font-sans)',
              fontSize: 'var(--text-sm)',
              fontWeight: 'var(--weight-bold)',
              flexShrink: 0,
            }}
          >
            EM
          </div>
          <div style={{ flex: 1 }}>
            <div>
              <Typography variant="body" weight="bold" as="span">
                Erin Meadows
              </Typography>
              <span style={{ marginLeft: '4px', display: 'inline-block' }}>
                <EditableField
                  value={`<${fromEmail}>`}
                  isEditing={editingField === 'fromEmail'}
                  onEdit={() => setEditingField('fromEmail')}
                  onSave={() => setEditingField(null)}
                  onChange={(val) => {
                    const clean = val.replace(/[<>]/g, '');
                    setFromEmail(clean);
                  }}
                  variant="caption"
                  weight="regular"
                  style={{ color: 'var(--content-secondary)' }}
                />
              </span>
            </div>
            <div style={{ marginTop: '2px' }}>
              <span style={{ color: 'var(--content-secondary)' }}>to </span>
              <EditableField
                value={toRecipient}
                isEditing={editingField === 'toRecipient'}
                onEdit={() => setEditingField('toRecipient')}
                onSave={() => setEditingField(null)}
                onChange={setToRecipient}
                variant="caption"
                weight="regular"
                style={{ color: 'var(--content-secondary)', display: 'inline-block' }}
              />
            </div>
            <div style={{ marginTop: '8px' }}>
              <EditableField
                value={preheader}
                isEditing={editingField === 'preheader'}
                onEdit={() => setEditingField('preheader')}
                onSave={() => setEditingField(null)}
                onChange={setPreheader}
                multiline
                variant="body"
                weight="regular"
                style={{ lineHeight: '22px' }}
              />
            </div>
          </div>
          <Micro weight="regular" style={{ color: 'var(--content-secondary)' }}>
            8:01 AM
          </Micro>
        </div>

        {/* Modal Body */}
        <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
          {/* Left Panel */}
          <div
            style={{
              width: '400px',
              borderRight: '1px solid var(--outline-tertiary)',
              backgroundColor: '#ffffff',
              overflowY: 'auto',
              padding: '24px',
            }}
          >
            {/* Insert Element Section */}
            <div style={{ marginBottom: '32px' }}>
              <Caption
                weight="bold"
                style={{ marginBottom: '8px', display: 'block' }}
              >
                Insert Element
              </Caption>
              <Caption
                weight="regular"
                style={{
                  color: 'var(--content-secondary)',
                  marginBottom: '16px',
                  display: 'block',
                }}
              >
                Drag any element to add or simply click any element on the Preview
              </Caption>

              {/* Element Grid */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(5, 1fr)',
                  gap: '8px',
                  marginBottom: '8px',
                }}
              >
                <ElementButton label="Paragraph" iconName="paragraph" />
                <ElementButton label="Button" iconName="square" />
                <ElementButton label="Heading" iconName="text" />
                <ElementButton label="List" iconName="bulleted-list" />
                <ElementButton label="Section" iconName="section" />
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, 1fr)',
                  gap: '8px',
                }}
              >
                <ElementButton label="Image" iconName="image" />
                <ElementButton label="Divider" iconName="divider" />
              </div>
            </div>

            {/* Brand Section */}
            <div style={{ marginBottom: '32px' }}>
              <Caption
                weight="bold"
                style={{ marginBottom: '12px', display: 'block' }}
              >
                Brand Theme
              </Caption>

              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                  marginBottom: '12px',
                }}
              >
                {BRAND_THEMES.map((theme) => (
                  <BrandCard
                    key={theme.id}
                    theme={theme}
                    selected={selectedBrand === theme.id}
                    onClick={() => setSelectedBrand(theme.id)}
                  />
                ))}
              </div>

              <PrimaryButton variant="secondary" onClick={() => {}} fullWidth>
                Create/Upload Brand
              </PrimaryButton>
            </div>

            {/* AI Editing Section */}
            <div>
              <Caption
                weight="bold"
                style={{ marginBottom: '8px', display: 'block' }}
              >
                AI Editing
              </Caption>
              <Caption
                weight="regular"
                style={{
                  color: 'var(--content-secondary)',
                  marginBottom: '16px',
                  display: 'block',
                }}
              >
                Select any element to invoke an AI change you want
              </Caption>

              <textarea
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                placeholder="Generate what you want - e.g. 'friendly promo intro for a summer sale"
                style={{
                  width: '100%',
                  border: '1px solid var(--outline-tertiary)',
                  borderRadius: '4px',
                  padding: '10px',
                  fontFamily: 'var(--font-sans)',
                  fontSize: 'var(--text-caption)',
                  resize: 'vertical',
                  minHeight: '80px',
                  marginBottom: '12px',
                  boxSizing: 'border-box',
                  color: 'var(--content-primary)',
                  backgroundColor: '#ffffff',
                }}
              />

              <div style={{ display: 'flex', gap: '8px' }}>
                <PrimaryButton variant="primary" onClick={() => {}}>
                  <span>⚡</span>
                  Generate/Refine
                </PrimaryButton>
                <PrimaryButton variant="secondary" onClick={() => {}}>
                  Undo
                </PrimaryButton>
              </div>
            </div>
          </div>

          {/* Right Panel - Email Preview */}
          <div
            style={{
              flex: 1,
              backgroundColor: 'var(--surface-primary)',
              overflowY: 'auto',
              padding: '24px',
            }}
          >
            <div
              style={{
                fontFamily: 'var(--font-sans)',
                fontSize: '11px',
                fontWeight: 'var(--weight-bold)',
                color: 'var(--content-secondary)',
                letterSpacing: '0.5px',
                marginBottom: '16px',
              }}
            >
              EMAIL PREVIEW
            </div>

            {/* Email Content */}
            <div
              style={{
                background: '#ffffff',
                borderRadius: '4px',
                border: '1px solid var(--outline-tertiary)',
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
                <Typography variant="title" weight="bold" as="h1" style={{ color: '#1d1c1d' }}>
                  Summer Sale – 20% Off All Plans!
                </Typography>
              </div>

              <Typography variant="body" weight="regular" style={{ marginBottom: 0, color: '#1d1c1d' }}>
                Hi there,
              </Typography>

              <Typography
                variant="body"
                weight="regular"
                style={{ lineHeight: '22px', marginTop: '16px', color: '#1d1c1d' }}
              >
                We're excited to announce our biggest sale of the season! For a limited
                time, enjoy 20% off all plans when you upgrade or renew. Whether you're
                looking to grow your business, streamline your workflow, or unlock premium
                features, now is the perfect time to make the move.
              </Typography>

              <Typography
                variant="body"
                weight="regular"
                style={{ lineHeight: '22px', marginTop: '16px', color: '#1d1c1d' }}
              >
                This offer won't last long, so take advantage of these savings while you
                can. Our team is here to help you find the plan that fits your needs.
              </Typography>

              <Typography
                variant="body"
                weight="regular"
                style={{ lineHeight: '22px', marginTop: '16px', color: '#1d1c1d' }}
              >
                Don't miss out—your upgraded experience is just a click away!
              </Typography>

              <a
                href="#"
                style={{
                  display: 'inline-block',
                  background: 'var(--color-paprika-60)',
                  color: '#ffffff',
                  padding: '12px 32px',
                  borderRadius: '4px',
                  textDecoration: 'none',
                  fontFamily: 'var(--font-sans)',
                  fontSize: 'var(--text-base)',
                  fontWeight: 'var(--weight-bold)',
                  margin: '24px 0',
                }}
              >
                Shop Now
              </a>

              <div
                style={{
                  fontFamily: 'var(--font-sans)',
                  fontSize: 'var(--text-micro)',
                  color: '#868686',
                  textAlign: 'center',
                  marginTop: '32px',
                  paddingTop: '24px',
                  borderTop: '1px solid #e8e8e8',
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
            borderTop: '1px solid var(--outline-tertiary)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            backgroundColor: '#ffffff',
          }}
        >
          <PrimaryButton variant="secondary" onClick={onClose}>
            Close
          </PrimaryButton>
          <PrimaryButton variant="success" onClick={() => {}}>
            Save Email
          </PrimaryButton>
        </div>
      </div>
    </div>
  );
}
