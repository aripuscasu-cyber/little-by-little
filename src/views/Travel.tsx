import { ImagePlus, Minus, Plus, StickyNote, Trash2, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { COLOR } from '../lib/categories'
import { MONTHS } from '../lib/dates'
import { shrink } from '../lib/photo'
import { CITIES } from '../lib/seed'
import { forecast, num, paceOf, percentOf, progressAt } from '../lib/select'
import type { Pin, Trip } from '../lib/types'
import { useApp } from '../store'
import { DreamArt } from '../components/DreamArt'
import { NewGoalModal } from '../components/NewGoalModal'
import { Bar, Card, DateField, Modal, Num, PageHeader, Tick } from '../components/ui'

const uid = () => Math.random().toString(36).slice(2, 10)
const PAPER = ['#fff3dc', '#fde3dc', '#f4e3f0', '#eaf0da']
/** Steps of one gold, so the parts of a budget read as one sum. */
const PART = ['#8a5c0c', '#b07a17', '#cf9222', '#dfae58', '#ebca8f', '#f3dfbb']

function Board({ trip }: { trip: Trip }) {
  const { updateTrip, say } = useApp()
  const board = useRef<HTMLDivElement>(null), file = useRef<HTMLInputElement>(null)
  const [picked, setPicked] = useState<string | null>(null)
  const [drag, setDrag] = useState<{ id: string; dx: number; dy: number } | null>(null)
  const pins = trip.pins, set = (list: Pin[]) => updateTrip(trip.id, { pins: list })
  const patch = (id: string, p: Partial<Pin>) => set(pins.map(x => (x.id === id ? { ...x, ...p } : x)))

  useEffect(() => {
    if (!drag) return
    const move = (e: PointerEvent) => {
      const r = board.current!.getBoundingClientRect()
      const now = useApp.getState().trips.find(t => t.id === trip.id)?.pins.find(p => p.id === drag.id)
      if (!now) return
      const x = ((e.clientX - r.left) / r.width) * 100 - drag.dx, y = ((e.clientY - r.top) / r.height) * 100 - drag.dy
      patch(drag.id, { x: Math.min(100 - now.w, Math.max(0, x)), y: Math.min(88, Math.max(0, y)) })
    }
    const up = () => setDrag(null)
    addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up)
    return () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up) }
  })

  const grab = (p: Pin) => (e: React.PointerEvent) => {
    setPicked(p.id)
    if ((e.target as HTMLElement).closest('button, textarea')) return
    e.preventDefault(); (e.currentTarget as HTMLElement).focus()
    const r = board.current!.getBoundingClientRect()
    setDrag({ id: p.id, dx: ((e.clientX - r.left) / r.width) * 100 - p.x, dy: ((e.clientY - r.top) / r.height) * 100 - p.y })
    if (pins.at(-1)?.id !== p.id) set([...pins.filter(x => x.id !== p.id), p]) // picked up = on top
  }
  const key = (p: Pin) => (e: React.KeyboardEvent) => {
    if (e.target !== e.currentTarget) return
    const by = { ArrowLeft: [-2, 0], ArrowRight: [2, 0], ArrowUp: [0, -2], ArrowDown: [0, 2] }[e.key]
    if (by) { e.preventDefault(); patch(p.id, { x: Math.min(100 - p.w, Math.max(0, p.x + by[0])), y: Math.min(88, Math.max(0, p.y + by[1])) }) }
    if (e.key === 'Delete') set(pins.filter(x => x.id !== p.id))
  }
  const spot = () => ({ x: 12 + ((pins.length * 17) % 52), y: 10 + ((pins.length * 23) % 52), tilt: (pins.length % 3) * 2 - 2 })
  const addPhotos = async (files: File[]) => {
    const fresh: Pin[] = []
    for (const [i, f] of files.entries()) try { const s = spot(); fresh.push({ id: uid(), kind: 'photo', ...s, x: Math.min(68, s.x + i * 6), y: Math.min(70, s.y + i * 6), w: 28, image: await shrink(f, 560) }) } catch { say('Ein Bild konnte ich nicht öffnen') }
    const now = useApp.getState().trips.find(t => t.id === trip.id)
    if (now && fresh.length) set([...now.pins, ...fresh])
  }
  return (
    <Card title="Mein Vision Board" aside="Alles lässt sich verschieben" className="min-h-[26rem] flex-1">
      <div ref={board} onPointerDown={e => e.target === e.currentTarget && setPicked(null)} onDragOver={e => e.preventDefault()} onDrop={e => { const f = [...e.dataTransfer.files].filter(x => x.type.startsWith('image/')); if (f.length) { e.preventDefault(); addPhotos(f) } }}
        className="relative min-h-0 flex-1 overflow-hidden rounded-2xl" style={{ background: 'radial-gradient(circle, #cf92222e 1px, transparent 1.4px) 0 0 / 18px 18px, linear-gradient(150deg, var(--paper), color-mix(in oklab, var(--pale) 38%, var(--paper)))' }}>
        {pins.map((p, i) => {
          const on = picked === p.id, held = drag?.id === p.id
          return (
            <div key={p.id} tabIndex={0} role="group" aria-label={`${p.kind === 'text' ? `Zettel: ${p.text || 'leer'}` : 'Bild'}. Pfeiltasten verschieben.`} onPointerDown={grab(p)} onKeyDown={key(p)} onFocus={() => setPicked(p.id)}
              className={`absolute touch-none select-none ${held ? 'z-20 cursor-grabbing' : `cursor-grab transition-transform duration-200 ${on ? 'z-10' : ''}`}`} style={{ left: `${p.x}%`, top: `${p.y}%`, width: `${p.w}%`, transform: `rotate(${held ? 0 : p.tilt}deg) scale(${held ? 1.03 : 1})` }}>
              {p.kind === 'text'
                ? <div className="rounded-lg p-2.5 pt-3.5 shadow-md shadow-[#a8605c]/20" style={{ background: PAPER[i % PAPER.length] }}><textarea value={p.text ?? ''} rows={3} aria-label="Text auf dem Zettel" placeholder="Was will ich dort erleben?" onChange={e => patch(p.id, { text: e.target.value })} className="block w-full cursor-text resize-none field-sizing-content min-h-12 bg-transparent font-serif text-[13px] leading-tight outline-none select-text sm:text-lg" /></div>
                : <div className="rounded-lg bg-white p-1.5 pb-5 shadow-lg shadow-[#a8605c]/25">{p.kind === 'photo' ? <img src={p.image} alt="" draggable={false} className="w-full rounded" /> : <DreamArt name={p.art ?? 'sky'} className="aspect-[4/3] w-full !rounded" />}</div>}
              <i className="pointer-events-none absolute -top-1.5 left-1/2 size-3.5 -translate-x-1/2 rounded-full shadow" style={{ background: `radial-gradient(circle at 35% 30%, #fff 0 12%, ${COLOR.study} 45%)` }} />
              {on && !held && <span className="absolute -bottom-3 left-1/2 flex -translate-x-1/2 gap-1 rounded-full bg-ink p-1 text-white shadow-lg">
                <button aria-label="Kleiner" className="rounded-full p-1 hover:bg-white/20" onClick={() => patch(p.id, { w: Math.max(14, p.w - 6) })}><Minus size={12} /></button><button aria-label="Größer" className="rounded-full p-1 hover:bg-white/20" onClick={() => { const w = Math.min(70, p.w + 6); patch(p.id, { w, x: Math.min(100 - w, p.x) }) }}><Plus size={12} /></button><button aria-label="Vom Board nehmen" className="rounded-full p-1 hover:bg-white/20" onClick={() => set(pins.filter(x => x.id !== p.id))}><Trash2 size={12} /></button></span>}
            </div>
          )
        })}
        {!pins.length && <p className="absolute inset-0 grid place-items-center text-sm text-soft">Noch leer. Häng dein erstes Bild auf.</p>}
      </div>
      <div className="mt-3 flex flex-wrap gap-2"><button className="btn-pink flex items-center gap-1.5 !px-4 !text-[13px]" onClick={() => file.current?.click()}><ImagePlus size={14} />Eigene Fotos</button><button className="btn-soft flex items-center gap-1.5" onClick={() => { const id = uid(); set([...pins, { id, kind: 'text', ...spot(), w: 24, text: '' }]); setPicked(id) }}><StickyNote size={14} />Zettel</button></div>
      <input ref={file} type="file" accept="image/*" multiple hidden onChange={e => { const f = [...e.target.files ?? []]; e.target.value = ''; addPhotos(f) }} />
    </Card>
  )
}

