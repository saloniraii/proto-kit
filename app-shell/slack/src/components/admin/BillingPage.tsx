/**
 * BillingPage
 *
 * Settings → Billing landing. Tab strip across the top (Overview / History /
 * Settings / Contacts / Member Changes / Payment Methods); the Overview tab
 * renders a free-trial hero with upgrade CTA, a "With Slack Pro" feature
 * grid, and a non-profit / promo footer.
 */

import { useState } from 'react';
import { Icon, type IconName } from '../atoms/Icon';

type BillingTab =
  | 'overview'
  | 'history'
  | 'settings'
  | 'contacts'
  | 'changes'
  | 'payment_methods';

const tabs: { id: BillingTab; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'history', label: 'History' },
  { id: 'settings', label: 'Settings' },
  { id: 'contacts', label: 'Contacts' },
  { id: 'changes', label: 'Member Changes' },
  { id: 'payment_methods', label: 'Payment Methods' },
];

const features: { icon: IconName; title: string; body: string }[] = [
  {
    icon: 'ai-summary',
    title: 'Get up to speed at lightning speed',
    body: 'Access your unlimited message and file history*, and summarize any channel or thread',
  },
  {
    icon: 'ai-huddle-summary',
    title: 'Group meetings with AI notes',
    body: 'Hop on an audio or video call right in channel and leave the note-taking to AI',
  },
  {
    icon: 'buildings',
    title: 'Securely work with external partners',
    body: 'Stay connected with partners outside of your organization without leaving Slack',
  },
  {
    icon: 'lists',
    title: 'Canvases and lists',
    body: 'Store and share essential team information in canvases and manage projects with lists',
  },
  {
    icon: 'ai-workflow',
    title: 'Make every integration seamless',
    body: 'Automate work with unlimited apps, AI assistants and workflows',
  },
  {
    icon: 'key',
    title: 'Set up SSO',
    body: 'Connect OAuth with Google to simplify accessing Slack for your team',
  },
];

export function BillingPage() {
  const [activeTab, setActiveTab] = useState<BillingTab>('overview');

  return (
    <div
      style={{
        padding: '32px 40px 64px',
        maxWidth: '1100px',
        margin: '0 auto',
      }}
    >
      {/* Page header */}
      <h1
        style={{
          margin: 0,
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          fontSize: 'var(--text-headline)',
          lineHeight: 'var(--leading-headline)',
          fontWeight: 'var(--weight-black)',
          color: 'var(--content-primary)',
        }}
      >
        <span style={{ color: 'var(--color-jade-50)' }}>
          <Icon name="credit-card" size={24} />
        </span>
        Billing
      </h1>

      {/* Tab strip — classic Slack admin "folder tab" style.
          Active tab's bottom border merges with the pane top border below. */}
      <nav
        style={{
          display: 'flex',
          marginTop: '24px',
        }}
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                padding: '12px 32px 11px',
                fontFamily: 'inherit',
                fontSize: '0.875rem',
                fontWeight: 700,
                cursor: isActive ? 'default' : 'pointer',
                background: isActive
                  ? 'var(--base-primary)'
                  : 'transparent',
                color: isActive
                  ? 'var(--content-primary)'
                  : 'var(--content-link)',
                border: isActive
                  ? '1px solid var(--outline-tertiary)'
                  : '1px solid transparent',
                borderBottomColor: isActive
                  ? 'var(--base-primary)'
                  : 'transparent',
                borderRadius: '0.25rem 0.25rem 0 0',
                marginBottom: '-1px',
                position: 'relative',
                zIndex: 1,
              }}
              aria-current={isActive ? 'page' : undefined}
            >
              {tab.label}
            </button>
          );
        })}
      </nav>

      {/* Tab pane — single white card directly below tab strip. */}
      <section
        style={{
          background: 'var(--base-primary)',
          border: '1px solid var(--outline-tertiary)',
          borderRadius: '0 0.25rem 0.25rem 0.25rem',
          padding: '32px 32px 16px',
          boxShadow: '0 1px rgba(0, 0, 0, 0.25)',
          marginBottom: '3rem',
        }}
      >
        {activeTab === 'overview' ? (
          <OverviewTab />
        ) : (
          <PlaceholderTab label={tabs.find((t) => t.id === activeTab)!.label} />
        )}
      </section>
    </div>
  );
}

function OverviewTab() {
  return (
    <>
      <TrialHero />
      <PaidFeatures />
      <BillingFooter />
    </>
  );
}

