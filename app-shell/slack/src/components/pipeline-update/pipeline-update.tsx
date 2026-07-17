import { useState } from 'react';
import {
  ActionsBlock,
  RichTextBlock,
  HeaderBlock,
  ContextBlock,
  SectionBlock,
} from '@slack/components/block-kit';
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

// ─── Field-specific block compositions ──────────────────────────────────────

function StageBlocks({ data }: { data: StageUpdateData }) {
  return (
    <>
      <HeaderBlock text="Update Stage" />
      <ContextBlock
        elements={[
          <span key="from">{data.fromStage}</span>,
          <span key="arrow" className={styles.stageArrow}>▶</span>,
          <span key="to">{data.toStage}</span>,
        ]}
      />
      <RichTextBlock>
        <p><strong>Rationale:</strong> {data.rationale}</p>
      </RichTextBlock>
    </>
  );
}

function NextStepBlocks({ data }: { data: NextStepUpdateData }) {
  return (
    <>
      <HeaderBlock text="Update Next Step" />
      <SectionBlock text={<p>{data.suggestion}</p>} />
      <RichTextBlock>
        <p><strong>Rationale:</strong> {data.rationale}</p>
      </RichTextBlock>
    </>
  );
}

function DecisionCriteriaBlocks({ data }: { data: DecisionCriteriaUpdateData }) {
  return (
    <>
      <HeaderBlock text="Update Decision Criteria" />
      <RichTextBlock>
        <p><strong>New Note:</strong> {data.note}</p>
        <p><strong>New Confidence Level:</strong> {data.confidenceLevel}</p>
        <p><strong>Rationale:</strong> {data.rationale}</p>
      </RichTextBlock>
    </>
  );
}

// ─── File attachment (Slack "file" block pattern) ───────────────────────────

function FileBlock({ opportunity }: { opportunity: OpportunityRef }) {
  return (
    <div className={styles.fileAttachment}>
      <div className={styles.fileHeader}>
        <span className={styles.fileCount}>1 file</span>
        <span className={styles.fileChevron}>▾</span>
      </div>
      <div className={styles.fileCard}>
        <div className={styles.fileIcon}>
          <img src="images/sf-icon-opportunity.svg" alt="" className={styles.fileIconImg} />
        </div>
        <div className={styles.fileInfo}>
          <span className={styles.fileName}>{opportunity.name}</span>
          <span className={styles.fileMeta}>
            Opportunity in {opportunity.accountName}
          </span>
        </div>
      </div>
    </div>
  );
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

  function handleUpdate() {
    setActionTaken('update');
    onUpdate?.();
  }

  function handleDecline() {
    setActionTaken('decline');
    onDecline?.();
  }

  return (
    <BotMessage timestamp={timestamp}>
      <div className={styles.root}>
        <RichTextBlock>
          <p>
            Based on the latest activity for{' '}
            <a href="#">{opportunity.name} - {opportunity.amount}</a>
            , I've found the following update:
          </p>
        </RichTextBlock>

        {update.type === 'stage' && <StageBlocks data={update} />}
        {update.type === 'next-step' && <NextStepBlocks data={update} />}
        {update.type === 'decision-criteria' && <DecisionCriteriaBlocks data={update} />}

        <ActionsBlock
          buttons={[
            { id: 'update', label: 'Update', variant: 'primary' },
            { id: 'decline', label: 'Decline', variant: 'default' },
          ]}
          disabled={actionTaken !== null}
          selectedId={actionTaken ?? undefined}
          onPick={(id) => {
            if (id === 'update') handleUpdate();
            else handleDecline();
          }}
        />

        <FileBlock opportunity={opportunity} />
      </div>
    </BotMessage>
  );
}
