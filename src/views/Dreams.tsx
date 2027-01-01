import { ArrowRight, Check, ImagePlus, Plus } from 'lucide-react'
import { useRef, useState } from 'react'
import { COLOR } from '../lib/categories'
import { shortDate } from '../lib/dates'
import { shrink } from '../lib/photo'
import { forecast, num, pagesGoal, percentOf, progressAt, progressText, withUnit } from '../lib/select'
import { useApp } from '../store'
import { DreamArt } from '../components/DreamArt'
import { NewGoalModal } from '../components/NewGoalModal'
import { Bar, Card, Num, PageHeader, Pearl, Ring } from '../components/ui'

export function Dreams() {
  const s = useApp(), { day, bigGoals } = s
  const [picked, setPicked] = useState<string | null>(null), [adding, setAdding] = useState(false)
  const file = useRef<HTMLInputElement>(null)
  const list = bigGoals.map(g => ({ g, v: percentOf(g, s, day) }))
  const closest = [...list].filter(x => x.v < 100).sort((a, b) => b.v - a.v)[0] ?? list[0]
  const shown = list.find(x => x.g.id === picked) ?? closest
  const all = list.length ? list.reduce((t, x) => t + x.v, 0) / list.length : 0
  const g = shown?.g, left = g ? g.target - progressAt(g, s, day) : 0, money = g?.unit === 'Euro', f = g && forecast(g, s, day)
  const habitOf = s.habits.find(h => h.id === g?.habitId)
  const next = g?.milestones.find(m => m.doneDay === null)
  const step = !g || g.kind === 'milestones' ? 0 : g.kind === 'habit' ? 1 : g.kind === 'pages' ? pagesGoal(s.pagePlan, day) : Math.min(left, money ? 10 : 1)
  const title = !g ? '' : g.kind === 'pages' ? `${step} Seiten lesen` : g.kind === 'habit' ? habitOf?.title ?? g.dream : g.kind === 'milestones' ? next?.title ?? g.dream : money ? `${num(step)} € für ${g.dream}` : `${withUnit(step, g.unit)}: ${g.dream}`
  const added = g && s.goals.some(x => x.goalId === g.id && x.day === day && x.title === title)
  return (
    <div className="flex flex-col lg:h-full lg:min-h-[680px]">
      <PageHeader over="Sie bekommen Farbe, je näher ich komme" lead="Meine" accent="Träume"><button className="chip" onClick={() => setAdding(true)}><Plus size={14} />Neuer Traum</button></PageHeader>
      <div className="grid flex-1 gap-3 lg:min-h-0 lg:grid-cols-[1fr_16rem]">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4 lg:min-h-0 lg:auto-rows-[minmax(14rem,1fr)] lg:overflow-y-auto">
          {list.map(({ g, v }) => (
            <button key={g.id} aria-pressed={shown?.g.id === g.id} onClick={() => setPicked(g.id)} className={`card !p-2.5 text-left transition hover:-translate-y-0.5 ${shown?.g.id === g.id ? 'ring-2 ring-rose/60 ring-inset' : ''}`}>
              <DreamArt name={g.art} image={g.image} percent={v} className="min-h-32 w-full flex-1" />
              <span className="absolute top-4.5 right-4.5 rounded-full bg-white/90 px-2.5 py-0.5 text-xs font-semibold tabular-nums shadow-sm"><Num value={v} suffix=" %" /></span>
              <span className="mt-2.5 px-1 text-[13px] font-semibold">{g.dream}</span><span className="mb-2 px-1 text-xs text-soft">{progressText(g, progressAt(g, s, day))}</span><Bar value={v} color={COLOR[g.cat]} />
            </button>
          ))}
        </div>
        <div className="flex min-h-0 flex-col gap-3">
          {g && f && <Card title={g.id === closest?.g.id && shown.v ? 'Am nächsten dran' : 'Dieser hier'} className="shrink-0">
            <p className="font-serif text-[1.7rem] leading-tight text-berry">{g.dream}</p>
            <p className="mt-1.5 text-[13px] leading-snug text-soft">{f.reached ? 'Geschafft. Schau dir das an.' : <>Noch {withUnit(left, g.unit)}. {f.weeks <= 1 ? 'Das ist eine Woche kleiner Schritte.' : f.weeks <= 3 ? `Das sind ${f.weeks} Wochen kleiner Schritte.` : `In deinem Tempo: ${f.month}.`}</>}</p>
            <Bar value={shown.v} color={COLOR[g.cat]} className="my-3 !h-2" />
            <ul className="mb-3 grid gap-1.5 text-xs">{g.milestones.map(m => <li key={m.id}><button className="flex w-full items-center gap-2 text-left" role="checkbox" aria-checked={m.doneDay !== null} onClick={() => s.toggleMilestone(g.id, m.id)}><Pearl area={g.cat} empty={m.doneDay === null} size={12} /><span className={m.doneDay !== null ? 'text-soft' : 'font-medium'}>{m.title}</span><span className="ml-auto text-faint">{m.doneDay !== null && shortDate(m.doneDay)}</span></button></li>)}</ul>
            {!f.reached && <button className={added ? 'btn-dark flex items-center justify-center gap-2' : 'btn-pink'} disabled={added} onClick={() => { s.addGoal(title, { cat: g.cat, goalId: g.id, amount: step || undefined }); s.say('Steht bei deinen kleinen Zielen für heute') }}>{added ? <><Check size={15} />Steht auf der Liste</> : 'Heute etwas dafür tun'}</button>}
            <div className="mt-2 flex justify-between text-xs font-medium"><button className="flex items-center gap-1 rounded-lg px-1.5 py-1 hover:bg-white" onClick={() => file.current?.click()}><ImagePlus size={13} />Mein eigenes Foto</button><button className="flex items-center gap-1 rounded-lg px-1.5 py-1 hover:bg-white" onClick={() => s.openGoal(g.id)}>Zum Plan<ArrowRight size={13} /></button></div>
            <input ref={file} type="file" accept="image/*" hidden onChange={async e => { const x = e.target.files?.[0]; e.target.value = ''; if (!x) return; try { s.updateBigGoal(g.id, { image: await shrink(x) }) } catch { s.say('Dieses Bild konnte ich nicht öffnen') } }} />
          </Card>}
          <Card title="Alle zusammen" className="flex-1"><div className="grid flex-1 place-items-center py-2"><Ring value={all} size={128}><p className="big text-3xl"><Num value={all} suffix=" %" /></p></Ring></div>
            <ul className="grid grid-cols-2 gap-x-2 gap-y-1 text-[11px]">{list.slice(0, 8).map(({ g }) => <li key={g.id} className="flex min-w-0 items-center gap-1.5"><i className="size-2 shrink-0 rounded-full" style={{ background: COLOR[g.cat] }} /><span className="truncate">{g.dream}</span></li>)}</ul></Card>
        </div>
      </div>
      {adding && <NewGoalModal onClose={() => setAdding(false)} />}
    </div>
  )
}