function TrialHero() {
  return (
    <section
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '8px 0 32px',
      }}
    >
      <img
        src="images/header_bg_gift_confetti.png"
        alt="gift box with confetti"
        style={{
          width: '160px',
          height: 'auto',
          marginBottom: '24px',
        }}
      />

      <h2
        style={{
          margin: 0,
          fontSize: 'var(--text-title)',
          lineHeight: 'var(--leading-title)',
          fontWeight: 'var(--weight-black)',
          color: 'var(--content-primary)',
          textAlign: 'center',
        }}
      >
        Your workspace is on a free trial of Slack Pro through June 18th
      </h2>
      <p
        style={{
          margin: '12px auto 0',
          maxWidth: '640px',
          textAlign: 'center',
          fontSize: 'var(--text-base)',
          color: 'var(--content-secondary)',
          lineHeight: 'var(--leading-base)',
        }}
      >
        You can upgrade at any point during your trial. If you choose not to
        upgrade, your team will automatically go back to the free plan — which
        is limited to Slack's basic features — once your trial ends.
      </p>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '20px',
          marginTop: '24px',
        }}
      >
        <a
          href="./checkout.html"
          style={{
            padding: '10px 24px',
            backgroundColor: 'var(--color-jade-50)',
            color: '#fff',
            border: 'none',
            borderRadius: 'var(--radius-md)',
            fontFamily: 'inherit',
            fontSize: 'var(--text-base)',
            fontWeight: 'var(--weight-bold)',
            cursor: 'pointer',
            textDecoration: 'none',
            display: 'inline-block',
          }}
        >
          Upgrade To Pro
        </a>
        <button
          style={{
            padding: 0,
            background: 'transparent',
            border: 'none',
            cursor: 'pointer',
            fontFamily: 'inherit',
            fontSize: 'var(--text-base)',
            color: 'var(--content-link)',
          }}
        >
          End trial
        </button>
      </div>
    </section>
  );
}

function PaidFeatures() {
  return (
    <section
      style={{
        marginTop: '8px',
        paddingTop: '32px',
        borderTop: '1px solid var(--outline-tertiary)',
      }}
    >
      <h3
        style={{
          margin: '0 0 24px',
          fontSize: 'var(--text-subtitle)',
          lineHeight: 'var(--leading-subtitle)',
          fontWeight: 'var(--weight-bold)',
          color: 'var(--content-primary)',
          textAlign: 'center',
        }}
      >
        With Slack Pro, your team gets:
      </h3>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: '24px',
        }}
      >
        {features.map((f) => (
          <div
            key={f.title}
            style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}
          >
            <div
              style={{
                color: 'var(--content-highlight-1)',
                flexShrink: 0,
                paddingTop: '2px',
              }}
            >
              <Icon name={f.icon} size={20} />
            </div>
            <div>
              <div
                style={{
                  fontSize: 'var(--text-base)',
                  fontWeight: 'var(--weight-bold)',
                  color: 'var(--content-primary)',
                  marginBottom: '4px',
                }}
              >
                {f.title}
              </div>
              <div
                style={{
                  fontSize: 'var(--text-caption)',
                  lineHeight: 'var(--leading-caption)',
                  color: 'var(--content-secondary)',
                }}
              >
                {f.body}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div
        style={{
          marginTop: '24px',
          fontSize: 'var(--text-caption)',
          color: 'var(--content-secondary)',
          lineHeight: 'var(--leading-caption)',
        }}
      >
        <p style={{ margin: '0 0 8px' }}>
          *On the free plan, messages and files are deleted after one year.
        </p>
        <p style={{ margin: 0 }}>
          Upgrading allows you to save all messages and files, but content
          deleted prior to upgrading can't be restored.
        </p>
      </div>

      <div style={{ marginTop: '20px' }}>
        <a
          href="#"
          style={{
            fontSize: 'var(--text-base)',
            color: 'var(--content-link)',
            fontWeight: 'var(--weight-bold)',
            textDecoration: 'none',
          }}
        >
          Compare plans and all paid features →
        </a>
      </div>
    </section>
  );
}

function BillingFooter() {
  return (
    <div
      style={{
        marginTop: '32px',
        textAlign: 'center',
        fontSize: 'var(--text-caption)',
        color: 'var(--content-secondary)',
        lineHeight: 'var(--leading-caption)',
      }}
    >
      <p style={{ margin: '0 0 8px' }}>
        Are you a 501(c)(3) organization or tax-exempt charity?
        <br />
        Visit our{' '}
        <a
          href="#"
          style={{ color: 'var(--content-link)', textDecoration: 'none' }}
        >
          Help Center
        </a>{' '}
        to see if you qualify for a discounted plan.
      </p>
      <p style={{ margin: 0 }}>
        Have a promo code?{' '}
        <button
          style={{
            padding: 0,
            background: 'transparent',
            border: 'none',
            color: 'var(--content-link)',
            cursor: 'pointer',
            fontFamily: 'inherit',
            fontSize: 'inherit',
          }}
        >
          Enter it here
        </button>
      </p>
    </div>
  );
}

function PlaceholderTab({ label }: { label: string }) {
  return (
    <div
      style={{
        padding: '48px 32px',
        textAlign: 'center',
        color: 'var(--content-secondary)',
      }}
    >
      The <strong>{label}</strong> tab hasn't been built yet.
    </div>
  );
}
