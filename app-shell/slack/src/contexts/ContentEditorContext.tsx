import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import initialContent from '../content/editable-content.json';

type ContentMap = Record<string, string>;

interface ContentEditorContextValue {
  isEditMode: boolean;
  isSaving: boolean;
  content: (key: string, fallback: string) => string;
  updateContent: (key: string, value: string) => void;
  beginEditing: () => void;
  cancelEditing: () => void;
  saveEditing: () => Promise<void>;
  downloadEdits: () => void;
}

const ContentEditorContext = createContext<ContentEditorContextValue | null>(null);
const LOCAL_STORAGE_KEY = 'proto-kit:content-edits';

function getCurrentInstanceId() {
  if (typeof window === 'undefined') return 'unknown';
  return new URLSearchParams(window.location.search).get('instance') ?? 'unknown';
}

export function ContentEditorProvider({ children }: { children: ReactNode }) {
  const [savedContent, setSavedContent] = useState<ContentMap>(() => {
    if (typeof window === 'undefined') return initialContent as ContentMap;
    try {
      const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
      if (!raw) return initialContent as ContentMap;
      const parsed = JSON.parse(raw) as ContentMap;
      return { ...(initialContent as ContentMap), ...parsed };
    } catch {
      return initialContent as ContentMap;
    }
  });
  const [draftContent, setDraftContent] = useState<ContentMap>(savedContent);
  const [isEditMode, setIsEditMode] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const beginEditing = useCallback(() => {
    setDraftContent(savedContent);
    setIsEditMode(true);
  }, [savedContent]);

  const cancelEditing = useCallback(() => {
    setDraftContent(savedContent);
    setIsEditMode(false);
  }, [savedContent]);

  const saveEditing = useCallback(async () => {
    setIsSaving(true);
    try {
      const response = await fetch('/__content/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(draftContent),
      });
      if (!response.ok) {
        throw new Error('Failed to save content file');
      }
    } catch (error) {
      // Pages/static hosts won't have this endpoint, so we fallback to browser persistence.
      console.info('Save endpoint unavailable; kept edits in browser storage.', error);
    } finally {
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(draftContent));
      }
      setSavedContent(draftContent);
      setIsEditMode(false);
      setIsSaving(false);
    }
  }, [draftContent]);

  const downloadEdits = useCallback(() => {
    if (typeof window === 'undefined') return;
    const payload = {
      exportType: 'proto-kit-content-edits',
      exportedAt: new Date().toISOString(),
      instance: getCurrentInstanceId(),
      note: 'Send this file back to the prototype owner to apply your edits.',
      edits: savedContent,
    };
    const blob = new Blob([`${JSON.stringify(payload, null, 2)}\n`], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    const stamp = new Date().toISOString().replace(/[:.]/g, '-');
    anchor.href = url;
    anchor.download = `prototype-edits-${payload.instance}-${stamp}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  }, [savedContent]);

  const updateContent = useCallback((key: string, value: string) => {
    setDraftContent((prev) => ({ ...prev, [key]: value }));
  }, []);

  const content = useCallback((key: string, fallback: string) => {
    const source = isEditMode ? draftContent : savedContent;
    return source[key] ?? fallback;
  }, [draftContent, isEditMode, savedContent]);

  const value = useMemo<ContentEditorContextValue>(() => ({
    isEditMode,
    isSaving,
    content,
    updateContent,
    beginEditing,
    cancelEditing,
    saveEditing,
    downloadEdits,
  }), [beginEditing, cancelEditing, content, downloadEdits, isEditMode, isSaving, saveEditing, updateContent]);

  return (
    <ContentEditorContext.Provider value={value}>
      {children}
    </ContentEditorContext.Provider>
  );
}

export function useContentEditor() {
  const context = useContext(ContentEditorContext);
  if (!context) {
    throw new Error('useContentEditor must be used within ContentEditorProvider');
  }
  return context;
}
