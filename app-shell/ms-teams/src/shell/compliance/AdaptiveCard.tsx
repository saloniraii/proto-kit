/**
 * Thin React primitives that mirror the Adaptive Cards v1.5 schema
 * (Container / ColumnSet / FactSet / TextBlock / ActionSet /
 * Action.Submit / Action.ShowCard / Input.ChoiceSet / Input.Text) —
 * used only inside the IT Compliance Agent personal app tab.
 *
 * Every primitive renders with Teams design tokens (`bg-teams-…`,
 * `text-teams-…`) so the resulting UI reads as native Fluent-2
 * Adaptive Cards instead of raw HTML.  Naming stays intentionally
 * close to the schema so designers can map card JSON to code.
 */
import { useEffect, type ReactNode } from 'react'

/* ─── Card shell ─────────────────────────────────────────────── */

export function AdaptiveCard({
  children,
  variant = 'default',
}: {
  children: ReactNode
  variant?: 'default' | 'official' | 'nudge'
}) {
  const border =
    variant === 'official'
      ? 'border-l-4 border-l-teams-brand border-y border-r border-y-[#d1d1d1] border-r-[#d1d1d1]'
      : variant === 'nudge'
        ? 'border-l-4 border-l-[#cc4a31] border-y border-r border-y-[#d1d1d1] border-r-[#d1d1d1]'
        : 'border border-[#d1d1d1]'
  return (
    <article
      className={`w-full max-w-[600px] rounded-md ${border} bg-white text-teams-text-primary shadow-[0_0_1px_rgb(0_0_0/0.12),0_8px_16px_rgb(0_0_0/0.14)]`}
    >
      <div className="flex flex-col gap-3 p-5">{children}</div>
    </article>
  )
}

/* ─── Header + banners ───────────────────────────────────────── */

export function CardHeader({ children }: { children: ReactNode }) {
  return (
    <h3 className="text-[16px] leading-[22px] font-semibold text-teams-text-primary">
      {children}
    </h3>
  )
}

export function OfficialBadge({
  icon = 'shield',
  children,
}: {
  icon?: 'shield' | 'warning' | 'document'
  children: ReactNode
}) {
  const iconGlyph =
    icon === 'warning' ? (
      <svg viewBox="0 0 16 16" className="size-4 text-[#c19c00]" fill="currentColor" aria-hidden>
        <path d="M7.14 2.34a1 1 0 0 1 1.72 0l5.5 9.5A1 1 0 0 1 13.5 13.5h-11a1 1 0 0 1-.86-1.66l5.5-9.5ZM8 6a.5.5 0 0 0-.5.5v3a.5.5 0 0 0 1 0v-3A.5.5 0 0 0 8 6Zm0 5.5a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Z" />
      </svg>
    ) : icon === 'document' ? (
      <svg viewBox="0 0 16 16" className="size-4 text-teams-brand" fill="currentColor" aria-hidden>
        <path d="M4 2a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V6l-4-4H4Zm5 0v3a1 1 0 0 0 1 1h3" />
      </svg>
    ) : (
      <svg viewBox="0 0 16 16" className="size-4 text-teams-brand" fill="currentColor" aria-hidden>
        <path d="M8 1 3 3v4c0 3.5 2 6 5 8 3-2 5-4.5 5-8V3l-5-2Zm-.4 4.4L7 8.2l-1-1a.5.5 0 0 0-.7.7l1.4 1.4a.5.5 0 0 0 .7 0l3-3.2a.5.5 0 0 0-.7-.7L7.6 5.4Z" />
      </svg>
    )
  return (
    <div className="flex items-center gap-1.5 rounded bg-teams-brand-tint px-2 py-1 text-[11px] font-semibold uppercase tracking-wide text-teams-brand">
      {iconGlyph}
      <span>{children}</span>
    </div>
  )
}

/* ─── Container ──────────────────────────────────────────────── */

