import type { ReactNode } from 'react';
import { RichTextBlock } from './rich-text-block';
import { SectionBlock } from './section-block';
import { ActionsBlock, type ActionsBlockButton } from './actions-block';
import { ContextBlock } from './context-block';
import { DividerBlock } from './divider-block';
import { HeaderBlock } from './header-block';
import { ImageBlock } from './image-block';
import { InputBlock } from './input-block';
import { CardBlock } from './card-block';
import { TableBlock, type TableBlockColumn } from './table-block';
import { EmailBlock } from './email-block';
import { DropZoneBlock } from './drop-zone-block';

export type MessageBlock =
  | { type: 'rich_text'; content: ReactNode }
  | { type: 'section'; text?: ReactNode; fields?: { label: string; value: string }[]; accessory?: ReactNode }
  | { type: 'actions'; buttons: ActionsBlockButton[]; onPick?: (id: string, label: string) => void }
  | { type: 'context'; elements: ReactNode[] }
  | { type: 'divider' }
  | { type: 'header'; text: string }
  | { type: 'image'; src: string; alt: string; title?: string }
  | { type: 'input'; label: string; placeholder?: string; multiline?: boolean; value?: string; onChange?: (value: string) => void }
  | { type: 'card'; children: ReactNode; maxWidth?: string }
  | { type: 'table'; title?: string; columns: TableBlockColumn[]; rows: Record<string, unknown>[]; footer?: ReactNode }
  | { type: 'email'; to: string; subject: string; body: string; sent?: boolean; onSend?: () => void; onEdit?: () => void; onSave?: () => void }
  | { type: 'drop_zone'; label: string };

export function BlockRenderer({ blocks }: { blocks: MessageBlock[] }) {
  return (
    <>
      {blocks.map((block, i) => {
        switch (block.type) {
          case 'rich_text':
            return <RichTextBlock key={i}>{block.content}</RichTextBlock>;
          case 'section':
            return <SectionBlock key={i} text={block.text} fields={block.fields} accessory={block.accessory} />;
          case 'actions':
            return <ActionsBlock key={i} buttons={block.buttons} onPick={block.onPick} />;
          case 'context':
            return <ContextBlock key={i} elements={block.elements} />;
          case 'divider':
            return <DividerBlock key={i} />;
          case 'header':
            return <HeaderBlock key={i} text={block.text} />;
          case 'image':
            return <ImageBlock key={i} src={block.src} alt={block.alt} title={block.title} />;
          case 'input':
            return <InputBlock key={i} label={block.label} placeholder={block.placeholder} multiline={block.multiline} value={block.value} onChange={block.onChange} />;
          case 'card':
            return <CardBlock key={i} maxWidth={block.maxWidth}>{block.children}</CardBlock>;
          case 'table':
            return <TableBlock key={i} title={block.title} columns={block.columns} rows={block.rows} footer={block.footer} />;
          case 'email':
            return <EmailBlock key={i} to={block.to} subject={block.subject} body={block.body} sent={block.sent} onSend={block.onSend} onEdit={block.onEdit} onSave={block.onSave} />;
          case 'drop_zone':
            return <DropZoneBlock key={i} label={block.label} />;
          default:
            return null;
        }
      })}
    </>
  );
}
