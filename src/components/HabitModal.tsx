import { useState } from 'react'
import { HABITS } from '../lib/catalog'
import { LABEL, areas, guessCategory } from '../lib/categories'
import type { Habit } from '../lib/types'
import { useApp } from '../store'
import { AreaPick, Label } from './editors'
import { ICONS } from './icons'
import { Modal } from './ui'

export const OFTEN = [[0, 'jeden Tag'], [1, '1× pro Woche'], [2, '2× pro Woche'], [3, '3× pro Woche'], [4, '4× pro Woche'], [5, '5× pro Woche'], [6, '6× pro Woche']] as const

/** Starts a habit, or changes the one passed in. */
export function HabitModal({ habit, onClose }: { habit?: Habit; onClose: () => void }) {
  const { habits, saveHabit, removeHabit, say } = useApp(), [sure, setSure] = useState(false)
  const [title, setTitle] = useState(habit?.title ?? ''), [cat, setCat] = useState(habit?.cat), [icon, setIcon] = useState(habit?.icon ?? 'star'), [week, setWeek] = useState(habit?.week?.[0] ?? 0), [best, setBest] = useState(habit?.week?.[1] ?? 0)
  const ideas = habit ? [] : HABITS.filter(t => !habits.some(h => h.id === t.id)), area = cat ?? guessCategory(title)
  const save = () => { const t = title.trim(); if (!t) return; saveHabit({ id: habit?.id, title: t, short: t === habit?.title ? habit.short : t, cat: area, icon, week: week ? [week, Math.max(week, best)] : undefined }); onClose() }
  return (
    <Modal title={habit ? <>Gewohnheit <em className="text-berry">ändern</em></> : <>Eine neue <em className="text-berry">Gewohnheit</em></>} onClose={onClose}>
      {ideas.length > 0 && <div className="mb-4"><Label>Schnell auswählen</Label><div className="flex flex-wrap gap-1.5">{ideas.map(t => <button key={t.id} type="button" className="chip" onClick={() => { saveHabit({ ...t, days: [] }); say(`${t.title} ist dabei`); onClose() }}>{t.title}</button>)}</div></div>}
      <form className="grid grid-cols-1 gap-4" onSubmit={e => { e.preventDefault(); save() }}>
        <label className="text-xs font-semibold">{habit ? 'Wie heißt sie?' : 'Oder eine eigene'}<input autoFocus className="field mt-1.5 font-normal" value={title} maxLength={40} placeholder="Etwas Kleines, das du regelmäßig machen willst" onChange={e => setTitle(e.target.value)} /></label>
        <div className="grid grid-cols-2 gap-3"><label className="text-xs font-semibold">Wie oft?<select className="field mt-1.5 font-normal" value={week} onChange={e => { setWeek(+e.target.value); setBest(+e.target.value) }}>{OFTEN.map(([n, t]) => <option key={n} value={n}>{t}</option>)}</select></label>
          {week > 0 && <label className="text-xs font-semibold">Im besten Fall<select className="field mt-1.5 font-normal" value={Math.max(week, best)} onChange={e => setBest(+e.target.value)}>{OFTEN.slice(week).concat([[7 as never, '7× pro Woche' as never]]).map(([n, t]) => <option key={n} value={n}>{t}</option>)}</select></label>}</div>
        <AreaPick value={area} labels={LABEL} list={areas()} onChange={setCat} />
        <div><Label>Symbol</Label><div className="flex flex-wrap gap-1.5">{Object.entries(ICONS).map(([k, Icon]) => <button key={k} type="button" aria-label={`Symbol ${k}`} aria-pressed={icon === k} onClick={() => setIcon(k)} className={`grid size-9 place-items-center rounded-xl transition ${icon === k ? 'bg-ink text-white' : 'bg-white shadow-sm'}`}><Icon size={16} /></button>)}</div></div>
        <div className="flex gap-2"><button className="btn-pink flex-1" disabled={!title.trim()}>{habit ? 'Speichern' : 'Anfangen'}</button>{habit && <button type="button" className="btn-soft !text-sm" onClick={() => { if (!sure) return setSure(true); removeHabit(habit.id); onClose() }}>{sure ? 'Wirklich? Auch alle Perlen' : 'Löschen'}</button>}</div>
      </form>
    </Modal>
  )
}
