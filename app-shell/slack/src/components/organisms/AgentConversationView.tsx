import { useState, useEffect, useRef } from 'react';
import { AppAvatarHeader } from '../molecules/AppAvatarHeader';
import { Icon } from '../atoms/Icon';

interface Message {
  id: string;
  sender: 'agent' | 'user';
  text: string;
  timestamp: string;
  showAvatar?: boolean;
}

interface QuickReply {
  id: string;
  label: string;
  primary?: boolean;
}

interface DormantLead {
  name: string;
  company: string;
  title: string;
  lastContact: string;
}

const dormantLeads: DormantLead[] = [
  { name: 'Tom Brown', company: 'Acme Corp', title: 'VP Engineering', lastContact: '63 days ago' },
  { name: 'Sarah Kim', company: 'Hypertech', title: 'Head of Ops', lastContact: '71 days ago' },
  { name: 'Jamie Chen', company: 'Foogle', title: 'Director of Sales', lastContact: '58 days ago' },
  { name: 'Marcus Lee', company: 'Whole Snacks', title: 'CEO', lastContact: '90 days ago' },
  { name: 'Dana Patel', company: 'NovaBuild', title: 'CTO', lastContact: '65 days ago' },
];

type SetupStep = 'idle' | 'insight' | 'knowledge' | 'tone' | 'sequence' | 'schedule' | 'prospects' | 'preview' | 'activated';

