import { useMemo, useState } from 'react';
import styles from './block-kit-code-page.module.css';

interface BlockKitPayload {
  id: string;
  title: string;
  useCases: string[];
  preview: {
    header: string;
    body: string;
    footer: string;
    tag: string;
  };
  code: string;
}

const PAYLOADS: BlockKitPayload[] = [
  {
    id: 'payload-1',
    title: 'Payload 1 — Full Alert (Triage Card)',
    useCases: [
      'webchat-live',
      'live-call',
      'email-async',
      'queue-broadcast',
      'meeting-booked',
      'qualified-handoff',
      'real-time-signal-alert',
      'email-approvals',
    ],
    preview: {
      header: 'Salesforce APP · Full Alert',
      body: 'Complete triage card with inline metadata row for status/session/topic/sentiment, plus summary and actions.',
      footer: 'Actions: {{primary_label}} · Ask Slackbot · Pass',
      tag: 'Payload 1',
    },
    code: `{
  "blocks": [
    {
      "type": "section",
      "text": { "type": "mrkdwn", "text": "*{{headline}}*" }
    },
    {
      "type": "context",
      "elements": [
        { "type": "mrkdwn", "text": "*Status:* {{status}}" },
        { "type": "mrkdwn", "text": "*Session:* {{session}}" },
        { "type": "mrkdwn", "text": "*Topic:* {{topic}}" },
        { "type": "mrkdwn", "text": "*Sentiment:* {{sentiment}}" }
      ]
    },
    {
      "type": "section",
      "text": { "type": "mrkdwn", "text": "*Summary*\\n{{summary}}" }
    },
    {
      "type": "section",
      "text": { "type": "mrkdwn", "text": "• {{bullet_1}}\\n• {{bullet_2}}\\n• {{bullet_3}}" }
    },
    {
      "type": "actions",
      "elements": [
        {
          "type": "button",
          "action_id": "claim_escalation",
          "text": { "type": "plain_text", "text": "{{primary_label}}" },
          "style": "primary",
          "value": "{{escalation_id}}"
        },
        {
          "type": "button",
          "action_id": "ask_slackbot_live_lead",
          "text": { "type": "plain_text", "text": "🤹 Ask Slackbot" },
          "value": "{{escalation_id}}"
        },
        {
          "type": "button",
          "action_id": "pass_escalation",
          "text": { "type": "plain_text", "text": "Pass" },
          "style": "danger",
          "value": "{{escalation_id}}"
        }
      ]
    },
    {
      "type": "context",
      "elements": [{ "type": "mrkdwn", "text": "_Generated with AI_" }]
    }
  ]
}`,
  },
  {
    id: 'payload-2',
    title: 'Payload 2 — State Card (Post-Action Status)',
    useCases: [
      'fallback',
      'real-time-signal-payload2',
      'soft-escalation',
      'vip-known-account',
      'email-escalated-ai-reply',
      'set-online-prompt',
    ],
    preview: {
      header: 'Salesforce APP · State Card',
      body: 'Post-action state payload for handled/escalated scenarios with session re-open and Slackbot action.',
      footer: 'Actions: Open Session · Ask Slackbot',
      tag: 'Payload 2',
    },
    code: `{
  "blocks": [
    {
      "type": "section",
      "text": { "type": "mrkdwn", "text": "{{state_title}}" }
    },
    {
      "type": "section",
      "text": { "type": "mrkdwn", "text": "{{state_description}}" }
    },
    {
      "type": "actions",
      "elements": [
        {
          "type": "button",
          "action_id": "open_session",
          "text": { "type": "plain_text", "text": "Open Session" },
          "url": "{{open_url}}",
          "value": "{{escalation_id}}"
        },
        {
          "type": "button",
          "action_id": "ask_slackbot_live_lead",
          "text": { "type": "plain_text", "text": "🤹 Ask Slackbot" },
          "value": "{{escalation_id}}"
        }
      ]
    },
    {
      "type": "context",
      "elements": [{ "type": "mrkdwn", "text": "Status: {{state_label}} | Some content ai generated" }]
    }
  ]
}`,
  },
  {
    id: 'payload-3',
    title: 'Payload 3 — Batch Carousel (Async Email Batch)',
    useCases: ['async-batch'],
    preview: {
      header: 'Salesforce APP · Async Batch Carousel',
      body: 'Builder-safe async batch layout with repeated email sections and per-email actions.',
      footer: 'Actions: Draft Reply · Pass',
      tag: 'Payload 3',
    },
    code: `{
  "blocks": [
    {
      "type": "section",
      "text": { "type": "mrkdwn", "text": "{{header_text}}" }
    },
    {
      "type": "section",
      "text": { "type": "mrkdwn", "text": "{{description_text}}" }
    },
    {
      "type": "divider"
    },
    {
      "type": "section",
      "text": {
        "type": "mrkdwn",
        "text": "📨 *New Lead requests a seller*\\nEscalated {{hours_ago_1}} hours ago\\n{{lead_name_1}} from {{account_name_1}} is interested in a bulk discount for their company"
      }
    },
    {
      "type": "actions",
      "elements": [
        {
          "type": "button",
          "action_id": "generate_email_draft",
          "text": { "type": "plain_text", "text": "✧ Draft Reply" },
          "style": "primary",
          "value": "{{email_id_1}}"
        },
        {
          "type": "button",
          "action_id": "pass_email_escalation",
          "text": { "type": "plain_text", "text": "Pass" },
          "style": "danger",
          "value": "{{email_id_1}}"
        }
      ]
    },
    {
      "type": "divider"
    },
    {
      "type": "section",
      "text": {
        "type": "mrkdwn",
        "text": "📨 *New Lead requests a seller*\\nEscalated {{hours_ago_2}} hours ago\\n{{lead_name_2}} from {{account_name_2}} is interested in a bulk discount for their company"
      }
    },
    {
      "type": "actions",
      "elements": [
        {
          "type": "button",
          "action_id": "generate_email_draft",
          "text": { "type": "plain_text", "text": "✧ Draft Reply" },
          "style": "primary",
          "value": "{{email_id_2}}"
        },
        {
          "type": "button",
          "action_id": "pass_email_escalation",
          "text": { "type": "plain_text", "text": "Pass" },
          "style": "danger",
          "value": "{{email_id_2}}"
        }
      ]
    },
    {
      "type": "context",
      "elements": [{ "type": "mrkdwn", "text": "Status: {{status_label}} | Some content ai generated" }]
    }
  ]
}`,
  },
];

