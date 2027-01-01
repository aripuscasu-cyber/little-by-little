import { ArrowLeft, ArrowRight, Check, Pencil, Plus, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Backdrop } from '../components/Backdrop'
import { DreamArt } from '../components/DreamArt'
import { OFTEN } from '../components/HabitModal'
import { UNITS } from '../components/NewGoalModal'
import { BackupInput } from '../components/SettingsModal'
import { AreasEdit, HelloEdit, Label, PagesEdit, ThemePick, TimesEdit, pickStyle } from '../components/editors'
import { ICONS } from '../components/icons'
import { Bar, DateField } from '../components/ui'
import { GOALS, HABITS, HELLOS, MOTTOS, PAGES, ROLES, THEMES } from '../lib/catalog'
import { GERMAN, guessCategory, setAreas } from '../lib/categories'
import { MONTHS, YEAR, greeting, longDate, monthDate, monthOf, realDay, setYear } from '../lib/dates'
import { pickFrom, tripDue, uid, type GoalPick, type Setup } from '../lib/seed'
import type { Role, View } from '../lib/types'
import { paint, useApp } from '../store'
import { useCloud } from '../store/cloud'
import { thisYear } from '../store/people'

const DRAFT = 'little-by-little:entwurf'
const blank = (name: string): Setup => ({
  year: YEAR, start: realDay(), name, hello: HELLOS[0], motto: MOTTOS[0], theme: 'abend', role: 'anderes', school: { title: 'Termine', start: 540, ends: Array(7).fill(0), days: {} },
  labels: { ...GERMAN }, hidden: [], off: [], pagePlan: { from: 10, to: 20 }, goals: [], habits: [],
})
/** Answers given so far survive a reload. */
function draft(name: string): { a: Setup; step: number } {
  try { const d = JSON.parse(localStorage.getItem(DRAFT) ?? 'null'); if (d?.a?.labels && d.for === name) { setYear(d.a.year); return d } } catch { /* start over */ }
  return { a: blank(name), step: 0 }
}

const STEPS = ['name', 'start', 'hello', 'farbe', 'alltag', 'bereiche', 'ziele', 'details', 'gewohnheiten', 'seiten', 'fertig'] as const
type Step = (typeof STEPS)[number]
const ASK: Record<Step, [string, string, string]> = {
  name: ['Schön, dass du da bist.', 'Wie heißt', 'du?'], start: ['Ein Jahr muss nicht im Januar anfangen.', 'Ab wann', 'geht es los?'], hello: ['So spricht die App mit dir.', 'Wie möchtest du', 'begrüßt werden?'],
  farbe: ['Die ganze App färbt sich mit.', 'Welche Farbe', 'passt zu dir?'], alltag: ['Dann passt dein Tagesplan dazu.', 'Wie sieht dein', 'Alltag aus?'], bereiche: ['Deine kleinen Ziele bekommen Farben.', 'Was gehört zu', 'deinem Leben?'],
  ziele: ['Such dir aus, worauf du Lust hast. Drei bis fünf sind ein guter Anfang.', 'Was möchtest du', 'erreichen?'], details: ['Grob reicht. Alles lässt sich später ändern.', 'Wie viel und', 'bis wann?'],
  gewohnheiten: ['Klein und machbar.', 'Was willst du', 'regelmäßig tun?'], seiten: ['Nur, was du wirklich brauchst.', 'Was soll in', 'deine App?'], fertig: ['Schau noch einmal drüber.', 'Das ist', 'dein Jahr'],
}