export function AgentConversationView() {
  const [showHeader, setShowHeader] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [setupStep, setSetupStep] = useState<SetupStep>('idle');
  const [quickReplies, setQuickReplies] = useState<QuickReply[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [previewIndex, setPreviewIndex] = useState(0);
  const [showPreviewCard, setShowPreviewCard] = useState(false);
  const [showMonitor, setShowMonitor] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping, quickReplies, showPreviewCard, showMonitor]);

  useEffect(() => {
    const headerTimer = setTimeout(() => setShowHeader(true), 300);
    const insightTimer = setTimeout(() => {
      addAgentMessage("Hey Patrick! I noticed something in your pipeline — you've got **47 leads** that haven't been touched in 60+ days. That's a lot of potential slipping away.");
      setSetupStep('insight');
    }, 800);
    const followupTimer = setTimeout(() => {
      addAgentMessage("I can draft a re-engagement campaign for these leads — personalized emails sent from your name, so they don't feel like spam. Want me to set it up?");
      setQuickReplies([
        { id: 'lets-do-it', label: "Let's do it" },
        { id: 'tell-me-more', label: 'Tell me more' },
        { id: 'not-now', label: 'Not now' },
      ]);
    }, 2200);

    return () => {
      clearTimeout(headerTimer);
      clearTimeout(insightTimer);
      clearTimeout(followupTimer);
    };
  }, []);

  function addAgentMessage(text: string) {
    setMessages(prev => [...prev, {
      id: `agent-${Date.now()}-${Math.random()}`,
      sender: 'agent',
      text,
      timestamp: formatTime(),
      showAvatar: true,
    }]);
  }

  function addUserMessage(text: string) {
    setMessages(prev => [...prev, {
      id: `user-${Date.now()}`,
      sender: 'user',
      text,
      timestamp: formatTime(),
    }]);
  }

  function formatTime() {
    return new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  }

  function simulateTyping(callback: () => void, delay = 1200) {
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      callback();
    }, delay);
  }

  function handleQuickReply(reply: QuickReply) {
    addUserMessage(reply.label);
    setQuickReplies([]);
    handleResponse(reply.label);
  }

  function handleSendMessage(text: string) {
    if (!text.trim()) return;
    addUserMessage(text);
    setQuickReplies([]);
    handleResponse(text);
  }

  function handleResponse(userMsg: string) {
    const lower = userMsg.toLowerCase();

    if (setupStep === 'insight') {
      if (lower.includes('not now') || lower.includes('later')) {
        simulateTyping(() => {
          addAgentMessage("No worries — I'll keep an eye on those leads. Just say \"re-engage\" whenever you're ready to pick this up.");
          setSetupStep('idle');
        });
      } else if (lower.includes('tell me more') || lower.includes('how')) {
        simulateTyping(() => {
          addAgentMessage("Here's how it works: I'll analyze each dormant lead — their role, company, past interactions — and draft a unique email for each one. No templates, no mail-merge feel.");
          setTimeout(() => {
            addAgentMessage("You review every email before anything goes out. I won't send a single message without your approval. Want to try it?");
            setQuickReplies([
              { id: 'lets-do-it', label: "Let's do it" },
              { id: 'not-now', label: 'Not now' },
            ]);
          }, 500);
        }, 1500);
      } else {
        simulateTyping(() => {
          addAgentMessage("Great! Let me set up a re-engagement campaign for those 47 dormant leads.");
          setTimeout(() => {
            addAgentMessage("First — what should I know about your business? This helps me write outreach that sounds like you, not a robot. Just a sentence or two about what you sell and who you sell to.");
            setSetupStep('knowledge');
          }, 500);
        });
      }
    } else if (setupStep === 'knowledge') {
      simulateTyping(() => {
        addAgentMessage("Got it — I'll use that to personalize outreach.\n\nNext up: what tone should the emails have? For example, a casual opener might sound like:\n\"Hey Tom, I came across Acme Corp and thought it might be worth a quick chat...\"\n\nWhat feels right for your audience?");
        setSetupStep('tone');
        setQuickReplies([
          { id: 'tone-casual', label: 'Casual and friendly' },
          { id: 'tone-formal', label: 'Polished and professional' },
          { id: 'tone-witty', label: 'Witty and clever' },
          { id: 'tone-direct', label: 'Short and direct' },
        ]);
      });
    } else if (setupStep === 'tone') {
      let toneDesc = 'casual and friendly';
      let example = '"Hey Tom, I came across Acme Corp and thought it might be worth a quick chat..."';
      if (lower.includes('formal') || lower.includes('professional') || lower.includes('polished')) {
        toneDesc = 'polished and professional';
        example = '"Dear Tom, I wanted to reach out regarding a solution that may complement Acme Corp\'s current infrastructure..."';
      } else if (lower.includes('witty') || lower.includes('clever')) {
        toneDesc = 'witty and clever';
        example = '"Tom — I just saved a sales team 5 hours a week. Their biggest regret? Not starting sooner. Got 15 min to see if Acme Corp could be next?"';
      } else if (lower.includes('short') || lower.includes('direct')) {
        toneDesc = 'short and direct';
        example = '"Tom — quick thought on Acme Corp. 15 min this week?"';
      }
      simulateTyping(() => {
        addAgentMessage(`Love it — I'll go with ${toneDesc}. Here's how that sounds:\n${example}\n\nNow let's talk follow-up cadence. How persistent should I be if they don't reply?`);
        setSetupStep('sequence');
        setQuickReplies([
          { id: 'seq-light', label: 'Light touch (1 follow-up after 7 days)' },
          { id: 'seq-standard', label: 'Standard (3 follow-ups over 10 days)' },
          { id: 'seq-aggressive', label: 'Aggressive (5 follow-ups over 14 days)' },
        ]);
      });
    } else if (setupStep === 'sequence') {
      let seqDesc = 'standard cadence (3 follow-ups over 10 days)';
      if (lower.includes('light') || lower.includes('1 follow')) {
        seqDesc = 'a light touch — one gentle follow-up after 7 days';
      } else if (lower.includes('aggressive') || lower.includes('5 follow')) {
        seqDesc = 'an aggressive cadence — 5 follow-ups over 14 days';
      }
      simulateTyping(() => {
        addAgentMessage(`Got it — I'll use ${seqDesc}.\n\nOne more thing: when should I send these, and what happens if someone wants to meet?\n\nI can connect to your calendar so if a lead replies "yes," I'll automatically suggest open times — no back-and-forth needed.`);
        setSetupStep('schedule');
        setQuickReplies([
          { id: 'sched-connect', label: 'Connect my calendar' },
          { id: 'sched-manual', label: "I'll handle meetings manually" },
          { id: 'sched-mornings', label: 'Send emails in the morning only' },
          { id: 'sched-anytime', label: 'Send anytime during business hours' },
        ]);
      });
    } else if (setupStep === 'schedule') {
      let schedDesc = '';
      if (lower.includes('connect') || lower.includes('calendar')) {
        schedDesc = "I'll connect to your calendar. When a lead says \"yes,\" I'll propose times that work for you — they'll see a clean booking link, no scheduling ping-pong.";
      } else if (lower.includes('manual') || lower.includes('handle')) {
        schedDesc = "No problem — I'll flag warm replies so you can schedule meetings yourself. You'll get a notification the moment someone shows interest.";
      } else if (lower.includes('morning')) {
        schedDesc = "I'll only send between 8–11 AM in each lead's timezone. Mornings tend to get better open rates anyway.";
      } else {
        schedDesc = "I'll send during standard business hours (8 AM–5 PM) in each lead's timezone.";
      }
      simulateTyping(() => {
        addAgentMessage(`${schedDesc}\n\nEmails will go out from Patrick's name and address.\n\nAlright — which leads should I work on?`);
        setSetupStep('prospects');
        setQuickReplies([
          { id: 'pros-unresponsive', label: 'Unresponsive prospects (5+ days)' },
          { id: 'pros-all', label: 'All 47 dormant leads' },
          { id: 'pros-custom', label: 'Let me pick specific ones' },
        ]);
      });
    } else if (setupStep === 'prospects') {
      simulateTyping(() => {
        addAgentMessage("Got it. Before anything goes out, let me show you exactly what each person will receive.\n\nI wrote these from scratch for each lead — based on their role, company, and how long it's been since you last spoke. No templates, no mail-merge. Each one is unique.\n\nNothing sends until you say so.");
        setSetupStep('preview');
        setShowPreviewCard(true);
        setTimeout(() => {
          addAgentMessage("Take your time — browse all 5 previews using the arrows. When you're ready, you can activate the agent or tell me what to change.");
          setQuickReplies([
            { id: 'prev-activate', label: "I'm happy with these — activate the agent", primary: true },
            { id: 'prev-change', label: "I'd like to make some changes" },
          ]);
        }, 3000);
      }, 1500);
    } else if (setupStep === 'preview') {
      if (lower.includes('activ') || lower.includes('happy') || lower.includes('go') || lower.includes('great') || lower.includes('launch') || lower.includes('yes')) {
        setShowPreviewCard(false);
        simulateTyping(() => {
          addAgentMessage("Your agent is now live! I'll start reaching out to your 47 dormant leads over the next few days — spacing them naturally so nothing feels like a blast.\n\nI'll post updates right here as replies come in. You'll get a notification immediately if someone replies warmly or books a meeting.");
          setSetupStep('activated');
          setShowMonitor(true);
          setQuickReplies([]);
        });
      } else {
        simulateTyping(() => {
          addAgentMessage("Of course — what would you like me to adjust? I'll regenerate the previews so you can see the changes before anything goes out.");
          setQuickReplies([
            { id: 'prev-tone-change', label: 'Change the tone' },
            { id: 'prev-shorter', label: 'Make them shorter' },
            { id: 'prev-subject', label: 'Try different subject lines' },
            { id: 'prev-skip', label: 'Skip some contacts' },
            { id: 'prev-activate', label: "Actually, let's activate", primary: true },
          ]);
        });
      }
    }
  }

  const currentLead = dormantLeads[previewIndex];
  const previewEmail = currentLead ? {
    subject: 'Quick thought',
    body: `Hi ${currentLead.name.split(' ')[0]},\n\nI came across ${currentLead.company} and thought it might be worth a look. We help sales teams stop chasing data across five different tools — everything lives in one place with Meridian.\n\nWould you be open to a quick 15-minute call this week?\n\nBest,\nPatrick`,
  } : null;

  return (
    <div
      style={{
        backgroundColor: 'var(--color-white)',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        width: '100%',
        borderTopRightRadius: '6px',
        borderBottomRightRadius: '6px',
        boxShadow: '0px 4px 12px 0px rgba(0,0,0,0.1)',
        position: 'relative',
        isolation: 'isolate',
      }}
    >
      {/* Content area */}
      <div
        style={{
          display: 'flex',
          flex: '1 0 0',
          flexDirection: 'column',
          minHeight: '1px',
          width: '100%',
          position: 'relative',
          zIndex: 1,
          overflowX: 'clip',
          overflowY: 'auto',
          paddingTop: '48px',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            width: '100%',
            paddingBottom: '48px',
          }}
        >
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-start',
              maxWidth: '800px',
              width: '100%',
              paddingLeft: '20px',
              paddingRight: '20px',
            }}
          >
            {/* Header */}
            {showHeader && (
              <AppAvatarHeader
                avatarSrc="/pages/a-rice/slackcrm-hg/images/avatar-apps/Slackbot.png"
                name="Sales Agent"
                subtitle="Your AI-powered outreach assistant"
                showNewBadge
              />
            )}

            {/* Messages */}
            <div style={{ width: '100%', paddingTop: '24px' }}>
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  style={{
                    display: 'flex',
                    gap: '8px',
                    alignItems: 'flex-start',
                    marginBottom: '4px',
                    padding: '8px 0',
                    animation: 'fadeIn 0.4s ease-out',
                  }}
                >
                  <div style={{ width: '36px', flexShrink: 0 }}>
                    {msg.sender === 'agent' && msg.showAvatar && (
                      <img
                        src="/pages/a-rice/slackcrm-hg/images/avatar-apps/Slackbot.png"
                        alt="Sales Agent"
                        style={{ width: '36px', height: '36px', borderRadius: '8px' }}
                      />
                    )}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    {msg.showAvatar && (
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'baseline', marginBottom: '4px' }}>
                        <span style={{ fontFamily: 'var(--font-sans)', fontWeight: 700, fontSize: '15px', lineHeight: '22px', color: 'var(--content-primary)' }}>
                          {msg.sender === 'agent' ? 'Sales Agent' : 'You'}
                        </span>
                        <span style={{ fontFamily: 'var(--font-sans)', fontWeight: 400, fontSize: '12px', lineHeight: '18px', color: 'var(--content-tertiary)' }}>
                          {msg.timestamp}
                        </span>
                      </div>
                    )}
                    <p style={{ fontFamily: 'var(--font-sans)', fontWeight: 400, fontSize: '15px', lineHeight: '22px', color: 'var(--content-primary)', margin: 0, whiteSpace: 'pre-wrap' }}>
                      {renderMarkdown(msg.text)}
                    </p>
                  </div>
                </div>
              ))}

              {/* Typing indicator */}
              {isTyping && (
                <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-start', padding: '8px 0', animation: 'fadeIn 0.3s ease-out' }}>
                  <img src="/pages/a-rice/slackcrm-hg/images/avatar-apps/Slackbot.png" alt="Sales Agent" style={{ width: '36px', height: '36px', borderRadius: '8px' }} />
                  <div style={{ display: 'flex', gap: '4px', alignItems: 'center', padding: '12px 0' }}>
                    <TypingDot delay={0} />
                    <TypingDot delay={160} />
                    <TypingDot delay={320} />
                  </div>
                </div>
              )}

              {/* Email preview card */}
              {showPreviewCard && previewEmail && (
                <div style={{ paddingLeft: '44px', paddingTop: '12px', maxWidth: '520px', animation: 'fadeIn 0.4s ease-out' }}>
                  <EmailPreviewCard
                    lead={currentLead}
                    email={previewEmail}
                    currentIndex={previewIndex}
                    total={dormantLeads.length}
                    onPrev={() => setPreviewIndex(Math.max(0, previewIndex - 1))}
                    onNext={() => setPreviewIndex(Math.min(dormantLeads.length - 1, previewIndex + 1))}
                  />
                </div>
              )}

              {/* Quick reply chips */}
              {quickReplies.length > 0 && !isTyping && (
                <div style={{ paddingLeft: '44px', paddingTop: '12px', display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {quickReplies.map((reply) => (
                    <button
                      key={reply.id}
                      onClick={() => handleQuickReply(reply)}
                      style={{
                        fontFamily: 'var(--font-sans)',
                        fontSize: '13px',
                        fontWeight: reply.primary ? 600 : 500,
                        lineHeight: '18px',
                        padding: '6px 12px',
                        borderRadius: '16px',
                        border: reply.primary ? 'none' : '1px solid var(--outline-tertiary)',
                        backgroundColor: reply.primary ? 'var(--color-ocean-50)' : 'var(--color-white)',
                        color: reply.primary ? 'var(--color-white)' : 'var(--content-primary)',
                        cursor: 'pointer',
                        transition: 'all 0.15s ease',
                        animation: 'fadeIn 0.3s ease-out',
                      }}
                      onMouseEnter={(e) => {
                        if (reply.primary) {
                          e.currentTarget.style.backgroundColor = 'var(--color-ocean-70)';
                        } else {
                          e.currentTarget.style.backgroundColor = 'var(--surface-highlight-1)';
                          e.currentTarget.style.borderColor = 'var(--color-ocean-50)';
                          e.currentTarget.style.color = 'var(--color-ocean-60)';
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (reply.primary) {
                          e.currentTarget.style.backgroundColor = 'var(--color-ocean-50)';
                        } else {
                          e.currentTarget.style.backgroundColor = 'var(--color-white)';
                          e.currentTarget.style.borderColor = 'var(--outline-tertiary)';
                          e.currentTarget.style.color = 'var(--content-primary)';
                        }
                      }}
                    >
                      {reply.label}
                    </button>
                  ))}
                </div>
              )}

              {/* Agent Activity Monitor */}
              {showMonitor && (
                <div style={{ paddingLeft: '44px', paddingTop: '16px', maxWidth: '480px', animation: 'fadeIn 0.5s ease-out' }}>
                  <AgentActivityMonitor />
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          </div>
        </div>
      </div>

      {/* Composer */}
      <div style={{ width: '100%', paddingLeft: '20px', paddingRight: '20px', paddingBottom: '20px', paddingTop: '12px' }}>
        <InteractiveComposer
          placeholder="Message Sales Agent"
          onSend={handleSendMessage}
          disabled={setupStep === 'idle' || setupStep === 'activated'}
        />
      </div>
    </div>
  );
}

function TypingDot({ delay }: { delay: number }) {
  return (
    <span style={{
      width: '8px',
      height: '8px',
      borderRadius: '50%',
      backgroundColor: 'var(--content-tertiary)',
      animation: `typingBounce 1.4s infinite ease-in-out both`,
      animationDelay: `${delay}ms`,
    }} />
  );
}

function renderMarkdown(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i}>{part.slice(2, -2)}</strong>;
    }
    return part;
  });
}

