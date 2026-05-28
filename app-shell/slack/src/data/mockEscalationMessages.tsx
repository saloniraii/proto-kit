import type { MessageItemProps } from '../components/molecules/MessageItem';

const sfAvatar = '/pages/a-rice/slackcrm-hg/images/avatar-apps/Salesforce.png';

type MessageEntry =
  | { type: 'message'; props: MessageItemProps }
  | { type: 'divider'; variant: 'date' | 'new'; label?: string };

const MentionPill = ({ name }: { name: string }) => (
  <span
    style={{
      backgroundColor: '#FFFBD7',
      color: '#1264A3',
      fontWeight: 600,
      padding: '1px 3px',
      borderRadius: '3px',
    }}
  >
    @{name}
  </span>
);

const MetadataField = ({ label, value, isLink }: { label: string; value: string; isLink?: boolean }) => (
  <span>
    <span style={{ fontWeight: 700 }}>{label}:</span>{' '}
    <span style={isLink ? { color: '#1264A3' } : undefined}>{value}</span>
  </span>
);

const MetadataDivider = () => (
  <span style={{ margin: '0 6px', color: '#DDDDDD' }}>|</span>
);

const SummaryBlock = ({ text, bullets }: { text: string; bullets?: string[] }) => (
  <div
    style={{
      borderLeft: '4px solid #DDDDDD',
      paddingLeft: '12px',
      marginTop: '8px',
      fontSize: '15px',
      lineHeight: '22px',
      color: 'var(--content-primary)',
    }}
  >
    <div style={{ fontWeight: 700, marginBottom: '4px' }}>Summary</div>
    <div>{text}</div>
    {bullets && bullets.length > 0 && (
      <div style={{ marginTop: '4px' }}>
        {bullets.map((b, i) => (
          <div key={i}>• {b}</div>
        ))}
      </div>
    )}
  </div>
);

const ActionButton = ({
  label,
  variant = 'secondary',
}: {
  label: string;
  variant?: 'primary' | 'secondary' | 'danger';
}) => {
  const styles: Record<string, React.CSSProperties> = {
    primary: {
      backgroundColor: '#007A5A',
      color: '#FFFFFF',
      border: '1px solid #007A5A',
    },
    secondary: {
      backgroundColor: '#FFFFFF',
      color: '#1D1C1D',
      border: '1px solid #DDDDDD',
    },
    danger: {
      backgroundColor: '#FFFFFF',
      color: '#E01E5A',
      border: '1px solid #DDDDDD',
    },
  };
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: '4px 12px',
        borderRadius: '4px',
        fontSize: '13px',
        fontWeight: 700,
        lineHeight: '18px',
        cursor: 'pointer',
        ...styles[variant],
      }}
    >
      {label}
    </span>
  );
};

const ActionRow = ({ children }: { children: React.ReactNode }) => (
  <div style={{ display: 'flex', gap: '8px', marginTop: '12px', flexWrap: 'wrap' }}>
    {children}
  </div>
);

const StateFooter = ({ text }: { text: string }) => (
  <div
    style={{
      fontSize: '12px',
      lineHeight: '16px',
      color: 'var(--content-secondary)',
      marginTop: '8px',
      fontStyle: 'italic',
    }}
  >
    {text}
  </div>
);

const AppBadge = () => (
  <span
    style={{
      backgroundColor: '#F0F0F0',
      color: '#616061',
      fontSize: '10px',
      fontWeight: 700,
      padding: '1px 4px',
      borderRadius: '3px',
      marginLeft: '4px',
      textTransform: 'uppercase',
      letterSpacing: '0.5px',
    }}
  >
    APP
  </span>
);

export const escalationMessages: MessageEntry[] = [
  { type: 'divider', variant: 'date', label: 'Today' },
  {
    type: 'message',
    props: {
      name: 'Salesforce',
      avatarSrc: sfAvatar,
      timestamp: '11:03 AM',
      text: (
        <div>
          <div>
            <span style={{ fontSize: '15px' }}>
              ⌛ <strong>Escalation expired before claim</strong>{' '}
              <span style={{ color: '#1264A3' }}>@here</span>
            </span>
            <AppBadge />
          </div>
          <div style={{ marginTop: '8px', fontSize: '15px', lineHeight: '22px' }}>
            This conversation was not accepted and has been broadcasted. See thread for details.
          </div>
          <ActionRow>
            <ActionButton label="Take Over" variant="primary" />
            <ActionButton label="View Thread" />
          </ActionRow>
          <StateFooter text="Status: Expired · 11:03 AM" />
        </div>
      ),
      reply: {
        avatarSrcs: [sfAvatar],
        count: 1,
        lastReplyText: 'Last reply today at 11:05 AM',
      },
    },
  },
  {
    type: 'message',
    props: {
      name: 'Salesforce',
      avatarSrc: sfAvatar,
      timestamp: '1:47 PM',
      text: (
        <div>
          <div>
            <span style={{ fontSize: '15px' }}>
              ✅ <strong>Escalation in session with @Carmen Vega</strong>
            </span>
            <AppBadge />
          </div>
          <div style={{ marginTop: '8px', fontSize: '15px', lineHeight: '22px' }}>
            Carmen Vega claimed this escalation. Check the thread for updates.
          </div>
          <ActionRow>
            <ActionButton label="Open" />
            <ActionButton label="🤹 Ask Slackbot" />
          </ActionRow>
          <StateFooter text="Status: Claimed · 1:47 PM" />
        </div>
      ),
      reply: {
        avatarSrcs: [sfAvatar],
        count: 2,
        lastReplyText: 'Last reply today at 1:52 PM',
      },
    },
  },
  { type: 'divider', variant: 'new' },
  {
    type: 'message',
    props: {
      name: 'Salesforce',
      avatarSrc: sfAvatar,
      timestamp: '2:14 PM',
      text: (
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '15px' }}>
              🤝 <strong>Jordan Miller wants to chat now</strong>{' '}
              <MentionPill name="Carmen Vega" />
            </span>
            <AppBadge />
          </div>
          <div style={{ fontSize: '13px', lineHeight: '18px', color: '#454447', marginTop: '4px' }}>
            <MetadataField label="Lead" value="Jordan Miller" isLink />
            <MetadataDivider />
            <MetadataField label="Session" value="9 min" />
            <MetadataDivider />
            <MetadataField label="Topic" value="New Lead Requests Seller" />
            <MetadataDivider />
            <MetadataField label="Sentiment" value="Frustrated (1)" />
          </div>
          <SummaryBlock
            text="Jordan Miller (jmiller@acme.com) is evaluating Acme Corp for a team of 50 at a non-profit organization. They are asking about non-profit discounts and custom pricing, and have a December decision date."
            bullets={[
              'Clicked Security 2.0 3x this week.',
              'Explicitly asked for a "human quote."',
              'Insight: Mention our Auto-Audit feature (replaces manual work).',
            ]}
          />
          <ActionRow>
            <ActionButton label="Accept & Open" variant="primary" />
            <ActionButton label="🤹 Ask Slackbot" />
            <ActionButton label="Pass" variant="danger" />
          </ActionRow>
          <StateFooter text="60s remaining" />
        </div>
      ),
    },
  },
];
