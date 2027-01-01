import { Check, Pencil, Plus, Trash2 } from 'lucide-react'
import { useId, useState } from 'react'
import { COLOR, LABEL } from '../lib/categories'
import { DAYS, MONTHS, MONTH_START, monthDate, shortDate } from '../lib/dates'
import { useSize } from '../lib/hooks'
import { contributions, forecast, num, paceOf, percentOf, progressAt, progressText, withUnit } from '../lib/select'
import type { BigGoal } from '../lib/types'
import { useApp } from '../store'
import { GoalRow } from '../components/GoalList'
import { NewGoalModal } from '../components/NewGoalModal'
import { Card, DateField, PageHeader, Ring, Slider } from '../components/ui'

function Path({ goal }: { goal: BigGoal }) {
  const { toggleMilestone, updateBigGoal, say } = useApp()
  const [ref, { w }] = useSize<HTMLDivElement>(), id = useId()
  const list = goal.milestones, done = list.filter(m => m.doneDay !== null).length, next = list.findIndex(m => m.doneDay === null)
  const H = 150, pad = Math.min(70, w * .11)
  const wave = [.66, .6, .3, .54, .44]
  const pts = list.map((_, i) => [pad + (i / Math.max(1, list.length - 1)) * (w - pad * 2), 18 + wave[i % 5] * 88])
  const path = pts.reduce((d, [x, y], i) => { if (!i) return `M${x},${y}`; const [a, b] = pts[i - 1], k = (x - a) * .42; return `${d}C${a + k},${b - 34} ${x - k},${y + (i % 2 ? 6 : 26)} ${x},${y}` }, '')
  return (
    <Card title={`Der Weg dahin, Schritt ${Math.min(list.length, done + 1)} von ${list.length}`} aside={[goal.due && `bis ${monthDate(goal.due)}`, goal.deadline].filter(Boolean).join(' · ')}>
      <div ref={ref} className="relative" style={{ height: H }}>
        {w > 0 && <>
          <svg width={w} height={H} className="absolute inset-0" aria-hidden><defs><linearGradient id={id}><stop stopColor="var(--color-rose)" /><stop offset=".5" stopColor="var(--mid)" /><stop offset="1" stopColor="var(--end)" /></linearGradient></defs><path key={goal.id} d={path} pathLength={1} className="draw" fill="none" stroke={`url(#${id})`} strokeWidth="4" strokeLinecap="round" /></svg>
          {list.map((m, i) => { const ok = m.doneDay !== null; return (
            <div key={m.id} className="absolute w-24 -translate-x-1/2 text-center sm:w-32" style={{ left: pts[i][0], top: pts[i][1] - 16, maxWidth: w / list.length + 12 }}>
              <button role="checkbox" aria-checked={ok} aria-label={m.title} onClick={() => { toggleMilestone(goal.id, m.id); if (!ok) say(`${m.title}: geschafft!`) }}
                className={`mx-auto grid size-8 place-items-center rounded-full border-2 text-xs font-bold shadow-md transition hover:scale-110 ${ok ? 'border-transparent text-white' : 'bg-white'} ${i === next ? 'ring-4 ring-rose/20' : ''}`} style={{ background: ok ? COLOR[goal.cat] : undefined, borderColor: ok ? undefined : i <= next ? 'var(--color-rose)' : 'var(--pale2)' }}>{ok ? <Check size={16} strokeWidth={3} className="pop" /> : i + 1}</button>
              <input aria-label={`Name von Schritt ${i + 1}`} value={m.title} onChange={e => updateBigGoal(goal.id, { milestones: list.map(x => (x.id === m.id ? { ...x, title: e.target.value } : x)) })} className="mt-1 w-full truncate rounded bg-transparent text-center text-xs font-semibold outline-none focus:bg-white" />
              <p className="text-[11px] text-soft">{ok ? shortDate(m.doneDay!) : i === next ? 'als Nächstes' : m.due ? shortDate(m.due) : ''}</p>
            </div>) })}
        </>}
      </div>
    </Card>
  )
}

