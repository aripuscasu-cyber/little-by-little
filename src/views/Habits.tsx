import { Check, Pencil, Plus } from 'lucide-react'
import { useLayoutEffect, useRef, useState } from 'react'
import { COLOR } from '../lib/categories'
import { DAYS, MONTHS, WEEKDAYS, dateOf, monthDate, monthOf, shortDate } from '../lib/dates'
import { longestRun, pearlsInMonth, timesThisWeek, weekdayRates } from '../lib/select'
import type { Habit } from '../lib/types'
import { useApp } from '../store'
import { HabitModal } from '../components/HabitModal'
import { ICONS } from '../components/icons'
import { Bar, Card, Num, PageHeader, Pearl, Ring } from '../components/ui'

export function Habits() {
  const { habits, day, toggleHabit, say } = useApp()
  const [edit, setEdit] = useState<Habit | 'new' | null>(null)
  const scroller = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => { const box = scroller.current, cell = box?.querySelector<HTMLElement>('[data-today]'); if (box && cell) box.scrollLeft = cell.offsetLeft - box.clientWidth * .6 }, [day]) // today first on small screens
  const days = Array.from({ length: 28 }, (_, i) => Math.max(1, day - 27) + i), passed = days.filter(d => d <= day)
  const today = habits.filter(h => h.days.includes(day)).length, month = monthOf(day)
  const rows = habits.map(h => ({ h, run: longestRun(h, day) })).sort((a, b) => b.run - a.run).slice(0, 3)
  const rates = weekdayRates(habits, day), best = rates.indexOf(Math.max(...rates)), pearls = pearlsInMonth(habits, month, day)
  const rate = (ds: number[]) => Math.round((passed.filter(d => ds.includes(d)).length / passed.length) * 100)
  const shown = pearls.slice(-90), n = Math.max(shown.length, 2)
  return (
    <div className="flex flex-col lg:h-full lg:min-h-[640px]">
      <PageHeader over="Jedes Mal eine Perle" lead="Kleine Gewohnheiten," accent="jeden Tag"><button className="chip" onClick={() => setEdit('new')}><Plus size={14} />Neue Gewohnheit</button></PageHeader>
      <div className="grid flex-1 gap-3 lg:min-h-0 lg:grid-cols-[1fr_15rem] lg:grid-rows-[1fr_auto]">
        <Card title={day >= 28 ? 'Die letzten vier Wochen' : 'Die ersten vier Wochen'} aside={`${monthDate(days[0])} bis ${monthDate(Math.min(DAYS, days[27]))}`}>
          <div ref={scroller} className="min-h-0 flex-1 overflow-auto">
            <table className="h-full w-full min-w-[46rem] border-collapse text-[13px]">
              <thead><tr><td />{days.map(d => <th key={d} scope="col" data-today={d === day || undefined} className={`w-[2.6%] rounded-t-full text-[10px] font-medium tabular-nums ${d === day ? 'bg-rose/20 font-bold' : 'text-soft'}`}>{dateOf(d)}</th>)}<th scope="col" className="w-11 text-right text-[10px] font-medium text-soft">dabei</th></tr></thead>
              <tbody>{!habits.length && <tr><td colSpan={30} className="py-10 text-center"><button className="btn-pink" onClick={() => setEdit('new')}>Meine erste Gewohnheit</button></td></tr>}{habits.map((h, row) => { const Icon = ICONS[h.icon] ?? ICONS.star; return (
                <tr key={h.id} className="group">
                  <th scope="row" className="sticky left-0 z-10 w-32 rounded-r-xl bg-(--paper) py-1 pr-3 sm:static sm:w-auto sm:bg-transparent text-left font-medium"><span className="flex items-center gap-2.5"><span className="grid size-7 shrink-0 place-items-center rounded-lg" style={{ background: `${COLOR[h.cat]}26`, color: COLOR[h.cat] }}><Icon size={14} /></span><span className="leading-tight">{h.title}{h.week && <span className="block text-[11px] font-normal text-soft">{h.week[0] === h.week[1] ? h.week[0] : h.week.join(' bis ')}× pro Woche</span>}</span>
                    <button aria-label={`Ändern: ${h.title}`} data-tip="Ändern" onClick={() => setEdit(h)} className="ml-auto rounded-full p-1 text-faint hover:bg-white hover:text-ink"><Pencil size={12} /></button></span></th>
                  {days.map(d => { const on = h.days.includes(d); return (
                    <td key={d} className={`p-0 text-center ${d === day ? `bg-rose/20 ${row === habits.length - 1 ? 'rounded-b-full' : ''}` : ''}`}>
                      <button disabled={d > day} aria-pressed={on} aria-label={`${h.title}, ${shortDate(d)}`} data-tip={`${shortDate(d)}: ${on ? 'geschafft' : d > day ? 'kommt noch' : 'diesmal nicht'}`} onClick={() => { toggleHabit(h.id, d); if (!on && d === day) say('Eine Perle mehr.') }} className="group/c grid size-full min-h-7 place-items-center">
                        {on ? <span className={`grid ${d === day ? 'pop' : ''}`}><Pearl area={h.cat} size={16} /></span> : <i className={`rounded-full transition-all group-enabled/c:group-hover/c:size-3.5 group-enabled/c:group-hover/c:bg-white ${d === day ? 'size-3.5 border-[1.5px] border-rose/60 bg-white' : 'size-1 bg-[var(--dot)80]'}`} />}
                      </button>
                    </td>) })}
                  <td className="pl-2 text-right text-xs font-semibold tabular-nums">{h.week ? `${timesThisWeek(h, day)}/${h.week[0]}` : `${rate(h.days)} %`}</td>
                </tr>) })}</tbody>
            </table>
          </div>
        </Card>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
          <Card title="Heute" aside={`${today} von ${habits.length}`}>
            <div className="grid flex-1 place-items-center gap-2 py-1"><Ring value={habits.length ? (today / habits.length) * 100 : 0} size={136}><p className="big text-3xl"><Num value={habits.length ? (today / habits.length) * 100 : 0} suffix=" %" /></p></Ring><p className="flex items-center gap-1 text-xs text-soft">{today === habits.length && today ? <><Check size={13} />Wirklich alle.</> : 'Auch eine einzige zählt.'}</p></div>
          </Card>
          <Card title="Längste Serien"><ul className="grid flex-1 content-evenly gap-2">{rows.map(({ h, run }) => <li key={h.id} className="text-xs font-medium"><span className="mb-1 flex justify-between"><span>{h.short}</span><span className="text-soft">{run} {run === 1 ? 'Tag' : 'Tage'}</span></span><Bar value={(run / Math.max(1, rows[0].run)) * 100} color={COLOR[h.cat]} /></li>)}</ul></Card>
        </div>
        <div className="grid gap-3 md:grid-cols-2 lg:col-span-2">
          <Card title="Welche Tage fallen mir leicht?" aside="tägliche Gewohnheiten, vier Wochen">
            <div className="flex h-28 gap-2.5">{rates.map((r, i) => <div key={i} tabIndex={0} data-tip={`${WEEKDAYS[i]}: ${Math.round(r * 100)} % geschafft`} className="flex flex-1 flex-col items-center justify-end gap-1.5"><i className="w-full max-w-14 rounded-lg transition-[height] duration-700" style={{ height: `${Math.max(3, r * 100)}%`, background: i === best && r > 0 ? COLOR.study : 'var(--pale)' }} /><span className="text-[11px] text-soft">{WEEKDAYS[i].slice(0, 2)}</span></div>)}</div>
          </Card>
          <Card title="Perlen in diesem Monat">
            <div className="flex flex-1 items-center gap-6">
              <div className="shrink-0"><p className="big text-5xl"><Num value={pearls.length} /></p><p className="mt-1 text-xs text-soft">auf meiner Kette im {MONTHS[month]}</p></div>
              <div className="relative h-24 flex-1" role="img" aria-label={`${pearls.length} Perlen auf einer Kette`}>
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full"><path d="M0 8Q50 160 100 8" fill="none" stroke="var(--dot)" strokeWidth="1" vectorEffect="non-scaling-stroke" /></svg>
                {shown.map((p, i) => { const t = i / (n - 1), size = n > 55 ? 9 : 13; return <span key={`${p.day}${p.title}`} data-tip={`${p.title}, ${shortDate(p.day)}`} className="absolute -translate-1/2 leading-none" style={{ left: `${2 * t * (1 - t) * 50 + t * t * 100}%`, top: `${(1 - t) ** 2 * 8 + 2 * t * (1 - t) * 160 + t * t * 8}%` }}><Pearl area={p.cat} size={size} /></span> })}
              </div>
            </div>
          </Card>
        </div>
      </div>
      {edit && <HabitModal habit={edit === 'new' ? undefined : edit} onClose={() => setEdit(null)} />}
    </div>
  )
}
