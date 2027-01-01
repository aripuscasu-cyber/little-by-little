import { useState } from 'react'
import { CATEGORIES, COLOR, LABEL } from '../lib/categories'
import { DAYS, MONTHS, MONTH_START, monthDate, shortDate } from '../lib/dates'
import { useCount, useSize } from '../lib/hooks'
import { countByCategory, doneBy, growth, paceOf, progressAt } from '../lib/select'
import type { Category } from '../lib/types'
import { useApp } from '../store'
import { CategoryChips } from '../components/CategoryChips'
import { Card, Num, PageHeader, Pearl } from '../components/ui'

export function AddsUp() {
  const s = useApp(), { day, filter } = s
  const [future, setFuture] = useState(false), [hover, setHover] = useState<number | null>(null)
  const { rows, total, final } = growth(s.goals, day), until = Math.round(useCount(future ? DAYS : day, future ? 1600 : 900))
  const [ref, { w, h }] = useSize<HTMLDivElement>()
  const show: readonly Category[] = filter ? [filter] : CATEGORIES
  const sum = (r: Record<Category, number>) => show.reduce((t, c) => t + r[c], 0)
  const max = Math.max(1, sum(rows[DAYS]) * 1.06), L = 34, R = future ? 92 : 20, T = 78, B = 24
  const x = (d: number) => L + (d / DAYS) * (w - L - R), y = (v: number) => h - B - (v / max) * (h - T - B)
  const days = Array.from({ length: Math.ceil(until / 3) + 1 }, (_, i) => Math.min(until, i * 3))
  let base: number[] = days.map(() => 0)
  const layers = show.map(c => { const lower = base, upper = days.map((d, i) => lower[i] + rows[d][c]); base = upper; return { c, d: `M${days.map((d, i) => `${x(d)},${y(upper[i])}`).join('L')}L${days.map((d, i) => `${x(d)},${y(lower[i])}`).reverse().join('L')}Z`, mid: y((lower.at(-1)! + upper.at(-1)!) / 2), v: rows[until][c] } })
  const step = max > 240 ? 100 : max > 90 ? 50 : 10
  const value = (id: string) => { const g = s.bigGoals.find(b => b.id === id); if (!g) return null; const now = progressAt(g, s, day); return future ? Math.min(g.target, Math.floor(now + ((DAYS - day) / 7) * paceOf(g, s, day) * g.pace.perUnit)) : now }
  const tiles: [Category, number, string, string][] = [['projects', future ? final : total, 'kleine Ziele', '']]
  for (const g of s.bigGoals.filter(g => g.kind !== 'milestones').slice(0, 4)) tiles.push([g.cat, value(g.id) ?? 0, g.unit === 'Euro' ? g.dream : `${g.unit}: ${g.dream}`, g.unit === 'Euro' ? ' €' : ''])
  const at = hover !== null && hover <= until ? hover : null, counts = countByCategory(doneBy(s.goals, day))
  return (
    <div className="flex flex-col lg:h-full lg:min-h-[640px]">
      <PageHeader over="Kleine Ziele, aufeinandergestapelt" lead="Und alles" accent="zählt"><div className="flex flex-wrap items-center gap-3"><CategoryChips counts={counts} /><button aria-pressed={future} className={future ? 'btn-dark' : 'btn-pink !py-2.5'} onClick={() => setFuture(f => !f)}>{future ? 'Zurück zu heute' : 'Zeig mir Dezember'}</button></div></PageHeader>
      <Card className="min-h-80 flex-1">
        <div className="pointer-events-none absolute top-5 left-14 z-10"><p className="big text-5xl sm:text-6xl">{Math.round(sum(rows[until]))}</p><p className="text-sm text-soft">{filter ? `${LABEL[filter]}-Ziele` : 'kleine Ziele'} bis {monthDate(Math.max(1, until))}{future && ', bei einem pro Tag'}</p></div>
        <div ref={ref} className="relative flex-1">
          {w > 0 && h > 0 && <svg width={w} height={h} className="absolute inset-0 touch-pan-y" role="img" aria-label={`${total} kleine Ziele bis ${monthDate(day)}: ${CATEGORIES.map(c => `${LABEL[c]} ${counts[c]}`).join(', ')}`}
            onPointerMove={e => { const r = e.currentTarget.getBoundingClientRect(); setHover(Math.max(1, Math.min(DAYS, Math.round(((e.clientX - r.left - L) / (w - L - R)) * DAYS)))) }} onPointerLeave={() => setHover(null)}>
            {Array.from({ length: Math.floor(max / step) + 1 }, (_, i) => i * step).map(v => <g key={v}><path d={`M${L} ${y(v)}H${w - R}`} stroke="var(--color-track)" /><text x={L - 8} y={y(v) + 4} textAnchor="end" fontSize="11" fill="var(--color-soft)">{v}</text></g>)}
            {MONTHS.map((m, i) => <text key={m} x={x(MONTH_START[i] + 14)} y={h - 5} textAnchor="middle" fontSize="11" fill="var(--color-soft)">{w < 760 ? (w < 460 ? m[0] : m.slice(0, 3)) : m}</text>)}
            {layers.map(l => <path key={l.c} d={l.d} fill={COLOR[l.c]} fillOpacity=".86" stroke="#fff" strokeWidth="1.5" strokeOpacity=".8" />)}
            {future && until > day && <><path d={`M${x(day)} ${T - 20}V${h - B}`} stroke="#3d2a35" strokeOpacity=".45" strokeDasharray="3 4" /><text x={x(day)} y={T - 26} textAnchor="middle" fontSize="11" fontWeight="600" fill="#3d2a35">heute</text></>}
            {until > 0 && <><path d={`M${x(until)} ${y(base.at(-1)!)}V${y(0)}`} stroke="var(--color-berry)" strokeWidth="2" /><circle cx={x(until)} cy={y(base.at(-1)!)} r="6" fill="#fff" stroke="var(--color-berry)" strokeWidth="3" /></>}
            {at !== null && <path d={`M${x(at)} ${T - 20}V${h - B}`} stroke="#3d2a35" strokeOpacity=".5" />}
          </svg>}
          {future && until === DAYS && layers.map(l => <span key={l.c} className="fade absolute -translate-y-1/2 rounded-full bg-white/90 px-2 py-0.5 text-[11px] font-semibold shadow-sm" style={{ right: 4, top: l.mid }}>{LABEL[l.c]} {Math.round(l.v)}</span>)}
          {at !== null && <div className="pointer-events-none absolute z-20 w-36 rounded-2xl bg-ink p-3 text-xs text-white shadow-xl" style={{ left: x(at) > w / 2 ? x(at) - 156 : x(at) + 12, top: T - 10 }}><p className="mb-1.5 flex justify-between font-semibold">{shortDate(at)}<span>{Math.round(sum(rows[at]))}</span></p>{[...show].reverse().map(c => <p key={c} className="flex items-center gap-1.5 py-px"><i className="size-2 rounded-full" style={{ background: COLOR[c] }} />{LABEL[c]}<span className="ml-auto tabular-nums">{Math.round(rows[at][c])}</span></p>)}{at > day && <p className="mt-1 opacity-70">bei einem pro Tag</p>}</div>}
        </div>
      </Card>
      <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-5">{tiles.map(([c, v, label, suf]) => <Card key={label} className="justify-between"><Pearl area={c} size={16} /><p className="big mt-3 text-3xl"><Num value={v} suffix={suf} /></p><p className="truncate text-xs text-soft">{label}</p></Card>)}</div>
    </div>
  )
}
