import { memo } from 'react';
import classNames from 'classnames';
import { SvgIcon } from '@lib/slack-kit/svg-icon/svg-icon';
import styles from './reaction-bar.module.css';

export interface Reaction {
  emoji: string;
  count: number;
}

interface ReactionBarProps {
  reactions: Reaction[];
  className?: string;
}

export const ReactionBar = memo(function ReactionBar({
  reactions,
  className,
}: ReactionBarProps) {
  if (!reactions.length) return null;

  return (
    <div className={classNames(styles.root, className)} data-qa="reaction_bar">
      {reactions.map((reaction, i) => (
        <div key={i} className={styles.reaction}>
          <span className={styles.reactionEmoji}>{reaction.emoji}</span>
          <span className={styles.reactionCount}>{reaction.count}</span>
        </div>
      ))}
      <div className={styles.addReaction}>
        <SvgIcon name="emoji" size="18" />
      </div>
    </div>
  );
});
