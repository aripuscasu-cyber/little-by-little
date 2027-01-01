import { CATEGORIES, COLOR, LABEL, areas } from '../lib/categories'
import { dateOf, greeting, longDate, monthOf, weekday } from '../lib/dates'
import { doneBy, num, percentOf, progressAt, progressText, yearPercent, yearSpan } from '../lib/select'
import { useApp } from '../store'
import { CategoryChips } from '../components/CategoryChips'
import { DreamArt } from '../components/DreamArt'
import { TodayGoals } from '../components/GoalList'
import { openSettings } from '../components/SettingsModal'
import { HabitsToday } from '../components/HabitsToday'
import { StreakCard } from '../components/StreakCard'
import { Bar, Card, Num, PageHeader } from '../components/ui'

/** 365 dots in five circles; every ticked goal colours the next one. */
function YearDots() {
  const { goals, day, filter, start } = useApp(), DAYS = yearSpan(start)
  const done = doneBy(goals, day).sort((a, b) => a.day! - b.day!)
  const per = DAYS / 5
  return (
    <div className="relative mx-auto grid aspect-square w-full max-w-64 flex-1 place-items-center">
      <svg viewBox="0 0 240 240" className="absolute inset-0 size-full" aria-hidden>
        {Array.from({ length: DAYS }, (_, i) => {
          const ring = Math.floor(i / per), a = ((i % per) / per) * Math.PI * 2 - Math.PI / 2, r = 114 - ring * 8.4, g = done[i]
          return <circle key={i} cx={120 + Math.cos(a) * r} cy={120 + Math.sin(a) * r} r={g ? 3.3 - ring * .2 : 1.9} fill={g ? COLOR[g.cat] : 'var(--dot)'} opacity={g ? (filter && filter !== g.cat ? .18 : 1) : .32} className="transition-all duration-500" />
        })}
      </svg>
      <div className="relative text-center"><p className="big text-5xl"><Num value={yearPercent(done.length, start)} suffix=" %" /></p><p className="mt-1 text-xs text-soft">{done.length} von {DAYS}</p></div>
    </div>
  )
}

function WeekStacks() {
  const { goals, day, filter, setDay, go } = useApp()
  // The last ten weeks; early in the year the first ten, filling up one by one.
  const monday = day - weekday(day), first = Math.max(1 - weekday(1), monday - 63)
  const weeks = Array.from({ length: 10 }, (_, i) => first + i * 7).map(start => ({
    start, done: doneBy(goals, day).filter(g => g.day! >= start && g.day! < start + 7).sort((a, b) => CATEGORIES.indexOf(a.cat) - CATEGORIES.indexOf(b.cat)),
  }))
  const past = weeks.filter(w => w.start < monday), avg = past.length ? Math.round(past.reduce((s, w) => s + w.done.length, 0) / past.length) : 0
  const max = Math.max(8, ...weeks.map(w => w.done.length))
  return (
    <Card title="Kleine Ziele pro Woche" aside={avg ? `im Schnitt ${avg} pro Woche` : ''}>
      <div className="flex min-h-36 flex-1 items-stretch gap-2">
        {weeks.map(w => {
          const empty = w.start > day, now = w.start === monday, from = Math.max(1, w.start), label = now ? 'jetzt' : `${dateOf(from)}.${monthOf(from) + 1}.`
          return (
            <button key={w.start} disabled={empty} onClick={() => { setDay(Math.max(1, w.start)); go('today') }} className="flex min-w-0 flex-1 flex-col items-center gap-2 rounded-xl pt-1 hover:bg-white/60"
              data-tip={empty ? undefined : `${now ? 'Diese Woche' : `Woche ab ${label}`}: ${w.done.length} geschafft`}>
              <span className="flex w-full flex-1 flex-col-reverse items-center gap-[2px]">
                {w.done.map(g => <i key={g.id} className="w-full max-w-8 rounded-full transition-opacity" style={{ height: `calc((100% - ${max * 2}px) / ${max})`, background: COLOR[g.cat], opacity: filter && filter !== g.cat ? .15 : 1 }} />)}
              </span>
              <span className="truncate text-[10px] text-soft">{label}</span>
            </button>
          )
        })}
      </div>
    </Card>
  )
}

export function Home() {
  const s = useApp(), { day, name, openGoal, go } = s
  const hello = greeting(new Date().getHours(), s.hello)
  const trip = s.bigGoals.find(g => s.trips.some(t => t.goalId === g.id)) ?? s.bigGoals.find(g => g.unit === 'Euro')
  return (
    <div className="flex flex-col lg:h-full lg:min-h-[660px]">
      <PageHeader over={longDate(day)} lead={hello} accent={name} onEdit={() => openSettings('ich')}><CategoryChips /></PageHeader>
      <div className="grid flex-1 gap-3 md:grid-cols-2 lg:min-h-0 lg:grid-cols-[1.05fr_1.1fr_1fr] lg:grid-rows-[1.35fr_1fr]">
        <Card title="Mein Jahr bisher" aside="Jeder Haken füllt es">
          <YearDots />
          <div className="mt-2 flex flex-wrap justify-center gap-x-3 gap-y-1 text-[11px] font-medium">{areas().map(c => <span key={c} className="flex items-center gap-1"><i className="size-2 rounded-full" style={{ background: COLOR[c] }} />{LABEL[c]}</span>)}</div>
        </Card>
        <TodayGoals />
        <div className="grid gap-3 md:col-span-2 md:grid-cols-2 lg:col-span-1 lg:grid-cols-1">
          <StreakCard className="justify-between" />
          {trip && <button className="card text-left transition hover:-translate-y-0.5" onClick={() => openGoal(trip.id)}>
            <span className="flex items-baseline justify-between"><span className="text-sm font-semibold">{trip.dream}</span><span className="text-xs text-soft">von {num(trip.target)} €</span></span>
            <span className="my-auto flex items-center justify-between gap-3 py-2"><span className="big text-4xl"><Num value={progressAt(trip, s, day)} suffix=" €" /></span><DreamArt name={trip.art} image={trip.image} className="h-14 w-20" /></span>
            <Bar value={percentOf(trip, s, day)} color="linear-gradient(90deg,var(--end),var(--mid))" />
            <span className="mt-2 text-center text-xs text-soft">jeder kleine Betrag zählt</span>
          </button>}
        </div>
        <div className="grid gap-3 md:col-span-2 lg:col-span-3 lg:grid-cols-[1fr_1.45fr_1fr]">
          <HabitsToday />
          <Card title="Meine großen Ziele" aside={<button className="hover:text-ink" onClick={() => go('goals')}>alle {s.bigGoals.length}</button>}>
            <div className="grid flex-1 gap-2 sm:grid-cols-2">
              {!s.bigGoals.length && <button className="btn-soft col-span-full m-auto !py-2.5" onClick={() => go('goals')}>Mein erstes großes Ziel</button>}
              {s.bigGoals.slice(0, 4).map(g => { const v = percentOf(g, s, day); return (
                <button key={g.id} onClick={() => openGoal(g.id)} className="flex flex-col justify-center rounded-2xl bg-white/55 px-4 py-2.5 text-left transition hover:bg-white">
                  <span className="flex justify-between gap-2 text-[13px] font-semibold"><span className="truncate">{g.dream}</span><span className="whitespace-nowrap tabular-nums">{v} %</span></span>
                  <span className="mt-0.5 mb-2 text-xs text-soft">{progressText(g, progressAt(g, s, day))}</span><Bar value={v} color={COLOR[g.cat]} />
                </button>) })}
            </div>
          </Card>
          <WeekStacks />
        </div>
      </div>
    </div>
  )
}
