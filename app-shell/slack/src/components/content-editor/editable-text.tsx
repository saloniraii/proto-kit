import { useContentEditor } from '../../contexts/ContentEditorContext';
import styles from './editable-text.module.css';

interface EditableTextProps {
  contentKey: string;
  fallback: string;
  multiline?: boolean;
  className?: string;
}

export function EditableText({ contentKey, fallback, multiline = false, className }: EditableTextProps) {
  const { isEditMode, content, updateContent } = useContentEditor();
  const value = content(contentKey, fallback);

  if (!isEditMode) {
    return <>{value}</>;
  }

  if (multiline) {
    return (
      <textarea
        value={value}
        onChange={(event) => updateContent(contentKey, event.target.value)}
        className={`${styles.field} ${styles.multiline} ${className ?? ''}`.trim()}
      />
    );
  }

  return (
    <input
      value={value}
      onChange={(event) => updateContent(contentKey, event.target.value)}
      className={`${styles.field} ${className ?? ''}`.trim()}
    />
  );
}
