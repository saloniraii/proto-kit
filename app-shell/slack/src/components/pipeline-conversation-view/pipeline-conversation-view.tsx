import { useState, useEffect, useRef } from 'react';
import { ViewHeader } from '@slack/components/view-header/view-header';
import { MessageInput } from '@slack/components/message-input/message-input';
import {
  BotMessage,
  UserMessage,
} from '@slack/components/slackbot-blocks/slackbot-blocks';
import { PipelineUpdate } from '@slack/components/pipeline-update/pipeline-update';
import { RichTextBlock } from '@slack/components/block-kit';
import styles from './pipeline-conversation-view.module.css';

// ─── Mock data ──────────────────────────────────────────────────────────────

const OMEGA_OPP = {
  name: 'Omega Incorporated - New Business',
  amount: '128K',
  accountName: 'Omega, Inc.  ·  Acme Inc',
};

const UTTERANCE_MAP: Record<string, string> = {
  stage: 'What stage should the Omega deal be in?',
  'next-step': 'What is the next step on the Omega deal?',
  'decision-criteria': 'Are there any updates to decision criteria on the Omega deal?',
};

// ─── Types ──────────────────────────────────────────────────────────────────

type DemoStep = 'idle' | 'stage' | 'next-step' | 'decision-criteria';

type FeedItem =
  | { kind: 'user'; id: string; text: string; timestamp: string }
  | { kind: 'update'; id: string; demoStep: DemoStep; timestamp: string }
  | { kind: 'bot-text'; id: string; text: string; timestamp: string };

// ─── Component ──────────────────────────────────────────────────────────────

export function PipelineConversationView() {
  const [feed, setFeed] = useState<FeedItem[]>([]);
  const [demoQueue, setDemoQueue] = useState<DemoStep[]>(['stage', 'next-step', 'decision-criteria']);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [feed]);

  function formatTime() {
    return new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  }

  function triggerUtterance(step: DemoStep) {
    if (step === 'idle') return;
    const ts = formatTime();
    const userText = UTTERANCE_MAP[step];

    setFeed((prev) => [
      ...prev,
      { kind: 'user', id: `user-${Date.now()}`, text: userText, timestamp: ts },
    ]);

    setTimeout(() => {
      setFeed((prev) => [
        ...prev,
        { kind: 'update', id: `update-${Date.now()}`, demoStep: step, timestamp: formatTime() },
      ]);
    }, 800);
  }

  function handleSend(text: string) {
    const lower = text.toLowerCase();
    let matchedStep: DemoStep = 'idle';

    if (lower.includes('stage')) matchedStep = 'stage';
    else if (lower.includes('next step') || lower.includes('next-step')) matchedStep = 'next-step';
    else if (lower.includes('decision') || lower.includes('criteria')) matchedStep = 'decision-criteria';

    if (matchedStep !== 'idle') {
      triggerUtterance(matchedStep);
    } else if (demoQueue.length > 0) {
      const [next, ...rest] = demoQueue;
      setDemoQueue(rest);
      triggerUtterance(next);
    } else {
      const ts = formatTime();
      setFeed((prev) => [
        ...prev,
        { kind: 'user', id: `user-${Date.now()}`, text, timestamp: ts },
      ]);
      setTimeout(() => {
        setFeed((prev) => [
          ...prev,
          {
            kind: 'bot-text',
            id: `bot-${Date.now()}`,
            text: "I don't have any additional suggestions for your pipeline right now. Try asking about a specific deal's stage, next step, or decision criteria.",
            timestamp: formatTime(),
          },
        ]);
      }, 600);
    }
  }

  function handlePromptClick(step: DemoStep) {
    triggerUtterance(step);
    setDemoQueue((prev) => prev.filter((s) => s !== step));
  }

  function renderUpdate(step: DemoStep, timestamp: string) {
    switch (step) {
      case 'stage':
        return (
          <PipelineUpdate
            opportunity={OMEGA_OPP}
            timestamp={timestamp}
            update={{
              type: 'stage',
              fromStage: 'Discovery',
              toStage: 'Proposal/Quote',
              rationale:
                'Laura H confirmed Acme is evaluating vendors and needs a formal breakdown of analytics and reporting capabilities by end of Q3. Moving to Proposal/Quote aligns with their request for structured deliverables before the October 14 internal review.',
            }}
          />
        );
      case 'next-step':
        return (
          <PipelineUpdate
            opportunity={OMEGA_OPP}
            timestamp={timestamp}
            update={{
              type: 'next-step',
              suggestion:
                'Present new demo to Chloe Whitmore\'s Creative Director on Thursday morning. Follow up with Chloe for feedback and discuss potential discounts.',
              rationale:
                'The next step involves presenting a live demo to the Creative Director, as scheduled with Chloe Whitmore. Following the demo, feedback should be gathered to discuss potential discounts.',
            }}
          />
        );
      case 'decision-criteria':
        return (
          <PipelineUpdate
            opportunity={OMEGA_OPP}
            timestamp={timestamp}
            update={{
              type: 'decision-criteria',
              note: 'Laura H was identified as the economic buyer. She emphasized ROI and asked specifically about customer success stories in manufacturing and distribution - verticals similar to Acme\'s business.',
              confidenceLevel: 'High',
              rationale:
                'Laura H confirmed Acme is evaluating vendors and needs a formal breakdown of analytics and reporting capabilities by end of Q3. Moving to Proposal/Quote aligns with their request for structured deliverables before the October 14 internal review.',
            }}
          />
        );
      default:
        return null;
    }
  }

  return (
    <div className={styles.root}>
      <ViewHeader channelName="Slackbot" avatarSrc="images/avatar-apps/Slackbot.png" />

      <div className={styles.contentArea}>
        <div ref={scrollRef} className={styles.scrollArea}>
          <div className={styles.feedSpacer} />

          {feed.length === 0 && (
            <div className={styles.emptyState}>
              <BotMessage timestamp={formatTime()}>
                <RichTextBlock>
                  <p>
                    I can help you review AI-suggested updates for your pipeline. Try asking about a specific deal:
                  </p>
                </RichTextBlock>
              </BotMessage>
              <div className={styles.promptChips}>
                <button
                  className={styles.promptChip}
                  onClick={() => handlePromptClick('stage')}
                >
                  What stage should the Omega deal be in?
                </button>
                <button
                  className={styles.promptChip}
                  onClick={() => handlePromptClick('next-step')}
                >
                  What is the next step on the Omega deal?
                </button>
                <button
                  className={styles.promptChip}
                  onClick={() => handlePromptClick('decision-criteria')}
                >
                  Are there any updates to decision criteria on the Omega deal?
                </button>
              </div>
            </div>
          )}

          {feed.map((item) => {
            switch (item.kind) {
              case 'user':
                return (
                  <UserMessage
                    key={item.id}
                    name="Carmen Vega"
                    avatarSrc="images/avatar-photo/Carmen Vega.png"
                    text={item.text}
                    timestamp={item.timestamp}
                  />
                );
              case 'update':
                return (
                  <div key={item.id}>
                    {renderUpdate(item.demoStep, item.timestamp)}
                  </div>
                );
              case 'bot-text':
                return (
                  <BotMessage key={item.id} timestamp={item.timestamp}>
                    <RichTextBlock>
                      <p>{item.text}</p>
                    </RichTextBlock>
                  </BotMessage>
                );
              default:
                return null;
            }
          })}
        </div>

        <div className={styles.composer}>
          <MessageInput
            placeholder="Ask about your pipeline..."
            onSend={handleSend}
          />
        </div>
      </div>
    </div>
  );
}
