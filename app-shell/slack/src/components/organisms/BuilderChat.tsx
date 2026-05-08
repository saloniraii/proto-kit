import { useState, useEffect, useRef, useCallback } from 'react';
import type { FormField, FormPurpose } from '../../utils/generateLandingPage';
import { defaultFormFields } from '../../utils/generateLandingPage';

// Attempt to replace the first matching text node value inside an HTML string.
// Falls back to a broad string replace if no exact tag boundary is found.
function replaceInHtml(html: string, oldText: string, newText: string): string {
  if (!oldText.trim()) return html;
  // Escape special regex chars in oldText
  const escaped = oldText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(escaped, 'g');
  return html.replace(re, newText);
}

// Replace the text content of the first h1 tag
function replaceH1(html: string, newHeadline: string): string {
  return html.replace(/(<h1[^>]*>)[^<]*(.*?)(<\/h1>)/s, `$1${newHeadline}$3`);
}

// Replace the text content of the first CTA button / link
function replaceCta(html: string, newCta: string): string {
  // Matches class="cta-btn" buttons and anchor CTAs
  return html
    .replace(/(<button[^>]*class="cta-btn"[^>]*>)[^<]*(<\/button>)/g, `$1${newCta}$2`)
    .replace(/(<a[^>]*class="cta-btn"[^>]*>)[^<]*(<\/a>)/g, `$1${newCta}$2`);
}

// Insert a new <li> benefit bullet before </ul> in the email body
function insertBullet(html: string, text: string): string {
  return html.replace(/(<\/ul>)/, `<li>${text}</li>$1`);
}

export type BuilderStep =
  | 'intake-goal' | 'intake-cta' | 'intake-kpi' | 'intake-form'
  | 'layout-select' | 'generating' | 'preview'
  | 'publish-confirm' | 'publishing' | 'published'
  | 'email-contacts' | 'email-drafting' | 'email-preview' | 'email-sent';

interface ChatMessage {
  id: string;
  role: 'bot' | 'user';
  content: React.ReactNode;
}

export interface BuilderState {
  step: BuilderStep;
  goal: string;
  cta: string;
  kpi: string;
  embedForm: boolean | null;
  selectedLayout: 'A' | 'B' | 'C' | 'html' | null;
  formPurpose: FormPurpose | null;
  formFields: FormField[];
  generatedHtml: string;
  htmlEditorContent: string;
  publishedUrl: string | null;
  emailSubject: string;
  emailHtml: string;
  selectedRecipients: Set<string>;
}

interface BuilderChatProps {
  state: BuilderState;
  onStateChange: (patch: Partial<BuilderState>) => void;
  onGeneratePage: () => void;
  onGenerateEmail: () => void;
  onUpdateFormFields: (fields: FormField[]) => void;
}

const ALL_CONTACTS = [
  { id: 'priya', name: 'Priya Nair', email: 'priya@example.com', role: 'Lead' },
  { id: 'james', name: 'James Okafor', email: 'james@example.com', role: 'Lead' },
  { id: 'sofia', name: 'Sofia Mendez', email: 'sofia@example.com', role: 'Contact' },
  { id: 'derek', name: 'Derek Chen', email: 'derek@example.com', role: 'Lead' },
  { id: 'aisha', name: 'Aisha Williams', email: 'aisha@example.com', role: 'Contact' },
];

function uid() { return Math.random().toString(36).slice(2); }

function BotAvatar() {
  return (
    <img
      src="/pages/a-rice/slackcrm-hg/images/avatar-apps/Slackbot.png"
      alt="Slackbot"
      style={{ width: 28, height: 28, borderRadius: '6px', flexShrink: 0, objectFit: 'cover' }}
    />
  );
}

function UserAvatar() {
  return (
    <div style={{
      width: 28, height: 28, borderRadius: '50%', flexShrink: 0,
      background: '#0F2D5A', color: '#fff',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontFamily: 'var(--font-sans)', fontSize: 11, fontWeight: 700,
    }}>CR</div>
  );
}