interface EmailPreviewCardProps {
  lead: DormantLead;
  email: { subject: string; body: string };
  currentIndex: number;
  total: number;
  onPrev: () => void;
  onNext: () => void;
}

function EmailPreviewCard({ lead, email, currentIndex, total, onPrev, onNext }: EmailPreviewCardProps) {
  return (
    <div style={{ border: '1px solid var(--outline-tertiary)', borderRadius: '12px', overflow: 'hidden', width: '100%' }}>
      {/* Header */}
      <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--outline-tertiary)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', backgroundColor: 'var(--surface-primary)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ width: '32px', height: '32px', borderRadius: '6px', backgroundColor: 'var(--color-ocean-50)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="sf-lead" size={18} color="var(--color-white)" />
          </div>
          <div>
            <p style={{ fontFamily: 'var(--font-sans)', fontWeight: 600, fontSize: '13px', lineHeight: '18px', color: 'var(--content-primary)', margin: 0 }}>{lead.name}</p>
            <p style={{ fontFamily: 'var(--font-sans)', fontSize: '12px', lineHeight: '16px', color: 'var(--content-secondary)', margin: 0 }}>{lead.title} · {lead.company} · Last contact: {lead.lastContact}</p>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <button onClick={onPrev} disabled={currentIndex === 0} style={{ background: 'none', border: 'none', cursor: currentIndex === 0 ? 'default' : 'pointer', opacity: currentIndex === 0 ? 0.3 : 1, padding: '4px' }}>
            <Icon name="arrow-left" size={16} color="var(--content-secondary)" />
          </button>
          <span style={{ fontFamily: 'var(--font-sans)', fontSize: '12px', color: 'var(--content-tertiary)' }}>{currentIndex + 1}/{total}</span>
          <button onClick={onNext} disabled={currentIndex === total - 1} style={{ background: 'none', border: 'none', cursor: currentIndex === total - 1 ? 'default' : 'pointer', opacity: currentIndex === total - 1 ? 0.3 : 1, padding: '4px' }}>
            <Icon name="arrow-right" size={16} color="var(--content-secondary)" />
          </button>
        </div>
      </div>

      {/* Email body */}
      <div style={{ padding: '16px' }}>
        <div style={{ marginBottom: '8px' }}>
          <span style={{ fontFamily: 'var(--font-sans)', fontSize: '11px', fontWeight: 600, color: 'var(--content-tertiary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Subject</span>
          <p style={{ fontFamily: 'var(--font-sans)', fontSize: '14px', fontWeight: 600, color: 'var(--content-primary)', margin: '2px 0 0' }}>{email.subject}</p>
        </div>
        <div style={{ backgroundColor: 'var(--surface-primary)', border: '1px solid var(--outline-tertiary)', borderRadius: '8px', padding: '12px 16px', marginTop: '8px' }}>
          <p style={{ fontFamily: 'var(--font-sans)', fontSize: '13px', lineHeight: '20px', color: 'var(--content-primary)', margin: 0, whiteSpace: 'pre-wrap' }}>{email.body}</p>
        </div>
        <p style={{ fontFamily: 'var(--font-sans)', fontSize: '11px', color: 'var(--content-tertiary)', fontStyle: 'italic', margin: '8px 0 0' }}>
          Written from scratch for this person — not a template. Each lead gets a unique email based on their role and company.
        </p>
      </div>
    </div>
  );
}

function AgentActivityMonitor() {
  return (
    <div style={{
      border: '1px solid var(--outline-tertiary)',
      borderRadius: '12px',
      overflow: 'hidden',
      width: '100%',
      animation: 'fadeIn 0.5s ease-out',
    }}>
      {/* Header */}
      <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--outline-tertiary)', display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: 'var(--surface-primary)' }}>
        <Icon name="workflow" size={16} color="var(--color-jade-60)" />
        <span style={{ fontFamily: 'var(--font-sans)', fontWeight: 700, fontSize: '13px', color: 'var(--content-primary)', flex: 1 }}>Agent Activity</span>
        <span style={{ fontFamily: 'var(--font-sans)', fontSize: '11px', fontWeight: 700, backgroundColor: 'var(--color-jade-60)', color: 'white', padding: '2px 8px', borderRadius: '4px' }}>Live</span>
      </div>

      <div style={{ padding: '16px' }}>
        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px', marginBottom: '16px' }}>
          <StatCard value="0 / 47" label="Emails sent" />
          <StatCard value="—" label="Open rate" />
          <StatCard value="—" label="Replies" />
        </div>

        {/* Schedule */}
        <div style={{ marginBottom: '16px' }}>
          <p style={{ fontFamily: 'var(--font-sans)', fontSize: '11px', fontWeight: 700, color: 'var(--content-tertiary)', textTransform: 'uppercase', letterSpacing: '0.5px', margin: '0 0 8px' }}>Sending schedule</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <ScheduleRow day="Today" detail="8 emails queued" active />
            <ScheduleRow day="Tomorrow" detail="10 emails" />
            <ScheduleRow day="Wed" detail="10 emails" />
            <ScheduleRow day="Thu" detail="10 emails" />
            <ScheduleRow day="Fri" detail="9 emails" />
          </div>
        </div>

        {/* Notifications */}
        <div style={{ borderTop: '1px solid var(--outline-tertiary)', paddingTop: '12px' }}>
          <p style={{ fontFamily: 'var(--font-sans)', fontSize: '11px', fontWeight: 700, color: 'var(--content-tertiary)', textTransform: 'uppercase', letterSpacing: '0.5px', margin: '0 0 8px' }}>I'll notify you when</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <NotifyRow text="Someone replies warmly" />
            <NotifyRow text="A meeting gets booked" />
            <NotifyRow text="Someone unsubscribes" />
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ value, label }: { value: string; label: string }) {
  return (
    <div style={{ backgroundColor: 'var(--surface-primary)', borderRadius: '8px', padding: '10px', textAlign: 'center' }}>
      <p style={{ fontFamily: 'var(--font-sans)', fontSize: '16px', fontWeight: 700, color: 'var(--content-primary)', margin: 0 }}>{value}</p>
      <p style={{ fontFamily: 'var(--font-sans)', fontSize: '11px', color: 'var(--content-tertiary)', margin: '2px 0 0' }}>{label}</p>
    </div>
  );
}

