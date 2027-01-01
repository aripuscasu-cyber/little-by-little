import { Bell, CalendarDays, ChevronLeft, ChevronRight, Columns2, Search, Settings } from 'lucide-react'
import { useEffect, useState } from 'react'
import { COLOR, LABEL, guessCategory, nextArea } from '../lib/categories'
import { DAYS, WEEKDAYS, dateOf, dayFromIso, isoOf, MONTHS, monthOf, realDay, weekday } from '../lib/dates'
import { useFocusClock } from '../lib/hooks'
import { goalsOn, num, pagesGoal, percentOf, timesThisWeek, yearSpan } from '../lib/select'
import type { Category } from '../lib/types'
import { shows, useApp } from '../store'
import { CompareModal } from './CompareModal'
import { SearchModal } from './SearchModal'
import { SettingsModal, openSettings, useSettings } from './SettingsModal'
import { Modal, Pearl } from './ui'

export function QuickAdd() {
  const { addGoal, say } = useApp()
  const [text, setText] = useState('')
  const [picked, setPicked] = useState<Category | null>(null)
  const cat = picked ?? guessCategory(text)
  const add = () => {
    if (!text.trim()) return
    addGoal(text.trim(), { cat })
    say(`Hinzugefügt: ${LABEL[cat]}`)
    setText(''); setPicked(null)
  }
  return (
    <form onSubmit={e => { e.preventDefault(); add() }} className="flex h-9 min-w-36 flex-1 items-center rounded-full bg-white/80 pr-1 pl-2 shadow-sm transition focus-within:bg-white focus-within:ring-2 focus-within:ring-rose/40 sm:max-w-80">
      <button type="button" data-tip={`${LABEL[cat]}. Zum Ändern klicken`} aria-label={`Kategorie: ${LABEL[cat]}. Ändern`} onClick={() => setPicked(nextArea(cat))} className="grid size-7 shrink-0 place-items-center rounded-full"><Pearl color={COLOR[cat]} size={14} /></button>
      <input value={text} onChange={e => setText(e.target.value)} aria-label="Kleines Ziel hinzufügen" size={8} placeholder="Kleines Ziel…" className="min-w-0 flex-1 bg-transparent px-1.5 text-sm outline-none" />
      <button className="rounded-full bg-[var(--pale)] px-3.5 py-1 text-xs font-semibold transition hover:bg-[var(--pale2)]">Dazu</button>
    </form>
  )
}

