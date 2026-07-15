import { lazy, Suspense } from 'react'
import { isTableauEmbedEnabled } from '../lib/tableauCloudUrl'

const TableauViz = lazy(async () => {
  const m = await import('@tableau/embedding-api-react')
  return { default: m.TableauViz }
})

type Props = {
  src: string
  /** CSS pixel height for the embed container */
  height?: number
  className?: string
}

/**
 * Live Tableau viz/dashboard via Embedding API v3 — gated by `VITE_TABLEAU_EMBED_ENABLED=true`
 * and host allowlist (see `tableauCloudCore.ts`).
 */
export function TableauVizEmbed({ src, height = 280, className }: Props) {
  if (!isTableauEmbedEnabled() || !src.trim()) return null

  return (
    <div
      className={`w-full max-w-full overflow-hidden rounded border border-[#e8e8e8] bg-[#fafafa] ${className ?? ''}`}
      style={{ height, minHeight: height }}
    >
      <Suspense
        fallback={
          <div className="flex h-full items-center justify-center px-4 text-xs text-teams-text-secondary">
            Loading Tableau…
          </div>
        }
      >
        <TableauViz
          src={src}
          height={`${height}px`}
          toolbar="bottom"
          device="desktop"
          hideTabs
          suppressDefaultEditBehavior
        />
      </Suspense>
    </div>
  )
}