function Budget({ trip }: { trip: Trip }) {
  const s = useApp(), { updateTrip, logProgress, say, day } = s, goal = s.bigGoals.find(g => g.id === trip.goalId)
  const total = trip.costs.reduce((t, c) => t + c.amount, 0), set = (id: string, p: { label?: string; amount?: number }) => updateTrip(trip.id, { costs: trip.costs.map(c => (c.id === id ? { ...c, ...p } : c)) })
  const saved = goal ? progressAt(goal, s, day) : 0, f = goal && forecast(goal, s, day)
  return (
    <>
      <Card title="Budget" aside={`${num(total)} € geplant`}>
        <div className="mb-2 flex h-3 gap-[2px] overflow-hidden rounded-full" aria-hidden>{trip.costs.filter(c => c.amount > 0).map(c => <i key={c.id} data-tip={`${c.label}: ${num(c.amount)} €`} className="h-full transition-[width] duration-500" style={{ width: `${(c.amount / Math.max(1, total)) * 100}%`, background: PART[trip.costs.indexOf(c) % PART.length] }} />)}</div>
        <ul className="grid grid-cols-1 gap-1">{trip.costs.map((c, i) => <li key={c.id} className="group flex items-center gap-2 text-[13px]"><i className="size-2.5 shrink-0 rounded-full" style={{ background: PART[i % PART.length] }} /><input value={c.label} aria-label="Wofür" placeholder="Wofür?" onChange={e => set(c.id, { label: e.target.value })} className="min-w-0 flex-1 rounded bg-transparent py-0.5 font-medium outline-none focus:bg-white" /><button aria-label={`Entfernen: ${c.label}`} className="text-faint opacity-0 group-hover:opacity-100 focus-visible:opacity-100" onClick={() => updateTrip(trip.id, { costs: trip.costs.filter(x => x.id !== c.id) })}><X size={12} /></button><input type="number" min={0} step={5} value={c.amount || ''} placeholder="0" aria-label={`Betrag für ${c.label}`} onChange={e => set(c.id, { amount: Math.max(0, +e.target.value) })} className="w-16 rounded-lg bg-white/75 px-2 py-0.5 text-right tabular-nums outline-none focus:bg-white focus:ring-2 focus:ring-rose/40" />€</li>)}</ul>
        <button className="mt-1.5 flex items-center gap-1 self-start rounded-lg py-1 text-xs font-medium text-soft hover:text-ink" onClick={() => updateTrip(trip.id, { costs: [...trip.costs, { id: uid(), label: '', amount: 0 }] })}><Plus size={12} />Noch ein Posten</button>
      </Card>
      <Card title="Schon gespart" aside={goal && <button className="hover:text-ink" onClick={() => s.openGoal(goal.id)}>Zum Plan</button>}>
        {goal && f ? <>
          <p className="flex items-baseline justify-between"><span className="big text-3xl"><Num value={saved} suffix=" €" /></span><span className="text-xs text-soft">noch {num(goal.target - saved)} €</span></p>
          <Bar value={percentOf(goal, s, day)} color={COLOR.travel} className="my-2 !h-2.5" />
          {f.reached ? <p className="text-xs text-soft">Das Geld ist da!</p> : <div className="mb-2 grid grid-cols-2 gap-2.5 text-[11px] text-soft">
            <label>Pro Woche lege ich zurück<span className="mt-0.5 flex items-center gap-1 text-[13px] text-ink"><input type="number" min={1} step={1} aria-label="Euro pro Woche" className="field !px-2.5 !py-1.5 font-medium" value={Math.ceil(paceOf(goal, s, day) * 2) / 2 || ''} onChange={e => { const value = +e.target.value; if (value > 0) s.updateBigGoal(goal.id, { due: undefined, pace: { ...goal.pace, value, max: Math.max(goal.pace.max, value) } }) }} />€</span></label>
            <div>{goal.due ? 'Fertig gespart bis' : <>Fertig: <b className="text-ink">{f.month}</b>, oder bis</>}<div className="mt-0.5"><DateField label="Fertig gespart bis" value={goal.due} min={day + 1} className="field !px-2.5 !py-1.5 text-[13px] font-medium text-ink" onChange={due => s.updateBigGoal(goal.id, { due: due ?? undefined })} /></div></div>
          </div>}
          <div className="flex items-center justify-end gap-2"><span className="flex gap-1.5">{[5, 10, 20].map(n => <button key={n} className="btn-soft !px-2.5" onClick={() => { logProgress(goal.id, n); say(`${n} € für ${trip.where || 'die Reise'}`) }}>+{n} €</button>)}</span></div>
        </> : <button className="btn-soft !py-2" onClick={() => s.tripSavings(trip.id)}>Sparziel dafür anlegen</button>}
      </Card>
    </>
  )
}

