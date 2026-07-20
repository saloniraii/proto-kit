/**
 * EmailBuilderModal Organism
 *
 * Modal for building marketing emails with element insertion, brand selection, and AI editing.
 * Uses Slack proto-kit components, tokens, and patterns only.
 */

import { useState } from 'react';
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
}: {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'success';
}) {
  const bgColor =
    variant === 'success'
      ? 'var(--color-jade-70)'
      : variant === 'primary'
      ? 'var(--color-ocean-70)'
      : 'var(--base-primary)';
  const textColor =
    variant === 'secondary' ? 'var(--content-primary)' : '#ffffff';
  const borderColor =
    variant === 'secondary' ? 'var(--outline-tertiary)' : 'transparent';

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
  icon,
}: {
  label: string;
  icon: string;
}) {
  return (
    <button
      style={{
        background: 'var(--base-primary)',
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
        e.currentTarget.style.backgroundColor = 'var(--base-primary)';
      }}
    >
      <div
        style={{
          width: '24px',
          height: '24px',
          color: 'var(--color-ocean-70)',
          fontWeight: 'var(--weight-bold)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '16px',
        }}
      >
        {icon}
      </div>
      <Micro weight="regular" style={{ color: 'var(--content-primary)', textAlign: 'center' }}>
        {label}
      </Micro>
    </button>
  );
}

// Brand Selector Card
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
        border: selected
          ? '2px solid var(--color-ocean-70)'
          : '2px solid transparent',
        borderRadius: '4px',
        padding: '8px',
        cursor: 'pointer',
        background: 'var(--base-primary)',
        width: '100%',
      }}
      onMouseEnter={(e) => {
        if (!selected) {
          e.currentTarget.style.borderColor = 'var(--outline-secondary)';
        }
      }}
      onMouseLeave={(e) => {
        if (!selected) {
          e.currentTarget.style.borderColor = 'transparent';
        }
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
              border: '2px solid var(--base-primary)',
              boxShadow: '0 0 0 1px var(--outline-tertiary)',
              flexShrink: 0,
            }}
          />
        ))}
      </div>
      <Caption weight="regular" style={{ color: 'var(--content-primary)' }}>
        {theme.name}
      </Caption>
    </button>
  );
}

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
          backgroundColor: 'var(--base-primary)',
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
              &lt;Email Name Here&gt;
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
            backgroundColor: 'var(--surface-primary)',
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
              <Caption
                weight="regular"
                style={{ color: 'var(--content-secondary)', marginLeft: '4px' }}
              >
                &lt;erin.meadows@acme.com&gt;
              </Caption>
            </div>
            <Caption
              weight="regular"
              style={{ color: 'var(--content-secondary)', marginTop: '2px' }}
            >
              to Astrocraft Support
            </Caption>
            <Typography
              variant="body"
              weight="regular"
              style={{ marginTop: '8px', lineHeight: '22px' }}
            >
              Hi there, I bought a Wizmo 2000 last month and the battery won't hold a
              charge. It dies in 20 minutes. I need it working before a trip next week. Can
              you help or send a replacement?
            </Typography>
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
              backgroundColor: 'var(--base-primary)',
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
                  marginBottom: '16px',
                }}
              >
                <ElementButton label="Paragraph" icon="¶" />
                <ElementButton label="Button" icon="▭" />
                <ElementButton label="Heading" icon="H" />
                <ElementButton label="List" icon="≡" />
                <ElementButton label="Section" icon="▦" />
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, 1fr)',
                  gap: '8px',
                }}
              >
                <ElementButton label="Image" icon="🖼" />
                <ElementButton label="Divider" icon="—" />
              </div>
            </div>

            {/* Brand Section */}
            <div style={{ marginBottom: '32px' }}>
              <Caption
                weight="bold"
                style={{ marginBottom: '12px', display: 'block' }}
              >
                Brand
              </Caption>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: '12px',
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

              <PrimaryButton variant="secondary" onClick={() => {}}>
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
                  backgroundColor: 'var(--base-primary)',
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
                background: 'var(--base-primary)',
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
                <Typography variant="title" weight="bold" as="h1">
                  Summer Sale – 20% Off All Plans!
                </Typography>
              </div>

              <Typography variant="body" weight="regular" style={{ marginBottom: 0 }}>
                Hi there,
              </Typography>

              <Typography
                variant="body"
                weight="regular"
                style={{ lineHeight: '22px', marginTop: '16px' }}
              >
                We're excited to announce our biggest sale of the season! For a limited
                time, enjoy 20% off all plans when you upgrade or renew. Whether you're
                looking to grow your business, streamline your workflow, or unlock premium
                features, now is the perfect time to make the move.
              </Typography>

              <Typography
                variant="body"
                weight="regular"
                style={{ lineHeight: '22px', marginTop: '16px' }}
              >
                This offer won't last long, so take advantage of these savings while you
                can. Our team is here to help you find the plan that fits your needs.
              </Typography>

              <Typography
                variant="body"
                weight="regular"
                style={{ lineHeight: '22px', marginTop: '16px' }}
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
                  color: 'var(--content-tertiary)',
                  textAlign: 'center',
                  marginTop: '32px',
                  paddingTop: '24px',
                  borderTop: '1px solid var(--outline-tertiary)',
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