function Curve({ goal }: { goal: BigGoal }) {
  const s = useApp(), { day } = s
  const [ref, { w, h }] = useSize<HTMLDivElement>(), id = useId()
  const [hover, setHover] = useState<number | null>(null)
  const list = contributions(goal, s).filter(c => c.day <= day), f = forecast(goal, s, day), now = progressAt(goal, s, day)
  const endDay = Math.min(DAYS, f.day), perDay = (paceOf(goal, s, day) * goal.pace.perUnit) / 7, endValue = f.reached ? now : Math.min(goal.target, now + (endDay - day) * perDay)
  const L = 38, R = 14, T = 14, B = 22, x = (d: number) => L + ((d - 1) / (DAYS - 1)) * (w - L - R), y = (v: number) => h - B - (v / goal.target) * (h - T - B)
  const at = (d: number) => (d <= day ? progressAt(goal, s, d) : d <= endDay ? Math.min(goal.target, now + (d - day) * perDay) : null)
  let sum = 0
  const pts = [[x(1), y(0)], ...list.map(c => [x(c.day), y(Math.min(goal.target, (sum += c.amount)))]), [x(day), y(now)]]
  const ticks = [0, .25, .5, .75, 1].map(k => k * goal.target)
  const hv = hover === null ? null : at(hover)
  const fmt = (v: number) => withUnit(Math.round(v * 10) / 10, goal.unit)
  const add = goal.kind !== 'sum' ? null : goal.unit === 'Euro' ? 5 : 1
  return (
    <Card title={`${goal.unit}, die zusammenkommen`} className="min-h-72" aside={
      <span className="flex flex-wrap items-center justify-end gap-x-3 gap-y-1"><span><i className="mr-1 inline-block size-2 rounded-full bg-rose" />geschafft</span><span><i className="mr-1 inline-block size-2 rounded-full bg-sky" />wenn ich dranbleibe</span>
        {add && <button className="btn-soft flex items-center gap-1 !px-2.5 !py-1 text-ink" onClick={() => { s.logProgress(goal.id, add); s.say(progressText(goal, Math.min(goal.target, now + add))) }}><Plus size={12} />{withUnit(add, goal.unit)}</button>}</span>
    }>
      <div ref={ref} className="relative min-h-44 flex-1">
        {w > 0 && h > 0 && <svg width={w} height={h} className="absolute inset-0 touch-pan-y" role="img" aria-label={`${progressText(goal, now)}. ${f.reached ? 'Erreicht.' : `In diesem Tempo: ${f.month}.`}`}
          onPointerMove={e => { const r = e.currentTarget.getBoundingClientRect(); setHover(Math.min(DAYS, Math.max(1, Math.round(((e.clientX - r.left - L) / (w - L - R)) * (DAYS - 1)) + 1))) }} onPointerLeave={() => setHover(null)}>
          <defs>{[['a', 'var(--color-rose)'], ['b', 'var(--end)']].map(([k, c]) => <linearGradient key={k} id={id + k} x2="0" y2="1"><stop stopColor={c} stopOpacity=".38" /><stop offset="1" stopColor={c} stopOpacity=".03" /></linearGradient>)}</defs>
          {ticks.map(t => <g key={t}><path d={`M${L} ${y(t)}H${w - R}`} stroke="var(--color-track)" /><text x={L - 7} y={y(t) + 3.5} textAnchor="end" fontSize="10.5" fill="var(--color-soft)">{num(t)}</text></g>)}
          {MONTHS.map((m, i) => <text key={m} x={x(MONTH_START[i] + 14)} y={h - 5} textAnchor="middle" fontSize="10.5" fill="var(--color-soft)">{w < 420 ? m[0] : m.slice(0, 3)}</text>)}
          <path d={`M${pts.join('L')}L${x(day)},${y(0)}Z`} fill={`url(#${id}a)`} /><path d={`M${pts.join('L')}`} fill="none" stroke="var(--color-rose)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
          {!f.reached && <><path d={`M${x(day)},${y(now)}L${x(endDay)},${y(endValue)}V${y(0)}H${x(day)}Z`} fill={`url(#${id}b)`} /><path d={`M${x(day)},${y(now)}L${x(endDay)},${y(endValue)}`} stroke="var(--end)" strokeWidth="2.5" strokeDasharray="1 6" strokeLinecap="round" /><circle cx={x(endDay)} cy={y(endValue)} r="6" fill="#fff" stroke="var(--end)" strokeWidth="3" /></>}
          {hover !== null && hv !== null && <><path d={`M${x(hover)} ${T}V${h - B}`} stroke="#6f5a6566" /><circle cx={x(hover)} cy={y(hv)} r="4.5" fill={hover <= day ? 'var(--color-rose)' : 'var(--end)'} stroke="#fff" strokeWidth="2" /></>}
        </svg>}
        {hover !== null && hv !== null && <p className="pointer-events-none absolute -translate-x-1/2 rounded-xl bg-ink px-2.5 py-1 text-xs font-medium whitespace-nowrap text-white" style={{ left: Math.min(w - 60, Math.max(60, x(hover))), top: Math.max(0, y(hv) - 36) }}>{shortDate(hover)}: {fmt(hv)}</p>}
      </div>
    </Card>
  )
}