export function Travel() {
  const s = useApp(), { trips, tripId, addTrip, updateTrip, removeTrip } = s
  const [adding, setAdding] = useState(false), [editing, setEditing] = useState(false), [sure, setSure] = useState(false)
  const trip = trips.find(t => t.id === tripId) ?? trips[0], goal = trip && s.bigGoals.find(g => g.id === trip.goalId)
  const pick = (id: string) => { useApp.setState({ tripId: id }); setSure(false) }
  const rest = CITIES.filter(c => !trips.some(t => t.where === c.where))
  const up = (p: Partial<Trip>) => updateTrip(trip.id, p)
  const label = 'text-[11px] text-soft', input = 'field mt-0.5 !px-2.5 !py-1.5 text-[13px] text-ink font-medium'
  return (
    <div className="flex flex-col lg:h-full lg:min-h-[740px]">
      <PageHeader over="Erst träumen, dann planen" lead={trip ? 'Ein paar Tage in' : 'Wohin'} accent={trip ? trip.where || '…' : 'geht es?'}>
        <div className="flex flex-wrap gap-2">{trips.map(t => <button key={t.id} aria-pressed={t.id === trip?.id} onClick={() => pick(t.id)} className={`chip ${t.id === trip?.id ? '!bg-ink text-white' : ''}`}>{t.where || 'Neue Reise'}</button>)}<button className="chip" onClick={() => setAdding(true)}><Plus size={14} />Neue Reise</button></div>
      </PageHeader>
      {trip ? <div className="grid flex-1 gap-3 lg:min-h-0 lg:grid-cols-[1.75fr_1fr]">
        <div className="flex min-h-0 flex-col gap-3"><Board key={trip.id} trip={trip} />
          {goal && <Card title="Checkliste" aside={<span className="flex gap-3">{goal.milestones.filter(m => m.doneDay !== null).length} von {goal.milestones.length}<button className="font-medium hover:text-ink" onClick={() => setEditing(true)}>Anpassen</button></span>}><ul className="flex flex-wrap justify-between gap-x-4 gap-y-2">{goal.milestones.map(m => <li key={m.id} className="flex items-center gap-2 text-[13px] font-medium"><Tick size={19} label={m.title} area="travel" done={m.doneDay !== null} onClick={() => s.toggleMilestone(goal.id, m.id)} /><span className={m.doneDay !== null ? 'text-faint line-through' : ''}>{m.title}</span></li>)}</ul></Card>}
        </div>
        <div className="flex min-h-0 flex-col gap-3 lg:overflow-y-auto">
          <Card title="Wo, wann, wie" aside={<button className="hover:text-berry" onBlur={() => setSure(false)} onClick={() => (sure ? (removeTrip(trip.id), setSure(false)) : setSure(true))}>{sure ? 'Wirklich löschen?' : 'Löschen'}</button>}>
            <div className="grid grid-cols-3 gap-x-2.5 gap-y-2">
              <label className={label}>Wohin<input className={input} value={trip.where} maxLength={30} onChange={e => up({ where: e.target.value })} /></label>
              <label className={label}>Wann<select className={input} value={trip.month ?? ''} onChange={e => up({ month: e.target.value === '' ? null : +e.target.value })}><option value="">noch offen</option>{MONTHS.map((m, i) => <option key={m} value={i}>{m}</option>)}</select></label>
              <label className={label}>Nächte<input type="number" min={1} max={60} className={input} value={trip.nights || ''} onChange={e => up({ nights: Math.max(0, +e.target.value) })} /></label>
              <label className={label}>Wie<select className={input} value={trip.how} onChange={e => up({ how: e.target.value })}><option value="">noch offen</option>{['Zug', 'Fernbus', 'Flugzeug', 'Auto'].map(h => <option key={h}>{h}</option>)}</select></label>
              <label className={`${label} col-span-2`}>Mit wem<input className={input} value={trip.who} placeholder="Freundin, Familie…" maxLength={40} onChange={e => up({ who: e.target.value })} /></label>
            </div>
          </Card>
          <Budget trip={trip} />
        </div>
      </div> : <button className="btn-pink self-start" onClick={() => setAdding(true)}>Erste Reise planen</button>}
      {editing && goal && <NewGoalModal goal={goal} onClose={() => setEditing(false)} />}
      {adding && <Modal title={<>Wohin als <em className="text-berry">Nächstes?</em></>} onClose={() => setAdding(false)}>
        {rest.length > 0 && <div className="mb-4 grid grid-cols-3 gap-2">{rest.slice(0, 3).map(c => <button key={c.where} className="rounded-2xl bg-white p-1.5 text-left shadow-sm transition hover:-translate-y-0.5" onClick={() => { addTrip(c.where); setAdding(false) }}><DreamArt name={c.art} className="aspect-[4/3] w-full !rounded-xl" /><span className="block px-1 pt-1.5 text-[13px] font-semibold">{c.where}</span><span className="block px-1 pb-0.5 text-[11px] text-soft">etwa {c.budget} €</span></button>)}</div>}
        <form className="flex gap-2" onSubmit={e => { e.preventDefault(); const t = String(new FormData(e.currentTarget).get('t')).trim(); if (t) { addTrip(t); setAdding(false) } }}><input autoFocus name="t" className="field !bg-white" maxLength={30} placeholder="Oder ganz woanders hin…" aria-label="Reiseziel" /><button className="btn-pink !px-4">Planen</button></form>
      </Modal>}
    </div>
  )
}
