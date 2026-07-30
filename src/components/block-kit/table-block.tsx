import { Fragment, type ReactNode } from 'react';
import styles from './table-block.module.css';

export interface TableBlockColumn {
  key: string;
  header: string;
  width?: string;
  render?: (value: unknown, row: Record<string, unknown>) => ReactNode;
}

export interface TableBlockProps {
  title?: string;
  columns: TableBlockColumn[];
  rows: Record<string, unknown>[];
  footer?: ReactNode;
  className?: string;
}

export function TableBlock({ title, columns, rows, footer, className }: TableBlockProps) {
  const colTemplate = columns.map((c) => c.width || '1fr').join(' ');
  const lastRow = rows.length - 1;

  return (
    <div className={`${styles.root}${className ? ` ${className}` : ''}`}>
      {title && <div className={styles.title}>{title}</div>}
      <div className={styles.grid} style={{ gridTemplateColumns: colTemplate }}>
        {columns.map((col) => (
          <div key={col.key} className={styles.header}>{col.header}</div>
        ))}
        {rows.map((row, rowIdx) => {
          const isFirst = rowIdx === 0;
          const isLast = rowIdx === lastRow;
          return (
            <Fragment key={rowIdx}>
              {columns.map((col, colIdx) => {
                const isFirstCol = colIdx === 0;
                const isLastCol = colIdx === columns.length - 1;
                const value = row[col.key];
                return (
                  <div
                    key={col.key}
                    className={styles.cell}
                    style={{
                      fontWeight: isFirstCol ? 700 : undefined,
                      borderTop: 'var(--table-border)',
                      borderLeft: 'var(--table-border)',
                      borderRight: isLastCol ? 'var(--table-border)' : undefined,
                      borderBottom: isLast ? 'var(--table-border)' : undefined,
                      borderTopLeftRadius: isFirst && isFirstCol ? '8px' : undefined,
                      borderTopRightRadius: isFirst && isLastCol ? '8px' : undefined,
                      borderBottomLeftRadius: isLast && isFirstCol ? '8px' : undefined,
                      borderBottomRightRadius: isLast && isLastCol ? '8px' : undefined,
                    }}
                  >
                    {col.render ? col.render(value, row) : String(value ?? '')}
                  </div>
                );
              })}
            </Fragment>
          );
        })}
      </div>
      {footer && <div className={styles.footer}>{footer}</div>}
    </div>
  );
}