export function Welcome({ onDone }: { onDone: () => void }) {
  const cloud = useCloud(x => x.state) !== 'local'
  const { finish, name, from, switchTo } = useApp()
  const [{ a, step }, setAll] = useState(() => draft(name)), box = useRef<HTMLDivElement>(null), file = useRef<HTMLInputElement>(null)
  const set = (p: Partial<Setup>) => setAll(x => ({ ...x, a: { ...x.a, ...p } }))
  const steps = STEPS.filter(x => x !== 'details' || a.goals.length), id = steps[Math.min(step, steps.length - 1)]
  const go = (to: number) => setAll(x => ({ ...x, step: Math.max(0, Math.min(steps.length - 1, to)) })), jump = (x: Step) => go(steps.indexOf(x))
  const end = () => { try { localStorage.removeItem(DRAFT) } catch { /* nothing there */ } }
  useEffect(() => { try { localStorage.setItem(DRAFT, JSON.stringify({ a, step, for: name })) } catch { /* only a comfort */ } }, [a, step, name])
  useEffect(() => { paint(a.theme); setAreas(a.labels, []) }, [a.theme, a.labels])
  useEffect(() => { box.current?.scrollTo({ top: 0 }); if (!box.current?.contains(document.activeElement)) box.current?.focus({ preventScroll: true }) }, [id])
  const [over, lead, accent] = ASK[id], last = id === 'fertig', ok = id !== 'name' || !!a.name.trim()
  const next = () => { if (!ok) return; if (!last) return go(step + 1); end(); finish(a); onDone() }
  return (
    <div className="fixed inset-0 flex items-center justify-center overflow-hidden p-3 sm:p-6">
      <Backdrop />
      <form onSubmit={e => { e.preventDefault(); next() }} className="card !flex max-h-full w-full max-w-3xl !p-0 backdrop-blur-md">
        <header className="px-5 pt-5 sm:px-8 sm:pt-7">
          <div className="mb-4 flex items-center gap-4"><span className="font-serif text-xl whitespace-nowrap text-berry italic">little by little</span><Bar value={((step + 1) / steps.length) * 100} /><span className="text-xs whitespace-nowrap text-soft tabular-nums">{Math.min(step + 1, steps.length)} von {steps.length}</span>
            {from && <button type="button" className="text-xs font-medium whitespace-nowrap text-soft hover:text-ink" onClick={() => { end(); switchTo(from) }}>Zurück zu {from.name || 'vorhin'}</button>}</div>
          <p className="text-sm text-soft">{over}</p>
          <h1 className="text-3xl leading-tight font-bold tracking-tight sm:text-4xl">{lead} <em className="font-serif text-[1.15em] font-normal text-berry">{accent}</em></h1>
        </header>
        <div ref={box} key={id} tabIndex={-1} className="view-enter min-h-52 flex-1 overflow-y-auto px-5 py-5 outline-none sm:px-8">
          {id === 'name' && <div className="grid gap-5">
            <input autoFocus className="field !rounded-2xl !px-5 !py-4 font-serif !text-3xl" aria-label="Dein Name" placeholder="Dein Name" maxLength={24} value={a.name} onChange={e => set({ name: e.target.value })} />
            <p className="max-w-lg text-sm leading-relaxed text-soft">Ich stelle dir jetzt ein paar Fragen, das dauert etwa fünf Minuten. Daraus wird dein eigenes Jahr. {cloud ? 'Es wird nur in deinem Claude-Konto gespeichert' : 'Alles bleibt auf diesem Gerät'}, und jede Antwort kannst du später ändern.</p>
            <button type="button" className="justify-self-start text-sm font-medium text-berry underline-offset-4 hover:underline" onClick={() => file.current?.click()}>Ich habe schon eine Sicherung</button><BackupInput input={file} onDone={end} /></div>}
          {id === 'start' && <StartStep a={a} set={set} />}
          {id === 'hello' && <div className="grid gap-5"><p className="rounded-2xl bg-white/70 px-5 py-4 text-2xl font-bold">{greeting(new Date().getHours(), a.hello)} <em className="font-serif text-[1.15em] font-normal text-berry">{a.name}</em></p><HelloEdit hello={a.hello} motto={a.motto} name={a.name} onChange={set} /></div>}
          {id === 'farbe' && <ThemePick value={a.theme} onChange={theme => set({ theme })} />}
          {id === 'alltag' && <div className="grid gap-5"><div className="grid gap-2 sm:grid-cols-2">{ROLES.map(([r, t, title, start, e]) => <button key={r} type="button" aria-pressed={a.role === r} onClick={() => set({ role: r, school: { ...a.school, title, start, ends: [e, e, e, e, e, 0, 0] } })} className={`px-4 py-3 text-sm font-semibold ${pickStyle(a.role === r)}`}>{t}</button>)}</div><TimesEdit school={a.school} onChange={p => set({ school: { ...a.school, ...p } })} /></div>}
          {id === 'bereiche' && <AreasEdit labels={a.labels} hidden={a.hidden} onChange={set} />}
          {id === 'ziele' && <GoalStep a={a} set={set} />}
          {id === 'details' && <div className="grid grid-cols-1 gap-3">{a.goals.map(g => <Detail key={g.key} g={g} a={a} set={set} />)}</div>}
          {id === 'gewohnheiten' && <HabitStep a={a} set={set} />}
          {id === 'seiten' && <PagesEdit off={a.off} onChange={off => set({ off })} />}
          {last && <Summary a={a} jump={jump} />}
        </div>
        <footer className="flex items-center justify-between gap-3 border-t border-white/70 px-5 py-4 sm:px-8">
          <button type="button" className={`btn-soft flex items-center gap-1.5 !py-2.5 !text-sm ${step ? '' : 'invisible'}`} onClick={() => go(step - 1)}><ArrowLeft size={15} />Zurück</button>
          <button className="btn-pink flex items-center gap-1.5 !px-6 !py-2.5 disabled:opacity-50" disabled={!ok}>{last ? 'Mein Jahr bauen' : id === 'ziele' && !a.goals.length ? 'Erst mal ohne' : 'Weiter'}<ArrowRight size={15} /></button>
        </footer>
      </form>
    </div>
  )
}

