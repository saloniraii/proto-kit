import type { RichTextElement, RichTextInlineElement, RichTextSection } from './block-renderer';
import styles from './rich-text-block.module.css';

function InlineElement({ el }: { el: RichTextInlineElement }) {
  switch (el.type) {
    case 'text': {
      let content: React.ReactNode = el.text;
      if (el.style?.code) content = <code>{content}</code>;
      if (el.style?.bold) content = <strong>{content}</strong>;
      if (el.style?.italic) content = <em>{content}</em>;
      if (el.style?.strike) content = <s>{content}</s>;
      return <>{content}</>;
    }
    case 'link': {
      let content: React.ReactNode = el.text || el.url;
      if (el.style?.bold) content = <strong>{content}</strong>;
      if (el.style?.italic) content = <em>{content}</em>;
      if (el.style?.strike) content = <s>{content}</s>;
      return <a href={el.url}>{content}</a>;
    }
    case 'emoji':
      return <span>{`:${el.name}:`}</span>;
    default:
      return null;
  }
}

function SectionElement({ section }: { section: RichTextSection }) {
  return (
    <p>
      {section.elements.map((el, i) => (
        <InlineElement key={i} el={el} />
      ))}
    </p>
  );
}

export function RichTextRenderer({ elements }: { elements: RichTextElement[] }) {
  return (
    <div className={styles.root}>
      {elements.map((el, i) => {
        switch (el.type) {
          case 'rich_text_section':
            return <SectionElement key={i} section={el} />;
          case 'rich_text_list': {
            const Tag = el.style === 'ordered' ? 'ol' : 'ul';
            return (
              <Tag key={i}>
                {el.elements.map((item, j) => (
                  <li key={j}>
                    {item.elements.map((inline, k) => (
                      <InlineElement key={k} el={inline} />
                    ))}
                  </li>
                ))}
              </Tag>
            );
          }
          case 'rich_text_quote':
            return (
              <blockquote key={i}>
                {el.elements.map((inline, j) => (
                  <InlineElement key={j} el={inline} />
                ))}
              </blockquote>
            );
          case 'rich_text_preformatted':
            return (
              <pre key={i}>
                {el.elements.map((inline, j) => (
                  <InlineElement key={j} el={inline} />
                ))}
              </pre>
            );
          default:
            return null;
        }
      })}
    </div>
  );
}
