import { useState } from 'react'
import { LABEL, areas } from '../lib/categories'
import type { LittleGoal } from '../lib/types'
import { useApp } from '../store'
import { AreaPick } from './editors'
import { DateField, Modal } from './ui'

/** Change a little goal: words, area, day, and which big goal it feeds. */
export function GoalModal({ goal, onClose }: { goal: LittleGoal; onClose: () => void }) {
  const { updateGoal, removeGoal, bigGoals, day } = useApp(), [g, setG] = useState(goal)
  const big = bigGoals.find(b => b.id === g.goalId), counts = big && big.kind !== 'milestones'
  return (
    <Modal title={<>Kleines Ziel <em className="text-berry">ändern</em></>} onClose={onClose}>
      <form className="grid grid-cols-1 gap-4" onSubmit={e => {
        e.preventDefault(); if (!g.title.trim()) return
        // A ticked goal needs a day; without one it goes back to waiting until it is ticked.
        updateGoal(goal.id, { title: g.title.trim(), cat: g.cat, goalId: g.goalId, amount: counts ? g.amount : undefined, day: g.day ?? (g.done ? day : null), floating: g.day === null || (g.floating && g.day === goal.day) })
        onClose()
      }}>
        <label className="text-xs font-semibold">Was ist es?<input autoFocus className="field mt-1.5 font-normal" value={g.title} maxLength={80} onChange={e => setG({ ...g, title: e.target.value })} /></label>
        <AreaPick value={g.cat} labels={LABEL} list={areas()} onChange={cat => setG({ ...g, cat })} />
        <div className="grid grid-cols-2 gap-3"><div className="text-xs font-semibold">An welchem Tag?<div className="mt-1.5 font-normal"><DateField label="Tag" value={g.day} onChange={d => setG({ ...g, day: d })} /></div></div>
          <label className="text-xs font-semibold">Gehört zu<select className="field mt-1.5 font-normal" value={g.goalId ?? ''} onChange={e => setG({ ...g, goalId: e.target.value || undefined })}><option value="">keinem großen Ziel</option>{bigGoals.map(b => <option key={b.id} value={b.id}>{b.dream}</option>)}</select></label></div>
        {counts && <label className="text-xs font-semibold">Wie viel zählt es? ({big.unit})<input type="number" min={0} step="any" className="field mt-1.5 font-normal" value={g.amount ?? ''} placeholder="nichts" onChange={e => setG({ ...g, amount: +e.target.value || undefined })} /></label>}
        <div className="flex gap-2"><button className="btn-pink flex-1" disabled={!g.title.trim()}>Speichern</button><button type="button" className="btn-soft !text-sm" onClick={() => { removeGoal(goal.id); onClose() }}>Löschen</button></div>
      </form>
    </Modal>
  )
}
