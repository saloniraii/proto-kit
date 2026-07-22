import { useState } from 'react';
import { BlockRenderer, type MessageBlock } from '@slack/components/block-kit';
import { BotMessage } from '@slack/components/slackbot-blocks/slackbot-blocks';
import styles from './pipeline-update.module.css';

// ─── Types ──────────────────────────────────────────────────────────────────

export type FieldUpdateType = 'stage' | 'next-step' | 'decision-criteria';

interface OpportunityRef {
  name: string;
  amount: string;
  accountName: string;
}

interface StageUpdateData {
  type: 'stage';
  fromStage: string;
  toStage: string;
  rationale: string;
}

interface NextStepUpdateData {
  type: 'next-step';
  suggestion: string;
  rationale: string;
}

interface DecisionCriteriaUpdateData {
  type: 'decision-criteria';
  note: string;
  confidenceLevel: string;
  rationale: string;
}

type FieldUpdateData = StageUpdateData | NextStepUpdateData | DecisionCriteriaUpdateData;

export interface PipelineUpdateProps {
  opportunity: OpportunityRef;
  update: FieldUpdateData;
  timestamp?: string;
  onUpdate?: () => void;
  onDecline?: () => void;
}

// ─── Block builders (pure JSON) ─────────────────────────────────────────────

function buildIntroBlock(opportunity: OpportunityRef): MessageBlock {
  return {
    type: 'rich_text',
    elements: [
      {
        type: 'rich_text_section',
        elements: [
          { type: 'text', text: 'Based on the latest activity for ' },
          { type: 'link', url: '#', text: `${opportunity.name} - ${opportunity.amount}` },
          { type: 'text', text: ', I\'ve found the following update:' },
        ],
      },
    ],
  };
}

function buildStageBlocks(data: StageUpdateData): MessageBlock[] {
  return [
    { type: 'divider' },
    { type: 'header', text: 'Update Stage', level: 2 },
    {
      type: 'rich_text',
      elements: [
        {
          type: 'rich_text_section',
          elements: [
            { type: 'text', text: data.fromStage, style: { strike: true } },
            { type: 'text', text: ' ▶ ' },
            { type: 'text', text: data.toStage, style: { bold: true } },
          ],
        },
      ],
    },
    {
      type: 'rich_text',
      elements: [
        {
          type: 'rich_text_section',
          elements: [
            { type: 'text', text: 'Rationale: ', style: { bold: true } },
            { type: 'text', text: data.rationale },
          ],
        },
      ],
    },
  ];
}

function buildNextStepBlocks(data: NextStepUpdateData): MessageBlock[] {
  return [
    { type: 'divider' },
    { type: 'header', text: 'Update Next Step', level: 2 },
    {
      type: 'rich_text',
      elements: [
        {
          type: 'rich_text_section',
          elements: [
            { type: 'text', text: data.suggestion },
          ],
        },
      ],
    },
    {
      type: 'rich_text',
      elements: [
        {
          type: 'rich_text_section',
          elements: [
            { type: 'text', text: 'Rationale: ', style: { bold: true } },
            { type: 'text', text: data.rationale },
          ],
        },
      ],
    },
  ];
}

function buildDecisionCriteriaBlocks(data: DecisionCriteriaUpdateData): MessageBlock[] {
  return [
    { type: 'divider' },
    { type: 'header', text: 'Update Decision Criteria', level: 2 },
    {
      type: 'rich_text',
      elements: [
        {
          type: 'rich_text_section',
          elements: [
            { type: 'text', text: 'New Note: ', style: { bold: true } },
            { type: 'text', text: data.note },
          ],
        },
        {
          type: 'rich_text_section',
          elements: [
            { type: 'text', text: 'New Confidence Level: ', style: { bold: true } },
            { type: 'text', text: data.confidenceLevel },
          ],
        },
        {
          type: 'rich_text_section',
          elements: [
            { type: 'text', text: 'Rationale: ', style: { bold: true } },
            { type: 'text', text: data.rationale },
          ],
        },
      ],
    },
  ];
}

function buildFieldBlocks(update: FieldUpdateData): MessageBlock[] {
  switch (update.type) {
    case 'stage':
      return buildStageBlocks(update);
    case 'next-step':
      return buildNextStepBlocks(update);
    case 'decision-criteria':
      return buildDecisionCriteriaBlocks(update);
  }
}

function buildFileBlock(opportunity: OpportunityRef): MessageBlock {
  return {
    type: 'file',
    file: {
      title: opportunity.name,
      subtitle: `Opportunity in ${opportunity.accountName}`,
      iconSrc: 'images/sf-icon-opportunity.svg',
    },
  };
}

// ─── Main Component ─────────────────────────────────────────────────────────

export function PipelineUpdate({
  opportunity,
  update,
  timestamp = 'Just now',
  onUpdate,
  onDecline,
}: PipelineUpdateProps) {
  const [actionTaken, setActionTaken] = useState<string | null>(null);

  function handlePick(id: string) {
    setActionTaken(id);
    if (id === 'update') onUpdate?.();
    else onDecline?.();
  }

  const blocks: MessageBlock[] = [
    buildIntroBlock(opportunity),
    ...buildFieldBlocks(update),
    {
      type: 'actions',
      buttons: [
        { id: 'update', label: 'Update', variant: 'primary' },
        { id: 'decline', label: 'Decline', variant: 'default' },
      ],
      disabled: actionTaken !== null,
      selectedId: actionTaken ?? undefined,
      onPick: (_id: string, _label: string) => handlePick(_id),
    },
    buildFileBlock(opportunity),
  ];

  return (
    <BotMessage timestamp={timestamp}>
      <div className={styles.root}>
        <BlockRenderer blocks={blocks} />
      </div>
    </BotMessage>
  );
}