export function Container({
  children,
  style = 'default',
  className = '',
}: {
  children: ReactNode
  style?: 'default' | 'emphasis' | 'good' | 'warning' | 'attention'
  className?: string
}) {
  const bg =
    style === 'emphasis'
      ? 'bg-teams-surface'
      : style === 'good'
        ? 'bg-[#f0f8f0] border-l-4 border-l-[#0f7b0f]'
        : style === 'warning'
          ? 'bg-[#fff8e6] border-l-4 border-l-[#c19c00]'
          : style === 'attention'
            ? 'bg-[#fdf3f4] border-l-4 border-l-[#c50f1f]'
            : ''
  return <div className={`rounded ${bg} ${className}`}>{children}</div>
}

/* ─── ColumnSet + Column ─────────────────────────────────────── */

export function ColumnSet({
  children,
  className = '',
}: {
  children: ReactNode
  className?: string
}) {
  return <div className={`flex flex-wrap items-stretch gap-2 ${className}`}>{children}</div>
}

export function Column({
  children,
  width = 'stretch',
  className = '',
}: {
  children: ReactNode
  width?: 'auto' | 'stretch' | number
  className?: string
}) {
  const w = width === 'auto' ? 'flex-none' : width === 'stretch' ? 'flex-1' : ''
  const style = typeof width === 'number' ? { flex: `${width} ${width} 0%` } : undefined
  return (
    <div className={`${w} ${className}`} style={style}>
      {children}
    </div>
  )
}

/* ─── FactSet ────────────────────────────────────────────────── */

export interface Fact {
  title: string
  value: string
}

export function FactSet({ facts }: { facts: Fact[] }) {
  return (
    <dl className="grid grid-cols-[max-content_1fr] gap-x-4 gap-y-1 text-[13px] leading-5">
      {facts.map((f) => (
        <div key={f.title} className="contents">
          <dt className="font-semibold text-teams-text-secondary">{f.title}</dt>
          <dd className="text-teams-text-primary">{f.value}</dd>
        </div>
      ))}
    </dl>
  )
}

/* ─── TextBlock ──────────────────────────────────────────────── */

export function TextBlock({
  children,
  size = 'default',
  weight = 'default',
  color = 'default',
  wrap = true,
  className = '',
}: {
  children: ReactNode
  size?: 'small' | 'default' | 'medium' | 'large' | 'extraLarge'
  weight?: 'default' | 'lighter' | 'bolder'
  color?: 'default' | 'subtle' | 'accent' | 'good' | 'warning' | 'attention'
  wrap?: boolean
  className?: string
}) {
  const s =
    size === 'small'
      ? 'text-[11px] leading-4'
      : size === 'medium'
        ? 'text-[14px] leading-5'
        : size === 'large'
          ? 'text-[16px] leading-6'
          : size === 'extraLarge'
            ? 'text-[20px] leading-7'
            : 'text-[13px] leading-5'
  const w =
    weight === 'bolder' ? 'font-semibold' : weight === 'lighter' ? 'font-light' : 'font-normal'
  const c =
    color === 'subtle'
      ? 'text-teams-text-secondary'
      : color === 'accent'
        ? 'text-teams-brand'
        : color === 'good'
          ? 'text-[#0f7b0f]'
          : color === 'warning'
            ? 'text-[#c19c00]'
            : color === 'attention'
              ? 'text-[#c50f1f]'
              : 'text-teams-text-primary'
  const wrapCls = wrap ? '' : 'truncate'
  return <p className={`${s} ${w} ${c} ${wrapCls} ${className}`}>{children}</p>
}

/* ─── Divider ────────────────────────────────────────────────── */

export function Divider() {
  return <div className="my-1 h-px bg-teams-border-subtle" aria-hidden />
}

/* ─── ActionSet + Action.Submit + Action.ShowCard ───────────── */

