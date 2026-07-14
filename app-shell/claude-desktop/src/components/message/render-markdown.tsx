import type { ReactNode } from 'react'

/**
 * Minimal, safe markdown renderer for the mock chat.
 * Handles: fenced code blocks, headings (# / ## / ###), bullet lists,
 * numbered lists, inline `code`, and **bold**. No HTML pass-through.
 */
export function renderMarkdown(source: string): ReactNode {
  const nodes: ReactNode[] = []
  const lines = source.split('\n')
  let i = 0
  let key = 0

  while (i < lines.length) {
    const line = lines[i]

    // Fenced code block
    if (line.startsWith('```')) {
      const buf: string[] = []
      i++
      while (i < lines.length && !lines[i].startsWith('```')) {
        buf.push(lines[i])
        i++
      }
      i++
      nodes.push(
        <pre key={key++}>
          <code>{buf.join('\n')}</code>
        </pre>,
      )
      continue
    }

    // Headings
    if (/^###\s/.test(line)) {
      nodes.push(<h3 key={key++}>{renderInline(line.replace(/^###\s/, ''))}</h3>)
      i++
      continue
    }
    if (/^##\s/.test(line)) {
      nodes.push(<h2 key={key++}>{renderInline(line.replace(/^##\s/, ''))}</h2>)
      i++
      continue
    }
    if (/^#\s/.test(line)) {
      nodes.push(<h1 key={key++}>{renderInline(line.replace(/^#\s/, ''))}</h1>)
      i++
      continue
    }

    // Bullet list
    if (/^[-*]\s/.test(line)) {
      const items: ReactNode[] = []
      while (i < lines.length && /^[-*]\s/.test(lines[i])) {
        items.push(<li key={key++}>{renderInline(lines[i].replace(/^[-*]\s/, ''))}</li>)
        i++
      }
      nodes.push(<ul key={key++}>{items}</ul>)
      continue
    }

    // Numbered list
    if (/^\d+\.\s/.test(line)) {
      const items: ReactNode[] = []
      while (i < lines.length && /^\d+\.\s/.test(lines[i])) {
        items.push(<li key={key++}>{renderInline(lines[i].replace(/^\d+\.\s/, ''))}</li>)
        i++
      }
      nodes.push(<ol key={key++}>{items}</ol>)
      continue
    }

    // Blank line — skip
    if (line.trim() === '') {
      i++
      continue
    }

    // Paragraph — coalesce until blank line / block
    const paragraph: string[] = [line]
    i++
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !lines[i].startsWith('```') &&
      !/^#{1,3}\s/.test(lines[i]) &&
      !/^[-*]\s/.test(lines[i]) &&
      !/^\d+\.\s/.test(lines[i])
    ) {
      paragraph.push(lines[i])
      i++
    }
    nodes.push(<p key={key++}>{renderInline(paragraph.join(' '))}</p>)
  }

  return nodes
}

function renderInline(text: string): ReactNode {
  // Order: inline code first (opaque), then bold.
  const parts: ReactNode[] = []
  let k = 0

  const codeSplit = text.split(/(`[^`]+`)/g)
  for (const chunk of codeSplit) {
    if (chunk.startsWith('`') && chunk.endsWith('`') && chunk.length > 1) {
      parts.push(<code key={k++}>{chunk.slice(1, -1)}</code>)
    } else {
      const boldSplit = chunk.split(/(\*\*[^*]+\*\*)/g)
      for (const b of boldSplit) {
        if (b.startsWith('**') && b.endsWith('**') && b.length > 2) {
          parts.push(<strong key={k++}>{b.slice(2, -2)}</strong>)
        } else if (b.length > 0) {
          parts.push(<span key={k++}>{b}</span>)
        }
      }
    }
  }

  return parts
}
