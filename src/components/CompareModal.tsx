import { useState } from 'react'
import { areas, COLOR, LABEL } from '../lib/categories'
import { MONTHS, monthOf } from '../lib/dates'
import { areaScore, countByCategory, doneBy, pearlsInMonth, yearFeels } from '../lib/select'
import { useApp } from '../store'
import { Modal, Pearl } from './ui'

export function CompareModal({ onClose }: { onClose: () => void }) {
  const s = useApp(), now = monthOf(s.day)
  const [a, setA] = useState(0), [b, setB] = useState(now)
  const side = (m: number) => {
    const goals = doneBy(s.goals, s.day).filter(g => monthOf(g.day!) === m)
    return { name: MONTHS[m], total: goals.length, by: countByCategory(goals), pearls: pearlsInMonth(s.habits, m, s.day).length, feels: yearFeels(s, m), best: areas().reduce((x, y) => (areaScore(s, y, m) > areaScore(s, x, m) ? y : x)) }
  }
  const A = side(a), B = side(b), max = Math.max(1, ...areas().flatMap(c => [A.by[c], B.by[c]]))
  const pick = (value: number, set: (n: number) => void, label: string) => (
    <select aria-label={label} className="field !bg-white font-semibold" value={value} onChange={e => set(+e.target.value)}>{MONTHS.slice(0, now + 1).map((m, i) => <option key={m} value={i}>{m}</option>)}</select>
  )
  const stat = (label: string, x: string | number, y: string | number) => <div className="rounded-2xl bg-white p-3 shadow-sm"><p className="text-xs text-soft">{label}</p><p className="big mt-1 flex items-baseline justify-between text-xl"><span className="text-soft">{x}</span><span>{y}</span></p></div>
  return (
    <Modal wide title={<>Zwei Monate <em className="text-berry">vergleichen</em></>} onClose={onClose}>
      <div className="grid grid-cols-2 gap-3">{pick(a, setA, 'Erster Monat')}{pick(b, setB, 'Zweiter Monat')}</div>
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {stat('Kleine Ziele', A.total, B.total)}{stat('Perlen', A.pearls, B.pearls)}{stat('Lebensgefühl', A.feels, B.feels)}{stat('Am stärksten', LABEL[A.best], LABEL[B.best])}
      </div>
      <div className="mt-4 grid gap-3">
        {areas().map(c => (
          <div key={c} className="grid grid-cols-[5rem_1fr] items-center gap-3 text-sm">
            <span className="flex items-center gap-2 font-medium"><Pearl area={c} />{LABEL[c]}</span>
            <div className="grid gap-[3px]">
              {[[A, .4], [B, 1]].map(([x, o], i) => { const v = (x as typeof A).by[c]; return <div key={i} className="flex items-center gap-2"><div className="h-2.5 rounded-r transition-[width] duration-500" style={{ width: `${(v / max) * 88}%`, minWidth: 2, background: COLOR[c], opacity: o as number }} /><span className="text-xs tabular-nums text-soft">{v}</span></div> })}
            </div>
          </div>
        ))}
      </div>
      <p className="mt-4 flex gap-4 text-xs text-soft"><span><i className="mr-1.5 inline-block h-2.5 w-5 rounded-r bg-rose/40" />{A.name}</span><span><i className="mr-1.5 inline-block h-2.5 w-5 rounded-r bg-rose" />{B.name}{b === now && ' bisher'}</span></p>
    </Modal>
  )
}
