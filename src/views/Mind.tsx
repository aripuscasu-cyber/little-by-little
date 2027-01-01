import { ArrowRight, Check, RefreshCw, Wind } from 'lucide-react'
import { useState } from 'react'
import { COLOR } from '../lib/categories'
import { MONTHS, MONTH_LENGTH, MONTH_START, monthOf, shortDate, weekday } from '../lib/dates'
import { goalsOn } from '../lib/select'
import { useApp } from '../store'
import { useTick } from '../components/GoalList'
import { Card, PageHeader, Tick } from '../components/ui'

/** One hue from light to dark: the better the day, the deeper the violet. */
const MOODS = [
  { value: 1, label: 'Schwer', color: '#efe3f3' }, { value: 2, label: 'Nicht so gut', color: '#dcc6e8' }, { value: 3, label: 'Okay', color: '#c3a2da' },
  { value: 4, label: 'Gut', color: '#a67bcd' }, { value: 5, label: 'Richtig gut', color: '#8450b4' },
]
const WORDS = ['ruhig', 'müde', 'nervös', 'stolz', 'dankbar', 'überfordert', 'einsam', 'verliebt', 'wütend', 'traurig', 'hoffnungsvoll', 'gelangweilt']
const TIME = ['Zehn Minuten ohne Handy', 'Ein warmes Bad oder eine lange Dusche', 'Lieblingslied, Augen zu', 'Eine Seite Tagebuch', 'Tee trinken und nur Tee trinken', 'Kurz raus, ohne Ziel', 'Masken-Abend', 'Fünf tiefe Atemzüge am Fenster', 'Eine Kerze und ein Kapitel', 'Still werden oder beten', 'Eine Stunde früher ins Bett', 'Etwas malen, das niemand sieht']

const Face = ({ value, size = 40 }: { value: number; size?: number }) => {
  const m = MOODS[value - 1], ink = value > 3 ? '#fff' : '#4d2f5f', bend = (value - 3) * 3.6
  return <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden><circle cx="20" cy="20" r="18.5" fill={m.color} /><circle cx="13.5" cy="16.5" r="2.1" fill={ink} /><circle cx="26.5" cy="16.5" r="2.1" fill={ink} /><path d={`M12.5 ${26 - bend / 3}Q20 ${26 + bend} 27.5 ${26 - bend / 3}`} fill="none" stroke={ink} strokeWidth="2.4" strokeLinecap="round" /></svg>
}

function CheckIn() {
  const { moods, day, setMood, say } = useApp(), mood = moods[day]
  const toggle = (w: string) => setMood({ words: mood?.words.includes(w) ? mood.words.filter(x => x !== w) : [...(mood?.words ?? []), w] })
  return (
    <Card title="Wie geht es mir heute?" aside={mood && MOODS[mood.value - 1].label}>
      <div className="grid grid-cols-5 gap-1" role="radiogroup" aria-label="Wie geht es mir heute?">{MOODS.map(m => { const on = mood?.value === m.value; return (
        <button key={m.value} role="radio" aria-checked={on} onClick={() => { if (!mood) say('Schön, dass du nachgefühlt hast.'); setMood({ value: m.value }) }} className={`grid justify-items-center gap-1.5 rounded-2xl px-0.5 py-2 text-[11px] font-medium transition hover:bg-white/70 ${on ? 'bg-white shadow-sm' : mood ? 'opacity-55' : ''}`}><span className={`transition ${on ? 'scale-115' : ''}`}><Face value={m.value} /></span>{m.label}</button>) })}</div>
      <div className="mt-2 flex flex-wrap gap-1.5">{WORDS.map(w => { const on = !!mood?.words.includes(w); return <button key={w} aria-pressed={on} onClick={() => toggle(w)} className="rounded-full px-2.5 py-1 text-xs font-medium transition" style={{ background: on ? '#6f4496' : '#ffffffb0', color: on ? '#fff' : undefined }}>{w}</button> })}</div>
      <textarea key={day} value={mood?.note ?? ''} onChange={e => setMood({ note: e.target.value })} aria-label="Ein Satz zu heute" placeholder="Ein Satz dazu, wenn du magst…" className="field mt-3 min-h-14 flex-1 resize-none" />
      {mood?.value === 1 && <p className="fade mt-2 rounded-xl bg-white/70 p-2.5 text-xs leading-relaxed text-soft">Solche Tage gibt es. Du musst da nicht allein durch: Sprich mit jemandem, dem du vertraust. In Deutschland hört dir auch die <b className="text-ink">Nummer gegen Kummer, 116 111</b>, kostenlos und anonym zu.</p>}
    </Card>
  )
}