export function TopBar({ onIntro }: { onIntro: () => void }) {
  const app = useApp()
  const { day, setDay, go } = app
  const focus = useFocusClock()
  const [open, setOpen] = useState<'search' | 'bell' | 'compare' | null>(null)
  const close = () => setOpen(null), settings = useSettings(s => s.tab)

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key !== '/' || e.ctrlKey || e.metaKey || /INPUT|TEXTAREA|SELECT/.test((e.target as HTMLElement).tagName)) return
      e.preventDefault(); setOpen(o => o ?? 'search')
    }
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  }, [])

  return (
    <div className="relative z-20 flex flex-wrap items-center gap-2 px-4 py-3 sm:px-6">
      <button onClick={() => go('home')} className="font-serif text-2xl sm:mr-2 sm:text-[1.7rem] leading-none text-berry italic lg:w-40 lg:text-left">little by little</button>
      <div className="chip !gap-0 !px-1">
        <button aria-label="Ein Tag zurück" disabled={day === 1} onClick={() => setDay(day - 1)} className="grid size-6 place-items-center rounded-full hover:bg-rose/15 disabled:opacity-30"><ChevronLeft size={14} /></button>
        <label className="relative flex items-center gap-1.5 px-1">
          <CalendarDays size={13} className="text-rose" />
          <span className="sm:hidden">{dateOf(day)}. {MONTHS[monthOf(day)].slice(0, 3)}</span><span className="hidden sm:inline">{WEEKDAYS[weekday(day)]}, {dateOf(day)}. {MONTHS[monthOf(day)]}</span>
          <input type="date" aria-label="Zu einem Tag springen" min={isoOf(1)} max={isoOf(DAYS)} value={isoOf(day)} onClick={e => { try { e.currentTarget.showPicker() } catch { /* typed instead */ } }}
            onChange={e => { const d = dayFromIso(e.target.value); if (d) setDay(d) }} className="absolute inset-0 cursor-pointer opacity-0" />
        </label>
        <button aria-label="Ein Tag vor" disabled={day === DAYS} onClick={() => setDay(day + 1)} className="grid size-6 place-items-center rounded-full hover:bg-rose/15 disabled:opacity-30"><ChevronRight size={14} /></button>
      </div>
      <button className="chip tabular-nums" onClick={() => (focus.running ? app.focusPause() : app.focusStart())} data-tip={focus.running ? 'Pause' : 'Fokus starten'}><Pearl color={focus.running ? COLOR.study : 'var(--pale)'} size={12} /><span className="hidden sm:inline">Fokus</span> {focus.text}</button>
      {day !== realDay() ? <button className="chip" onClick={() => setDay(realDay())}>Zu heute</button> : <span className="chip hidden !bg-white/50 xl:inline-flex">{day < app.start ? 'Bald geht’s los' : `Tag ${day - app.start + 1} von ${yearSpan(app.start)}`}</span>}

      <div className="order-last flex w-full flex-1 items-center justify-end gap-2 lg:order-none lg:w-auto lg:min-w-0">
        <QuickAdd />
        <button className="btn-soft hidden h-9 items-center gap-1.5 sm:flex" onClick={() => setOpen('compare')}><Columns2 size={14} />Vergleichen</button>
        <button className="icon-btn" aria-label="Suche" data-tip="Suche ( / )" onClick={() => setOpen('search')}><Search size={16} /></button>
        <button className="icon-btn" aria-label="Sanfte Erinnerungen" onClick={() => setOpen('bell')}><Bell size={16} /></button>
        <button className="icon-btn" aria-label="Einstellungen" onClick={() => openSettings('ich')}><Settings size={16} /></button>
      </div>

      {open === 'search' && <SearchModal onClose={close} />}
      {open === 'compare' && <CompareModal onClose={close} />}
      {open === 'bell' && <Reminders onClose={close} />}
      {settings && <SettingsModal onIntro={onIntro} onCompare={() => setOpen('compare')} />}
    </div>
  )
}

function Reminders({ onClose }: { onClose: () => void }) {
  const s = useApp()
  const open = goalsOn(s.goals, s.day).filter(g => !g.done).length
  const water = 8 - (s.water[s.day] ?? 0), pages = pagesGoal(s.pagePlan, s.day) - (s.pages[s.day] ?? 0)
  const weekly = s.habits.filter(h => h.week && h.week[0] > timesThisWeek(h, s.day)).slice(0, 2)
  const close = s.bigGoals.map(g => [g, percentOf(g, s, s.day)] as const).filter(([, p]) => p >= 75 && p < 100).sort((a, b) => b[1] - a[1])[0]
  const list = [
    open > 0 && { cat: 'projects' as const, text: open === 1 ? 'Ein kleines Ziel wartet heute' : `${open} kleine Ziele warten heute`, go: () => s.go('today') },
    pages > 0 && s.habits.some(h => h.id === 'lesen') && { cat: 'study' as const, text: `Noch ${num(pages)} ${pages === 1 ? 'Seite' : 'Seiten'} lesen`, go: () => s.go('reading') },
    ...weekly.map(h => ({ cat: h.cat, text: `${h.title}: noch ${h.week![0] - timesThisWeek(h, s.day)}× diese Woche`, go: () => s.go('habits') })),
    shows(s, 'mind') && !s.moods[s.day] && { cat: 'mind' as const, text: 'Wie geht es dir heute?', go: () => s.go('mind') },
    water > 0 && { cat: 'career' as const, text: `Noch ${water} ${water === 1 ? 'Glas' : 'Gläser'} Wasser`, go: () => s.go('today') },
    close && { cat: close[0].cat, text: `${close[0].dream}: schon ${close[1]} %`, go: () => s.openGoal(close[0].id) },
  ].filter(x => typeof x === 'object')
  return (
    <Modal title="Sanfte Erinnerungen" onClose={onClose}>
      {list.length === 0 && <p className="text-sm text-soft">Alles erledigt. Genieß deinen Abend.</p>}
      <ul className="grid gap-1.5">{list.map(r => <li key={r.text}><button className="flex w-full items-center gap-3 rounded-2xl bg-white p-3 text-left text-sm font-medium shadow-sm transition hover:-translate-y-px" onClick={() => { r.go(); onClose() }}><Pearl area={r.cat} />{r.text}</button></li>)}</ul>
    </Modal>
  )
}
