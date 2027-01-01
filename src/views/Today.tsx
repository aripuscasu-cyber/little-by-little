import { GripVertical, Pause, Play, RotateCcw, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { COLOR, LABEL } from '../lib/categories'
import { clock, longDate, realDay, weekday } from '../lib/dates'
import { useFocusClock, useNow } from '../lib/hooks'
import { blocksOn, percentOf, progressAt, progressText } from '../lib/select'
import type { Block, Thought } from '../lib/types'
import { useApp } from '../store'
import { CategoryChips } from '../components/CategoryChips'
import { TodayGoals } from '../components/GoalList'
import { HabitsToday } from '../components/HabitsToday'
import { Bar, Card, Num, PageHeader, Pearl, Ring, Slider } from '../components/ui'

const OPEN = 5 * 60, CLOSE = 22 * 60, HOUR = 54
const y = (min: number) => ((min - OPEN) / 60) * HOUR + 10
const snap = (min: number) => Math.round(min / 15) * 15
const fitDay = (start: number, dur: number) => Math.min(CLOSE - dur, Math.max(OPEN, snap(start)))

/** First gap of `dur` minutes, from ten in the morning on; school or work counts as busy. */
function freeSlot(blocks: Block[], dur: number) {
  for (let t = 600; t + dur <= CLOSE; t += 15) if (blocks.every(b => t + dur <= b.start || t >= b.start + b.dur)) return t
  return 600
}

function MyDay() {
  const s = useApp(), { blocks, day, filter, saveBlock, removeBlock, thoughts, removeThought, school, setSchool } = s
  const all = blocksOn(s, day), list = all.filter(b => b.id !== 'school' && (!filter || b.cat === filter)), atSchool = all.find(b => b.id === 'school')
  const usual = school.ends[weekday(day)] || 0, longer = [0, 60, 75].map(x => (usual || (atSchool ? atSchool.start + atSchool.dur : 0)) + x)
  const schoolEnd = (end: number) => setSchool({ days: { ...school.days, [day]: end } })
  const [drag, setDrag] = useState<{ id: string; mode: 'move' | 'size'; from: number; start: number; dur: number; moved: boolean } | null>(null)
  const [editing, setEditing] = useState<string | null>(null)
  const scroller = useRef<HTMLDivElement>(null), area = useRef<HTMLDivElement>(null)
  useNow(30_000)
  const now = new Date(), nowMin = now.getHours() * 60 + now.getMinutes()
  const showNow = nowMin >= OPEN && nowMin <= CLOSE && day === realDay()

  useEffect(() => { scroller.current?.scrollTo({ top: y(Math.min(8 * 60, atSchool?.start ?? 480)) - 14 }) }, [day])
  useEffect(() => {
    if (!drag) return
    const block = blocks.find(b => b.id === drag.id)
    const move = (e: PointerEvent) => {
      const by = ((e.clientY - drag.from) / HOUR) * 60
      if (!block || (!drag.moved && Math.abs(e.clientY - drag.from) < 4)) return
      setDrag({ ...drag, moved: true })
      if (drag.mode === 'move') saveBlock({ ...block, start: fitDay(drag.start + by, block.dur) })
      else saveBlock({ ...block, dur: Math.min(CLOSE - block.start, Math.max(30, snap(drag.dur + by))) })
    }
    const up = () => setDrag(null)
    addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up)
    return () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up) }
  }, [drag, blocks, saveBlock])

  const minuteAt = (clientY: number) => OPEN + ((clientY - area.current!.getBoundingClientRect().top - 10) / HOUR) * 60
  const addAt = (clientY: number) => setEditing(saveBlock({ title: '', cat: filter ?? 'mind', day, start: fitDay(minuteAt(clientY) - 15, 60), dur: 60 }))
  const key = (b: Block) => (e: React.KeyboardEvent) => {
    if (e.target !== e.currentTarget) return
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); saveBlock({ ...b, start: fitDay(b.start + (e.key === 'ArrowUp' ? -15 : 15), b.dur) }) }
    if (e.key === 'Delete') removeBlock(b.id)
    if (e.key === 'Enter') setEditing(b.id)
  }

  return (
    <Card title="Mein Tag" aside={atSchool || !usual ? 'Zum Verschieben ziehen' : <button className="hover:text-ink" onClick={() => schoolEnd(usual)}>Heute frei. Doch {school.title}?</button>} className="h-[30rem] xl:h-auto">
      <div ref={scroller} className="-mx-2 min-h-0 flex-1 overflow-y-auto px-2">
        <div ref={area} className="relative" style={{ height: y(CLOSE) + 16 }}
          onDragOver={e => e.preventDefault()}
          onDrop={e => {
            const t = thoughts.find(x => x.id === e.dataTransfer.getData('text/plain'))
            if (!t) return
            e.preventDefault(); saveBlock({ title: t.title, cat: t.cat, day, start: fitDay(minuteAt(e.clientY) - 15, 45), dur: 45 }); removeThought(t.id)
          }}>
          {Array.from({ length: (CLOSE - OPEN) / 60 + 1 }, (_, i) => OPEN + i * 60).map(t => (
            <div key={t} className="absolute inset-x-0 flex items-center gap-3" style={{ top: y(t) - 8 }}><span className="w-10 text-right text-[11px] text-soft">{clock(t)}</span><i className="h-px flex-1 bg-[var(--dot)26]" /></div>
          ))}
          <button aria-label="Etwas in meinen Tag eintragen" className="absolute inset-y-0 right-0 left-13 cursor-copy" onClick={e => (e.detail ? addAt(e.clientY) : setEditing(saveBlock({ title: '', cat: filter ?? 'mind', day, start: freeSlot(all, 60), dur: 60 })))} />
          {atSchool && (!filter || filter === atSchool.cat) && <div className="absolute right-0 left-13 overflow-hidden rounded-xl border-l-4 px-3 py-2" style={{ top: y(atSchool.start) + 1, height: (atSchool.dur / 60) * HOUR - 3, borderColor: COLOR[atSchool.cat], background: `repeating-linear-gradient(135deg, ${COLOR[atSchool.cat]}1c 0 10px, ${COLOR[atSchool.cat]}12 10px 20px), #ffffffa8` }}>
            <p className="text-[13px] font-semibold">{school.title}</p><p className="text-[11px] text-soft">bis {clock(atSchool.start + atSchool.dur)}</p>
            <div className="mt-2 flex flex-wrap gap-1.5">{longer.map(t => <button key={t} aria-pressed={atSchool.start + atSchool.dur === t} className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${atSchool.start + atSchool.dur === t ? 'bg-ink text-white' : 'bg-white/80 hover:bg-white'}`} onClick={() => schoolEnd(t)}>{clock(t)}</button>)}<button className="rounded-full bg-white/80 px-2.5 py-1 text-[11px] font-medium hover:bg-white" onClick={() => schoolEnd(0)}>frei</button></div>
          </div>}
          {list.map(b => {
            const on = drag?.id === b.id && drag.moved
            return (
              <div key={b.id} tabIndex={0} role="group" aria-label={`${b.title}, ${clock(b.start)}. Pfeiltasten verschieben, Enter benennt um.`} onKeyDown={key(b)} onDoubleClick={() => setEditing(b.id)}
                onPointerDown={e => { if (!(e.target as HTMLElement).closest('button, input')) { e.preventDefault(); e.currentTarget.focus(); setDrag({ id: b.id, mode: 'move', from: e.clientY, start: b.start, dur: b.dur, moved: false }) } }}
                className={`group absolute right-0 left-13 cursor-grab touch-none overflow-hidden rounded-xl border-l-4 px-3 py-1.5 select-none ${on ? 'z-10 scale-[1.02] cursor-grabbing shadow-xl shadow-[#a8605c]/30' : 'transition-all duration-200'}`}
                style={{ top: y(b.start) + 1, height: (b.dur / 60) * HOUR - 3, borderColor: COLOR[b.cat], background: on ? '#fff' : `color-mix(in srgb, ${COLOR[b.cat]} 24%, #fffc)` }}>
                {editing === b.id
                  ? <input autoFocus defaultValue={b.title} placeholder="Was hast du vor?" aria-label="Titel" className="w-full bg-transparent text-[13px] font-semibold outline-none"
                      onKeyDown={e => { if (e.key === 'Enter' || e.key === 'Escape') e.currentTarget.blur() }}
                      onBlur={e => { const title = e.target.value.trim(); if (title) saveBlock({ ...b, title }); else if (!b.title) removeBlock(b.id); setEditing(null) }} />
                  : <p className="truncate text-[13px] leading-tight font-semibold">{b.title}</p>}
                {b.dur >= 45 && <p className="text-[11px] text-soft">{on ? clock(b.start) : LABEL[b.cat]}</p>}
                <button aria-label={`Entfernen: ${b.title}`} onClick={() => removeBlock(b.id)} className="absolute top-1.5 right-1.5 rounded-full p-0.5 text-soft opacity-0 group-hover:opacity-100 focus-visible:opacity-100"><X size={13} /></button>
                <i onPointerDown={e => { e.stopPropagation(); e.preventDefault(); setDrag({ id: b.id, mode: 'size', from: e.clientY, start: b.start, dur: b.dur, moved: false }) }} className="absolute inset-x-0 bottom-0 h-2 cursor-ns-resize" />
              </div>
            )
          })}
          {showNow && <div className="pointer-events-none absolute right-0 left-10 flex items-center" style={{ top: y(nowMin) - 5 }} aria-hidden><Pearl color="var(--color-rose)" size={11} /><i className="h-0.5 flex-1 rounded bg-rose" /></div>}
        </div>
      </div>
    </Card>
  )
}

