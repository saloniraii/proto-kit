/**
 * Sidebar Organism
 *
 * The main sidebar navigation for the workspace
 * Contains pages, channels, and direct messages
 */

import { SidebarTitlebar } from '../molecules/SidebarTitlebar';
import { PageRow } from '../molecules/PageRow';
import { SidebarDivider } from '../molecules/SidebarDivider';

interface SidebarProps {
  workspaceName: string;
  activePage?: string;
  onPageClick?: (page: string) => void;
  onSettingsClick?: () => void;
  onComposeClick?: () => void;
  showToday?: boolean;
  showChannels?: boolean;
}

function SalesforceLogo() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <path
        d="M10.05 4.2c.9-.95 2.15-1.55 3.55-1.55 1.7 0 3.2.88 4.07 2.2a5.2 5.2 0 0 1 2.08-.43c2.9 0 5.25 2.38 5.25 5.3 0 2.93-2.35 5.3-5.25 5.3-.32 0-.63-.03-.93-.08a4.14 4.14 0 0 1-3.62 2.14c-.6 0-1.17-.13-1.68-.36a4.7 4.7 0 0 1-4.22 2.63 4.7 4.7 0 0 1-4.44-3.18 4.04 4.04 0 0 1-.76.07c-2.27 0-4.1-1.86-4.1-4.15 0-1.58.88-2.95 2.17-3.64A4.88 4.88 0 0 1 6.56 4.3c1.35 0 2.58.56 3.49 1.45"
        fill="#00A1E0"
      />
    </svg>
  );
}

function SubnavItem({ label, icon, active, onClick }: { label: string; icon: string; active: boolean; onClick: () => void }) {
  return (
    <div
      onClick={onClick}
      style={{
        display: 'flex',
        gap: '6px',
        height: '26px',
        alignItems: 'center',
        paddingLeft: '8px',
        paddingRight: '4px',
        borderRadius: '5px',
        cursor: 'pointer',
        width: '100%',
        backgroundColor: active ? 'var(--color-aubergine-60)' : 'transparent',
      }}
    >
      <span style={{ fontSize: '12px', width: '14px', textAlign: 'center' }}>{icon}</span>
      <span
        style={{
          fontFamily: 'var(--font-sans)',
          fontWeight: 400,
          fontSize: '13px',
          lineHeight: '20px',
          color: active ? '#ffffff' : 'rgba(255, 255, 255, 0.6)',
        }}
      >
        {label}
      </span>
    </div>
  );
}

