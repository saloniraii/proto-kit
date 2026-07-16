import { useEffect, useRef, useState } from 'react'
import type { ChatTimelapseMarker } from './chatTypes'

/**
 * Centered time-lapse marker row — displayed in place of a normal chat bubble.
 * On first paint, an indeterminate progress bar sweeps left-to-right under the
 * label to communicate "time passing", then settles into a static divider.
 *
 * The optional `id` prop is forwarded to the row's outer element so a parent
 * can `scrollIntoView` to it (e.g. anchoring the chat scroll to the
 * "4 days later" marker when the user advances the time lapse).
 */
export function TimelapseMarkerRow({
  marker,
  id,
}: {
  marker: ChatTimelapseMarker
  id?: string
}) {
  const [phase, setPhase] = useState<'progress' | 'settled'>('progress')
  const settledRef = useRef(false)

  useEffect(() => {
    if (settledRef.current) return
    settledRef.current = true
    const t = window.setTimeout(() => setPhase('settled'), 1400)
    return () => window.clearTimeout(t)
  }, [])

  return (
    <div id={id} className="flex justify-center py-2" role="status" aria-live="polite">
      <div className="flex w-full max-w-[480px] flex-col items-center gap-1.5">
        <div className="flex w-full items-center gap-2">
          <span className="h-px flex-1 bg-teams-border-subtle" aria-hidden />
          <span className="rounded-full bg-[#eef2ff] px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-[#4f46e5] ring-1 ring-inset ring-[#e0e7ff]">
            {marker.label}
          </span>
          <span className="h-px flex-1 bg-teams-border-subtle" aria-hidden />
        </div>
        <div className="relative h-[3px] w-full overflow-hidden rounded-full bg-[#eef2ff]">
          {phase === 'progress' ? (
            <span
              className="absolute inset-y-0 left-0 w-1/3 rounded-full bg-[#4f46e5]"
              style={{ animation: 'timelapse-sweep 1.3s ease-out forwards' }}
            />
          ) : (
            <span className="absolute inset-y-0 left-0 right-0 rounded-full bg-[#c7d2fe]" />
          )}
        </div>
        {marker.hint ? (
          <p className="text-[11px] text-teams-text-secondary">{marker.hint}</p>
        ) : null}
      </div>
      <style>{`
        @keyframes timelapse-sweep {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(300%); }
        }
      `}</style>
    </div>
  )
}

/**
 * Celebration banner — confetti emoji burst with a headline.
 * Used for the deal-closed moment in the Christy Fair scenario.
 */
export function CelebrationRow({
  headline,
  sub,
}: {
  headline: string
  sub?: string
}) {
  return (
    <div className="flex justify-center py-2">
      <div className="relative w-full max-w-[480px] overflow-hidden rounded-lg bg-gradient-to-r from-[#fef3c7] via-[#fde2e4] to-[#dbeafe] p-4 ring-1 ring-inset ring-white/60">
        <ConfettiBurst />
        <div className="relative flex flex-col items-center gap-1 text-center">
          <p
            className="text-base font-bold text-[#7c3aed]"
            style={{ animation: 'celebration-pop 0.5s ease-out' }}
          >
            🎉 {headline} 🎉
          </p>
          {sub ? <p className="text-xs text-teams-text-secondary">{sub}</p> : null}
        </div>
      </div>
      <style>{`
        @keyframes celebration-pop {
          0% { transform: scale(0.85); opacity: 0; }
          50% { transform: scale(1.08); opacity: 1; }
          100% { transform: scale(1); opacity: 1; }
        }
        @keyframes confetti-fall {
          0% { transform: translateY(-30px) rotate(0); opacity: 0; }
          15% { opacity: 1; }
          100% { transform: translateY(80px) rotate(360deg); opacity: 0; }
        }
      `}</style>
    </div>
  )
}

/** Decorative falling confetti dots; pure CSS, no library. */
function ConfettiBurst() {
  const items = [
    { left: '6%', delay: '0ms', color: '#f97316' },
    { left: '15%', delay: '120ms', color: '#22c55e' },
    { left: '24%', delay: '60ms', color: '#3b82f6' },
    { left: '34%', delay: '200ms', color: '#ec4899' },
    { left: '46%', delay: '40ms', color: '#a855f7' },
    { left: '58%', delay: '160ms', color: '#eab308' },
    { left: '68%', delay: '90ms', color: '#06b6d4' },
    { left: '78%', delay: '220ms', color: '#f43f5e' },
    { left: '88%', delay: '70ms', color: '#10b981' },
    { left: '94%', delay: '180ms', color: '#8b5cf6' },
  ]
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden>
      {items.map((it, i) => (
        <span
          key={i}
          className="absolute -top-1 size-1.5 rounded-sm"
          style={{
            left: it.left,
            backgroundColor: it.color,
            animation: `confetti-fall 1.6s ease-in ${it.delay} forwards`,
          }}
        />
      ))}
    </div>
  )
}
