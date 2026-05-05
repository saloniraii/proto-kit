/**
 * PromptWell Molecule
 *
 * Container that displays multiple PromptCard components in a horizontal layout
 */

import { PromptCard } from './PromptCard';
import type { IconName } from '../atoms/Icon';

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
    <div
      style={{
        display: 'flex',
        gap: '12px',
        paddingTop: '16px',
        paddingBottom: '24px',
        flexWrap: 'wrap',
        width: '100%',
      }}
    >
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
