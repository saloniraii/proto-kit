import { useState, useCallback } from 'react';
import { BuilderChat, type BuilderState } from './BuilderChat';
import { PagePreview, type EditTarget } from './PagePreview';
import { EmailPreview } from './EmailPreview';
import { generateLandingPageHtml, generateEmailHtml, type FormField } from '../../utils/generateLandingPage';

interface LandingPageBuilderProps {
  onExit: () => void;
}

const ALL_CONTACTS = [
  { id: 'priya', name: 'Priya Nair', email: 'priya@example.com' },
  { id: 'james', name: 'James Okafor', email: 'james@example.com' },
  { id: 'sofia', name: 'Sofia Mendez', email: 'sofia@example.com' },
  { id: 'derek', name: 'Derek Chen', email: 'derek@example.com' },
  { id: 'aisha', name: 'Aisha Williams', email: 'aisha@example.com' },
];

export function LandingPageBuilder({ onExit }: LandingPageBuilderProps) {
  const [state, setState] = useState<BuilderState>({
    step: 'intake-goal',
    goal: '',
    cta: '',
    kpi: '',
    embedForm: null,
    selectedLayout: null,
    formPurpose: null,
    formFields: [],
    generatedHtml: '',
    htmlEditorContent: '',
    publishedUrl: null,
    emailSubject: "You deserve a smarter path to financial freedom 🌟",
    emailHtml: '',
    selectedRecipients: new Set(ALL_CONTACTS.map(c => c.id)),
  });

  const [editTarget, setEditTarget] = useState<EditTarget | null>(null);

  function patchState(patch: Partial<BuilderState>) {
    setState(prev => {
      const next = { ...prev, ...patch };
      // If formFields changed and we have a layout, regenerate HTML immediately
      if (
        patch.formFields &&
        next.selectedLayout &&
        next.selectedLayout !== 'html' &&
        next.generatedHtml
      ) {
        next.generatedHtml = generateLandingPageHtml(
          { goal: next.goal, cta: next.cta, kpi: next.kpi, embedForm: !!next.embedForm },
          next.selectedLayout,
          next.formFields
        );
      }
      // If emailSubject changed, sync the h1 in the email HTML body too
      if (patch.emailSubject && next.emailHtml) {
        next.emailHtml = next.emailHtml.replace(
          /(<h1[^>]*>).*?(<\/h1>)/s,
          `$1${patch.emailSubject}$2`
        );
      }
      return next;
    });
  }

  const handleGeneratePage = useCallback(() => {
    setState(prev => {
      if (!prev.selectedLayout || prev.selectedLayout === 'html') return prev;
      setTimeout(() => {
        const html = generateLandingPageHtml(
          { goal: prev.goal, cta: prev.cta, kpi: prev.kpi, embedForm: !!prev.embedForm },
          prev.selectedLayout as 'A' | 'B' | 'C',
          prev.formFields
        );
        setState(p => ({
          ...p,
          generatedHtml: html,
          step: 'preview',
          formPurpose: p.embedForm ? null : 'other',
        }));
      }, 2000);
      return prev;
    });
  }, []);

  const handleGenerateEmail = useCallback(() => {
    setState(prev => {
      const emailHtml = generateEmailHtml(
        prev.publishedUrl ?? 'https://finpath.ai/lp/ai-advisor',
        prev.cta
      );
      setTimeout(() => {
        setState(p => ({ ...p, emailHtml, step: 'email-preview' }));
      }, 0);
      return prev;
    });
  }, []);

  const handleUpdateFormFields = useCallback((fields: FormField[]) => {
    setState(prev => {
      const newHtml = prev.selectedLayout && prev.selectedLayout !== 'html'
        ? generateLandingPageHtml(
            { goal: prev.goal, cta: prev.cta, kpi: prev.kpi, embedForm: !!prev.embedForm },
            prev.selectedLayout,
            fields
          )
        : prev.generatedHtml;
      return { ...prev, formFields: fields, generatedHtml: newHtml };
    });
  }, []);

  function handleElementClick(info: { tagName: string; innerText: string; rect: DOMRect }) {
    setEditTarget({ innerText: info.innerText, rect: info.rect as unknown as { top: number; left: number; width: number; height: number } });
  }

  function handleEditCommit(newText: string) {
    if (!editTarget) return;
    const oldText = editTarget.innerText;
    const replaceInHtml = (html: string) => html.replace(oldText, newText);

    setState(prev => {
      const isEmail = ['email-preview', 'email-sent'].includes(prev.step);
      if (isEmail) {
        return { ...prev, emailHtml: replaceInHtml(prev.emailHtml) };
      }
      return { ...prev, generatedHtml: replaceInHtml(prev.generatedHtml) };
    });
    setEditTarget(null);
  }

  const showEmailPane = ['email-contacts', 'email-drafting', 'email-preview', 'email-sent'].includes(state.step) && state.emailHtml;

  // Determine PagePreview mode
  function previewMode(): 'idle' | 'generating' | 'preview' | 'html-editor' {
    if (state.step === 'generating') return 'generating';
    if (state.selectedLayout === 'html' && state.step === 'preview') return 'html-editor';
    if (state.generatedHtml) return 'preview';
    return 'idle';
  }

  const recipientEmails = ALL_CONTACTS
    .filter(c => state.selectedRecipients.has(c.id))
    .map(c => `${c.name} <${c.email}>`);

  return (
    <div style={{
      width: '100%', height: '100%',
      background: '#fff', display: 'flex', flexDirection: 'column',
      fontFamily: 'var(--font-sans)',
      borderTopRightRadius: '6px',
      borderBottomRightRadius: '6px',
      overflow: 'hidden',
      boxShadow: '0px 4px 12px 0px rgba(0,0,0,0.1)',
    }}>
      {/* Header */}
      <div style={{
        height: 48, borderBottom: '1px solid var(--outline-tertiary)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        paddingLeft: 20, paddingRight: 16, flexShrink: 0,
        background: '#fff',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 28, height: 28, background: '#0F2D5A', borderRadius: 6,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#F5A623', fontWeight: 800, fontSize: 14,
          }}>F</div>
          <span style={{ fontWeight: 700, fontSize: 15, color: 'var(--content-primary)' }}>
            Landing Page Builder · FinPath AI
          </span>
        </div>
        <button
          onClick={onExit}
          style={{
            background: 'transparent', border: '1px solid var(--outline-tertiary)',
            borderRadius: 6, padding: '5px 14px', fontSize: 13, fontWeight: 600,
            color: 'var(--content-secondary)', cursor: 'pointer', fontFamily: 'var(--font-sans)',
          }}
        >
          ✕ Exit
        </button>
      </div>

      {/* Split pane */}
      <div style={{ flex: 1, display: 'flex', minHeight: 0 }}>
        {/* Left: chat */}
        <div style={{ width: '40%', borderRight: '1px solid var(--outline-tertiary)', display: 'flex', flexDirection: 'column', minHeight: 0 }}>
          <BuilderChat
            state={state}
            onStateChange={patchState}
            onGeneratePage={handleGeneratePage}
            onGenerateEmail={handleGenerateEmail}
            onUpdateFormFields={handleUpdateFormFields}
          />
        </div>

        {/* Right: preview */}
        <div style={{ flex: 1, minWidth: 0, overflow: 'hidden' }}>
          {showEmailPane ? (
            <EmailPreview
              html={state.emailHtml}
              subject={state.emailSubject}
              recipients={recipientEmails}
              onElementClick={handleElementClick}
              editTarget={editTarget}
              onEditCommit={handleEditCommit}
              onEditCancel={() => setEditTarget(null)}
            />
          ) : (
            <PagePreview
              mode={previewMode()}
              html={state.generatedHtml}
              htmlEditorContent={state.htmlEditorContent}
              onHtmlEditorChange={v => patchState({ htmlEditorContent: v })}
              onHtmlRender={() => patchState({ generatedHtml: state.htmlEditorContent })}
              onElementClick={handleElementClick}
              editTarget={editTarget}
              onEditCommit={handleEditCommit}
              onEditCancel={() => setEditTarget(null)}
            />
          )}
        </div>
      </div>
    </div>
  );
}
