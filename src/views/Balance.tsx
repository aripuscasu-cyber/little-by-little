import { useState } from 'react'
import { areas, COLOR, LABEL } from '../lib/categories'
import { MONTHS, monthOf } from '../lib/dates'
import { useSize } from '../lib/hooks'
import { areaBonus, areaScore, goalsOn, yearFeels } from '../lib/select'
import { CARE } from '../lib/seed'
import { useApp } from '../store'
import { useTick } from '../components/GoalList'
import { Card, Num, PageHeader, Pearl, Slider, Tick } from '../components/ui'

function Radar({ month }: { month: number }) {
  const s = useApp(), [ref, { w, h }] = useSize<HTMLDivElement>(), list = areas(), N = list.length, begin = monthOf(s.start)
  const r = Math.max(60, Math.min(w / 2 - 72, h / 2 - 30)), cx = w / 2, cy = h / 2
  const at = (i: number) => (i / N) * Math.PI * 2 - Math.PI / 2
  const p = (i: number, v: number) => { const a = at(i); return [cx + Math.cos(a) * r * v, cy + Math.sin(a) * r * v] as const }
  const shape = (m: number) => list.map((a, i) => p(i, areaScore(s, a, m) / 100).join()).join(' ')
  return (
    <div ref={ref} className="relative min-h-72 flex-1">
      {w > 0 && <svg width={w} height={h} className="absolute inset-0" role="img" aria-label={`Balance im ${MONTHS[month]}: ${list.map(a => `${LABEL[a]} ${areaScore(s, a, month)}`).join(', ')}`}>
        <defs><radialGradient id="radar"><stop stopColor="var(--pale)" stopOpacity=".75" /><stop offset="1" stopColor="var(--color-rose)" stopOpacity=".62" /></radialGradient></defs>
        {[1, .75, .5, .25].map(k => <polygon key={k} points={list.map((_, i) => p(i, k).join()).join(' ')} fill={k === 1 ? '#ffffff8c' : 'none'} stroke="var(--dot)47" />)}
        {list.map((a, i) => <path key={a} d={`M${cx} ${cy}L${p(i, 1)}`} stroke="var(--color-track)" />)}
        <polygon points={shape(month)} fill="url(#radar)" stroke="var(--color-rose)" strokeWidth="2.5" strokeLinejoin="round" className="transition-all duration-500" />
        <polygon points={shape(begin)} fill="none" stroke="var(--color-soft)" strokeWidth="1.5" strokeDasharray="3 4" />
        {list.map((a, i) => { const [x, y] = p(i, areaScore(s, a, month) / 100), [tx, ty] = p(i, 1); const side = Math.cos(at(i)); return <g key={a}>
          <g tabIndex={0} data-tip={`${LABEL[a]}: ${areaScore(s, a, month)}\n${MONTHS[begin]}: ${areaScore(s, a, begin)}`} className="outline-none"><circle cx={x} cy={y} r="14" fill="transparent" /><circle cx={x} cy={y} r="5.5" fill="#fff" stroke={COLOR[a]} strokeWidth="3" /></g>
          <text x={tx + side * 12} y={ty + (Math.sin(at(i)) < -.95 ? -10 : Math.sin(at(i)) > .95 ? 20 : 4)} textAnchor={side > .1 ? 'start' : side < -.1 ? 'end' : 'middle'} fontSize="13" fontWeight="600" fill="#3d2a35">{LABEL[a]}</text></g> })}
      </svg>}
    </div>
  )
}

