/**
 * MaestroConversationView
 *
 * Marketing orchestration agent for creating email campaigns.
 * Matches Slack's conversation UI patterns.
 */

import { useState } from 'react';
import { MessageInput } from '@slack/components/message-input/message-input';
import { BotMessage, UserMessage } from '@slack/components/slackbot-blocks/slackbot-blocks';
import styles from './maestro-conversation-view.module.css';

interface MaestroConversationViewProps {
  // Props can be added as needed
}

type ViewState = 'conversation' | 'form' | 'generating' | 'preview';

interface Message {
  id: string;
  role: 'user' | 'bot';
  content: string;
  timestamp?: string;
}

interface EmailFormData {
  goal: string;
  tone: string;
  audience: string;
}

const MOCK_AUDIENCES = [
  { id: 'leads-qualified', label: 'Qualified Leads (234 contacts)' },
  { id: 'customers-active', label: 'Active Customers (1,892 contacts)' },
  { id: 'prospects-enterprise', label: 'Enterprise Prospects (67 contacts)' },
  { id: 'newsletter-subscribers', label: 'Newsletter Subscribers (5,421 contacts)' },
];

const MOCK_TONES = [
  { id: 'professional', label: 'Professional' },
  { id: 'friendly', label: 'Friendly' },
  { id: 'urgent', label: 'Urgent' },
  { id: 'casual', label: 'Casual' },
];