export function ActionSet({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap items-center gap-2">{children}</div>
}

export function ActionSubmit({
  title,
  style = 'default',
  onClick,
  disabled,
}: {
  title: string
  style?: 'default' | 'positive' | 'destructive'
  onClick?: () => void
  disabled?: boolean
}) {
  const base =
    'inline-flex items-center justify-center rounded px-3 py-1.5 text-[13px] font-semibold leading-5 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-teams-brand disabled:cursor-not-allowed disabled:opacity-60'
  const skin =
    style === 'positive'
      ? 'bg-teams-brand text-white hover:bg-[#4b4fbf] active:bg-[#3f43a3]'
      : style === 'destructive'
        ? 'bg-white text-[#c50f1f] border border-[#c50f1f] hover:bg-[#fdf3f4]'
        : 'bg-white text-teams-text-primary border border-[#d1d1d1] hover:bg-[#f5f5f5] active:bg-[#ebebeb]'
  return (
    <button type="button" className={`${base} ${skin}`} onClick={onClick} disabled={disabled}>
      {title}
    </button>
  )
}

/* ─── Input.Text ─────────────────────────────────────────────── */

export function InputText({
  value,
  onChange,
  placeholder,
  isMultiline = false,
  label,
  ariaLabel,
  rows = 3,
}: {
  value: string
  onChange: (next: string) => void
  placeholder?: string
  isMultiline?: boolean
  label?: string
  ariaLabel?: string
  rows?: number
}) {
  const inputCls =
    'w-full rounded border border-[#d1d1d1] bg-white px-2.5 py-1.5 text-[13px] leading-5 text-teams-text-primary outline-none placeholder:text-teams-text-secondary focus:border-teams-brand focus:ring-2 focus:ring-teams-brand/30'
  return (
    <label className="flex flex-col gap-1 text-[13px] leading-5">
      {label ? <span className="font-semibold text-teams-text-secondary">{label}</span> : null}
      {isMultiline ? (
        <textarea
          className={inputCls}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          aria-label={ariaLabel ?? label}
          rows={rows}
        />
      ) : (
        <input
          type="text"
          className={inputCls}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          aria-label={ariaLabel ?? label}
        />
      )}
    </label>
  )
}

/* ─── Input.ChoiceSet (pill + radio variants) ───────────────── */

export interface Choice {
  title: string
  value: string
}

export function InputChoicePills({
  choices,
  value,
  onChange,
  ariaLabel,
}: {
  choices: Choice[]
  value?: string
  onChange: (next: string) => void
  ariaLabel?: string
}) {
  return (
    <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={ariaLabel}>
      {choices.map((c) => {
        const isActive = value === c.value
        return (
          <button
            key={c.value}
            type="button"
            role="radio"
            aria-checked={isActive}
            onClick={() => onChange(c.value)}
            className={`rounded-full border px-3 py-1 text-[13px] font-medium leading-5 transition-colors ${
              isActive
                ? 'border-teams-brand bg-teams-brand-tint text-teams-brand'
                : 'border-[#d1d1d1] bg-white text-teams-text-primary hover:bg-[#f5f5f5]'
            }`}
          >
            {c.title}
          </button>
        )
      })}
    </div>
  )
}

export function InputChoiceRadios({
  name,
  choices,
  value,
  onChange,
  ariaLabel,
}: {
  name: string
  choices: Choice[]
  value?: string
  onChange: (next: string) => void
  ariaLabel?: string
}) {
  return (
    <div className="flex flex-col gap-1.5" role="radiogroup" aria-label={ariaLabel}>
      {choices.map((c) => {
        const isChecked = value === c.value
        return (
          <label
            key={c.value}
            className="flex cursor-pointer items-center gap-2 text-[13px] leading-5 text-teams-text-primary"
          >
            <input
              type="radio"
              name={name}
              value={c.value}
              checked={isChecked}
              onChange={() => onChange(c.value)}
              className="size-4 accent-teams-brand"
            />
            <span>{c.title}</span>
          </label>
        )
      })}
    </div>
  )
}

/* ─── Progress bar ───────────────────────────────────────────── */

export function ProgressBar({
  percent,
  tone = 'brand',
  className = '',
}: {
  percent: number
  tone?: 'brand' | 'good' | 'warning' | 'danger'
  className?: string
}) {
  const bg =
    tone === 'good'
      ? 'bg-[#0f7b0f]'
      : tone === 'warning'
        ? 'bg-[#c19c00]'
        : tone === 'danger'
          ? 'bg-[#c50f1f]'
          : 'bg-teams-brand'
  const clamped = Math.max(0, Math.min(100, percent))
  return (
    <div
      className={`h-2 w-full overflow-hidden rounded-full bg-teams-surface-icon-hover ${className}`}
    >
      <div className={`h-full ${bg}`} style={{ width: `${clamped}%` }} />
    </div>
  )
}

/* ─── Status pill ────────────────────────────────────────────── */

export function StatusPill({
  tone = 'info',
  children,
}: {
  tone?: 'info' | 'good' | 'warning' | 'danger'
  children: ReactNode
}) {
  const c =
    tone === 'good'
      ? 'bg-[#f0f8f0] text-[#0f7b0f] border-[#c4e0c4]'
      : tone === 'warning'
        ? 'bg-[#fff8e6] text-[#8a6800] border-[#f2e5b1]'
        : tone === 'danger'
          ? 'bg-[#fdf3f4] text-[#c50f1f] border-[#f4c7cc]'
          : 'bg-teams-brand-tint text-teams-brand border-[#c9cdec]'
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold leading-4 ${c}`}
    >
      {children}
    </span>
  )
}

/* ─── Avatar + Row ───────────────────────────────────────────── */

export function Avatar({ name, size = 32 }: { name: string; size?: number }) {
  const init = name
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center rounded-full bg-teams-brand text-[11px] font-semibold leading-none text-white"
      style={{ width: size, height: size }}
      aria-hidden
    >
      {init}
    </span>
  )
}

/* ─── Modal (task module) ────────────────────────────────────── */

export function TaskModuleModal({
  title,
  onClose,
  onSubmit,
  submitLabel,
  cancelLabel = 'Cancel',
  submitDisabled,
  children,
}: {
  title: string
  onClose: () => void
  onSubmit?: () => void
  submitLabel?: string
  cancelLabel?: string
  submitDisabled?: boolean
  children: ReactNode
}) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 px-4 py-6 backdrop-blur-[2px]"
      role="presentation"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="flex max-h-[min(720px,90vh)] w-full max-w-[640px] flex-col overflow-hidden rounded-lg bg-white shadow-[0_24px_48px_rgb(0_0_0/0.32),0_0_0_1px_rgb(0_0_0/0.08)]"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex items-center justify-between gap-3 border-b border-teams-border-subtle bg-white px-5 py-3">
          <p className="min-w-0 truncate text-[16px] font-semibold leading-6 text-teams-text-primary">
            {title}
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="inline-flex size-8 items-center justify-center rounded text-teams-icon transition-colors hover:bg-teams-surface-icon-hover active:bg-teams-surface-icon-pressed"
          >
            <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" aria-hidden>
              <path d="m4 4 8 8m0-8-8 8" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto bg-teams-surface px-5 py-5">
          <div className="flex flex-col gap-4">{children}</div>
        </div>
        {(onSubmit || submitLabel) && (
          <footer className="flex items-center justify-end gap-2 border-t border-teams-border-subtle bg-white px-5 py-3">
            <ActionSubmit title={cancelLabel} onClick={onClose} />
            {submitLabel ? (
              <ActionSubmit
                title={submitLabel}
                style="positive"
                onClick={onSubmit}
                disabled={submitDisabled}
              />
            ) : null}
          </footer>
        )}
      </div>
    </div>
  )
}
