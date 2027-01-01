import { Check as CheckIcon, Pencil, X } from 'lucide-react'
import { createPortal } from 'react-dom'
import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { COLOR, LABEL } from '../lib/categories'
import { useCount } from '../lib/hooks'
import { DAYS, dayFromIso, isoOf } from '../lib/dates'
import type { Category } from '../lib/types'

export const Card = ({ title, aside, className = '', children, style }: { title?: string; aside?: ReactNode; className?: string; children: ReactNode; style?: CSSProperties }) => (
  <section className={`card ${className}`} style={style}>
    {title && (
      <header className="mb-2 flex items-baseline justify-between gap-3">
        <h2 className="text-sm font-semibold">{title}</h2>
        {aside && <div className="text-right text-xs text-soft">{aside}</div>}
      </header>
    )}
    {children}
  </section>
)

export const PageHeader = ({ over, lead, accent, children, onEdit }: { over: string; lead: string; accent: string; children?: ReactNode; onEdit?: () => void }) => (
  <header className="mb-3 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
    <div>
      <p className="text-xs text-soft">{over}</p>
      <h1 className="text-[1.9rem] leading-tight font-bold tracking-tight sm:text-4xl">
        {lead} <em className="font-serif text-[1.15em] leading-none font-normal tracking-tight text-berry">{accent}</em>
        {onEdit && <button aria-label="Name und Begrüßung ändern" data-tip="Name und Begrüßung ändern" onClick={onEdit} className="ml-2 inline-grid size-7 place-items-center rounded-full align-middle text-soft transition hover:bg-white/70 hover:text-ink"><Pencil size={14} /></button>}
      </h1>
    </div>
    {children}
  </header>
)

export const Pearl = ({ area, color, size = 12, empty }: { area?: Category; color?: string; size?: number; empty?: boolean }) => (
  <i aria-hidden className={`pearl ${empty ? 'pearl-empty' : ''}`} style={{ width: size, height: size, '--c': color ?? (area && COLOR[area]) } as CSSProperties} />
)

export const Pill = ({ area }: { area: Category }) => (
  <span className="shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold" style={{ background: `${COLOR[area]}26`, color: `color-mix(in oklab, ${COLOR[area]}, #3d2a35 55%)` }}>{LABEL[area]}</span>
)

export const Bar = ({ value, color, className = '' }: { value: number; color?: string; className?: string }) => (
  <div className={`h-1.5 w-full overflow-hidden rounded-full bg-track ${className}`}>
    <div className="h-full rounded-full transition-[width] duration-700 ease-out" style={{ width: `${Math.min(100, value)}%`, background: color ?? 'linear-gradient(90deg, var(--color-rose), var(--mid), var(--end))' }} />
  </div>
)

export const Num = ({ value, prefix = '', suffix = '', digits = 0 }: { value: number; prefix?: string; suffix?: string; digits?: number }) =>
  <>{prefix}{useCount(value).toLocaleString('de-DE', { minimumFractionDigits: digits, maximumFractionDigits: digits })}{suffix}</>

/** Round progress in the pink to blue gradient, or one plain colour. */
export function Ring({ value, size = 150, stroke = 12, color, children }: { value: number; size?: number; stroke?: number; color?: string; children?: ReactNode }) {
  const id = useId(), r = (size - stroke) / 2, c = 2 * Math.PI * r, v = Math.max(0, Math.min(100, useCount(value)))
  return (
    <div className="relative grid shrink-0 place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="absolute inset-0 -rotate-90" aria-hidden>
        <defs><linearGradient id={id} x1="1" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--end)" /><stop offset=".5" stopColor="var(--mid)" /><stop offset="1" stopColor="var(--color-rose)" /></linearGradient></defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--color-track)" strokeWidth={stroke} />
        {v > 0 && <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color ?? `url(#${id})`} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={`${(c * v) / 100} ${c}`} />}
      </svg>
      <div className="relative text-center">{children}</div>
    </div>
  )
}

export const Tick = ({ done, area, onClick, label, size = 22 }: { done: boolean; area: Category; onClick: () => void; label: string; size?: number }) => (
  <button
    role="checkbox" aria-checked={done} aria-label={label} onClick={onClick}
    className="grid shrink-0 place-items-center rounded-full border-[1.5px] transition hover:scale-110"
    style={{ width: size, height: size, background: done ? COLOR[area] : '#ffffffb0', borderColor: done ? COLOR[area] : '#c9aaa8' }}
  >
    {done && <CheckIcon size={size * 0.62} strokeWidth={3} color="#fff" className="pop" />}
  </button>
)