function OutOfMyHead() {
  const s = useApp(), { thoughts, filter, addThought, removeThought, saveBlock, day, addGoal, say } = s
  const [text, setText] = useState('')
  const list = thoughts.filter(t => !filter || t.cat === filter)
  const plan = (t: Thought) => {
    const start = freeSlot(blocksOn(s, day), 45)
    saveBlock({ title: t.title, cat: t.cat, day, start, dur: 45 }); removeThought(t.id); say(`Geplant für ${clock(start)} Uhr`)
  }
  return (
    <Card title="Raus aus dem Kopf" aside={thoughts.length ? `noch ${thoughts.length}` : ''}>
      <form onSubmit={e => { e.preventDefault(); if (text.trim()) addThought(text.trim(), filter ?? undefined); setText('') }}><input className="field mb-2" value={text} onChange={e => setText(e.target.value)} placeholder="Schreib einfach drauflos…" aria-label="Raus aus dem Kopf" /></form>
      <ul className="grid max-h-60 min-h-0 flex-1 content-start gap-1.5 overflow-y-auto xl:max-h-none">
        {list.map(t => (
          <li key={t.id} draggable onDragStart={e => e.dataTransfer.setData('text/plain', t.id)} className="group flex cursor-grab items-center gap-1.5 rounded-xl py-1.5 pr-1.5 pl-1.5 text-[13px] font-medium" style={{ background: `${COLOR[t.cat]}24` }}>
            <GripVertical size={13} className="shrink-0 text-soft/60" /><span className="min-w-0 flex-1 truncate" title={t.title}>{t.title}</span>
            <button className="text-soft opacity-0 group-hover:opacity-100 focus-visible:opacity-100" aria-label={`Loslassen: ${t.title}`} onClick={() => removeThought(t.id)}><X size={13} /></button>
            <button className="btn-soft !px-2.5 !py-1 !text-[11px]" data-tip="Als kleines Ziel für heute" onClick={() => { addGoal(t.title, { cat: t.cat }); removeThought(t.id); say('Jetzt ist es ein kleines Ziel') }}>Ziel</button>
            <button className="btn-soft !px-2.5 !py-1 !text-[11px]" data-tip="In meinen Tag legen" onClick={() => plan(t)}>Planen</button>
          </li>
        ))}
        {!list.length && <li className="py-4 text-center text-sm text-soft">Alles frei da oben.</li>}
      </ul>
    </Card>
  )
}

