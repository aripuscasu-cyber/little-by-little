import { BookOpen, Brain, CalendarDays, Flag, GraduationCap, Heart, House, Image, NotebookText, Plane, Scale, Sun, TrendingUp, type LucideIcon } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { DAYS, WEEKDAYS, weekday } from '../lib/dates'
import { doneBy, goalsOn, yearPercent } from '../lib/select'
import { LABEL } from '../lib/categories'
import type { Category, Data, View } from '../lib/types'
import { shows, useApp } from '../store'
import { Bar, Num, Pearl } from './ui'

/** Some pages are called what the area is called. */
const NAV: [View, string, LucideIcon, Category?][] = [
  ['home', 'Start', House], ['today', 'Heute', Sun], ['year', 'Mein Jahr', CalendarDays], ['goals', 'Projects', Flag, 'projects'], ['habits', 'Gewohnheiten', Heart], ['reading', 'Lesen', BookOpen],
  ['mind', 'Mind', Brain, 'mind'], ['career', 'Career', GraduationCap, 'career'], ['travel', 'Travel', Plane, 'travel'],
  ['balance', 'Balance', Scale], ['dreams', 'Träume', Image], ['adds', 'Alles zählt', TrendingUp], ['notes', 'Notizen', NotebookText],
]
const pages = (s: Data) => NAV.filter(([id]) => shows(s, id)).map(([id, label, Icon, area]) => [id, area ? LABEL[area] : label, Icon] as const)
const ACTIVE = 'bg-gradient-to-r from-[var(--btn)] to-[var(--mid)] font-semibold text-white shadow-md shadow-rose/35'

export function Sidebar() {
  const s = useApp(), { view, go, goals, day, start } = s
  const monday = day - weekday(day), left = DAYS - day
  return (
    <aside className="card hidden w-44 shrink-0 overflow-y-auto !p-3 lg:flex">
      <nav className="flex flex-col gap-0.5">
        {pages(s).map(([id, label, Icon]) => (
          <button key={id} aria-current={view === id ? 'page' : undefined} onClick={() => go(id)} className={`flex h-[clamp(27px,3.75vh,38px)] shrink-0 items-center gap-2.5 rounded-xl px-2.5 text-[13px] font-medium transition ${view === id ? ACTIVE : 'hover:bg-white/80'}`}>
            <Icon size={16} strokeWidth={1.9} className="shrink-0" /><span className="truncate">{label}</span>
          </button>
        ))}
      </nav>
      <div className="mt-auto px-2 pt-4">
        <p className="text-xs font-semibold">Diese Woche</p>
        <div className="mt-1.5 flex justify-between">
          {WEEKDAYS.map((name, i) => {
            const done = goalsOn(goals, monday + i).find(g => g.done)
            return <span key={name} className="grid justify-items-center gap-1 text-[10px] font-medium text-soft" data-tip={`${name}: ${done ? 'etwas geschafft' : 'noch nichts'}`}><Pearl size={13} area={done?.cat} empty={!done} />{name[0]}</span>
          })}
        </div>
        <button onClick={() => go('year')} className="mt-4 block w-full text-left">
          <span className="text-xs font-semibold">Mein Jahr</span>
          <span className="big block text-2xl"><Num value={yearPercent(doneBy(goals, day).length, start)} suffix=" %" /></span>
          <Bar value={yearPercent(doneBy(goals, day).length, start)} />
          <span className="mt-2 block text-[11px] leading-snug text-soft">{day < start ? <>Los geht’s in {start - day} {start - day === 1 ? 'Tag' : 'Tagen'}.</> : <>Noch {left} {left === 1 ? 'Tag' : 'Tage'}.</>}<br />{left > 60 ? 'Ganz viel Zeit.' : left ? 'Zeit für kleine Schritte.' : 'Was für ein Jahr.'}</span>
        </button>
      </div>
    </aside>
  )
}

export function MobileNav() {
  const s = useApp(), { view, go } = s, nav = useRef<HTMLElement>(null)
  useEffect(() => { nav.current?.querySelector('[aria-current]')?.scrollIntoView({ inline: 'center', block: 'nearest' }) }, [view])
  return (
    <nav ref={nav} className="fixed inset-x-3 bottom-3 z-30 flex gap-1 overflow-x-auto rounded-3xl bg-white/90 p-1.5 shadow-xl shadow-[#a8605c]/25 backdrop-blur lg:hidden">
      {pages(s).map(([id, label, Icon]) => (
        <button key={id} aria-current={view === id ? 'page' : undefined} onClick={() => go(id)} className={`grid min-w-16 shrink-0 justify-items-center gap-0.5 rounded-2xl px-2 py-1.5 text-[10px] font-medium ${view === id ? ACTIVE : ''}`}><Icon size={18} />{label}</button>
      ))}
    </nav>
  )
}