interface Props { a: Setup; set: (p: Partial<Setup>) => void }

function StartStep({ a, set }: Props) {
  const now = thisYear(), today = a.year === now ? realDay() : 1, [other, setOther] = useState(a.year === now && a.start !== realDay() && a.start !== 1)
  // Dates already chosen belong to the old beginning, so they are cleared with it.
  const pick = (year: number, start: number) => { setYear(year); setOther(false); set({ year, start, goals: a.goals.map(g => ({ ...g, due: null, month: null })) }) }
  const real = () => { setYear(now); return realDay() }
  const list: [string, string, boolean, () => void][] = []
  if (a.year <= now || now + 1 === a.year) {
    const on = a.year === now && !other
    list.push(['Ab heute', 'Vom heutigen Tag bis Silvester', on && a.start === today, () => pick(now, real())])
    if (!(a.year === now && today === 1)) list.push([`Seit dem 1. Januar ${now}`, 'Ich trage auch ein, was schon war', on && a.start === 1 && today !== 1, () => pick(now, 1)])
    list.push([`Ab dem 1. Januar ${now + 1}`, 'Ich bereite das nächste Jahr vor', a.year === now + 1 && !other, () => pick(now + 1, 1)])
  }
  return (
    <div className="grid gap-2.5">
      {list.map(([t, sub, on, act]) => <button key={t} type="button" aria-pressed={on} onClick={act} className={`px-5 py-3.5 ${pickStyle(on)}`}><span className="block font-semibold">{t}</span><span className="text-sm text-soft">{sub}</span></button>)}
      <div className={`px-5 py-3.5 ${pickStyle(other)}`}><button type="button" aria-pressed={other} className="block w-full text-left font-semibold" onClick={() => setOther(true)}>An einem anderen Tag</button>{other && <div className="mt-2 max-w-60"><DateField label="Mein erster Tag" value={a.start} onChange={d => d && set({ start: d })} /></div>}</div>
      <p className="text-sm text-soft">Dein Jahr {a.year} beginnt am <b className="text-ink">{longDate(a.start)}</b>.</p>
    </div>
  )
}

function GoalStep({ a, set }: Props) {
  const [text, setText] = useState(''), list = [...GOALS].sort((x, y) => +!!y.for?.includes(a.role) - +!!x.for?.includes(a.role) || +!!x.for - +!!y.for), own = a.goals.filter(g => !g.tpl)
  const add = () => { if (!text.trim()) return; set({ goals: [...a.goals, { key: uid(), title: text.trim(), cat: guessCategory(text), unit: 'Stunden', target: 40, due: null }] }); setText('') }
  return (
    <div className="grid gap-3">
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">{list.map(t => { const on = a.goals.some(g => g.tpl === t.id); return (
        <button key={t.id} type="button" aria-pressed={on} onClick={() => set({ goals: on ? a.goals.filter(g => g.tpl !== t.id) : [...a.goals, pickFrom(t)], habits: !on && t.habit && !a.habits.some(h => h.id === t.habit) ? [...a.habits, ...HABITS.filter(h => h.id === t.habit)] : a.habits })} className={`relative p-2 ${pickStyle(on)}`}>
          <DreamArt name={t.art} className="h-20 w-full !rounded-xl" />{on && <span className="pop absolute top-3.5 right-3.5 grid size-6 place-items-center rounded-full bg-(--btn) text-white"><Check size={14} strokeWidth={3} /></span>}
          <span className="block px-1 pt-2 pb-0.5 text-[13px] leading-tight font-semibold">{t.title}</span></button>) })}</div>
      {own.length > 0 && <ul className="flex flex-wrap gap-1.5">{own.map(g => <li key={g.key} className="chip !bg-white">{g.title}<button type="button" aria-label={`Entfernen: ${g.title}`} onClick={() => set({ goals: a.goals.filter(x => x.key !== g.key) })}><X size={13} /></button></li>)}</ul>}
      <div className="sticky -bottom-5 -mx-1 flex gap-2 rounded-2xl bg-(--paper) p-2 shadow-md"><input className="field" value={text} maxLength={48} aria-label="Eigenes Ziel" placeholder="Etwas ganz Eigenes…" onChange={e => setText(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); add() } }} /><button type="button" className="btn-pink flex items-center gap-1 !px-4" onClick={add}><Plus size={14} />Dazu</button></div>
    </div>
  )
}