function TypingIndicator() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '4px 0' }}>
      <BotAvatar />
      <div style={{ display: 'flex', gap: 4 }}>
        {[0, 1, 2].map(i => (
          <div key={i} style={{
            width: 7, height: 7, borderRadius: '50%', background: '#0F2D5A',
            animation: `bounce 1.2s ${i * 0.2}s ease-in-out infinite`,
          }} />
        ))}
      </div>
      <style>{`
        @keyframes bounce {
          0%, 80%, 100% { transform: scale(0.6); opacity: 0.4; }
          40% { transform: scale(1); opacity: 1; }
        }
      `}</style>
    </div>
  );
}

function LayoutCard({ label, description, thumb, onChoose }: {
  label: string; description: string; thumb: React.ReactNode; onChoose: () => void;
}) {
  return (
    <div style={{
      border: '1px solid var(--outline-tertiary)', borderRadius: 8, overflow: 'hidden',
      width: 130, flexShrink: 0, cursor: 'pointer',
      transition: 'border-color .15s',
    }}
      onMouseEnter={e => (e.currentTarget.style.borderColor = '#0F2D5A')}
      onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--outline-tertiary)')}
    >
      <div style={{ height: 80, background: '#f4f7fb', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {thumb}
      </div>
      <div style={{ padding: '8px 10px' }}>
        <p style={{ fontFamily: 'var(--font-sans)', fontWeight: 700, fontSize: 12, color: '#0F2D5A', margin: '0 0 3px' }}>{label}</p>
        <p style={{ fontFamily: 'var(--font-sans)', fontWeight: 400, fontSize: 11, color: 'var(--content-secondary)', margin: '0 0 8px', lineHeight: 1.4 }}>{description}</p>
        <button
          onClick={onChoose}
          style={{
            width: '100%', background: '#0F2D5A', color: '#fff', border: 'none',
            borderRadius: 5, padding: '5px 0', fontSize: 11, fontWeight: 700,
            cursor: 'pointer', fontFamily: 'var(--font-sans)',
          }}
        >Choose</button>
      </div>
    </div>
  );
}

// Wireframe thumbnails
const ThumbA = () => (
  <div style={{ width: 90, display: 'flex', flexDirection: 'column', gap: 4 }}>
    <div style={{ height: 36, background: '#0F2D5A', borderRadius: 3 }} />
    <div style={{ height: 10, background: '#F5A623', borderRadius: 3 }} />
  </div>
);
const ThumbB = () => (
  <div style={{ width: 90, display: 'flex', flexDirection: 'column', gap: 4 }}>
    <div style={{ height: 24, background: '#0F2D5A', borderRadius: 3 }} />
    <div style={{ display: 'flex', gap: 3 }}>
      {[0, 1, 2].map(i => <div key={i} style={{ flex: 1, height: 20, background: '#e4ecf5', borderRadius: 3 }} />)}
    </div>
    <div style={{ height: 8, background: '#F5A623', borderRadius: 3 }} />
  </div>
);
const ThumbC = () => (
  <div style={{ width: 90, display: 'flex', flexDirection: 'column', gap: 3 }}>
    <div style={{ height: 18, background: '#0F2D5A', borderRadius: 3 }} />
    <div style={{ height: 8, background: '#e4ecf5', borderRadius: 3 }} />
    <div style={{ height: 8, background: '#e4ecf5', borderRadius: 3 }} />
    <div style={{ height: 14, background: '#f0e8d5', borderRadius: 3 }} />
    <div style={{ height: 8, background: '#F5A623', borderRadius: 3 }} />
  </div>
);
const ThumbHTML = () => (
  <div style={{ fontFamily: 'monospace', fontSize: 18, color: '#0F2D5A', fontWeight: 700 }}>&lt;/&gt;</div>
);

export function BuilderChat({
  state,
  onStateChange,
  onGeneratePage,
  onGenerateEmail,
  onUpdateFormFields,
}: BuilderChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [typing, setTyping] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const initialisedRef = useRef(false);
  const pageReadyFiredRef = useRef(false);
  const emailReadyFiredRef = useRef(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const addBotMessage = useCallback((content: React.ReactNode, delay = 0) => {
    return new Promise<void>(resolve => {
      setTyping(true);
      setTimeout(() => {
        setTyping(false);
        setMessages(prev => [...prev, { id: uid(), role: 'bot', content }]);
        resolve();
      }, delay + 600);
    });
  }, []);

  const addUserMessage = useCallback((text: string) => {
    setMessages(prev => [...prev, { id: uid(), role: 'user', content: text }]);
  }, []);

  // Kick off the initial greeting sequence once
  useEffect(() => {
    if (initialisedRef.current) return;
    initialisedRef.current = true;
    (async () => {
      await addBotMessage("Let's build your landing page! 🎯", 200);
      await addBotMessage(
        <span>What's the <strong>goal or objective</strong> of this page?</span>, 400
      );
    })();
  }, [addBotMessage]);

  // Scroll to bottom when messages change
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, typing]);

  function handleSend() {
    const text = inputValue.trim();
    if (!text) return;
    setInputValue('');
    processUserInput(text);
  }

  function processUserInput(text: string) {
    const step = state.step;

    if (step === 'intake-goal') {
      addUserMessage(text);
      onStateChange({ goal: text, step: 'intake-cta' });
      (async () => {
        await addBotMessage(
          <span>Got it! What's the <strong>primary call-to-action</strong>? (e.g., "Book a free session", "Start your free trial")</span>, 200
        );
      })();
      return;
    }

    if (step === 'intake-cta') {
      addUserMessage(text);
      onStateChange({ cta: text, step: 'intake-kpi' });
      (async () => {
        await addBotMessage(
          <span>What's the <strong>primary KPI</strong> you'll use to measure success? (e.g., form submissions, click-throughs, sign-ups)</span>, 200
        );
      })();
      return;
    }

    if (step === 'intake-kpi') {
      addUserMessage(text);
      onStateChange({ kpi: text, step: 'intake-form' });
      (async () => {
        await addBotMessage(
          <span>Do you want to <strong>embed a lead capture form</strong> on this page?</span>, 200
        );
      })();
      return;
    }

    if (step === 'preview') {
      // Check for publish command
      if (/publish my page/i.test(text)) {
        addUserMessage(text);
        handlePublish();
        return;
      }
      // Form field edits
      if (/remove the? (.+) field/i.test(text)) {
        const match = text.match(/remove the? (.+) field/i);
        const fieldLabel = match?.[1]?.toLowerCase() ?? '';
        addUserMessage(text);
        const updated = state.formFields.filter(f => !f.label.toLowerCase().includes(fieldLabel));
        onUpdateFormFields(updated);
        addBotMessage(`Removed the "${match?.[1]}" field. Type "Publish my page" when you're ready to go live, or ask me to change something else.`, 200);
        return;
      }
      if (/add a? (.+) field/i.test(text)) {
        const match = text.match(/add a? (.+) field/i);
        const label = match?.[1] ?? 'New field';
        addUserMessage(text);
        const newField: FormField = { id: uid(), label, type: 'text', placeholder: label };
        onUpdateFormFields([...state.formFields, newField]);
        addBotMessage(`Added a "${label}" field to your form. Type "Publish my page" when you're ready to go live, or ask me to change something else.`, 200);
        return;
      }
      if (/make the (.+) field required/i.test(text)) {
        const match = text.match(/make the (.+) field required/i);
        const fieldLabel = match?.[1]?.toLowerCase() ?? '';
        addUserMessage(text);
        const updated = state.formFields.map(f =>
          f.label.toLowerCase().includes(fieldLabel) ? { ...f, required: true } : f
        );
        onUpdateFormFields(updated);
        addBotMessage(`Marked the "${match?.[1]}" field as required. Type "Publish my page" when you're ready to go live, or ask me to change something else.`, 200);
        return;
      }
      addUserMessage(text);
      // General page content edits
      {
        // Matches: from "old text" to "new text", 'old' to 'new', etc. (straight + curly quotes)
        const fromToMatch = text.match(/(?:from\s+)?['"''""](.+?)['"''"']\s+to\s+['"''""](.+?)['"''"']/i);
        const changeHeadlineMatch = text.match(/(?:change|update|set) (?:the )?(?:headline|title) to ['"]?(.+?)['"]?$/i);
        const changeCtaMatch = text.match(/(?:change|update|set) (?:the )?(?:ctas?|(?:cta\s+)?buttons?)(?: text)? to ['"]?(.+?)['"]?$/i);
        const makeUrgentMatch = /more urgent|add urgency/i.test(text);

        if (fromToMatch) {
          const oldText = fromToMatch[1];
          const newText = fromToMatch[2];
          const updated = replaceInHtml(state.generatedHtml, oldText, newText);
          onStateChange({ generatedHtml: updated });
          addBotMessage(`Updated "${oldText}" to "${newText}". Type "Publish my page" when you're ready to go live, or ask me to change something else.`, 200);
        } else if (changeHeadlineMatch) {
          const newH = changeHeadlineMatch[1];
          onStateChange({ generatedHtml: replaceH1(state.generatedHtml, newH) });
          addBotMessage(`Updated the headline to "${newH}". Type "Publish my page" when you're ready to go live, or ask me to change something else.`, 200);
        } else if (changeCtaMatch) {
          const newCta = changeCtaMatch[1];
          onStateChange({ generatedHtml: replaceCta(state.generatedHtml, newCta) });
          addBotMessage(`Changed all CTA buttons to "${newCta}". Type "Publish my page" when you're ready to go live, or ask me to change something else.`, 200);
        } else if (makeUrgentMatch) {
          const urgentHeadline = "Don't miss out — start your smarter investing journey today";
          onStateChange({ generatedHtml: replaceH1(state.generatedHtml, urgentHeadline) });
          addBotMessage(`Made the headline more urgent. Type "Publish my page" when you're ready to go live, or ask me to change something else.`, 200);
        } else {
          addBotMessage(`I didn't quite catch that. You can ask me to change the headline, CTA buttons, or any form fields. Type "Publish my page" when you're ready to go live.`, 200);
        }
      }
      return;
    }

    if (step === 'email-preview') {
      addUserMessage(text);
      // Matches: from "old" to "new" (straight + curly quotes)
      const emailFromToMatch = text.match(/(?:from\s+)?['"''""](.+?)['"''"']\s+to\s+['"''""](.+?)['"''"']/i);
      if (emailFromToMatch) {
        const oldText = emailFromToMatch[1];
        const newText = emailFromToMatch[2];
        onStateChange({ emailHtml: replaceInHtml(state.emailHtml, oldText, newText) });
        addBotMessage(`Updated "${oldText}" to "${newText}". Click Send Email when you're ready, or ask me to change something else.`, 200);
      } else if (/more urgent|add urgency/i.test(text) && /subject/i.test(text)) {
        const newSubject = "⚡ Last chance: build wealth smarter with FinPath AI";
        onStateChange({ emailSubject: newSubject });
        addBotMessage(`Updated the subject to something more urgent. Click Send Email when you're ready, or ask me to change something else.`, 200);
      } else if (/add a line about (.+)/i.test(text)) {
        const match = text.match(/add a line about (.+)/i);
        const bullet = match![1].trim();
        onStateChange({ emailHtml: insertBullet(state.emailHtml, bullet) });
        addBotMessage(`Added a bullet about "${bullet}" to the email. Click Send Email when you're ready, or ask me to change something else.`, 200);
      } else if (/(?:change|update|set) (?:the )?(?:ctas?|(?:cta\s+)?buttons?)(?: text)? to ['"]?(.+?)['"]?$/i.test(text)) {
        const match = text.match(/(?:change|update|set) (?:the )?(?:ctas?|(?:cta\s+)?buttons?)(?: text)? to ['"]?(.+?)['"]?$/i);
        const newCta = match![1].trim();
        onStateChange({ emailHtml: replaceCta(state.emailHtml, newCta) });
        addBotMessage(`Changed the CTA to "${newCta}". Click Send Email when you're ready, or ask me to change something else.`, 200);
      } else if (/(?:change|update|set) (?:the )?subject(?: line)? to ['"]?(.+?)['"]?$/i.test(text)) {
        const match = text.match(/(?:change|update|set) (?:the )?subject(?: line)? to ['"]?(.+?)['"]?$/i);
        const newSubject = match![1].trim();
        onStateChange({ emailSubject: newSubject });
        addBotMessage(`Updated the subject to "${newSubject}". Click Send Email when you're ready, or ask me to change something else.`, 200);
      } else {
        addBotMessage(`I didn't quite catch that. You can ask me to change the subject, CTA button, or any body text. Click Send Email when you're ready.`, 200);
      }
      return;
    }
  }

  async function handleFormChoice(embedForm: boolean) {
    addUserMessage(embedForm ? 'Yes, add a form' : 'No thanks');
    onStateChange({ embedForm, step: 'layout-select' });
    await addBotMessage(
      "Great! Based on your goal, here are three layout options — or paste in your own HTML.", 200
    );
  }

  async function handleLayoutSelect(layout: 'A' | 'B' | 'C' | 'html') {
    if (layout === 'html') {
      addUserMessage("I'll use my own code");
      onStateChange({ selectedLayout: 'html', step: 'preview' });
      await addBotMessage("Paste your HTML below and press Render to preview it.", 200);
      return;
    }
    const labels = { A: 'Hero + CTA', B: 'Feature Highlights', C: 'Story + Social Proof' };
    addUserMessage(`Layout ${layout} — ${labels[layout]}`);
    onStateChange({ selectedLayout: layout, step: 'generating' });
    await addBotMessage("On it! Generating your page… ✨", 100);
    onGeneratePage();
  }

  async function handleFormPurpose(purpose: FormPurpose) {
    const labels: Record<FormPurpose, string> = {
      'lead-gen': 'Lead generation',
      'event': 'Event signup',
      'learn-more': 'Learn more about a contact',
      'other': 'Other',
    };
    addUserMessage(labels[purpose]);
    const fields = defaultFormFields(purpose);
    // Pass fields directly so LandingPageBuilder regenerates HTML with them in one atomic update
    onStateChange({ formPurpose: purpose, formFields: fields });
    await addBotMessage(
      "Got it! I've embedded a recommended form below your hero section.", 200
    );
    await addBotMessage(
      'Want to adjust the form fields? Just tell me what to add, remove, or change.', 400
    );
  }

  async function handlePublish() {
    onStateChange({ step: 'publishing' });
    await addBotMessage("Publishing your page… ⏳", 100);
    await new Promise(r => setTimeout(r, 1500));
    const url = 'https://finpath.ai/lp/ai-advisor';
    onStateChange({ step: 'published', publishedUrl: url });
    await addBotMessage(
      <span>
        🎉 Your page is live! Here's your public URL:{' '}
        <a href={url} target="_blank" rel="noreferrer" style={{ color: '#0F2D5A', fontWeight: 700, textDecoration: 'underline' }}>
          View FinPath AI Advisor Landing Page
        </a>
      </span>,
      200
    );
    await addBotMessage(
      "Would you like to send an email to your known contacts to share this offer? I can draft a promotional message for you. 📧",
      600
    );
  }

  async function handleEmailChoice(send: boolean) {
    if (!send) {
      addUserMessage('Maybe later');
      await addBotMessage("No problem! Let me know if you need anything else. 🚀", 200);
      return;
    }
    addUserMessage('Yes, draft an email');
    onStateChange({ step: 'email-contacts' });
    await addBotMessage(
      "Let me draft a promotional email to go with your new page. Who should receive it?", 200
    );
  }

  async function handleContactsConfirm() {
    onStateChange({ step: 'email-drafting' });
    await addBotMessage("Drafting your email…", 100);
    await new Promise(r => setTimeout(r, 1500));
    onGenerateEmail();
  }

  async function handleSendEmail() {
    onStateChange({ step: 'email-sent' });
    await addBotMessage("Sending… ✉️", 100);
    await new Promise(r => setTimeout(r, 1000));
    const count = state.selectedRecipients.size || ALL_CONTACTS.length;
    await addBotMessage(
      `✅ Email sent to ${count} contacts! They'll receive it shortly.`, 200
    );
    await addBotMessage(
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12, fontFamily: 'var(--font-sans)' }}>
          <thead>
            <tr style={{ background: '#f4f7fb' }}>
              <th style={thStyle}>Recipient</th>
              <th style={thStyle}>Email</th>
              <th style={thStyle}>Status</th>
            </tr>
          </thead>
          <tbody>
            {ALL_CONTACTS.filter(c => state.selectedRecipients.size === 0 || state.selectedRecipients.has(c.id)).map(c => (
              <tr key={c.id}>
                <td style={tdStyle}>{c.name}</td>
                <td style={tdStyle}>{c.email}</td>
                <td style={tdStyle}>Sent ✅</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>,
      400
    );
    await addBotMessage(
      "Great work, Carmen! Your page is live and your contacts have been notified. 🚀 Let me know if you need anything else.",
      600
    );
  }

  // Fire "Here's your page" exactly once when generation completes
  useEffect(() => {
    if (state.step === 'preview' && state.generatedHtml && !pageReadyFiredRef.current) {
      pageReadyFiredRef.current = true;
      (async () => {
        await addBotMessage(
          "Here's your page! You can edit it by chatting with me, or click any element on the preview to modify it directly.",
          300
        );
        if (state.embedForm) {
          await addBotMessage("What's the purpose of this form?", 400);
        }
      })();
    }
  }, [state.step, state.generatedHtml]); // eslint-disable-line react-hooks/exhaustive-deps

  // Fire "Here's your draft" exactly once when email generation completes
  useEffect(() => {
    if (state.step === 'email-preview' && state.emailHtml && !emailReadyFiredRef.current) {
      emailReadyFiredRef.current = true;
      (async () => {
        await addBotMessage(
          "Here's your draft! Feel free to edit it by chatting with me or clicking elements directly — same as the landing page.",
          300
        );
      })();
    }
  }, [state.step, state.emailHtml]); // eslint-disable-line react-hooks/exhaustive-deps

  const showInput = !['generating', 'publishing', 'email-drafting', 'email-sent'].includes(state.step);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#fff' }}>
      {/* Message list */}
      <div
        ref={scrollRef}
        style={{ flex: 1, overflowY: 'auto', padding: '16px 16px 8px', display: 'flex', flexDirection: 'column', gap: 12 }}
      >
        {messages.map(msg => (
          <div
            key={msg.id}
            style={{
              display: 'flex',
              flexDirection: msg.role === 'user' ? 'row-reverse' : 'row',
              gap: 8,
              alignItems: 'flex-start',
              animation: 'fadeIn 0.25s ease-out',
            }}
          >
            {msg.role === 'bot' ? <BotAvatar /> : <UserAvatar />}
            <div
              style={{
                maxWidth: '75%',
                background: msg.role === 'user' ? '#0F2D5A' : '#f4f7fb',
                color: msg.role === 'user' ? '#fff' : 'var(--content-primary)',
                borderRadius: msg.role === 'user' ? '12px 12px 2px 12px' : '12px 12px 12px 2px',
                padding: '9px 13px',
                fontFamily: 'var(--font-sans)',
                fontSize: 14,
                lineHeight: '1.5',
              }}
            >
              {msg.content}
            </div>
          </div>
        ))}

        {typing && <TypingIndicator />}

        {/* Inline UI: form embed choice */}
        {state.step === 'intake-form' && !typing && (
          <div style={{ display: 'flex', gap: 8, paddingLeft: 36 }}>
            <ChoiceButton label="Yes, add a form" primary onClick={() => handleFormChoice(true)} />
            <ChoiceButton label="No thanks" onClick={() => handleFormChoice(false)} />
          </div>
        )}

        {/* Inline UI: layout selection */}
        {state.step === 'layout-select' && !typing && (
          <div style={{ paddingLeft: 36, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <LayoutCard label="Layout A" description="Hero + CTA. Best for lead gen." thumb={<ThumbA />} onChoose={() => handleLayoutSelect('A')} />
            <LayoutCard label="Layout B" description="Features grid + CTA. Best for product pages." thumb={<ThumbB />} onChoose={() => handleLayoutSelect('B')} />
            <LayoutCard label="Layout C" description="Story + social proof. Best for trust-building." thumb={<ThumbC />} onChoose={() => handleLayoutSelect('C')} />
            <LayoutCard label="Paste HTML" description="I'll use my own code." thumb={<ThumbHTML />} onChoose={() => handleLayoutSelect('html')} />
          </div>
        )}

        {/* Inline UI: form purpose */}
        {state.step === 'preview' && state.embedForm && state.formPurpose === null && !typing && (
          <div style={{ paddingLeft: 36, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <ChoiceButton label="Lead generation" primary onClick={() => handleFormPurpose('lead-gen')} />
            <ChoiceButton label="Event signup" onClick={() => handleFormPurpose('event')} />
            <ChoiceButton label="Learn more about a contact" onClick={() => handleFormPurpose('learn-more')} />
            <ChoiceButton label="Other" onClick={() => handleFormPurpose('other')} />
          </div>
        )}

        {/* Inline UI: email choice */}
        {state.step === 'published' && !typing && (
          <div style={{ display: 'flex', gap: 8, paddingLeft: 36 }}>
            <ChoiceButton label="Yes, draft an email" primary onClick={() => handleEmailChoice(true)} />
            <ChoiceButton label="Maybe later" onClick={() => handleEmailChoice(false)} />
          </div>
        )}

        {/* Inline UI: contacts panel */}
        {state.step === 'email-contacts' && !typing && (
          <div style={{ paddingLeft: 36 }}>
            <ContactsPanel
              selected={state.selectedRecipients}
              onChange={s => onStateChange({ selectedRecipients: s })}
              onConfirm={handleContactsConfirm}
            />
          </div>
        )}
      </div>

      {/* Send Email button */}
      {state.step === 'email-preview' && (
        <div style={{ padding: '8px 16px', borderTop: '1px solid var(--outline-tertiary)' }}>
          <button
            onClick={handleSendEmail}
            style={{
              width: '100%', background: '#0F2D5A', color: '#fff', border: 'none',
              borderRadius: 8, padding: '10px', fontSize: 14, fontWeight: 700,
              cursor: 'pointer', fontFamily: 'var(--font-sans)',
            }}
          >
            Send Email →
          </button>
        </div>
      )}

      {/* Text input */}
      {showInput && (
        <div style={{
          padding: '8px 12px', borderTop: '1px solid var(--outline-tertiary)',
          display: 'flex', gap: 8, alignItems: 'flex-end',
        }}>
          <textarea
            ref={inputRef}
            value={inputValue}
            onChange={e => setInputValue(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
            }}
            placeholder={inputPlaceholder(state.step)}
            rows={Math.min(4, Math.max(1, inputValue.split('\n').length))}
            style={{
              flex: 1, resize: 'none', border: '1px solid var(--outline-tertiary)',
              borderRadius: 8, padding: '8px 12px', fontFamily: 'var(--font-sans)',
              fontSize: 14, color: 'var(--content-primary)', outline: 'none',
              lineHeight: '1.4', overflowY: 'auto',
            }}
          />
          <button
            onClick={handleSend}
            disabled={!inputValue.trim()}
            style={{
              background: inputValue.trim() ? '#0F2D5A' : '#e4ecf5',
              color: inputValue.trim() ? '#fff' : '#8a9bb5',
              border: 'none', borderRadius: 8, padding: '9px 16px',
              fontSize: 13, fontWeight: 700, cursor: inputValue.trim() ? 'pointer' : 'default',
              fontFamily: 'var(--font-sans)', flexShrink: 0,
            }}
          >Send</button>
        </div>
      )}
    </div>
  );
}

function inputPlaceholder(step: BuilderStep): string {
  if (step === 'intake-goal') return 'e.g., Drive sign-ups for our AI Advisor free trial';
  if (step === 'intake-cta') return 'e.g., Start my free trial';
  if (step === 'intake-kpi') return 'e.g., Form submissions';
  if (step === 'preview') return 'Edit the page or type "Publish my page"';
  if (step === 'email-preview') return 'Edit the email or click Send Email';
  return 'Message Slackbot…';
}

function ChoiceButton({ label, primary = false, onClick }: { label: string; primary?: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      style={{
        background: primary ? '#0F2D5A' : 'transparent',
        color: primary ? '#fff' : '#0F2D5A',
        border: `1px solid ${primary ? '#0F2D5A' : 'var(--outline-secondary)'}`,
        borderRadius: 6, padding: '6px 14px', fontSize: 13, fontWeight: 700,
        cursor: 'pointer', fontFamily: 'var(--font-sans)',
      }}
    >
      {label}
    </button>
  );
}

function ContactsPanel({
  selected,
  onChange,
  onConfirm,
}: {
  selected: Set<string>;
  onChange: (s: Set<string>) => void;
  onConfirm: () => void;
}) {
  const allSelected = ALL_CONTACTS.every(c => selected.has(c.id));

  function toggle(id: string) {
    const s = new Set(selected);
    if (s.has(id)) s.delete(id); else s.add(id);
    onChange(s);
  }

  function toggleAll() {
    if (allSelected) onChange(new Set());
    else onChange(new Set(ALL_CONTACTS.map(c => c.id)));
  }

  return (
    <div style={{
      border: '1px solid var(--outline-tertiary)', borderRadius: 8, overflow: 'hidden',
      fontFamily: 'var(--font-sans)', fontSize: 13, maxWidth: 340,
    }}>
      {/* Select all */}
      <div
        style={{ background: '#f4f7fb', padding: '8px 12px', display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}
        onClick={toggleAll}
      >
        <input type="checkbox" checked={allSelected} onChange={toggleAll} style={{ cursor: 'pointer' }} />
        <span style={{ fontWeight: 700, color: '#0F2D5A' }}>Select all ({ALL_CONTACTS.length})</span>
      </div>
      {ALL_CONTACTS.map(c => (
        <div
          key={c.id}
          style={{
            padding: '9px 12px', display: 'flex', alignItems: 'center', gap: 10,
            borderTop: '1px solid var(--outline-tertiary)', cursor: 'pointer',
            background: selected.has(c.id) ? '#eef2f8' : '#fff',
          }}
          onClick={() => toggle(c.id)}
        >
          <input type="checkbox" checked={selected.has(c.id)} onChange={() => toggle(c.id)} style={{ cursor: 'pointer' }} />
          <div style={{
            width: 28, height: 28, borderRadius: '50%', background: '#0F2D5A', color: '#fff',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 700, flexShrink: 0,
          }}>
            {c.name.split(' ').map(n => n[0]).join('')}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{ margin: 0, fontWeight: 700, color: '#0F2D5A', fontSize: 13 }}>{c.name}</p>
            <p style={{ margin: 0, color: 'var(--content-secondary)', fontSize: 11 }}>{c.email} · {c.role}</p>
          </div>
        </div>
      ))}
      <div style={{ padding: '10px 12px', borderTop: '1px solid var(--outline-tertiary)' }}>
        <button
          onClick={onConfirm}
          disabled={selected.size === 0}
          style={{
            width: '100%', background: selected.size > 0 ? '#0F2D5A' : '#e4ecf5',
            color: selected.size > 0 ? '#fff' : '#8a9bb5',
            border: 'none', borderRadius: 6, padding: '8px', fontSize: 13,
            fontWeight: 700, cursor: selected.size > 0 ? 'pointer' : 'default',
            fontFamily: 'var(--font-sans)',
          }}
        >
          Confirm {selected.size > 0 ? `(${selected.size})` : ''} recipients
        </button>
      </div>
    </div>
  );
}

const thStyle: React.CSSProperties = {
  padding: '6px 10px', textAlign: 'left', fontWeight: 700,
  color: 'var(--content-secondary)', fontSize: 11, textTransform: 'uppercase',
};
const tdStyle: React.CSSProperties = {
  padding: '6px 10px', borderTop: '1px solid var(--outline-tertiary)', fontSize: 12,
  color: 'var(--content-primary)',
};
