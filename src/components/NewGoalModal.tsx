import { Plus, X } from 'lucide-react'
import { useState } from 'react'
import { GOALS } from '../lib/catalog'
import { LABEL, areas, guessCategory } from '../lib/categories'
import { splitTitle, uid } from '../lib/seed'
import type { ArtName, BigGoal } from '../lib/types'
import { useApp } from '../store'
import { DreamArt } from './DreamArt'
import { AreaPick, Label } from './editors'
import { DateField, Modal } from './ui'

export const UNITS = ['Stunden', 'Euro', 'Mal', 'Seiten', 'Kilometer', 'Bilder']
const ARTS: ArtName[] = ['sky', 'projekt', 'zeugnis', 'books', 'studium', 'auto', 'gym', 'glas', 'home', 'pottery', 'meer', 'prag', 'paris', 'london', 'barcelona']

/** Starts a new big goal, or changes the one passed in. */
export function NewGoalModal({ onClose, goal }: { onClose: () => void; goal?: BigGoal }) {
  const s = useApp(), { addBigGoal, addIdea, updateBigGoal, openGoal, day } = s
  const [title, setTitle] = useState(goal?.dream ?? ''), [cat, setCat] = useState(goal?.cat), [unit, setUnit] = useState(goal?.unit ?? 'Stunden'), [art, setArt] = useState(goal?.art)
  const [target, setTarget] = useState(goal?.target ?? 40), [deadline, setDeadline] = useState(goal?.deadline ?? ''), [due, setDue] = useState<number | null>(goal?.due ?? null), [steps, setSteps] = useState(goal?.milestones ?? [])
  // Steps and pages are counted from elsewhere, so only the other goals have a free amount.
  const free = !goal || goal.kind === 'sum' || goal.kind === 'habit', area = cat ?? (title ? guessCategory(title) : areas()[0]), trip = goal && s.trips.some(t => t.goalId === goal.id)
  const ideas = goal ? [] : GOALS.filter(t => t.id === 'reise' || !s.bigGoals.some(g => g.id === t.id))
  const save = () => {
    if (!title.trim() || (free && !(target > 0))) return
    onClose()
    if (!goal) return openGoal(addBigGoal({ title, cat: area, unit, target, due }))
    const milestones = steps.filter(m => m.title.trim())
    updateBigGoal(goal.id, {
      cat: area, deadline, due: due ?? undefined, milestones, ...(art !== goal.art && { art, image: undefined }), ...(goal.kind === 'milestones' && { target: Math.max(1, milestones.length) }),
      ...(free && !trip && { target, unit: goal.kind === 'sum' ? unit : goal.unit, ...(unit !== goal.unit && { pace: { ...goal.pace, label: `${unit} pro Woche`, perUnit: 1 } }) }), ...(title.trim() !== goal.dream && splitTitle(title)),
    })
  }
  return (
    <Modal wide={!!goal} title={goal ? <>Ziel <em className="text-berry">anpassen</em></> : <>Ein neues <em className="text-berry">großes Ziel</em></>} onClose={onClose}>
      {ideas.length > 0 && <div className="mb-4"><Label>Schnell auswählen</Label><div className="flex flex-wrap gap-1.5">{ideas.map(t => <button key={t.id} type="button" className="chip" onClick={() => { onClose(); if (t.id === 'reise') s.go('travel'); else openGoal(addIdea(t.id)) }}>{t.title}</button>)}</div></div>}
      <form className="grid grid-cols-1 gap-4" onSubmit={e => { e.preventDefault(); save() }}>
        <label className="text-xs font-semibold">{goal ? 'Wie heißt es?' : 'Oder etwas Eigenes'}<input autoFocus className="field mt-1.5 font-normal" value={title} onChange={e => setTitle(e.target.value)} placeholder="Ein Lied auf der Gitarre spielen" maxLength={48} disabled={trip} /></label>
        {trip && <p className="-mt-2 text-xs text-soft">Name und Budget änderst du direkt bei der Reise.</p>}
        <AreaPick value={area} labels={LABEL} list={areas()} onChange={setCat} />
        <div className="grid grid-cols-2 gap-3">
          {free && !trip && <label className="text-xs font-semibold">Wie viel insgesamt?<input type="number" min={1} className="field mt-1.5 font-normal" value={target || ''} onChange={e => setTarget(+e.target.value)} /></label>}
          {free && !trip && goal?.kind !== 'habit' && <label className="text-xs font-semibold">Gezählt in<select className="field mt-1.5 font-normal" value={unit} onChange={e => setUnit(e.target.value)}>{[...new Set([...UNITS, unit])].map(u => <option key={u}>{u}</option>)}</select></label>}
          <div className="text-xs font-semibold">Bis wann?<div className="mt-1.5 font-normal"><DateField label="Bis wann?" min={day + 1} value={due} onChange={setDue} /></div></div>
          {goal && <label className="text-xs font-semibold">Notiz dazu<input className="field mt-1.5 font-normal" value={deadline} maxLength={40} onChange={e => setDeadline(e.target.value)} placeholder="ganz in Ruhe" /></label>}
        </div>
        {goal && <div><Label>Schritte auf dem Weg</Label><ul className="grid gap-1.5 sm:grid-cols-2">{steps.map((m, i) => <li key={m.id} className="flex items-center gap-1.5 text-xs text-soft">{i + 1}<input aria-label={`Schritt ${i + 1}`} className="field !py-1.5 text-ink" value={m.title} maxLength={40} onChange={e => setSteps(steps.map(x => (x.id === m.id ? { ...x, title: e.target.value } : x)))} /><button type="button" aria-label={`Schritt ${i + 1} entfernen`} disabled={steps.length < 2} className="text-faint hover:text-berry disabled:opacity-30" onClick={() => setSteps(steps.filter(x => x.id !== m.id))}><X size={14} /></button></li>)}
          {steps.length < 8 && <li><button type="button" className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-soft hover:text-ink" onClick={() => setSteps([...steps, { id: uid(), title: '', doneDay: null }])}><Plus size={13} />Noch ein Schritt</button></li>}</ul></div>}
        {goal && <div className="min-w-0"><Label>Bild</Label><div className="flex gap-2 overflow-x-auto p-1">{ARTS.map(a => <button key={a} type="button" aria-label={`Bild ${a}`} aria-pressed={art === a} onClick={() => setArt(a)} className={`shrink-0 rounded-xl ${art === a ? 'ring-2 ring-rose ring-offset-2' : ''}`}><DreamArt name={a} className="h-14 w-20 !rounded-xl" /></button>)}</div></div>}
        <button className="btn-pink" disabled={!title.trim()}>{goal ? 'Speichern' : 'Anfangen'}</button>
      </form>
    </Modal>
  )
}
