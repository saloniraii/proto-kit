/**
 * MaestroConversationView
 *
 * Marketing orchestration agent for creating email campaigns.
 * Conversational flow → Email Configuration Form → Email Preview → Approval
 *
 * This is a clickable prototype with scripted responses and mock data.
 */

import { useState, useEffect, useRef, type ReactNode } from 'react';
import { ViewHeader } from '@slack/components/view-header/view-header';
import { MessageInput } from '@slack/components/message-input/message-input';
import styles from './maestro-conversation-view.module.css';

// ─── Types ──────────────────────────────────────────────────────────────────

interface MaestroConversationViewProps {
  // Props can be added as needed
}

type ViewState = 'conversation' | 'form' | 'preview' | 'approval';

interface Message {
  id: string;
  role: 'user' | 'bot';
  content: ReactNode;
  timestamp?: Date;
}

interface EmailFormData {
  goal: string;
  tone: string;
  audience: string;
  cta: string;
  layout: 'single-column' | 'two-column' | 'hero-image' | '';
  images?: File[];
}

// ─── Mock Data ──────────────────────────────────────────────────────────────

const MOCK_AUDIENCES = [
  { id: 'leads-qualified', label: 'Qualified Leads (234 contacts)', count: 234 },
  { id: 'customers-active', label: 'Active Customers (1,892 contacts)', count: 1892 },
  { id: 'prospects-enterprise', label: 'Enterprise Prospects (67 contacts)', count: 67 },
  { id: 'newsletter-subscribers', label: 'Newsletter Subscribers (5,421 contacts)', count: 5421 },
];

const MOCK_TONES = [
  { id: 'professional', label: 'Professional' },
  { id: 'friendly', label: 'Friendly' },
  { id: 'urgent', label: 'Urgent' },
  { id: 'casual', label: 'Casual' },
];

// ─── Component ──────────────────────────────────────────────────────────────

