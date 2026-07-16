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

type ViewState = 'conversation' | 'form' | 'preview';

interface Message {
  id: string;
  role: 'user' | 'bot';
  content: string;
}

interface EmailFormData {
  goal: string;
  tone: string;
  audience: string;
  layout: 'single-column' | 'two-column' | 'hero-image' | '';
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
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'bot',
      content: "Hi! I'm Maestro, your marketing orchestration agent. I can help you create and send email campaigns. What would you like to create today?",
    },
  ]);
  const [formData, setFormData] = useState<EmailFormData>({
    goal: '',
    tone: '',
    audience: '',
    layout: '',
  });

  const handleUserMessage = (text: string) => {
    const userMessage: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: text,
    };
    setMessages((prev) => [...prev, userMessage]);

    setTimeout(() => {
      const botMessage: Message = {
        id: `bot-${Date.now()}`,
        role: 'bot',
        content: "Great! Let me set up the email creation form for you...",
      };
      setMessages((prev) => [...prev, botMessage]);

      setTimeout(() => {
        setViewState('form');
      }, 1500);
    }, 800);
  };

  const handleFormSubmit = () => {
    setViewState('preview');
    const botMessage: Message = {
      id: `bot-${Date.now()}`,
      role: 'bot',
      content: "✓ Your email template is generated! You can view the preview and approve when ready.",
    };
    setMessages((prev) => [...prev, botMessage]);
  };

  const isFormValid = formData.goal && formData.tone && formData.audience && formData.layout;

  return (
    <div className={styles.root}>
      <div className={styles.contentArea}>
        <div className={styles.scrollArea}>
          <div className={styles.feedSpacer} />

          <div className={styles.messageContainer}>
            {/* Conversation messages */}
            {viewState === 'conversation' && (
              <div className={styles.conversationFeed}>
                {messages.map((msg) => (
                  <div key={msg.id} className={styles.messageWrapper}>
                    {msg.role === 'bot' ? (
                      <BotMessage>{msg.content}</BotMessage>
                    ) : (
                      <UserMessage>{msg.content}</UserMessage>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Form view */}
            {viewState === 'form' && (
              <div className={styles.formContainer}>
                <div className={styles.formCard}>
                  <div className={styles.formHeader}>
                    <span className={styles.formIcon}>📧</span>
                    <h2 className={styles.formTitle}>Email Configuration</h2>
                  </div>

                  <div className={styles.formBody}>
                    <div className={styles.formField}>
                      <label htmlFor="goal" className={styles.formLabel}>
                        WHAT'S THIS EMAIL ABOUT?
                      </label>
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
                      <select
                        id="audience"
                        className={styles.select}
                        value={formData.audience}
                        onChange={(e) => setFormData({ ...formData, audience: e.target.value })}
                      >
                        <option value="">Select an audience list...</option>
                        {MOCK_AUDIENCES.map((aud) => (
                          <option key={aud.id} value={aud.id}>
                            {aud.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className={styles.formField}>
                      <label className={styles.formLabel}>CHOOSE LAYOUT</label>
                      <div className={styles.layoutOptions}>
                        <button
                          type="button"
                          className={`${styles.layoutOption} ${formData.layout === 'single-column' ? styles.layoutOptionSelected : ''}`}
                          onClick={() => setFormData({ ...formData, layout: 'single-column' })}
                        >
                          <div className={styles.layoutPreview}>
                            <div className={styles.layoutSingleColumn} />
                          </div>
                          <span className={styles.layoutLabel}>Single Column</span>
                        </button>
                        <button
                          type="button"
                          className={`${styles.layoutOption} ${formData.layout === 'two-column' ? styles.layoutOptionSelected : ''}`}
                          onClick={() => setFormData({ ...formData, layout: 'two-column' })}
                        >
                          <div className={styles.layoutPreview}>
                            <div className={styles.layoutTwoColumn}>
                              <div className={styles.col} />
                              <div className={styles.col} />
                            </div>
                          </div>
                          <span className={styles.layoutLabel}>Two Column</span>
                        </button>
                        <button
                          type="button"
                          className={`${styles.layoutOption} ${formData.layout === 'hero-image' ? styles.layoutOptionSelected : ''}`}
                          onClick={() => setFormData({ ...formData, layout: 'hero-image' })}
                        >
                          <div className={styles.layoutPreview}>
                            <div className={styles.layoutHeroImage}>
                              <div className={styles.hero} />
                              <div className={styles.content} />
                            </div>
                          </div>
                          <span className={styles.layoutLabel}>Hero Image</span>
                        </button>
                      </div>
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
                <div className={styles.previewCard}>
                  <BotMessage>
                    ✓ Your email template is generated! Check the preview and click "Approve & Send" when ready.
                  </BotMessage>

                  <div className={styles.emailPreview}>
                    <div className={styles.emailHeader}>
                      <h1>Summer Sale – 20% Off All Plans!</h1>
                    </div>
                    <div className={styles.emailBody}>
                      <p>Hi there,</p>
                      <p>We're excited to announce our biggest sale of the season!</p>
                      <div className={styles.emailCta}>
                        <button type="button">Shop Now</button>
                      </div>
                    </div>
                    <div className={styles.emailFooter}>
                      <p>© 2026 Your Company</p>
                    </div>
                  </div>

                  <div className={styles.approvalActions}>
                    <button type="button" className={styles.sendTestButton}>
                      Send Test
                    </button>
                    <button type="button" className={styles.approveButton}>
                      Approve & Send
                    </button>
                  </div>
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
          onSubmit={handleUserMessage}
          isDisabled={viewState !== 'conversation'}
        />
      </div>
    </div>
  );
}
