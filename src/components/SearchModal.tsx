import { useState } from 'react'
import { shortDate } from '../lib/dates'
import type { Category } from '../lib/types'
import { useApp } from '../store'
import { Modal, Pearl } from './ui'

export function SearchModal({ onClose }: { onClose: () => void }) {
  const s = useApp()
  const [q, setQ] = useState('')
  const has = (...t: string[]) => t.some(x => x.toLowerCase().includes(q.trim().toLowerCase()))
  const hits: { key: string; cat: Category; title: string; kind: string; go: () => void }[] = q.trim() ? [
    ...s.bigGoals.filter(g => has(g.dream, `${g.lead} ${g.accent}`)).map(g => ({ key: g.id, cat: g.cat, title: g.dream, kind: 'Großes Ziel', go: () => s.openGoal(g.id) })),
    ...s.habits.filter(h => has(h.title)).map(h => ({ key: h.id, cat: h.cat, title: h.title, kind: 'Gewohnheit', go: () => s.go('habits') })),
    ...s.trips.filter(t => has(t.where, ...t.pins.map(x => x.text ?? ''))).map(t => ({ key: `t${t.id}`, cat: 'travel' as const, title: t.where || 'Reise', kind: 'Vision Board', go: () => { useApp.setState({ tripId: t.id }); s.go('travel') } })),
    ...s.career.paths.filter(x => has(x.name, x.place, x.note)).map(x => ({ key: x.id, cat: 'career' as const, title: x.name, kind: 'Idee für später', go: () => s.go('career') })),
    ...s.notes.filter(n => has(n.title, n.body)).map(n => ({ key: n.id, cat: n.cat, title: n.title || 'Ohne Titel', kind: 'Notiz', go: () => s.go('notes') })),
    ...s.books.filter(b => has(b.title, b.author)).map(b => ({ key: b.id, cat: 'study' as const, title: b.title, kind: 'Buch', go: () => s.go('reading') })),
    ...s.goals.filter(g => has(g.title)).sort((a, b) => +a.done - +b.done || (b.day ?? 0) - (a.day ?? 0)).map(g => ({
      key: g.id, cat: g.cat, title: g.title, kind: g.day ? `${g.done ? 'Geschafft' : 'Geplant'} ${shortDate(g.day)}` : 'Irgendwann',
      go: () => { if (g.day) { s.setDay(g.day); s.go('today') } else if (g.goalId) s.openGoal(g.goalId); else s.go('today') },
    })),
  ].slice(0, 30) : []
  const open = (h: (typeof hits)[number]) => { h.go(); onClose() }
  return (
    <Modal title="Etwas finden" onClose={onClose}>
      <form onSubmit={e => { e.preventDefault(); if (hits[0]) open(hits[0]) }}>
        <input autoFocus className="field !bg-white" value={q} onChange={e => setQ(e.target.value)} placeholder="Ziele, Gewohnheiten, Reisen, Notizen…" aria-label="Suche" />
      </form>
      <ul className="mt-3 grid gap-1">
        {hits.map(h => <li key={h.key}><button onClick={() => open(h)} className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm hover:bg-white"><Pearl area={h.cat} />{h.title}<span className="ml-auto shrink-0 text-xs text-soft">{h.kind}</span></button></li>)}
      </ul>
      {q.trim() && !hits.length && <p className="p-3 text-sm text-soft">Zu „{q}“ gibt es noch nichts.</p>}
    </Modal>
  )
}
