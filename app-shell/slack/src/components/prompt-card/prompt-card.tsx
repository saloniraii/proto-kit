import { SvgIcon, type IconName } from '@lib/slack-kit/svg-icon/svg-icon';
import styles from './prompt-card.module.css';

interface PromptCardProps {
  icon: IconName;
  iconColor?: string;
  title: string;
  subtitle: string;
  onClick?: () => void;
  delay?: number;
}

export function PromptCard({ icon, iconColor = 'var(--dt_color-content-pry)', title, subtitle, onClick, delay = 0 }: PromptCardProps) {
  return (
    <div
      className={styles.root}
      onClick={onClick}
      style={{ animationDelay: `${delay}ms`, color: iconColor }}
    >
      <div className={styles.content}>
        <div className={styles.iconContainer}>
          <div className={styles.iconWrapper}>
            <div className={styles.icon}>
              <SvgIcon name={icon} size="16" />
            </div>
          </div>
        </div>
        <p className={styles.title}>{title}</p>
        <p className={styles.subtitle}>{subtitle}</p>
      </div>
    </div>
  );
}