function FocusCard() {
  const f = useFocusClock(), { focusStart, focusPause, focusReset, focusFor, bigGoals } = useApp()
  return (
    <Card title="Fokus" aside={
      <select aria-label="Dauer" className="rounded-full bg-white/70 px-2 py-0.5 text-xs" value={f.total / 60} onChange={e => focusReset(+e.target.value)}>{[5, 15, 25, 50].map(m => <option key={m} value={m}>{m} min</option>)}</select>
    }>
      <div className="flex flex-1 flex-col items-center justify-center gap-3">
        <Ring value={(f.left / f.total) * 100} size={126} stroke={10}>
          <p className="big text-3xl" role="timer">{f.text}</p>
          <select aria-label="Wofür ist die Zeit?" value={f.goalId} onChange={e => focusFor(e.target.value)} className="w-24 truncate rounded bg-transparent text-center text-xs text-soft outline-none focus:bg-white"><option value="">eine Sache</option>{bigGoals.filter(g => g.unit === 'Stunden').map(g => <option key={g.id} value={g.id}>{g.cat === 'study' ? `Lernen: ${g.dream}` : g.dream}</option>)}</select>
        </Ring>
        <div className="flex gap-2">
          <button className="btn-pink flex items-center gap-1.5 !px-4 !text-[13px]" onClick={f.running ? focusPause : focusStart}>{f.running ? <><Pause size={13} />Pause</> : <><Play size={13} />Start</>}</button>
          <button className="icon-btn" aria-label="Timer zurücksetzen" onClick={() => focusReset()}><RotateCcw size={14} /></button>
        </div>
      </div>
    </Card>
  )
}

