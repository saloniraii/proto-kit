import { BlockKitButton } from './block-kit-button';
import styles from './actions-block.module.css';

export interface ActionsBlockButton {
  id: string;
  label: string;
  variant?: 'default' | 'primary' | 'danger';
}

export interface ActionsBlockProps {
  buttons: ActionsBlockButton[];
  onPick?: (id: string, label: string) => void;
  disabled?: boolean;
  selectedId?: string;
}

export function ActionsBlock({ buttons, onPick, disabled, selectedId }: ActionsBlockProps) {
  return (
    <div className={styles.root}>
      {buttons.map((b) => {
        const state = disabled
          ? b.id === selectedId ? 'pressed' : 'inactive'
          : 'enabled';
        return (
          <BlockKitButton
            key={b.id}
            label={b.label}
            variant={b.variant}
            state={state}
            onClick={() => onPick?.(b.id, b.label)}
          />
        );
      })}
    </div>
  );
}