function MoodMonth() {
  const { moods, day, setDay } = useApp(), m = monthOf(day), start = MONTH_START[m], days = Array.from({ length: MONTH_LENGTH[m] }, (_, i) => start + i)
  const seen = days.filter(d => moods[d]), count: Record<string, number> = {}
  for (const d of seen) for (const w of moods[d].words) count[w] = (count[w] ?? 0) + 1
  const often = Object.entries(count).sort((a, b) => b[1] - a[1]).slice(0, 3)
  return (
    <Card title={`Mein ${MONTHS[m]}`} aside={seen.length ? `${seen.length} ${seen.length === 1 ? 'Tag' : 'Tage'} nachgefühlt` : ''} className="flex-1">
      <div className="grid flex-1 grid-cols-7 content-center justify-items-center gap-1 text-[11px] tabular-nums">
        {['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map(d => <span key={d} className="text-[10px] text-soft">{d}</span>)}
        {days.map((d, i) => { const x = moods[d]; return <button key={d} onClick={() => setDay(d)} aria-label={`${shortDate(d)}${x ? `: ${MOODS[x.value - 1].label}` : ''}`} data-tip={x ? `${shortDate(d)}: ${MOODS[x.value - 1].label}${x.words.length ? `\n${x.words.join(', ')}` : ''}` : undefined}
          className={`grid size-8 place-items-center rounded-full transition hover:scale-110 ${d === day ? 'ring-2 ring-berry ring-offset-1 ring-offset-white/60' : ''} ${x ? '' : 'bg-white/45 text-faint'}`} style={{ gridColumnStart: i ? undefined : weekday(start) + 1 }}>{x ? <Face value={x.value} size={32} /> : i + 1}</button> })}
      </div>
      <p className="mt-2 text-xs text-soft">{often.length ? `Am häufigsten: ${often.map(([w]) => w).join(', ')}` : 'Mit der Zeit siehst du hier, was dir guttut.'}</p>
    </Card>
  )
}

function Worries() {
  const { worries, addWorry, stepWorry, releaseWorry, say } = useApp()
  const [text, setText] = useState(''), [leaving, setLeaving] = useState<string | null>(null)
  const open = worries.filter(w => !w.released), gone = worries.length - open.length
  const release = (id: string) => { setLeaving(id); setTimeout(() => { releaseWorry(id); setLeaving(null); say('Losgelassen.') }, 650) }
  return (
    <Card title="Sorgen ablegen" aside={gone ? `${gone} losgelassen` : ''} className="min-h-64 flex-1">
      <form className="flex gap-2" onSubmit={e => { e.preventDefault(); if (text.trim()) addWorry(text.trim()); setText('') }}><input className="field" value={text} onChange={e => setText(e.target.value)} aria-label="Was macht dir Sorgen?" placeholder="Was liegt dir auf dem Herzen?" maxLength={200} /><button className="btn-pink !px-4">Ablegen</button></form>
      <ul className="mt-3 grid min-h-0 flex-1 content-start gap-2 overflow-y-auto">{open.map(w => (
        <li key={w.id} className={`rounded-2xl bg-white/70 p-3 transition duration-600 ease-in ${leaving === w.id ? '-translate-y-16 scale-75 opacity-0 blur-sm' : ''}`}>
          <p className="text-[13px] leading-snug font-medium">{w.text}</p>
          {w.step ? <p className="mt-1.5 flex items-center gap-1.5 text-xs text-soft"><ArrowRight size={12} className="shrink-0" />Nächster Schritt: {w.step}</p>
            : <form className="mt-2" onSubmit={e => { e.preventDefault(); const t = String(new FormData(e.currentTarget).get('s')).trim(); if (t) { stepWorry(w.id, t); say('Steht bei deinen Zielen für heute') } }}><input name="s" className="w-full rounded-lg bg-(--paper) px-2.5 py-1.5 text-xs outline-none focus:ring-2 focus:ring-rose/40" aria-label={`Kleiner Schritt für: ${w.text}`} placeholder="Was wäre ein winziger nächster Schritt? (Enter)" /></form>}
          <div className="mt-2 flex items-center justify-between text-[11px] text-soft">seit {shortDate(w.day)}<button className="btn-soft flex items-center gap-1.5 text-ink" disabled={!!leaving} onClick={() => release(w.id)}><Wind size={12} />Loslassen</button></div>
        </li>))}
        {!open.length && <li className="m-auto max-w-60 py-6 text-center text-sm text-soft">{gone ? 'Gerade ist nichts da. Durchatmen.' : 'Schreib eine Sorge auf. Dann muss dein Kopf sie nicht mehr allein tragen.'}</li>}
      </ul>
    </Card>
  )
}

function Thanks() {
  const { thanks, day, setThanks } = useApp(), today = thanks[day] ?? []
  const before = Object.entries(thanks).filter(([d]) => +d < day).flatMap(([d, list]) => list.filter(t => t.trim()).map(t => ({ d: +d, t }))).sort((a, b) => b.d - a.d)
  return (
    <Card title="Dafür bin ich dankbar" aside={`${today.filter(t => t.trim()).length} von 3`}>
      <div className="grid gap-2">{[0, 1, 2].map(i => <label key={i} className="flex items-center gap-2.5"><span className="grid size-6 shrink-0 place-items-center rounded-full text-xs font-semibold text-white transition" style={{ background: today[i]?.trim() ? COLOR.mind : '#d9c5e3' }}>{today[i]?.trim() ? <Check size={13} strokeWidth={3} /> : i + 1}</span><input className="field" value={today[i] ?? ''} onChange={e => setThanks(i, e.target.value)} aria-label={`Dankbar, Nummer ${i + 1}`} placeholder={['Ein Mensch', 'Ein Moment', 'Eine Kleinigkeit'][i]} maxLength={120} /></label>)}</div>
      {before.length > 0 && <div className="mt-3 border-t border-[var(--color-track)] pt-2"><p className="mb-1 text-[11px] text-soft">Aus deinem Glas</p><ul className="grid max-h-24 gap-1 overflow-y-auto text-xs">{before.slice(0, 20).map((x, i) => <li key={i} className="flex justify-between gap-3"><span className="font-serif text-[15px] leading-tight">{x.t}</span><span className="shrink-0 text-soft">{shortDate(x.d)}</span></li>)}</ul></div>}
    </Card>
  )
}

function MeTime() {
  const s = useApp(), tick = useTick(), { day } = s
  const [turn, setTurn] = useState(0)
  const list = Array.from({ length: 6 }, (_, i) => TIME[(day * 5 + turn * 6 + i) % TIME.length]), today = goalsOn(s.goals, day)
  return (
    <Card title="Ich-Zeit" aside={<button className="flex items-center gap-1 hover:text-ink" onClick={() => setTurn(t => t + 1)}><RefreshCw size={11} />andere Ideen</button>} className="flex-1">
      <ul className="grid flex-1 content-start gap-3.5 pt-1">{list.map(t => { const g = today.find(x => x.title === t && x.care); return <li key={t} className="flex items-center gap-2.5 text-[13px] font-medium"><Tick label={t} area="mind" done={!!g?.done} onClick={() => { if (!g) { s.addGoal(t, { cat: 'mind', care: true, done: true }); s.say('Das war für dich.') } else if (g.done) s.removeGoal(g.id); else tick(g) }} /><span className={g?.done ? 'text-faint line-through' : ''}>{t}</span></li> })}</ul>
    </Card>
  )
}

export function Mind() {
  return (
    <div className="flex flex-col xl:h-full xl:min-h-[690px]">
      <PageHeader over="Gefühle, Sorgen und Zeit nur für mich" lead="Wie geht es" accent="mir?" />
      <div className="grid flex-1 gap-3 md:grid-cols-2 xl:min-h-0 xl:grid-cols-3">
        <div className="flex min-h-0 flex-col gap-3"><CheckIn /><MoodMonth /></div>
        <div className="flex min-h-0 flex-col gap-3"><Worries /></div>
        <div className="flex min-h-0 flex-col gap-3 md:col-span-2 xl:col-span-1"><Thanks /><MeTime /></div>
      </div>
    </div>
  )
}
