import { useState, useCallback, useEffect } from 'react';
import type { ChatMessageData } from '../components/molecules/ChatMessage';
import {
  DISCOVERY_QUESTIONS,
  OBJECT_CONFIGS,
  ACTION_STEPS,
  FAKE_MEETINGS,
  FAKE_CALL_SUMMARIES,
  mockWebsiteResearch,
  getCustomFields,
} from '../data/onboardingData';
import type { WebsiteResearch } from '../data/onboardingData';
import type { PanelView } from '../components/organisms/OnboardingContextPanel';
import type { RichContent, ActionContent, MeetingPrepContent, RecordUpdatesContent, AnyRichContent } from '../components/organisms/OnboardingChatView';

export type FlowPhase = 'discovery' | 'config' | 'actions' | 'done';

interface OnboardingFlowState {
  phase: FlowPhase;
  questionIndex: number;
  configIndex: number;
  actionIndex: number;
  messages: ChatMessageData[];
  richContentMap: Record<string, AnyRichContent>;
  answers: Record<string, string>;
  websiteResearch: WebsiteResearch | null;
  panelView: PanelView;
  currentObjectKey: string;
  inputDisabled: boolean;
  inputPlaceholder: string;
  confirmedObjects: Record<string, boolean>;
  completedActions: Record<string, boolean>;
  showToday: boolean;
  showChannels: boolean;
  todayCards: { agenda: boolean; calls: boolean };
  approvedUpdates: Record<string, Record<string, boolean>>;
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
    const loadingId = nextId();
    return {
      phase: 'discovery',
      questionIndex: 0,
      messages: [
        {
          id: loadingId,
          sender: 'bot',
          text: '⚙️ Loading the Salesforce Onboarding Skill...',
          timestamp: now(),
        },
      ],
      richContentMap: {},
      answers: {},
      websiteResearch: null,
      panelView: 'none',
      inputDisabled: true,
      inputPlaceholder: '',
      configIndex: 0,
      currentObjectKey: '',
      confirmedObjects: {},
      actionIndex: 0,
      completedActions: {},
      showToday: false,
      showChannels: false,
      todayCards: { agenda: false, calls: false },
      approvedUpdates: {},
    };
  });

  useEffect(() => {
    const typingId = nextId();
    const typingTimer = setTimeout(() => {
      setState((prev) => ({
        ...prev,
        messages: [
          ...prev.messages,
          { id: typingId, sender: 'bot' as const, text: '', isTyping: true, timestamp: now() },
        ],
      }));
    }, 500);

    const revealTimer = setTimeout(() => {
      const firstQuestion = DISCOVERY_QUESTIONS[0];
      const combinedId = nextId();
      setState((prev) => ({
        ...prev,
        messages: [
          ...prev.messages.filter(m => m.id !== typingId),
          {
            id: combinedId,
            sender: 'bot' as const,
            text: `Hey! 👋 I'm your CRM setup assistant. I'll ask a few quick questions to personalize your Salesforce experience — it'll only take a minute.\n\n${firstQuestion.prompt}`,
            timestamp: now(),
          },
        ],
        inputDisabled: false,
        inputPlaceholder: 'Type your answer...',
      }));
    }, 2500);

    return () => {
      clearTimeout(typingTimer);
      clearTimeout(revealTimer);
    };
  }, []);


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
        const currentQ = DISCOVERY_QUESTIONS[prev.questionIndex];
        const classified = currentQ.classify(text);
        const newAnswers = { ...newState.answers, [currentQ.id]: classified };
        newState.answers = newAnswers;
        newState.panelView = 'profiles';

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
        const nextQIdx = prev.questionIndex + 1;
        if (nextQIdx < DISCOVERY_QUESTIONS.length) {
          newState.questionIndex = nextQIdx;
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
          const configKeys = Object.keys(OBJECT_CONFIGS);
          const firstKey = configKeys[0];
          const firstObj = OBJECT_CONFIGS[firstKey];

          newState.messages = [
            ...newState.messages,
            { id: transitionId, sender: 'bot' as const, text: "Great — I've got everything I need! Let me build your personalized CRM configuration...", timestamp: now() },
            { id: configMsgId, sender: 'bot' as const, text: "Here's what I've set up for you. Each object has **standard fields** plus **custom fields** tailored to your business. Confirm each one, or customize if you'd like to tweak anything.", timestamp: now() },
          ];

          newState.configIndex = 0;
          newState.currentObjectKey = firstKey;
          newState.panelView = 'object_preview';

          newState.richContentMap = {
            ...newState.richContentMap,
            [configMsgId]: {
              type: 'config_cards',
              configs: [{
                key: firstKey,
                emoji: firstObj.emoji,
                label: firstObj.label,
                description: firstObj.descTemplate(newAnswers),
                standardFields: firstObj.standardFields.slice(0, 8),
                customFields: getCustomFields(firstKey, newAnswers),
              }],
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
      const nextConfigIdx = prev.configIndex + 1;
      const allConfirmed = nextConfigIdx >= allKeys.length;

      // Mark current card as confirmed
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
        // All objects confirmed → transition to actions phase
        newState.phase = 'actions';
        newState.inputDisabled = true;
        newState.inputPlaceholder = 'Complete the steps above...';
        newState.panelView = 'today';
        newState.showToday = true;
        newState.currentObjectKey = '';

        const transId = nextId();
        const actionMsgId = nextId();
        const firstStep = ACTION_STEPS[0];
        newState.actionIndex = 0;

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
      } else {
        // Show next object
        const nextKey = allKeys[nextConfigIdx];
        const nextObj = OBJECT_CONFIGS[nextKey];
        newState.configIndex = nextConfigIdx;
        newState.currentObjectKey = nextKey;

        const nextMsgId = nextId();
        newState.messages = [
          ...newState.messages,
          { id: nextMsgId, sender: 'bot' as const, text: `${nextObj.emoji} Next up — **${nextObj.label}**:`, timestamp: now() },
        ];

        newState.richContentMap = {
          ...newState.richContentMap,
          [nextMsgId]: {
            type: 'config_cards',
            configs: [{
              key: nextKey,
              emoji: nextObj.emoji,
              label: nextObj.label,
              description: nextObj.descTemplate(prev.answers),
              standardFields: nextObj.standardFields.slice(0, 8),
              customFields: getCustomFields(nextKey, prev.answers),
            }],
            confirmed: newConfirmed,
            onConfirm: () => {},
            onCustomize: () => {},
          } as RichContent,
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
      const currentStepIdx = prev.actionIndex;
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
      let newTodayCards = { ...prev.todayCards };

      // Update Today cards based on which step completed
      if (currentStep.id === 'connect_calendar_email') {
        newTodayCards.agenda = true;
      } else if (currentStep.id === 'meeting_transcription') {
        newTodayCards.calls = true;
      }

      // Add completion ack
      const ackText = action === 'skip' ? `Skipped — you can always come back to this later.` : `✅ ${currentStep.doneText}`;
      const ackId = nextId();
      newMessages = [...newMessages, { id: ackId, sender: 'bot' as const, text: ackText, timestamp: now() }];

      // Update showChannels if teammates step completed
      let newShowChannels = prev.showChannels;
      if (currentStep.id === 'add_teammates' && action !== 'skip') {
        newShowChannels = true;
      }

      // Move to next step or done
      const nextIdx = currentStepIdx + 1;
      if (nextIdx < ACTION_STEPS.length) {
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
        todayCards: newTodayCards,
        actionIndex: nextIdx < ACTION_STEPS.length ? nextIdx : prev.actionIndex,
        showChannels: newShowChannels,
      };
    });
  }, []);

  const handleMeetingPrep = useCallback((index: number) => {
    const meeting = FAKE_MEETINGS[index];
    if (!meeting) return;
    setState(prev => {
      const msgId = nextId();
      const prepMsgId = nextId();
      return {
        ...prev,
        messages: [
          ...prev.messages,
          { id: msgId, sender: 'bot' as const, text: `📋 Here's your meeting prep for **${meeting.title}**:`, timestamp: now() },
          { id: prepMsgId, sender: 'bot' as const, text: '', timestamp: now() },
        ],
        richContentMap: {
          ...prev.richContentMap,
          [prepMsgId]: {
            type: 'meeting_prep',
            meeting,
          } as MeetingPrepContent,
        },
      };
    });
  }, []);

  const handleApproveUpdate = useCallback((callId: string, recordName: string) => {
    setState(prev => {
      const callApprovals = { ...(prev.approvedUpdates[callId] || {}), [recordName]: true };
      return {
        ...prev,
        approvedUpdates: { ...prev.approvedUpdates, [callId]: callApprovals },
      };
    });
  }, []);

  const handleApproveAllUpdates = useCallback((callId: string) => {
    const call = FAKE_CALL_SUMMARIES.find(c => c.id === callId);
    if (!call) return;
    setState(prev => {
      const callApprovals: Record<string, boolean> = {};
      call.proposedUpdates.forEach(u => { callApprovals[u.recordName] = true; });
      return {
        ...prev,
        approvedUpdates: { ...prev.approvedUpdates, [callId]: callApprovals },
      };
    });
  }, []);

  const handleRecommendUpdates = useCallback((callId: string) => {
    const call = FAKE_CALL_SUMMARIES.find(c => c.id === callId);
    if (!call) return;
    setState(prev => {
      const msgId = nextId();
      const updatesMsgId = nextId();
      return {
        ...prev,
        messages: [
          ...prev.messages,
          { id: msgId, sender: 'bot' as const, text: `📝 Based on your call **"${call.title}"**, I'd recommend these CRM updates:`, timestamp: now() },
          { id: updatesMsgId, sender: 'bot' as const, text: '', timestamp: now() },
        ],
        richContentMap: {
          ...prev.richContentMap,
          [updatesMsgId]: {
            type: 'record_updates',
            call,
            approved: {},
            onApprove: () => {},
            onApproveAll: () => {},
          } as RecordUpdatesContent,
        },
      };
    });
  }, []);

  // Build the live richContentMap with working callbacks
  const liveRichContentMap: Record<string, AnyRichContent> = {};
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
    } else if (content.type === 'record_updates') {
      const rc = content as RecordUpdatesContent;
      liveRichContentMap[id] = {
        ...rc,
        approved: state.approvedUpdates[rc.call.id] || {},
        onApprove: (recordName: string) => handleApproveUpdate(rc.call.id, recordName),
        onApproveAll: () => handleApproveAllUpdates(rc.call.id),
      };
    } else {
      liveRichContentMap[id] = content;
    }
  }

  return {
    phase: state.phase,
    messages: state.messages,
    richContentMap: liveRichContentMap,
    answers: state.answers,
    websiteResearch: state.websiteResearch,
    panelView: state.panelView,
    currentObjectKey: state.currentObjectKey,
    inputDisabled: state.inputDisabled,
    inputPlaceholder: state.inputPlaceholder,
    showToday: state.showToday,
    showChannels: state.showChannels,
    todayCards: state.todayCards,
    handleSend,
    handleMeetingPrep,
    handleRecommendUpdates,
  };
}
