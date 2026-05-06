import { useState, useCallback, useRef } from 'react';
import type { ChatMessageData } from '../components/molecules/ChatMessage';
import {
  DISCOVERY_QUESTIONS,
  OBJECT_CONFIGS,
  ACTION_STEPS,
  mockWebsiteResearch,
  getCustomFields,
} from '../data/onboardingData';
import type { WebsiteResearch } from '../data/onboardingData';
import type { PanelView } from '../components/organisms/OnboardingContextPanel';
import type { RichContent, ActionContent } from '../components/organisms/OnboardingChatView';

export type FlowPhase = 'discovery' | 'config' | 'actions' | 'done';

interface OnboardingFlowState {
  phase: FlowPhase;
  messages: ChatMessageData[];
  richContentMap: Record<string, RichContent | ActionContent>;
  answers: Record<string, string>;
  websiteResearch: WebsiteResearch | null;
  panelView: PanelView;
  inputDisabled: boolean;
  inputPlaceholder: string;
  confirmedObjects: Record<string, boolean>;
  completedActions: Record<string, boolean>;
}

let msgCounter = 0;
function nextId() {
  return `msg_${++msgCounter}`;
}

function now() {
  const d = new Date();
  return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

export function useOnboardingFlow() {
  const [state, setState] = useState<OnboardingFlowState>(() => {
    const firstQuestion = DISCOVERY_QUESTIONS[0];
    const welcomeId = nextId();
    const questionId = nextId();
    return {
      phase: 'discovery',
      messages: [
        {
          id: welcomeId,
          sender: 'bot',
          text: "Hey! 👋 I'm your CRM setup assistant. I'll ask a few quick questions to personalize your Salesforce experience — it'll only take a minute.",
          timestamp: now(),
        },
        {
          id: questionId,
          sender: 'bot',
          text: firstQuestion.prompt,
          timestamp: now(),
        },
      ],
      richContentMap: {},
      answers: {},
      websiteResearch: null,
      panelView: 'profiles',
      inputDisabled: false,
      inputPlaceholder: 'Type your answer...',
      confirmedObjects: {},
      completedActions: {},
    };
  });

  const questionIndexRef = useRef(0);
  const actionIndexRef = useRef(0);

  const addBotMessage = useCallback((text: string, extra?: Partial<ChatMessageData>) => {
    const id = nextId();
    setState(prev => ({
      ...prev,
      messages: [...prev.messages, { id, sender: 'bot', text, timestamp: now(), ...extra }],
    }));
    return id;
  }, []);

  const addUserMessage = useCallback((text: string) => {
    const id = nextId();
    setState(prev => ({
      ...prev,
      messages: [...prev.messages, { id, sender: 'user', text, timestamp: now() }],
    }));
    return id;
  }, []);

  const handleSend = useCallback((text: string) => {
    setState(prev => {
      const userMsgId = nextId();
      let newState = {
        ...prev,
        messages: [...prev.messages, { id: userMsgId, sender: 'user' as const, text, timestamp: now() }],
      };

      if (prev.phase === 'discovery') {
        const currentQ = DISCOVERY_QUESTIONS[questionIndexRef.current];
        const classified = currentQ.classify(text);
        const newAnswers = { ...newState.answers, [currentQ.id]: classified };
        newState.answers = newAnswers;

        // Handle website research
        let newWebsiteResearch = newState.websiteResearch;
        if (currentQ.isWebsite) {
          const domain = classified;
          newWebsiteResearch = mockWebsiteResearch(domain);
          newState.websiteResearch = newWebsiteResearch;
        }

        // Add acknowledgment
        const ack = currentQ.isWebsite
          ? `Got it — I found **${newWebsiteResearch?.company}**. Looks like a ${newWebsiteResearch?.description?.toLowerCase().includes('technology') ? 'technology' : newWebsiteResearch?.industry} company. I'll use this to customize your setup.`
          : currentQ.ack[classified] || "Got it!";
        const ackId = nextId();
        newState.messages = [...newState.messages, { id: ackId, sender: 'bot' as const, text: ack, timestamp: now() }];

        // Move to next question or next phase
        const nextQIdx = questionIndexRef.current + 1;
        if (nextQIdx < DISCOVERY_QUESTIONS.length) {
          questionIndexRef.current = nextQIdx;
          const nextQ = DISCOVERY_QUESTIONS[nextQIdx];
          const qId = nextId();
          newState.messages = [...newState.messages, { id: qId, sender: 'bot' as const, text: nextQ.prompt, timestamp: now() }];
        } else {
          // Discovery complete → config phase
          newState.phase = 'config';
          newState.inputDisabled = true;
          newState.inputPlaceholder = 'Confirm your objects above...';

          const transitionId = nextId();
          const configMsgId = nextId();

          newState.messages = [
            ...newState.messages,
            { id: transitionId, sender: 'bot' as const, text: "Great — I've got everything I need! Let me build your personalized CRM configuration...", timestamp: now() },
            { id: configMsgId, sender: 'bot' as const, text: "Here's what I've set up for you. Each object has **standard fields** plus **custom fields** tailored to your business. Confirm each one, or customize if you'd like to tweak anything.", timestamp: now() },
          ];

          // Build config cards
          const configKeys = Object.keys(OBJECT_CONFIGS);
          const configs = configKeys.map(key => {
            const obj = OBJECT_CONFIGS[key];
            return {
              key,
              emoji: obj.emoji,
              label: obj.label,
              description: obj.descTemplate(newAnswers),
              standardFields: obj.standardFields.slice(0, 8),
              customFields: getCustomFields(key, newAnswers),
            };
          });

          newState.richContentMap = {
            ...newState.richContentMap,
            [configMsgId]: {
              type: 'config_cards',
              configs,
              confirmed: {},
              onConfirm: () => {},
              onCustomize: () => {},
            } as RichContent,
          };
        }
      }

      return newState;
    });
  }, []);

  const handleConfirmObject = useCallback((key: string) => {
    setState(prev => {
      const newConfirmed = { ...prev.confirmedObjects, [key]: true };
      const allKeys = Object.keys(OBJECT_CONFIGS);
      const allConfirmed = allKeys.every(k => newConfirmed[k]);

      // Update rich content map
      const configMsgId = Object.keys(prev.richContentMap).find(id => {
        const content = prev.richContentMap[id];
        return content && content.type === 'config_cards';
      });

      let newRichMap = { ...prev.richContentMap };
      if (configMsgId && newRichMap[configMsgId]?.type === 'config_cards') {
        newRichMap[configMsgId] = {
          ...newRichMap[configMsgId],
          confirmed: newConfirmed,
        } as RichContent;
      }

      let newState = { ...prev, confirmedObjects: newConfirmed, richContentMap: newRichMap };

      if (allConfirmed) {
        // Transition to actions phase
        newState.phase = 'actions';
        newState.inputDisabled = true;
        newState.inputPlaceholder = 'Complete the steps above...';
        newState.panelView = 'today';

        const transId = nextId();
        const actionMsgId = nextId();
        const firstStep = ACTION_STEPS[0];
        actionIndexRef.current = 0;

        newState.messages = [
          ...newState.messages,
          { id: transId, sender: 'bot' as const, text: "All confirmed! Your CRM objects are ready. Now let's connect your tools so everything flows automatically.", timestamp: now() },
          { id: actionMsgId, sender: 'bot' as const, text: `**Step ${firstStep.num} of ${ACTION_STEPS.length}:** ${firstStep.title}`, timestamp: now() },
        ];

        newState.richContentMap = {
          ...newState.richContentMap,
          [actionMsgId]: {
            type: 'action_step',
            step: firstStep,
            done: false,
            onAction: () => {},
          } as ActionContent,
        };
      }

      return newState;
    });
  }, []);

  const handleCustomizeObject = useCallback((_key: string) => {
    // For the prototype, just confirm it — customization UI is a future TODO
    handleConfirmObject(_key);
  }, [handleConfirmObject]);

  const handleActionStep = useCallback((action: string) => {
    setState(prev => {
      const currentStepIdx = actionIndexRef.current;
      const currentStep = ACTION_STEPS[currentStepIdx];
      const newCompleted = { ...prev.completedActions, [currentStep.id]: true };

      // Mark current action step as done in rich content
      const actionMsgId = Object.keys(prev.richContentMap).find(id => {
        const content = prev.richContentMap[id];
        return content?.type === 'action_step' && (content as ActionContent).step.id === currentStep.id;
      });

      let newRichMap = { ...prev.richContentMap };
      if (actionMsgId) {
        newRichMap[actionMsgId] = {
          ...newRichMap[actionMsgId],
          done: true,
        } as ActionContent;
      }

      let newMessages = [...prev.messages];
      let newPhase = prev.phase;
      let newInputDisabled = prev.inputDisabled;
      let newInputPlaceholder = prev.inputPlaceholder;

      // Add completion ack
      const ackText = action === 'skip' ? `Skipped — you can always come back to this later.` : `✅ ${currentStep.doneText}`;
      const ackId = nextId();
      newMessages = [...newMessages, { id: ackId, sender: 'bot' as const, text: ackText, timestamp: now() }];

      // Move to next step or done
      const nextIdx = currentStepIdx + 1;
      if (nextIdx < ACTION_STEPS.length) {
        actionIndexRef.current = nextIdx;
        const nextStep = ACTION_STEPS[nextIdx];
        const nextMsgId = nextId();
        newMessages = [...newMessages, { id: nextMsgId, sender: 'bot' as const, text: `**Step ${nextStep.num} of ${ACTION_STEPS.length}:** ${nextStep.title}`, timestamp: now() }];
        newRichMap[nextMsgId] = {
          type: 'action_step',
          step: nextStep,
          done: false,
          onAction: () => {},
        } as ActionContent;
      } else {
        // All done!
        newPhase = 'done';
        newInputDisabled = false;
        newInputPlaceholder = 'Message Slackbot';

        const doneId = nextId();
        newMessages = [
          ...newMessages,
          { id: doneId, sender: 'bot' as const, text: "🎉 **You're all set!** Your CRM is personalized and ready to go. I've populated your Today view with your meetings and recent call summaries. Ask me anything — I'm here to help you close deals faster.", timestamp: now() },
        ];
      }

      return {
        ...prev,
        messages: newMessages,
        richContentMap: newRichMap,
        completedActions: newCompleted,
        phase: newPhase,
        inputDisabled: newInputDisabled,
        inputPlaceholder: newInputPlaceholder,
      };
    });
  }, []);

  // Build the live richContentMap with working callbacks
  const liveRichContentMap: Record<string, RichContent | ActionContent> = {};
  for (const [id, content] of Object.entries(state.richContentMap)) {
    if (content.type === 'config_cards') {
      liveRichContentMap[id] = {
        ...content,
        confirmed: state.confirmedObjects,
        onConfirm: handleConfirmObject,
        onCustomize: handleCustomizeObject,
      };
    } else if (content.type === 'action_step') {
      liveRichContentMap[id] = {
        ...content,
        onAction: handleActionStep,
      };
    }
  }

  return {
    phase: state.phase,
    messages: state.messages,
    richContentMap: liveRichContentMap,
    answers: state.answers,
    websiteResearch: state.websiteResearch,
    panelView: state.panelView,
    inputDisabled: state.inputDisabled,
    inputPlaceholder: state.inputPlaceholder,
    handleSend,
    handleMeetingPrep: (_index: number) => {
      // Future: open meeting prep detail panel
    },
  };
}