function ScheduleRow({ day, detail, active }: { day: string; detail: string; active?: boolean }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
      <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: active ? 'var(--color-ocean-50)' : 'var(--outline-tertiary)', flexShrink: 0 }} />
      <span style={{ fontFamily: 'var(--font-sans)', fontSize: '13px', fontWeight: active ? 600 : 400, color: active ? 'var(--color-ocean-60)' : 'var(--content-primary)' }}>{day}</span>
      <span style={{ fontFamily: 'var(--font-sans)', fontSize: '12px', color: 'var(--content-tertiary)' }}>{detail}</span>
    </div>
  );
}

function NotifyRow({ text }: { text: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
      <Icon name="bell" size={14} color="var(--content-tertiary)" />
      <span style={{ fontFamily: 'var(--font-sans)', fontSize: '13px', color: 'var(--content-primary)' }}>{text}</span>
    </div>
  );
}

interface InteractiveComposerProps {
  placeholder: string;
  onSend: (text: string) => void;
  disabled?: boolean;
}

function InteractiveComposer({ placeholder, onSend, disabled }: InteractiveComposerProps) {
  const [value, setValue] = useState('');

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (value.trim() && !disabled) {
        onSend(value.trim());
        setValue('');
      }
    }
  }

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      border: '1px solid var(--outline-secondary)',
      borderRadius: '8px',
      boxShadow: '0px 1px 3px 0px rgba(0,0,0,0.08)',
      overflow: 'hidden',
      opacity: disabled ? 0.6 : 1,
    }}>
      <textarea
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        disabled={disabled}
        rows={1}
        style={{
          fontFamily: 'var(--font-sans)',
          fontSize: '15px',
          lineHeight: '22px',
          color: 'var(--content-primary)',
          border: 'none',
          outline: 'none',
          resize: 'none',
          padding: '9px 12px 7px',
          width: '100%',
          boxSizing: 'border-box',
          backgroundColor: 'transparent',
        }}
      />
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '40px', paddingLeft: '8px', paddingRight: '6px' }}>
        <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
          <IconButton icon="plus" />
          <IconButton icon="text-format" />
          <IconButton icon="emoji" />
          <IconButton icon="mention" />
        </div>
        <button
          onClick={() => { if (value.trim() && !disabled) { onSend(value.trim()); setValue(''); } }}
          disabled={!value.trim() || disabled}
          style={{
            backgroundColor: value.trim() ? 'var(--color-jade-60)' : 'var(--base-primary)',
            border: 'none',
            borderRadius: '4px',
            height: '28px',
            width: '28px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: value.trim() && !disabled ? 'pointer' : 'default',
          }}
        >
          <Icon name="send" size={18} color={value.trim() ? 'var(--color-white)' : 'var(--content-secondary)'} />
        </button>
      </div>
    </div>
  );
}

function IconButton({ icon }: { icon: 'plus' | 'text-format' | 'emoji' | 'mention' }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '28px', height: '28px', borderRadius: '4px', cursor: 'pointer' }}>
      <Icon name={icon} size={18} color="var(--content-secondary)" />
    </div>
  );
}