function Water() {
  const { water, day, setWater } = useApp(), n = water[day] ?? 0
  return (
    <Card title="Wasser" aside={`${n} von 8`}>
      <div className="grid flex-1 grid-cols-4 content-center gap-2">
        {Array.from({ length: 8 }, (_, i) => (
          <button key={i} aria-label={`${i + 1} ${i ? 'Gläser' : 'Glas'}`} aria-pressed={i < n} onClick={() => setWater(i + 1 === n ? i : i + 1)} className="relative h-12 overflow-hidden rounded-md rounded-b-2xl bg-white/80 shadow-sm transition hover:-translate-y-0.5">
            <i className="absolute inset-x-0.5 bottom-0.5 rounded-b-[14px] bg-gradient-to-b from-[#8fb5f6] to-[var(--end)] transition-[height] duration-500" style={{ height: i < n ? '76%' : 0 }} />
          </button>
        ))}
      </div>
      <p className="mt-2 text-xs text-soft">{n >= 8 ? 'Alle acht. Super.' : n >= 6 ? 'Fast geschafft' : n ? `Noch ${8 - n}, ganz in Ruhe` : 'Fang mit einem Glas an'}</p>
    </Card>
  )
}

const MOODS: [number, string, string[]][] = [[25, 'ziemlich leer', ['Nur eine Sache', 'Tee und eine Decke', 'Früh ins Bett']], [50, 'geht so', ['Mit dem Leichten anfangen', 'Kurz an die Luft', 'Eine Sache absagen']], [78, 'gute Energie', ['Das Schwerste zuerst', 'Dann etwas Bewegung', 'Abends etwas Schönes']], [101, 'voller Kraft', ['Das Große zuerst', 'Dann ans Projekt', 'Und dazu tanzen']]]
function Energy() {
  const { energy, day, setEnergy } = useApp(), v = energy[day] ?? 50
  const [, mood, tips] = MOODS.find(([m]) => v < m)!
  return (
    <Card title="Energie heute" aside="Zieh am Regler">
      <p className="flex items-baseline gap-2"><span className="big text-4xl">{v}</span><span className="text-sm">{mood}</span></p>
      <Slider label="Energie heute" value={v} onChange={setEnergy} gradient="linear-gradient(90deg,#f5d9a8,var(--mid),var(--color-rose))" />
      <p className="mt-1 text-xs text-soft">Gut für heute</p>
      <ul className="mt-1 grid gap-1 text-[13px] font-medium">{tips.map((t, i) => <li key={t} className="flex items-center gap-2"><Pearl area={(['study', 'body', 'mind'] as const)[i]} />{t}</li>)}</ul>
    </Card>
  )
}

export function Today() {
  const s = useApp(), { day, openGoal } = s
  return (
    <div className="flex flex-col xl:h-full xl:min-h-[750px]">
      <PageHeader over={`${longDate(day)}, eins nach dem anderen`} lead="Heute, ganz" accent="ohne Eile"><CategoryChips /></PageHeader>
      <div className="grid flex-1 gap-3 md:grid-cols-2 xl:min-h-0 xl:grid-cols-[1fr_1.15fr_.95fr] xl:grid-rows-[minmax(0,1fr)]">
        <MyDay />
        <div className="flex min-h-0 flex-col gap-3 [&>*:first-child]:min-h-40 [&>*:first-child]:flex-1">
          <OutOfMyHead />
          <div className="grid grid-cols-2 gap-3"><FocusCard /><Water /></div>
          <Energy />
        </div>
        <div className="flex min-h-0 flex-col gap-3 md:col-span-2 xl:col-span-1">
          <TodayGoals className="min-h-44 flex-1" />
          <HabitsToday />
          <div className="grid grid-cols-2 gap-3">
            {s.bigGoals.slice(0, 4).map(g => { const v = percentOf(g, s, day); return (
              <button key={g.id} onClick={() => openGoal(g.id)} className="card !rounded-2xl !p-3 text-left transition hover:-translate-y-0.5">
                <span className="flex w-full justify-between gap-1 text-xs font-semibold"><span className="truncate">{g.dream}</span><span className="whitespace-nowrap"><Num value={v} suffix=" %" /></span></span><span className="mt-0.5 mb-2 truncate text-[11px] text-soft">{progressText(g, progressAt(g, s, day))}</span><Bar value={v} color={COLOR[g.cat]} />
              </button>) })}
          </div>
        </div>
      </div>
    </div>
  )
}
