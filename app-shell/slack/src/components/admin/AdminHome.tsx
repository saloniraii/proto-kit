/**
 * AdminHome
 *
 * Overview / landing page for the admin web-app surface. Quick stats and
 * navigation tiles to common admin destinations.
 */

import { Icon, type IconName } from '../atoms/Icon';

interface AdminHomeProps {
  workspaceName: string;
  onTileClick: (id: string) => void;
}

const stats: { label: string; value: string; sub?: string }[] = [
  { label: 'Members', value: '1,284', sub: '+12 this week' },
  { label: 'Public channels', value: '342' },
  { label: 'Connected Salesforce orgs', value: '3' },
  { label: 'Active Agentforce agents', value: '7' },
];

const tiles: { id: string; label: string; description: string; icon: IconName }[] = [
  {
    id: 'people',
    label: 'Manage members',
    description: 'Invite, deactivate, and assign roles to people in your workspace.',
    icon: 'user-groups',
  },
  {
    id: 'sf-organizations',
    label: 'Salesforce organizations',
    description: 'Connect Salesforce orgs and configure how they appear in Slack.',
    icon: 'sf-cloud',
  },
  {
    id: 'sf-agentforce',
    label: 'Agentforce',
    description: 'Configure Agentforce agents available to this workspace.',
    icon: 'agentforce',
  },
  {
    id: 'settings-billing',
    label: 'Billing',
    description: 'Plan, payment methods, and member-change history.',
    icon: 'credit-card',
  },
  {
    id: 'analytics',
    label: 'Analytics',
    description: 'Workspace activity, channel usage, and member engagement.',
    icon: 'list-view',
  },
  {
    id: 'security',
    label: 'Security',
    description: 'Two-factor, session policies, and audit logs.',
    icon: 'lock-filled',
  },
];

export function AdminHome({ workspaceName, onTileClick }: AdminHomeProps) {
  return (
    <div style={{ padding: '32px 40px', maxWidth: '1100px' }}>
      <div style={{ marginBottom: '32px' }}>
        <h1
          style={{
            margin: 0,
            fontSize: 'var(--text-headline)',
            lineHeight: 'var(--leading-headline)',
            fontWeight: 'var(--weight-black)',
            color: 'var(--content-primary)',
          }}
        >
          {workspaceName}
        </h1>
        <p
          style={{
            margin: '4px 0 0',
            fontSize: 'var(--text-base)',
            color: 'var(--content-secondary)',
          }}
        >
          Workspace administration
        </p>
      </div>

      {/* Stats row */}
      <section
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '16px',
          marginBottom: '40px',
        }}
      >
        {stats.map((s) => (
          <div
            key={s.label}
            style={{
              padding: '20px',
              border: '1px solid var(--outline-tertiary)',
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'var(--base-primary)',
            }}
          >
            <div
              style={{
                fontSize: 'var(--text-micro)',
                fontWeight: 'var(--weight-bold)',
                textTransform: 'uppercase',
                letterSpacing: '0.04em',
                color: 'var(--content-secondary)',
                marginBottom: '8px',
              }}
            >
              {s.label}
            </div>
            <div
              style={{
                fontSize: 'var(--text-title)',
                lineHeight: 'var(--leading-title)',
                fontWeight: 'var(--weight-black)',
                color: 'var(--content-primary)',
              }}
            >
              {s.value}
            </div>
            {s.sub && (
              <div
                style={{
                  marginTop: '4px',
                  fontSize: 'var(--text-caption)',
                  color: 'var(--content-secondary)',
                }}
              >
                {s.sub}
              </div>
            )}
          </div>
        ))}
      </section>

      {/* Tiles */}
      <section>
        <h2
          style={{
            margin: '0 0 16px',
            fontSize: 'var(--text-subtitle)',
            lineHeight: 'var(--leading-subtitle)',
            fontWeight: 'var(--weight-bold)',
            color: 'var(--content-primary)',
          }}
        >
          Quick links
        </h2>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '16px',
          }}
        >
          {tiles.map((t) => (
            <button
              key={t.id}
              onClick={() => onTileClick(t.id)}
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '14px',
                padding: '20px',
                border: '1px solid var(--outline-tertiary)',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--base-primary)',
                cursor: 'pointer',
                textAlign: 'left',
                fontFamily: 'inherit',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '40px',
                  height: '40px',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'var(--surface-highlight-1)',
                  color: 'var(--content-highlight-1)',
                  flexShrink: 0,
                }}
              >
                <Icon name={t.icon} size={20} />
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
                  {t.label}
                </div>
                <div
                  style={{
                    fontSize: 'var(--text-caption)',
                    color: 'var(--content-secondary)',
                    lineHeight: 'var(--leading-caption)',
                  }}
                >
                  {t.description}
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