export function BlockKitCodePage() {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const launcherUrl = useMemo(
    () => `${window.location.origin}${window.location.pathname}`,
    []
  );

  const handleCopy = async (payload: BlockKitPayload) => {
    try {
      await navigator.clipboard.writeText(payload.code);
      setCopiedId(payload.id);
      window.setTimeout(() => setCopiedId((prev) => (prev === payload.id ? null : prev)), 1200);
    } catch {
      setCopiedId(null);
    }
  };

  return (
    <div className={styles.root}>
      <header className={styles.header}>
        <button type="button" className={styles.backButton} onClick={() => window.location.assign(launcherUrl)}>
          ← Back
        </button>
        <h1 className={styles.title}>Jul-Sep Slack Experience · Block Kit Code</h1>
      </header>

      <main className={styles.content}>
        {PAYLOADS.map((payload) => (
          <section key={payload.id} className={styles.payloadRow}>
            <div className={styles.previewCard}>
              <div className={styles.previewTag}>{payload.preview.tag}</div>
              <div className={styles.previewHeader}>{payload.preview.header}</div>
              <div className={styles.previewBody}>{payload.preview.body}</div>
              <div className={styles.useCaseWrap}>
                <div className={styles.useCaseLabel}>Use cases</div>
                <div className={styles.useCaseList}>
                  {payload.useCases.map((useCaseId) => (
                    <span key={`${payload.id}-${useCaseId}`} className={styles.useCaseChip}>
                      {useCaseId}
                    </span>
                  ))}
                </div>
              </div>
              <div className={styles.previewFooter}>{payload.preview.footer}</div>
            </div>

            <div className={styles.codeCard}>
              <div className={styles.codeHeader}>
                <div>
                  <div className={styles.payloadTitle}>{payload.title}</div>
                  <div className={styles.payloadDescription}>Slack Block Kit template</div>
                </div>
                <button type="button" className={styles.copyButton} onClick={() => handleCopy(payload)}>
                  {copiedId === payload.id ? 'Copied' : 'Copy code'}
                </button>
              </div>
              <pre className={styles.codeBlock}>{payload.code}</pre>
            </div>
          </section>
        ))}
      </main>
    </div>
  );
}