export function MaestroConversationView(_props: MaestroConversationViewProps) {
  const [viewState, setViewState] = useState<ViewState>('conversation');
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'bot',
      content: "Hi! I'm Maestro, your marketing orchestration agent. I can help you create and send email campaigns. What would you like to create today?",
      timestamp: new Date(),
    },
  ]);
  const [formData, setFormData] = useState<EmailFormData>({
    goal: '',
    tone: '',
    audience: '',
    cta: '',
    layout: '',
  });
  const [isGenerating, setIsGenerating] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleUserMessage = (text: string) => {
    const userMessage: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMessage]);

    // Simulate bot response
    setTimeout(() => {
      const botMessage: Message = {
        id: `bot-${Date.now()}`,
        role: 'bot',
        content: "Great! Let me set up the email creation form for you. This will take just a moment...",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, botMessage]);

      // Transition to form view
      setTimeout(() => {
        setViewState('form');
      }, 1500);
    }, 800);
  };

  const handleFormSubmit = () => {
    setIsGenerating(true);

    // Simulate email generation
    setTimeout(() => {
      setIsGenerating(false);
      setViewState('preview');

      const botMessage: Message = {
        id: `bot-${Date.now()}`,
        role: 'bot',
        content: "Your email template is now generated! You can view it on the right. Feel free to make any changes by typing specific edits in the prompt bar below.",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, botMessage]);
    }, 3000);
  };

  return (
    <div className={styles.root}>
      <ViewHeader
        title="Create Marketing Message"
        icon="email"
      />

      <div className={styles.contentWrapper}>
        {/* Left Panel - Conversation or Form */}
        <div className={styles.leftPanel}>
          {viewState === 'conversation' && (
            <div className={styles.conversationView}>
              <div className={styles.messageList}>
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={msg.role === 'user' ? styles.userMessage : styles.botMessage}
                  >
                    {msg.content}
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>
              <div className={styles.inputArea}>
                <MessageInput
                  placeholder="Type your message..."
                  onSubmit={handleUserMessage}
                />
              </div>
            </div>
          )}

          {viewState === 'form' && (
            <div className={styles.formView}>
              <div className={styles.formHeader}>
                <div className={styles.formIcon}>📧</div>
                <h2>Email Configuration</h2>
              </div>

              <div className={styles.formContent}>
                <div className={styles.formField}>
                  <label htmlFor="goal">
                    WHAT'S THIS EMAIL ABOUT? TELL US AS MUCH OR AS LITTLE AS YOU'D LIKE — THE MORE CONTEXT YOU GIVE (WHAT YOU'RE PROMOTING, WHY IT MATTERS, WHAT YOU WANT PEOPLE TO DO), THE BETTER YOUR FIRST DRAFT WILL BE.
                  </label>
                  <textarea
                    id="goal"
                    className={styles.textarea}
                    placeholder="e.g. 'We're launching a summer sale with 20% off all plans. I want customers to feel excited and click through to redeem the deal.'"
                    value={formData.goal}
                    onChange={(e) => setFormData({ ...formData, goal: e.target.value })}
                    rows={4}
                  />
                </div>

                <div className={styles.formField}>
                  <label htmlFor="tone">HOW SHOULD THIS EMAIL SOUND?</label>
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
                  <label htmlFor="audience">WHO ARE YOU SENDING THIS TO?</label>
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
                  <label>CHOOSE LAYOUT</label>
                  <div className={styles.layoutOptions}>
                    <button
                      type="button"
                      className={`${styles.layoutOption} ${formData.layout === 'single-column' ? styles.layoutOptionSelected : ''}`}
                      onClick={() => setFormData({ ...formData, layout: 'single-column' })}
                    >
                      <div className={styles.layoutPreview}>
                        <div className={styles.layoutSingleColumn} />
                      </div>
                      <span>Single Column</span>
                    </button>
                    <button
                      type="button"
                      className={`${styles.layoutOption} ${formData.layout === 'two-column' ? styles.layoutOptionSelected : ''}`}
                      onClick={() => setFormData({ ...formData, layout: 'two-column' })}
                    >
                      <div className={styles.layoutPreview}>
                        <div className={styles.layoutTwoColumn} />
                      </div>
                      <span>Two Column</span>
                    </button>
                    <button
                      type="button"
                      className={`${styles.layoutOption} ${formData.layout === 'hero-image' ? styles.layoutOptionSelected : ''}`}
                      onClick={() => setFormData({ ...formData, layout: 'hero-image' })}
                    >
                      <div className={styles.layoutPreview}>
                        <div className={styles.layoutHeroImage} />
                      </div>
                      <span>Hero Image</span>
                    </button>
                  </div>
                </div>

                <div className={styles.formField}>
                  <label>UPLOAD IMAGES (OPTIONAL)</label>
                  <div className={styles.uploadArea}>
                    <button type="button" className={styles.uploadButton}>
                      ⬆ Upload Files
                    </button>
                    <span className={styles.uploadHint}>Or drop files</span>
                  </div>
                </div>

                <button
                  type="button"
                  className={styles.generateButton}
                  onClick={handleFormSubmit}
                  disabled={!formData.goal || !formData.tone || !formData.audience || !formData.layout || isGenerating}
                >
                  {isGenerating ? 'Generating Email...' : 'Generate Email'}
                </button>
              </div>
            </div>
          )}

          {(viewState === 'preview' || viewState === 'approval') && (
            <div className={styles.previewMessage}>
              <div className={styles.botMessage}>
                ✓ Your email template is generated and ready!
              </div>
              <div className={styles.botMessage}>
                You can view it on the right. Feel free to make any changes by typing specific edits in the prompt bar below, or approve to send.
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
          )}
        </div>

        {/* Right Panel - Email Preview */}
        <div className={styles.rightPanel}>
          {viewState === 'conversation' || viewState === 'form' ? (
            <div className={styles.emptyPreview}>
              <div className={styles.emptyIcon}>📧</div>
              <p>Your email will show up here once you hit Generate — fill in the details on the left to get started.</p>
            </div>
          ) : (
            <div className={styles.emailPreview}>
              <div className={styles.previewHeader}>
                <span className={styles.previewLabel}>EMAIL/MESSAGE PREVIEW</span>
                <div className={styles.previewToggles}>
                  <button type="button" className={styles.previewToggle}>
                    💬
                  </button>
                  <button type="button" className={`${styles.previewToggle} ${styles.previewToggleActive}`}>
                    🖥️
                  </button>
                </div>
              </div>
              <div className={styles.previewBody}>
                {/* Mock email content */}
                <div className={styles.mockEmail}>
                  <div className={styles.mockEmailHeader}>
                    <h1>Summer Sale – 20% Off All Plans!</h1>
                  </div>
                  <div className={styles.mockEmailContent}>
                    {formData.layout === 'single-column' && (
                      <>
                        <p>Hi there,</p>
                        <p>We're excited to announce our biggest sale of the season! For a limited time, get 20% off all plans when you use code SUMMER20 at checkout.</p>
                        <div className={styles.mockEmailCTA}>
                          <button type="button">Shop Now</button>
                        </div>
                        <p>This offer expires soon, so don't miss out!</p>
                      </>
                    )}
                    {formData.layout === 'two-column' && (
                      <div className={styles.twoColumnLayout}>
                        <div className={styles.column}>
                          <p><strong>Limited Time Offer</strong></p>
                          <p>Save 20% on all plans with code SUMMER20</p>
                        </div>
                        <div className={styles.column}>
                          <div className={styles.mockEmailCTA}>
                            <button type="button">Shop Now</button>
                          </div>
                        </div>
                      </div>
                    )}
                    {formData.layout === 'hero-image' && (
                      <>
                        <div className={styles.heroImagePlaceholder}>
                          [Hero Image]
                        </div>
                        <p>Don't miss our summer sale – 20% off everything!</p>
                        <div className={styles.mockEmailCTA}>
                          <button type="button">Shop Now</button>
                        </div>
                      </>
                    )}
                  </div>
                  <div className={styles.mockEmailFooter}>
                    <p>© 2026 Your Company. All rights reserved.</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