function Detail({ g, a, set }: Props & { g: GoalPick }) {
  const t = GOALS.find(x => x.id === g.tpl), up = (p: Partial<GoalPick>) => set({ goals: a.goals.map(x => (x.key === g.key ? { ...x, ...p } : x)) })
  const label = 'min-w-0 text-xs font-medium text-soft', input = 'field mt-1 text-ink', today = Math.max(a.start, a.year === thisYear() ? realDay() : 1)
  const amount = <label className={label}>{g.unit === 'Euro' ? 'Wie viel Geld? (€)' : t?.kind === 'habit' ? 'Wie viele Trainings?' : 'Wie viel insgesamt?'}<input type="number" min={1} className={input} value={g.target || ''} onChange={e => up({ target: +e.target.value })} /></label>
  return (
    <section className="min-w-0 rounded-2xl bg-white/70 p-4">
      <div className="mb-2.5 flex items-center gap-3"><DreamArt name={t?.art ?? 'sky'} className="h-10 w-14 shrink-0 !rounded-lg" />{t?.id === 'reise' ? <p className="font-semibold">Meine Reise</p> : <input aria-label="Name des Ziels" className="min-w-0 flex-1 rounded-lg bg-transparent px-2 py-1 font-semibold outline-none focus:bg-white" maxLength={48} value={g.title} onChange={e => up({ title: e.target.value })} />}</div>
      <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 sm:grid-cols-3">
        {t?.id === 'reise' ? <>
          <label className={`${label} min-[420px]:col-span-2 sm:col-span-1`}>Wohin?<input className={input} list="orte" value={g.where ?? ''} maxLength={30} placeholder="Stadt oder Land" onChange={e => up({ where: e.target.value })} /><datalist id="orte">{['Prag', 'Paris', 'London', 'Barcelona'].map(x => <option key={x} value={x} />)}</datalist></label>{amount}
          <label className={label}>Wann?<select className={input} value={g.month ?? ''} onChange={e => { const month = e.target.value === '' ? null : +e.target.value; up({ month, due: tripDue(month, today) }) }}><option value="">noch offen</option>{MONTHS.map((m, i) => i >= monthOf(today) && <option key={m} value={i}>{m}</option>)}</select></label>
        </> : <>
          {t?.kind === 'pages' ? <><label className={label}>Seiten am Tag, zuerst<input type="number" min={1} max={200} className={input} value={a.pagePlan.from || ''} onChange={e => set({ pagePlan: { ...a.pagePlan, from: +e.target.value } })} /></label><label className={label}>Seiten am Tag im Dezember<input type="number" min={1} max={200} className={input} value={a.pagePlan.to || ''} onChange={e => set({ pagePlan: { ...a.pagePlan, to: +e.target.value } })} /></label></>
            : t?.kind === 'milestones' ? <p className="self-center text-sm text-soft min-[420px]:col-span-2">{t.steps.join(' → ')}</p> : amount}
          {!t && <label className={label}>Gezählt in<select className={input} value={g.unit} onChange={e => up({ unit: e.target.value })}>{UNITS.map(u => <option key={u}>{u}</option>)}</select></label>}
          {t?.kind !== 'pages' && <div className={label}>Bis wann? (wenn du magst)<div className="mt-1"><DateField label={`${g.title}: bis wann?`} className="field text-ink" value={g.due} min={today + 1} onChange={due => up({ due })} /></div></div>}
        </>}
      </div>
    </section>
  )
}

