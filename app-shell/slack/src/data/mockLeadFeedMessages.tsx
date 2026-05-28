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

export const leadFeedMessages: MessageEntry[] = [
  { type: 'divider', variant: 'date', label: 'Today' },
  // Signal 1: Link Clicked (oldest)
  {
    type: 'message',
    props: {
      name: 'Salesforce',
      avatarSrc: sfAvatar,
      timestamp: '1:12 PM',
      text: (
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '15px' }}>
              🚨 <strong>Emma Watson clicked the case study link</strong>{' '}
              <MentionPill name="Carmen Vega" />
            </span>
            <AppBadge />
          </div>
          <div style={{ fontSize: '13px', lineHeight: '18px', color: '#454447', marginTop: '4px' }}>
            <MetadataField label="Lead" value="Emma Watson" isLink />
            <MetadataDivider />
            <MetadataField label="Session" value="5 min" />
            <MetadataDivider />
            <MetadataField label="Topic" value="Case Study" />
            <MetadataDivider />
            <MetadataField label="Sentiment" value="Curious (1)" />
          </div>
          <SummaryBlock
            text='Emma clicked "View Case Study" link in the "See how we helped similar companies" product email.'
            bullets={[
              'Clicked the case study link within minutes of open.',
              'Returned to the case study page twice this week.',
              "Insight: Global Solutions' industry matches the case study customer — lead with that parallel.",
            ]}
          />
          <ActionRow>
            <ActionButton label="Open Inbox" variant="primary" />
            <ActionButton label="🤹 Ask Slackbot" />
            <ActionButton label="Pass" variant="danger" />
          </ActionRow>
          <StateFooter text="Generated with AI" />
        </div>
      ),
    },
  },
  // Signal 2: Pricing Page Visited
  {
    type: 'message',
    props: {
      name: 'Salesforce',
      avatarSrc: sfAvatar,
      timestamp: '2:45 PM',
      text: (
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '15px' }}>
              🚨 <strong>Marcus Johnson is on the Enterprise pricing page</strong>{' '}
              <MentionPill name="Carmen Vega" />
            </span>
            <AppBadge />
          </div>
          <div style={{ fontSize: '13px', lineHeight: '18px', color: '#454447', marginTop: '4px' }}>
            <MetadataField label="Lead" value="Marcus Johnson" isLink />
            <MetadataDivider />
            <MetadataField label="Session" value="12 min" />
            <MetadataDivider />
            <MetadataField label="Topic" value="Pricing Page" />
            <MetadataDivider />
            <MetadataField label="Sentiment" value="Evaluating (1)" />
          </div>
          <SummaryBlock
            text="Marcus visited the pricing page 3 times in the last 24 hours after engaging with the Q4 Enterprise Features campaign."
            bullets={[
              'Visited the pricing page 3x in 24 hours.',
              'Spent >2 minutes on the Enterprise tier.',
              "Insight: Lead with ROI calculator — TechFlow's stack matches our top conversions.",
            ]}
          />
          <ActionRow>
            <ActionButton label="Open Inbox" variant="primary" />
            <ActionButton label="🤹 Ask Slackbot" />
            <ActionButton label="Pass" variant="danger" />
          </ActionRow>
          <StateFooter text="Generated with AI" />
        </div>
      ),
      reactions: [{ emoji: '👀', count: 2 }],
    },
  },
  // Signal 3: Positive Reply (newest)
  {
    type: 'message',
    props: {
      name: 'Salesforce',
      avatarSrc: sfAvatar,
      timestamp: '3:22 PM',
      text: (
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '15px' }}>
              🚨 <strong>Sarah Chen replied with high intent</strong>{' '}
              <MentionPill name="Carmen Vega" />
            </span>
            <AppBadge />
          </div>
          <div style={{ fontSize: '13px', lineHeight: '18px', color: '#454447', marginTop: '4px' }}>
            <MetadataField label="Lead" value="Sarah Chen" isLink />
            <MetadataDivider />
            <MetadataField label="Session" value="8 min" />
            <MetadataDivider />
            <MetadataField label="Topic" value="Pricing Inquiry" />
            <MetadataDivider />
            <MetadataField label="Sentiment" value="Interested (1)" />
          </div>
          <SummaryBlock
            text='Sarah replied "Very interested in learning more about your pricing tiers" on the Q4 Enterprise Features campaign.'
            bullets={[
              'Replied within 2 hours of the email send.',
              'Explicitly asked about pricing tiers.',
              "Insight: Reference Acme's Q4 expansion plans when proposing times.",
            ]}
          />
          <ActionRow>
            <ActionButton label="Open Inbox" variant="primary" />
            <ActionButton label="🤹 Ask Slackbot" />
            <ActionButton label="Pass" variant="danger" />
          </ActionRow>
          <StateFooter text="Respond by 7:22 PM PT" />
          <StateFooter text="Generated with AI" />
        </div>
      ),
    },
  },
];