export function Balance() {
  const s = useApp(), { day } = s, tick = useTick(), now = monthOf(day)
  const [picked, setPicked] = useState<number | null>(null), begin = Math.min(now, monthOf(s.start)), month = Math.min(picked ?? now, now), list = areas(), grown = month > begin
  const [ref, { w }] = useSize<HTMLDivElement>()
  // Care ticks from today must not change which area needs care, or the card would jump away.
  const calmGoals = { ...s, goals: s.goals.filter(g => g.day !== day) }
  const low = list.reduce((a, b) => (areaScore(calmGoals, b, now) < areaScore(calmGoals, a, now) ? b : a))
  const today = goalsOn(s.goals, day)
  const line = Array.from({ length: Math.max(1, month - begin + 1) }, (_, m) => yearFeels(s, m + begin)), lo = Math.min(...line) - 4, hi = Math.max(...line) + 4
  const pts = line.map((v, i) => `${6 + (i / Math.max(1, line.length - 1)) * (w - 12)},${44 - ((v - lo) / (hi - lo)) * 38}`)
  return (
    <div className="flex flex-col lg:h-full lg:min-h-[660px]">
      <PageHeader over="Wie sich mein Leben gerade anfühlt" lead="Ist es in" accent="Balance?" />
      <div className="grid flex-1 gap-3 lg:min-h-0 lg:grid-cols-2">
        <Card title={grown ? `${MONTHS[begin]} und ${month === now ? 'heute' : MONTHS[month]}` : `So fühlt sich der ${MONTHS[month]} an`} aside={grown && <span className="flex gap-3"><span><i className="mr-1.5 inline-block w-4 border-t-2 border-dashed border-soft align-middle" />{MONTHS[begin]}</span><span><i className="mr-1.5 inline-block size-2 rounded-full bg-rose" />{MONTHS[month]}</span></span>}>
          <Radar month={month} />
          {now > begin && <div className="px-2"><Slider label="Monat" value={month} min={begin} max={now} onChange={setPicked} gradient="linear-gradient(90deg,var(--color-track),var(--pale2))" /><p className="flex justify-between px-1 text-[11px] text-soft">{MONTHS.slice(begin, now + 1).map((m, i) => <span key={m} className={i + begin === month ? 'font-bold text-ink' : ''}>{m.slice(0, 3)}</span>)}</p></div>}
        </Card>
        <div className="flex min-h-0 flex-col gap-3">
          <Card title={grown ? 'Was gewachsen ist' : 'Wie zufrieden bin ich?'} aside="Zieh die Regler, wie es sich anfühlt" className="flex-1">
            <ul className="grid flex-1 content-evenly gap-1">{list.map(a => { const v = areaScore(s, a, month), d = v - areaScore(s, a, begin), bonus = areaBonus(s.goals, a, month); return (
              <li key={a} className="grid grid-cols-[5.5rem_1fr_2rem_2.9rem] items-center gap-3 text-[13px] font-medium"><span className="flex items-center gap-2"><Pearl area={a} size={14} />{LABEL[a]}</span>
                <Slider slim label={`${LABEL[a]} im ${MONTHS[month]}`} value={v} onChange={n => s.rateArea(a, month, Math.max(0, n - bonus))} gradient={`linear-gradient(${COLOR[a]},${COLOR[a]})`} />
                <span className="text-right font-semibold tabular-nums">{v}</span>{grown && <span className="rounded-full py-0.5 text-center text-[11px] font-semibold tabular-nums" style={{ background: `${COLOR[a]}24` }}>{d >= 0 ? `+${d}` : `−${-d}`}</span>}</li>) })}</ul>
          </Card>
          <div className="grid gap-3 sm:grid-cols-2">
            <Card title="Mein Leben fühlt sich an wie"><p className="big text-6xl"><Num value={yearFeels(s, month)} /></p><p className="text-sm text-soft">von 100</p><div ref={ref} className="mt-auto h-12" aria-hidden>{w > 0 && line.length > 1 && <svg width={w} height="48"><path d={`M${pts.join('L')}`} fill="none" stroke="var(--mid)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>}</div></Card>
            <Card title="Braucht gerade Liebe"><p className="font-serif text-4xl text-berry">{LABEL[low]}</p>
              <ul className="mt-2 grid gap-2.5">{CARE[low].map(t => { const g = today.find(x => x.title === t && x.care && x.cat === low); return <li key={t} className="flex items-center gap-2.5 text-[13px] font-medium"><Tick label={t} area={low} done={!!g?.done} onClick={() => { if (!g) { s.addGoal(t, { cat: low, care: true, done: true }); s.say('Das war für dich.') } else if (g.done) s.removeGoal(g.id); else tick(g) }} /><span className={g?.done ? 'text-faint line-through' : ''}>{t}</span></li> })}</ul>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
