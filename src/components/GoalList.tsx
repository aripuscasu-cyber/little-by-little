import { Sparkles, X } from 'lucide-react'
import { useState } from 'react'
import { areas } from '../lib/categories'
import { IDEAS } from '../lib/seed'
import { goalsOn } from '../lib/select'
import type { LittleGoal } from '../lib/types'
import { useApp } from '../store'
import { GoalModal } from './GoalModal'
import { Card, Pill, Tick } from './ui'

const CHEERS = ['Wieder eins geschafft.', 'Schritt für Schritt.', 'Läuft bei dir.', 'Alles zählt.', 'Schön gemacht.']

/** The one way goals get ticked, so every place in the app reacts the same. */
export function useTick() {
  const { toggleGoal, say } = useApp()
  return (g: LittleGoal) => {
    toggleGoal(g.id)
    if (!g.done) say(CHEERS[Math.floor(Math.random() * CHEERS.length)])
  }
}

export function GoalRow({ goal, trailing }: { goal: LittleGoal; trailing?: React.ReactNode }) {
  const tick = useTick(), remove = useApp(s => s.removeGoal), [edit, setEdit] = useState(false)
  return (
    <li className="group flex max-h-13 min-h-9 flex-1 items-center gap-2.5 border-b border-[var(--color-track)] py-1.5 last:border-0">
      <Tick done={goal.done} area={goal.cat} label={goal.title} onClick={() => tick(goal)} />
      <button data-tip="Zum Bearbeiten antippen" aria-label={`Bearbeiten: ${goal.title}`} onClick={() => setEdit(true)} className={`min-w-0 flex-1 rounded text-left text-[13px] leading-tight font-medium transition hover:text-berry ${goal.done ? 'text-faint line-through' : ''}`}>{goal.title}</button>
      <button aria-label={`Entfernen: ${goal.title}`} onClick={() => remove(goal.id)} className="w-0 overflow-hidden text-faint group-hover:w-auto focus-visible:w-auto"><X size={14} /></button>
      {trailing ?? <Pill area={goal.cat} />}
      {edit && <GoalModal goal={goal} onClose={() => setEdit(false)} />}
    </li>
  )
}

export function TodayGoals({ className = '' }: { className?: string }) {
  const { goals, day, filter, addGoal } = useApp()
  const all = goalsOn(goals, day), list = all.filter(g => !filter || g.cat === filter)
  const ideas = () => [...new Set([0, 2, 4, 7, 9].map(k => areas()[(k + day) % areas().length]))].forEach(c => addGoal(IDEAS[c][day % IDEAS[c].length], { cat: c }))
  return (
    <Card title="Kleine Ziele für heute" aside={all.length ? `${all.filter(g => g.done).length} von ${all.length}` : ''} className={className}>
      {list.length ? <ul className="-mx-1 flex min-h-0 flex-1 flex-col overflow-y-auto px-1">{list.map(g => <GoalRow key={g.id} goal={g} />)}</ul> : (
        <div className="grid flex-1 place-content-center justify-items-center gap-3 py-4 text-center text-sm text-soft">
          {all.length ? 'Heute nichts in dieser Farbe.' : <>Ein freier Tag. Schreib oben etwas auf oder leih dir ein paar Ideen.<button className="btn-soft flex items-center gap-1.5 text-ink" onClick={ideas}><Sparkles size={13} className="text-rose" />Fünf kleine Ideen</button></>}
        </div>
      )}
    </Card>
  )
}