function HabitStep({ a, set }: Props) {
  const [text, setText] = useState(''), all = [...HABITS, ...a.habits.filter(h => !HABITS.some(t => t.id === h.id))]
  const needs = new Set(a.goals.map(g => GOALS.find(t => t.id === g.tpl)?.habit))
  const add = () => { const t = text.trim(); if (!t) return; set({ habits: [...a.habits, { id: uid(), title: t, short: t, cat: guessCategory(t), icon: 'star' }] }); setText('') }
  return (
    <div className="grid gap-3">
      <div className="grid gap-2 sm:grid-cols-2">{all.map(t => { const h = a.habits.find(x => x.id === t.id), Icon = ICONS[t.icon] ?? ICONS.star; return (
        <div key={t.id} className={`flex items-center gap-2 pr-3 ${pickStyle(!!h)}`}>
          <button type="button" aria-pressed={!!h} onClick={() => set({ habits: h ? a.habits.filter(x => x.id !== t.id) : [...a.habits, t] })} className="flex min-w-0 flex-1 items-center gap-3 py-3 pl-3.5 text-left"><Icon size={17} className="shrink-0 text-rose" /><span className="min-w-0"><span className="block text-sm font-semibold">{t.title}</span>{needs.has(t.id) && <span className="block text-[11px] text-soft">gehört zu deinem Ziel</span>}</span></button>
          {h && <select aria-label={`Wie oft: ${t.title}`} className="rounded-lg bg-track px-1.5 py-1 text-xs" value={h.week?.[0] ?? 0} onChange={e => { const n = +e.target.value; set({ habits: a.habits.map(x => (x.id === t.id ? { ...x, week: n ? [n, n] : undefined } : x)) }) }}>{OFTEN.map(([n, x]) => <option key={n} value={n}>{x}</option>)}</select>}
        </div>) })}</div>
      <div className="flex gap-2"><input className="field" value={text} maxLength={40} aria-label="Eigene Gewohnheit" placeholder="Etwas Eigenes…" onChange={e => setText(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); add() } }} /><button type="button" className="btn-pink flex items-center gap-1 !px-4" onClick={add}><Plus size={14} />Dazu</button></div>
    </div>
  )
}

function Summary({ a, jump }: { a: Setup; jump: (s: Step) => void }) {
  const times = a.school.ends.some(e => e > 0), pages = PAGES.filter(([id]) => !a.off.includes(id as View)).length
  const rows: [Step, string, string][] = [
    ['name', 'Name', a.name], ['start', 'Start', `${monthDate(a.start)} ${a.year}`], ['hello', 'Begrüßung', `${a.hello[1]} ${a.name}. „${a.motto}“`], ['farbe', 'Farbe', THEMES.find(([t]) => t === a.theme)?.[1] ?? 'Meine eigene'],
    ['alltag', 'Alltag', `${ROLES.find(([r]) => r === (a.role as Role))?.[1]}${times ? '' : ', ohne feste Zeiten'}`], ['bereiche', 'Bereiche', `${Object.keys(a.labels).length - a.hidden.length} Farben`],
    ['ziele', 'Große Ziele', a.goals.map(g => (g.tpl === 'reise' ? `Reise${g.where ? `: ${g.where}` : ''}` : g.title)).join(', ') || 'noch keine'], ['gewohnheiten', 'Gewohnheiten', a.habits.map(h => h.title).join(', ') || 'noch keine'], ['seiten', 'Seiten', `${pages} von ${PAGES.length} dazu gewählt`],
  ]
  return <ul className="grid gap-1.5">{rows.map(([id, t, v]) => <li key={id}><button type="button" onClick={() => jump(id)} aria-label={`${t} ändern`} className="flex w-full items-center gap-4 rounded-2xl bg-white/70 px-4 py-2.5 text-left hover:bg-white"><span className="w-24 shrink-0 text-xs font-semibold text-soft">{t}</span><span className="min-w-0 flex-1 text-sm font-medium">{v}</span><Pencil size={14} className="shrink-0 text-faint" /></button></li>)}<li className="pt-1"><Label>Passt alles? Dann geht es los.</Label></li></ul>
}
