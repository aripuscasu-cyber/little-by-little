import { useState } from 'react'
import { areas, COLOR, LABEL } from '../lib/categories'
import { MONTHS, MONTH_LENGTH, MONTH_START, longDate, monthOf, weekday } from '../lib/dates'
import { countByCategory, doneBy, goalsOn, yearPercent, yearSpan } from '../lib/select'
import type { LittleGoal } from '../lib/types'
import { useApp } from '../store'
import { CategoryChips } from '../components/CategoryChips'
import { GoalRow } from '../components/GoalList'
import { Bar, Card, Modal, Num, PageHeader } from '../components/ui'

function Month({ m, byDay, onPick }: { m: number; byDay: Map<number, LittleGoal[]>; onPick: (d: number) => void }) {
  const { day: today, filter, start: begin } = useApp()
  const start = MONTH_START[m], days = Array.from({ length: MONTH_LENGTH[m] }, (_, i) => start + i)
  const count = days.filter(d => d <= today && byDay.get(d)?.some(g => g.done && (!filter || g.cat === filter))).length
  return (
    <section className="card !rounded-2xl !p-3" aria-label={MONTHS[m]}>
      <h2 className="mb-1 flex justify-between text-[13px] font-semibold">{MONTHS[m]}{count > 0 && <span className="text-[11px] tabular-nums text-berry">{count}</span>}</h2>
      <div className="grid flex-1 grid-cols-7 content-start justify-items-center gap-y-px text-[10px] tabular-nums">
        {'MDMDFSS'.split('').map((d, i) => <span key={i} className="text-soft">{d}</span>)}
        {days.map((d, i) => {
          const all = byDay.get(d) ?? [], done = d <= today ? all.filter(g => g.done) : []
          const g = filter ? done.find(x => x.cat === filter) : done[0], strong = !!g && !!filter
          const planned = !g && all.some(x => !x.done && (!filter || x.cat === filter))
          return (
            <button key={d} onClick={() => onPick(d)} aria-label={`${longDate(d)}, ${done.length} geschafft`} data-tip={`${longDate(d)}${done.length ? `\n${done.slice(0, 3).map(x => x.title).join(', ')}${done.length > 3 ? '…' : ''}` : planned ? '\netwas geplant' : ''}`}
              className={`grid aspect-square w-full max-w-6 place-items-center rounded-full transition hover:scale-125 ${d === today ? 'font-bold ring-2 ring-berry' : ''} ${planned && d !== today ? 'ring-1 ring-[var(--dot)]' : ''} ${d > today ? 'text-faint' : ''}`}
              style={{ gridColumnStart: i ? undefined : weekday(start) + 1, background: g ? (strong ? `color-mix(in oklab, ${COLOR[g.cat]}, #3d2a35 12%)` : `${COLOR[g.cat]}4a`) : undefined, color: strong ? '#fff' : undefined, fontWeight: strong ? 700 : undefined, opacity: d < begin && !g ? .35 : filter && !g && d <= today ? .55 : 1 }}>{i + 1}</button>
          )
        })}
      </div>
    </section>
  )
}

export function Year() {
  const s = useApp(), { goals, day } = s
  const [picked, setPicked] = useState<number | null>(null)
  const done = doneBy(goals, day), counts = countByCategory(done), top = Math.max(1, ...Object.values(counts)), month = monthOf(day)
  const byDay = new Map<number, LittleGoal[]>()
  for (const g of goals) if (g.day) byDay.set(g.day, [...(byDay.get(g.day) ?? []), g])
  const coming = Array.from({ length: 12 - month }, (_, i) => MONTHS[month + i]).map((name, i) => ({ name, days: i ? MONTH_LENGTH[month + i] : MONTH_START[month] + MONTH_LENGTH[month] - 1 - day }))
  return (
    <div className="flex flex-col lg:h-full lg:min-h-[640px]">
      <PageHeader over="Jeden Tag ein kleines Ziel" lead="Mein ganzes" accent="Jahr"><CategoryChips counts={counts} /></PageHeader>
      <div className="grid flex-1 gap-3 lg:min-h-0 lg:grid-cols-[1fr_15rem]">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">{MONTHS.map((n, m) => <Month key={n} m={m} byDay={byDay} onPick={setPicked} />)}</div>
        <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
          <Card title="Geschafft" aside={`Tag ${Math.max(0, day - s.start + 1)}`}><p className="big text-5xl"><Num value={done.length} /></p><p className="mt-1 mb-3 text-xs text-soft">von {yearSpan(s.start)} kleinen Zielen</p><Bar value={yearPercent(done.length, s.start)} className="!h-2.5" /></Card>
          <Card title="Wohin sie gingen">
            <ul className="grid flex-1 content-evenly gap-1">{areas().map(c => <li key={c} className="grid grid-cols-[4.2rem_1fr_1.5rem] items-center gap-2 text-xs font-medium"><span className="truncate">{LABEL[c]}</span><Bar value={(counts[c] / top) * 100} color={COLOR[c]} /><span className="text-right tabular-nums text-soft">{counts[c]}</span></li>)}</ul>
          </Card>
          <Card title="Was noch kommt">
            <p className="big text-4xl"><Num value={Math.max(0, yearSpan(s.start) - done.length)} /></p><p className="mt-1 text-xs text-soft">kleine Ziele, eins pro Tag</p>
            <div className="mt-3 flex min-h-12 flex-1 items-end gap-1.5">{coming.map((c, i) => <i key={c.name} tabIndex={0} data-tip={`${c.name}: noch ${c.days} ${c.days === 1 ? 'Tag' : 'Tage'}`} className="flex-1 rounded-md" style={{ height: `${Math.max(6, (c.days / 31) * 100)}%`, background: i ? 'var(--pale)' : COLOR.study }} />)}</div>
          </Card>
        </div>
      </div>
      {picked !== null && (
        <Modal title={longDate(picked)} onClose={() => setPicked(null)}>
          {goalsOn(goals, picked).length ? <ul>{goalsOn(goals, picked).map(g => <GoalRow key={g.id} goal={g} />)}</ul> : <p className="text-sm text-soft">{picked > day ? 'Noch nichts geplant.' : 'Ein ruhiger Tag. Auch die zählen.'}</p>}
          <form className="mt-3 flex gap-2" onSubmit={e => { e.preventDefault(); const f = e.currentTarget, t = String(new FormData(f).get('t')).trim(); if (t) s.addGoal(t, { day: picked }); f.reset() }}><input name="t" className="field !bg-white" placeholder="Kleines Ziel…" aria-label="Kleines Ziel für diesen Tag" /><button className="btn-pink !px-4">Dazu</button></form>
          <button className="btn-soft mt-3 w-full !py-2.5" onClick={() => { s.setDay(picked); s.go('today') }}>Diesen Tag öffnen</button>
        </Modal>
      )}
    </div>
  )
}