export function MaestroConversationView(_props: MaestroConversationViewProps) {
  const [viewState, setViewState] = useState<ViewState>('conversation');
  const [isGenerating, setIsGenerating] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'bot',
      content: "Hi! I'm Maestro, your marketing orchestration agent. I can help you create and send email campaigns. What would you like to create today?",
      timestamp: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }),
    },
  ]);
  const [formData, setFormData] = useState<EmailFormData>({
    goal: '',
    tone: '',
    audience: '',
  });

  const handleUserMessage = (text: string) => {
    const now = new Date();
    const timeStr = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: timeStr,
    };
    setMessages((prev) => [...prev, userMessage]);

    setTimeout(() => {
      const botMessage: Message = {
        id: `bot-${Date.now()}`,
        role: 'bot',
        content: "Great! Let me set up the email creation form for you...",
        timestamp: timeStr,
      };
      setMessages((prev) => [...prev, botMessage]);

      setTimeout(() => {
        setViewState('form');
      }, 1500);
    }, 800);
  };

  const handleFormSubmit = () => {
    const timeStr = new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });

    // Hide form and show generating state in conversation
    setViewState('conversation');
    setIsGenerating(true);

    // After 2 seconds, stop generating and show completion + preview
    setTimeout(() => {
      setIsGenerating(false);
      const completionMessage: Message = {
        id: `bot-complete-${Date.now()}`,
        role: 'bot',
        content: "✅ Your email is created! Check out the preview below. Feel free to chat with me here to make any edits or changes directly to your email. Just describe what you'd like to adjust, and I'll update it for you.",
        timestamp: timeStr,
      };
      setMessages((prev) => [...prev, completionMessage]);
      setViewState('preview');
    }, 2000);
  };

  const isFormValid = formData.goal && formData.tone && formData.audience;

  return (
    <div className={styles.root}>
      <div className={styles.contentArea}>
        <div className={styles.scrollArea}>
          <div className={styles.feedSpacer} />

          <div className={styles.messageContainer}>
            {/* Conversation messages - always show */}
            {messages.length > 0 && (
              <div className={styles.conversationFeed}>
                {messages.map((msg) => (
                  <div key={msg.id} className={styles.messageWrapper}>
                    {msg.role === 'bot' ? (
                      <BotMessage timestamp={msg.timestamp || '12:00 PM'}>
                        {msg.content}
                      </BotMessage>
                    ) : (
                      <UserMessage
                        name="You"
                        avatarSrc="images/avatar-photo/Carmen Vega.png"
                        text={msg.content}
                        timestamp={msg.timestamp || '12:00 PM'}
                      />
                    )}
                  </div>
                ))}
                {/* Generating state indicator */}
                {isGenerating && (
                  <div className={styles.messageWrapper}>
                    <BotMessage timestamp={new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })}>
                      <div className={styles.generatingIndicator}>
                        <span className={styles.spinner}></span>
                        Generating your email now...
                      </div>
                    </BotMessage>
                  </div>
                )}
              </div>
            )}

            {/* Form view */}
            {viewState === 'form' && (
              <div className={styles.formContainer}>
                <div className={styles.formCard}>
                  <div className={styles.formHeader}>
                    <span className={styles.formIcon}>✉️</span>
                    <h2 className={styles.formTitle}>Email Configuration</h2>
                  </div>

                  <div className={styles.formBody}>
                    <div className={styles.formField}>
                      <label htmlFor="goal" className={styles.formLabel}>
                        WHAT'S THIS EMAIL ABOUT?
                      </label>
                      <p className={styles.fieldHelp}>
                        Tell us as much or as little as you'd like — the more context you give (what you're promoting, why it matters, what you want people to do), the better your first draft will be.
                      </p>
                      <textarea
                        id="goal"
                        className={styles.textarea}
                        placeholder="e.g. 'We're launching a summer sale with 20% off all plans...'"
                        value={formData.goal}
                        onChange={(e) => setFormData({ ...formData, goal: e.target.value })}
                        rows={4}
                      />
                    </div>

                    <div className={styles.formField}>
                      <label htmlFor="tone" className={styles.formLabel}>
                        HOW SHOULD THIS EMAIL SOUND?
                      </label>
                      <select
                        id="tone"
                        className={styles.select}
                        value={formData.tone}
                        onChange={(e) => setFormData({ ...formData, tone: e.target.value })}
                      >
                        <option value="">Select tone...</option>
                        {MOCK_TONES.map((tone) => (
                          <option key={tone.id} value={tone.id}>
                            {tone.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className={styles.formField}>
                      <label htmlFor="audience" className={styles.formLabel}>
                        WHO ARE YOU SENDING THIS TO?
                      </label>
                      <input
                        type="text"
                        id="audience"
                        className={styles.input}
                        placeholder="e.g. 'Active Customers', 'Newsletter Subscribers', 'Enterprise Prospects'..."
                        value={formData.audience}
                        onChange={(e) => setFormData({ ...formData, audience: e.target.value })}
                      />
                    </div>

                    <button
                      type="button"
                      className={styles.generateButton}
                      onClick={handleFormSubmit}
                      disabled={!isFormValid}
                    >
                      Generate Email
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Preview view */}
            {viewState === 'preview' && (
              <div className={styles.previewContainer}>
                <div className={styles.previewWrapper}>
                  <div className={styles.previewLabel}>Email Preview</div>
                  <div className={styles.emailPreview}>
                    <div className={styles.emailHeader}>
                      <h1>Summer Sale – 20% Off All Plans!</h1>
                    </div>
                    <div className={styles.emailBody}>
                      <p>Hi there,</p>
                      <p>We're excited to announce our biggest sale of the season! For a limited time, enjoy 20% off all plans when you upgrade or renew. Whether you're looking to grow your business, streamline your workflow, or unlock premium features, now is the perfect time to make the move.</p>
                      <p>This offer won't last long, so take advantage of these savings while you can. Our team is here to help you find the plan that fits your needs.</p>
                      <p>Don't miss out—your upgraded experience is just a click away!</p>
                      <div className={styles.emailCta}>
                        <button type="button">Shop Now</button>
                      </div>
                    </div>
                    <div className={styles.emailFooter}>
                      <p>© 2026 Your Company</p>
                    </div>
                  </div>
                </div>

                <div className={styles.messageWrapper}>
                  <BotMessage timestamp={new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })}>
                    <div>
                      <p style={{ marginBottom: 'var(--dt_static_space-075)' }}>
                        Ready to send? Click "Approve & Send" below to send this email to your audience, or click "Send Test" to preview it in your inbox first.
                      </p>
                      <div className={styles.approvalActions}>
                        <button type="button" className={styles.sendTestButton}>
                          Send Test
                        </button>
                        <button type="button" className={styles.sendTestButton}>
                          Manually Edit Email
                        </button>
                        <button type="button" className={styles.approveButton}>
                          Approve & Send
                        </button>
                      </div>
                    </div>
                  </BotMessage>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Composer */}
      <div className={styles.composer}>
        <MessageInput
          placeholder="Message Maestro..."
          onSend={handleUserMessage}
        />
      </div>
    </div>
  );
}
