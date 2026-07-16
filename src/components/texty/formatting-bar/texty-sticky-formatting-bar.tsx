import { memo } from 'react';
import { Composer } from '@slack/components/composer/composer';

interface TextyStickyFormattingBarProps {
  textyHasFocus?: boolean;
  activeFormats?: string[];
  onFormatButtonClick?: (format: string) => void;
  isDisabled?: boolean;
}

export const TextyStickyFormattingBar = memo(function TextyStickyFormattingBar({
  textyHasFocus = false,
  activeFormats = [],
  onFormatButtonClick,
  isDisabled = false,
}: TextyStickyFormattingBarProps) {
  return (
    <Composer
      textyHasFocus={textyHasFocus}
      isSticky
      activeFormats={activeFormats}
      onFormatButtonClick={onFormatButtonClick}
      isDisabled={isDisabled}
    />
  );
});
