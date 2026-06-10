import { memo } from 'react';
import classNames from 'classnames';
import styles from './thread-replies.module.css';

export interface ThreadReply {
  avatarSrcs: string[];
  count: number;
  lastReplyText: string;
}

interface ThreadRepliesProps {
  reply: ThreadReply;
  className?: string;
  onOpenThread?: () => void;
}

export const ThreadReplies = memo(function ThreadReplies({
  reply,
  className,
  onOpenThread,
}: ThreadRepliesProps) {
  return (
    <div
      className={classNames(styles.root, className)}
      data-qa="thread_replies"
      onClick={onOpenThread}
      role="button"
      tabIndex={0}
    >
      <div className={styles.avatars}>
        {reply.avatarSrcs.map((src, i) => (
          <div key={i} className={styles.avatar}>
            <img src={src} alt="" className={styles.avatarImg} />
          </div>
        ))}
      </div>
      <span className={styles.count}>
        {reply.count} {reply.count === 1 ? 'reply' : 'replies'}
      </span>
      <span className={styles.lastReply}>{reply.lastReplyText}</span>
    </div>
  );
});
