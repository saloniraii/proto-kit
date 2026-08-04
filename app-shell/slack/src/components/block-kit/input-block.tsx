import classNames from 'classnames';
import styles from './input-block.module.css';

export interface InputBlockProps {
  label: string;
  placeholder?: string;
  multiline?: boolean;
  value?: string;
  onChange?: (value: string) => void;
  className?: string;
}

export function InputBlock({
  label,
  placeholder,
  multiline,
  value,
  onChange,
  className,
}: InputBlockProps) {
  const sharedProps = {
    className: styles.input,
    placeholder,
    value,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      onChange?.(e.target.value),
  };

  return (
    <div className={classNames(styles.root, className)}>
      <label className={styles.label}>{label}</label>
      {multiline ? (
        <textarea {...sharedProps} rows={4} />
      ) : (
        <input type="text" {...sharedProps} />
      )}
    </div>
  );
}