export function Goals() {
  const s = useApp(), { day, bigGoals, goalId, openGoal } = s
  const [adding, setAdding] = useState(false), [editing, setEditing] = useState(false), [text, setText] = useState(''), [sure, setSure] = useState<string | null>(null)
  const goal = bigGoals.find(g => g.id === goalId) ?? bigGoals[0]
  const list = bigGoals
  if (!goal) return <><PageHeader over="Meine großen Ziele, in kleine Schritte geteilt" lead="Meine" accent={LABEL.projects} /><button className="btn-pink" onClick={() => setAdding(true)}>Das erste anlegen</button>{adding && <NewGoalModal onClose={() => setAdding(false)} />}</>
  const f = forecast(goal, s, day), pace = f.reached ? goal.pace.value : Math.ceil(paceOf(goal, s, day) * 2) / 2
  /** A pace of your own replaces the date: one always follows from the other. */
  const setPace = (value: number) => s.updateBigGoal(goal.id, { due: undefined, pace: { ...goal.pace, value, max: Math.max(goal.pace.max, Math.ceil(value)) } })
  const linked = s.goals.filter(g => g.goalId === goal.id).sort((a, b) => +b.done - +a.done || (a.day ?? 999) - (b.day ?? 999))
  return (
    <div className="flex flex-col lg:h-full lg:min-h-[700px]">
      <PageHeader over={`${LABEL.projects}: ${list.length} ${list.length === 1 ? 'großes Ziel' : 'große Ziele'}, in kleine Schritte geteilt`} lead={goal.lead} accent={goal.accent}>
        <div className="flex gap-2">
          <button className="chip hover:text-berry" onClick={() => { if (sure !== goal.id) return setSure(goal.id); s.removeBigGoal(goal.id); setSure(null) }} onBlur={() => setSure(null)}><Trash2 size={13} />{sure === goal.id ? 'Wirklich löschen?' : 'Löschen'}</button>
          <button className="chip" onClick={() => setEditing(true)}><Pencil size={13} />Anpassen</button>
          <button className="chip" onClick={() => setAdding(true)}><Plus size={14} />Neues großes Ziel</button>
        </div>
      </PageHeader>
      <div className="grid flex-1 gap-3 lg:min-h-0 lg:grid-cols-[15rem_1fr]">
        <div className="flex min-h-0 flex-col gap-3">
          <div className="grid max-h-[23rem] shrink-0 grid-cols-2 gap-2 overflow-y-auto p-0.5 lg:max-h-[46%] lg:grid-cols-1">
            {list.map(g => (
              <button key={g.id} aria-current={g.id === goal.id} onClick={() => openGoal(g.id)} className={`card !flex-row items-center gap-3 !rounded-2xl !p-3 text-left transition ${g.id === goal.id ? '!bg-none !bg-white ring-2 ring-rose/50 ring-inset' : 'hover:bg-white/80'}`}>
                <Ring value={percentOf(g, s, day)} size={36} stroke={6} color={COLOR[g.cat]} /><span className="min-w-0"><span className="block truncate text-[13px] font-semibold">{g.dream}</span><span className="block truncate text-[11px] text-soft">{progressText(g, progressAt(g, s, day))}</span></span>
              </button>
            ))}
          </div>
          <Card title="Kleine Schritte" aside="für dieses Ziel" className="min-h-60 flex-1">
            <ul className="-mx-1 min-h-0 flex-1 overflow-y-auto px-1">{linked.map(g => <GoalRow key={g.id} goal={g} trailing={<span className="shrink-0 text-right text-xs text-soft tabular-nums">{g.amount ? (goal.unit === 'Stunden' ? `${num(g.amount)} h` : goal.unit === 'Euro' ? `${num(g.amount)} €` : '') : ''}</span>} />)}</ul>
            <form className="mt-2" onSubmit={e => {
              e.preventDefault(); if (!text.trim()) return
              const hit = goal.kind === 'sum' ? text.match(goal.unit === 'Euro' ? /(\d+(?:[.,]\d+)?)\s*(?:€|euro)/i : /(\d+(?:[.,]\d+)?)\s*(?:h|std|stunden?)(?![a-zäöü])/i) : null
              s.addGoal(text.trim(), { cat: goal.cat, goalId: goal.id, day: null, floating: true, amount: hit ? +hit[1].replace(',', '.') : goal.unit === 'Stunden' ? 1 : undefined }); setText('')
            }}><input className="field" value={text} onChange={e => setText(e.target.value)} aria-label="Kleinen Schritt für dieses Ziel hinzufügen" placeholder={goal.unit === 'Euro' ? 'Nichts bestellt, 10 €' : goal.unit === 'Stunden' ? 'Ein ruhiger Anfang, 1 h' : 'Noch ein kleiner Schritt…'} /></form>
          </Card>
        </div>
        <div className="flex min-h-0 flex-col gap-3">
          <Path goal={goal} />
          <div className="grid flex-1 gap-3 md:grid-cols-[1.7fr_1fr]">
            <Curve goal={goal} />
            <div className="flex flex-col gap-3">
              <Card title={goal.unit === 'Euro' ? 'Wie viel lege ich zurück?' : goal.kind === 'habit' ? 'Wie oft schaffe ich das?' : 'Wie viel Zeit gebe ich dem?'}>
                <p className="my-1 flex items-baseline gap-2"><input type="number" min={goal.pace.min} step="any" aria-label={`${goal.pace.label}, als Zahl`} className="num big w-28 rounded-xl bg-white/55 px-2 text-4xl outline-none focus:bg-white focus:ring-2 focus:ring-rose/40" value={pace || ''} onChange={e => { const v = +e.target.value; if (v > 0) setPace(v) }} /><span className="text-sm">{pace === 1 ? goal.pace.label.replace(/^Stunden/, 'Stunde').replace(/^Seiten/, 'Seite') : goal.pace.label}</span></p>
                <Slider label={goal.pace.label} value={Math.min(goal.pace.max, pace)} min={goal.pace.min} max={goal.pace.max} step={goal.pace.step} onChange={setPace} />
                <p className="flex justify-between text-xs text-soft"><span>{goal.pace.min}</span><span>{goal.pace.max}</span></p>
              </Card>
              <Card className="flex-1 justify-center">
                <p className="text-sm font-medium">{f.reached ? 'Geschafft' : goal.finishLabel}</p>
                <p className="font-serif text-[2.6rem] leading-tight text-berry">{f.reached ? 'Fertig!' : f.month}</p>
                <p className="text-sm text-soft">{f.reached ? 'Schritt für Schritt ist es passiert.' : `in ${f.weeks} ${f.weeks === 1 ? 'Woche' : 'Wochen'}${f.day <= DAYS ? `, etwa am ${shortDate(f.day)}` : ''}`}</p>
                {!f.reached && <p className="mt-3 flex items-baseline gap-2"><span className="big text-2xl">{f.day - day}</span><span className="text-xs text-soft">Tage noch</span></p>}
                {!f.reached && <div className="mt-3 text-xs text-soft">{goal.due ? goal.due > day ? 'Mein Termin' : 'Der Termin ist vorbei. Neuer Termin?' : 'Lieber bis zu einem festen Tag?'}<div className="mt-1"><DateField label="Fertig bis" value={goal.due} min={day + 1} className="field !py-1.5 text-ink" onChange={due => s.updateBigGoal(goal.id, { due: due ?? undefined })} /></div></div>}
              </Card>
            </div>
          </div>
        </div>
      </div>
      {adding && <NewGoalModal onClose={() => setAdding(false)} />}
      {editing && <NewGoalModal key={goal.id} goal={goal} onClose={() => setEditing(false)} />}
    </div>
  )
}
