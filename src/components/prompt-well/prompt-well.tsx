import { PromptCard } from '@slack/components/prompt-card/prompt-card';
import type { IconName } from '@lib/slack-kit/svg-icon/svg-icon';
import styles from './prompt-well.module.css';

interface Prompt {
  id: string;
  icon: IconName;
  iconColor?: string;
  title: string;
  subtitle: string;
}

interface PromptWellProps {
  prompts: Prompt[];
  onPromptClick?: (promptId: string) => void;
}

export function PromptWell({ prompts, onPromptClick }: PromptWellProps) {
  return (
    <div className={styles.root}>
      {prompts.map((prompt, index) => (
        <PromptCard
          key={prompt.id}
          icon={prompt.icon}
          iconColor={prompt.iconColor}
          title={prompt.title}
          subtitle={prompt.subtitle}
          onClick={() => onPromptClick?.(prompt.id)}
          delay={index * 100}
        />
      ))}
    </div>
  );
}
