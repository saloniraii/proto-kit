import type { ReactNode } from 'react';
import classNames from 'classnames';
import styles from './section-block.module.css';

export interface SectionBlockField {
  label: string;
  value: string;
}

export interface SectionBlockProps {
  text?: ReactNode;
  fields?: SectionBlockField[];
  accessory?: ReactNode;
  className?: string;
}

export function SectionBlock({ text, fields, accessory, className }: SectionBlockProps) {
  return (
    <div className={classNames(styles.root, className)}>
      <div className={styles.content}>
        {text && <div className={styles.text}>{text}</div>}
        {fields && fields.length > 0 && (
          <div className={styles.fields}>
            {fields.map((f, i) => (
              <div key={i} className={styles.field}>
                <span className={styles.fieldLabel}>{f.label}</span>
                <span className={styles.fieldValue}>{f.value}</span>
              </div>
            ))}
          </div>
        )}
      </div>
      {accessory && <div className={styles.accessory}>{accessory}</div>}
    </div>
  );
}
