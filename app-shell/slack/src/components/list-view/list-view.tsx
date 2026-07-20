import { ViewHeader } from '@slack/components/view-header/view-header';
import { TableBlock, type TableBlockColumn } from '@slack/components/block-kit';
import styles from './list-view.module.css';

export interface ListViewProps {
  title: string;
  columns: TableBlockColumn[];
  rows: Record<string, unknown>[];
  onAddItem?: () => void;
}

export function ListView({ title, columns, rows, onAddItem }: ListViewProps) {
  return (
    <div className={styles.root}>
      <ViewHeader channelName={title} icon="document" />
      <div className={styles.content}>
        <TableBlock
          columns={columns}
          rows={rows}
          footer={onAddItem ? <span onClick={onAddItem}>+ Add item</span> : undefined}
        />
      </div>
    </div>
  );
}