export const Slider = ({ value, min = 0, max = 100, step = 1, onChange, label, gradient, slim }: { value: number; min?: number; max?: number; step?: number; onChange: (v: number) => void; label: string; gradient?: string; slim?: boolean }) => (
  <input
    type="range" aria-label={label} value={value} min={min} max={max} step={step} onChange={e => onChange(+e.target.value)} className={slim ? 'slim' : ''}
    style={{ '--fill': `${((value - min) / (max - min || 1)) * 100}%`, ...(gradient && { '--g': gradient }) } as CSSProperties}
  />
)

export function Modal({ title, onClose, children, wide }: { title: ReactNode; onClose: () => void; children: ReactNode; wide?: boolean }) {
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null
    if (!box.current?.contains(document.activeElement)) box.current?.focus()
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') return onClose()
      if (e.key !== 'Tab' || !box.current) return
      const all = [...box.current.querySelectorAll<HTMLElement>('button:not(:disabled), input, select, textarea, a[href]')]
      const first = all[0], last = all.at(-1)
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus() }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus() }
    }
    addEventListener('keydown', key)
    return () => { removeEventListener('keydown', key); before?.focus?.() }
    // Runs once per opening; onClose only ever closes this modal.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  // Rendered on the body: inside an animated view, "fixed" would mean the view, not the screen.
  return createPortal(
    <div className="fade fixed inset-0 z-50 grid place-items-center bg-ink/20 p-4 backdrop-blur-sm" onPointerDown={e => e.target === e.currentTarget && onClose()}>
      <div ref={box} tabIndex={-1} role="dialog" aria-modal className={`view-enter max-h-[88vh] w-full overflow-y-auto rounded-3xl bg-(--paper) p-5 shadow-2xl shadow-[#a8605c]/30 outline-none ${wide ? 'max-w-2xl' : 'max-w-md'}`}>
        <div className="mb-3 flex items-center justify-between gap-4">
          <h2 className="font-serif text-2xl">{title}</h2>
          <button className="icon-btn" aria-label="Schließen" onClick={onClose}><X size={16} /></button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  )
}

/** One tooltip for every chart mark: any element with data-tip, by hover or keyboard focus. */
export function Tooltip() {
  const [tip, setTip] = useState<{ text: string; x: number; y: number } | null>(null)
  useEffect(() => {
    const show = (e: Event) => {
      const el = (e.target as Element | null)?.closest?.('[data-tip]')
      if (!el) return setTip(null)
      const r = el.getBoundingClientRect()
      setTip({ text: el.getAttribute('data-tip')!, x: Math.min(innerWidth - 90, Math.max(90, r.x + r.width / 2)), y: Math.max(40, r.y) })
    }
    const hide = () => setTip(null)
    addEventListener('pointerover', show); addEventListener('focusin', show); addEventListener('focusout', hide); addEventListener('scroll', hide, true)
    return () => { removeEventListener('pointerover', show); removeEventListener('focusin', show); removeEventListener('focusout', hide); removeEventListener('scroll', hide, true) }
  }, [])
  return tip && <div role="tooltip" className="fade pointer-events-none fixed z-[60] max-w-60 -translate-x-1/2 -translate-y-full rounded-xl bg-ink px-3 py-1.5 text-center text-xs font-medium whitespace-pre-line text-white shadow-lg" style={{ left: tip.x, top: tip.y - 6 }}>{tip.text}</div>
}

/** A day of this year, or none. */
export const DateField = ({ value, min = 1, label, onChange, className = 'field' }: { value: number | null | undefined; min?: number; label: string; onChange: (day: number | null) => void; className?: string }) => (
  <span className="flex min-w-0 items-center gap-1">
    <input type="date" aria-label={label} className={className} min={isoOf(Math.min(DAYS, min))} max={isoOf(DAYS)} value={value ? isoOf(value) : ''} onChange={e => { const d = dayFromIso(e.target.value); if (!e.target.value) onChange(null); else if (d && d >= min) onChange(d) }} />
    {value && <button type="button" aria-label="Datum entfernen" className="shrink-0 rounded-full p-1 text-faint hover:bg-white hover:text-berry" onClick={() => onChange(null)}><X size={13} /></button>}
  </span>
)
