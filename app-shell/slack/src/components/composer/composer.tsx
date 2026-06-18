import { memo } from 'react';
import classNames from 'classnames';
import { SvgIcon } from '@lib/slack-kit/svg-icon/svg-icon';
import { IconButton } from '@lib/slack-kit/icon-button/icon-button';
import { Tooltip } from '@lib/slack-kit/tooltip/tooltip';
import type { IconName } from '@lib/slack-kit/svg-icon/svg-icon';
import styles from './composer.module.css';

interface ComposerProps {
  textyHasFocus?: boolean;
  isSticky?: boolean;
  isDisabled?: boolean;
  activeFormats?: string[];
  onFormatButtonClick?: (format: string) => void;
}

function getDerivedFormatSvgIcon(format: string): IconName {
  switch (format) {
    case 'blockquote': return 'quote';
    case 'ordered-list': return 'numbered-list';
    case 'bullet-list': return 'bulleted-list';
    case 'strike': return 'strikethrough';
    default: return format as IconName;
  }
}

function getToolbarButtonLabel(format: string): string {
  switch (format) {
    case 'bold': return 'Bold';
    case 'italic': return 'Italic';
    case 'strike': return 'Strikethrough';
    case 'link': return 'Link';
    case 'ordered-list': return 'Ordered list';
    case 'bullet-list': return 'Bulleted list';
    case 'blockquote': return 'Quote';
    case 'code': return 'Code';
    case 'code-block': return 'Code block';
    default: return format;
  }
}

const FORMAT_BUTTONS = [
  'bold',
  'italic',
  'strike',
  'link',
  'ordered-list',
  'bullet-list',
  'blockquote',
  'code',
  'code-block',
];

const TOOLTIP_DELAY = 500;

export const Composer = memo(function Composer({
  textyHasFocus = false,
  isSticky = true,
  isDisabled = false,
  activeFormats = [],
  onFormatButtonClick,
}: ComposerProps) {
  return (
    <div
      className={classNames(styles.root, {
        [styles.sticky]: isSticky,
        [styles.disabled]: isDisabled,
      })}
      data-qa="composer-formatting-bar"
      role="toolbar"
      aria-label="Formatting"
    >
      {FORMAT_BUTTONS.map((format, i) => {
        const isActive = activeFormats.includes(format);
        const isFirst = i === 0;
        const label = getToolbarButtonLabel(format);
        const noPointerEvents = isSticky && !textyHasFocus;

        const button = (
          <IconButton
            className={classNames(styles.button, {
              [styles.buttonFocused]: textyHasFocus,
              [styles.buttonActive]: isActive,
              [styles.buttonNoPointerEvents]: noPointerEvents,
            })}
            onClick={() => onFormatButtonClick?.(format)}
            aria-label={label}
            aria-pressed={isActive}
            aria-disabled={isDisabled}
            tabIndex={isFirst && textyHasFocus ? 0 : -1}
            data-format={format}
            data-qa={`${format}-composer-button`}
            size="small"
          >
            <SvgIcon name={getDerivedFormatSvgIcon(format)} size="inherit" />
          </IconButton>
        );

        if (isDisabled || noPointerEvents) {
          return <span key={format}>{button}</span>;
        }

        return (
          <Tooltip key={format} tip={label} position="top" delay={TOOLTIP_DELAY}>
            {button}
          </Tooltip>
        );
      })}
    </div>
  );
});

export default Composer;