export function Sidebar({
  workspaceName,
  activePage = '',
  onPageClick,
  onSettingsClick,
  onComposeClick,
  showToday = false,
  showChannels = false,
}: SidebarProps) {
  return (
    <div
      style={{
        position: 'relative',
        width: '216px',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <div
        style={{
          backgroundColor: 'var(--color-aubergine-70)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          height: '100%',
          overflowX: 'clip',
          overflowY: 'auto',
          borderTopLeftRadius: 'var(--radius-md)',
          borderBottomLeftRadius: 'var(--radius-md)',
          boxShadow: '0px 4px 12px 0px rgba(0,0,0,0.1)',
        }}
      >
        <SidebarTitlebar
          workspaceName={workspaceName}
          onSettingsClick={onSettingsClick}
          onComposeClick={onComposeClick}
        />

        <div
          style={{
            margin: '0 8px 8px',
            padding: '10px 12px',
            borderRadius: '8px',
            backgroundColor: 'rgba(255, 255, 255, 0.08)',
            border: '1px solid rgba(255, 255, 255, 0.12)',
            width: 'calc(100% - 16px)',
            boxSizing: 'border-box',
          }}
        >
          <div style={{ fontFamily: 'var(--font-sans)', fontWeight: 700, fontSize: '13px', color: '#ffffff', marginBottom: '2px', textAlign: 'center' }}>
            Slack CRM Trial
          </div>
          <div style={{ fontFamily: 'var(--font-sans)', fontSize: '12px', color: 'rgba(255, 255, 255, 0.6)', marginBottom: '8px', textAlign: 'center' }}>
            30 days left
          </div>
          <button
            style={{
              fontFamily: 'var(--font-sans)',
              fontWeight: 700,
              fontSize: '12px',
              color: '#ffffff',
              backgroundColor: 'var(--color-ocean-60)',
              border: 'none',
              borderRadius: '5px',
              padding: '5px 12px',
              cursor: 'pointer',
              width: '100%',
            }}
          >
            Upgrade to Starter
          </button>
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '4px',
            alignItems: 'flex-start',
            paddingLeft: '8px',
            paddingRight: '8px',
            paddingBottom: '16px',
            width: '100%',
            flexShrink: 0,
          }}
        >
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-start',
              width: '100%',
              flexShrink: 0,
            }}
          >
            {showToday && (
              <PageRow
                icon="document"
                label="Today"
                isActive={activePage === 'today'}
                onClick={() => onPageClick?.('today')}
              />
            )}
            <PageRow
              label="Slackbot"
              avatarSrc="/pages/a-rice/slackcrm-hg/images/avatar-apps/Slackbot.png"
              isActive={activePage === 'slackbot'}
              onClick={() => onPageClick?.('slackbot')}
            />
          </div>

          <SidebarDivider />

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              width: '100%',
            }}
          >
            <div
              onClick={() => onPageClick?.('salesforce')}
              style={{
                display: 'flex',
                gap: '8px',
                height: '28px',
                alignItems: 'center',
                paddingLeft: '8px',
                paddingRight: '4px',
                borderRadius: '6px',
                cursor: 'pointer',
                width: '100%',
                backgroundColor: activePage === 'salesforce' ? 'var(--color-aubergine-60)' : 'transparent',
              }}
            >
              <SalesforceLogo />
              <p
                style={{
                  flex: '1 0 0',
                  fontFamily: 'var(--font-sans)',
                  fontWeight: 400,
                  fontSize: 'var(--text-base)',
                  lineHeight: '22px',
                  color: activePage === 'salesforce' ? '#ffffff' : 'rgba(255, 255, 255, 0.7)',
                  margin: 0,
                }}
              >
                Salesforce
              </p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', paddingLeft: '16px', marginTop: '2px' }}>
              <SubnavItem label="Leads" icon="👤" active={activePage === 'leads'} onClick={() => onPageClick?.('leads')} />
              <SubnavItem label="Contacts" icon="📇" active={activePage === 'contacts'} onClick={() => onPageClick?.('contacts')} />
              <SubnavItem label="Accounts" icon="🏢" active={activePage === 'accounts'} onClick={() => onPageClick?.('accounts')} />
              <SubnavItem label="Opportunities" icon="💰" active={activePage === 'opportunities'} onClick={() => onPageClick?.('opportunities')} />
              <SubnavItem label="Cases" icon="📋" active={activePage === 'cases'} onClick={() => onPageClick?.('cases')} />
            </div>
          </div>

          {showChannels && (
            <>
              <SidebarDivider />

              <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
                <div style={{ padding: '4px 8px', fontFamily: 'var(--font-sans)', fontWeight: 700, fontSize: '12px', color: 'rgba(255, 255, 255, 0.5)', textTransform: 'uppercase', letterSpacing: '0.3px' }}>
                  Channels
                </div>
                <SubnavItem label="#sales-team" icon="#" active={activePage === 'sales-team'} onClick={() => onPageClick?.('sales-team')} />
                <SubnavItem label="#general" icon="#" active={activePage === 'general'} onClick={() => onPageClick?.('general')} />
                <SubnavItem label="#random" icon="#" active={activePage === 'random'} onClick={() => onPageClick?.('random')} />
              </div>

              <SidebarDivider />

              <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
                <div style={{ padding: '4px 8px', fontFamily: 'var(--font-sans)', fontWeight: 700, fontSize: '12px', color: 'rgba(255, 255, 255, 0.5)', textTransform: 'uppercase', letterSpacing: '0.3px' }}>
                  Direct messages
                </div>
                <SubnavItem label="Alana Cutler" icon="🟢" active={activePage === 'dm-alana'} onClick={() => onPageClick?.('dm-alana')} />
                <SubnavItem label="John McGinn" icon="🟢" active={activePage === 'dm-john'} onClick={() => onPageClick?.('dm-john')} />
                <SubnavItem label="Kris Billmaier" icon="🟢" active={activePage === 'dm-kris'} onClick={() => onPageClick?.('dm-kris')} />
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
