import { Check } from 'lucide-react'
import type { CSSProperties, ReactNode } from 'react'
import { HELLOS, MOTTOS, PAGES, THEMES } from '../lib/catalog'
import { CATEGORIES, COLOR, ENGLISH, GERMAN } from '../lib/categories'
import { WEEKDAYS, clock, minutesOf } from '../lib/dates'
import type { Category, Data, School, Theme } from '../lib/types'
import { Slider } from './ui'

/* The same small editors are used by the questions at the beginning and by the settings. */

export const pickStyle = (on: boolean) => `rounded-2xl text-left transition ${on ? 'bg-white shadow-md ring-2 ring-rose' : 'bg-white/60 shadow-sm hover:bg-white/90'}`
export const Label = ({ children }: { children: ReactNode }) => <p className="mb-1.5 text-xs font-semibold">{children}</p>

const look = (t: Theme) => (t === 'abend' ? 'linear-gradient(135deg,#fde3c8,#f3b3ae 60%,#e56a86)' : `linear-gradient(135deg, oklch(.94 .05 ${t + 30}), oklch(.82 .1 ${t}) 60%, oklch(.6 .14 ${t}))`)
const RAINBOW = `linear-gradient(90deg, ${Array.from({ length: 13 }, (_, i) => `oklch(.74 .13 ${i * 30})`).join(',')})`

export function ThemePick({ value, onChange }: { value: Theme; onChange: (t: Theme) => void }) {
  return (
    <div className="grid gap-4">
      <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">{THEMES.map(([t, name]) => (
        <button key={name} type="button" aria-pressed={value === t} onClick={() => onChange(t)} className={`swatch p-2 ${pickStyle(value === t)}`}>
          <span className="grid h-14 place-items-center rounded-xl" style={{ background: look(t) }}>{value === t && <Check size={20} color="#fff" strokeWidth={3} />}</span><span className="mt-1.5 block text-center text-[13px] font-semibold">{name}</span>
        </button>))}</div>
      <div><Label>Oder genau meine Farbe</Label>
        <div className="hue rounded-full px-1" style={{ background: RAINBOW }}><Slider label="Eigener Farbton" value={value === 'abend' ? 20 : value} max={360} onChange={onChange} gradient="none" /></div></div>
    </div>
  )
}

export function HelloEdit({ hello, motto, name, onChange }: Pick<Data, 'hello' | 'motto' | 'name'> & { onChange: (p: Partial<Pick<Data, 'hello' | 'motto'>>) => void }) {
  const who = name.trim() || 'du'
  return (
    <div className="grid gap-4">
      <div><Label>Wie soll die App mich begrüßen?</Label>
        <div className="grid gap-2 sm:grid-cols-2">{HELLOS.map(h => { const on = h.every((x, i) => x === hello[i]); return <button key={h[0]} type="button" aria-pressed={on} onClick={() => onChange({ hello: h })} className={`px-4 py-2.5 text-sm font-semibold ${pickStyle(on)}`}>{h[0]} <em className="font-serif text-lg font-normal text-berry">{who}</em></button> })}</div></div>
      <div className="grid grid-cols-3 gap-2">{['Morgens, 6 bis 12', 'Tagsüber', 'Abends, ab 18'].map((t, i) => <label key={t} className="text-[11px] text-soft">{t}<input className="field mt-1 !px-2.5 text-ink" value={hello[i] ?? ''} maxLength={30} onChange={e => onChange({ hello: [0, 1, 2].map(k => (k === i ? e.target.value : hello[k] ?? '')) })} /></label>)}</div>
      <div><Label>Mein Satz für dieses Jahr</Label>
        <input className="field" aria-label="Mein Satz für dieses Jahr" value={motto} maxLength={50} onChange={e => onChange({ motto: e.target.value })} />
        <div className="mt-2 flex flex-wrap gap-1.5">{MOTTOS.map(m => <button key={m} type="button" className={`chip ${m === motto ? '!bg-ink text-white' : ''}`} onClick={() => onChange({ motto: m })}>{m}</button>)}</div></div>
    </div>
  )
}

export function TimesEdit({ school, onChange }: { school: School; onChange: (p: Partial<School>) => void }) {
  const usual = school.ends.find(e => e > 0) ?? Math.min(1380, school.start + 480)
  const set = (i: number, end: number) => onChange({ ends: Array.from({ length: 7 }, (_, k) => (k === i ? end : school.ends[k] ?? 0)) })
  return (
    <div className="grid gap-3">
      <div className="grid grid-cols-2 gap-3"><label className="text-xs font-semibold">Wie heißt das im Kalender?<input className="field mt-1.5 font-normal" value={school.title} maxLength={20} onChange={e => onChange({ title: e.target.value })} /></label>
        <label className="text-xs font-semibold">Beginnt um<input type="time" className="field mt-1.5 font-normal" value={clock(school.start).padStart(5, '0')} onChange={e => { if (e.target.value) onChange({ start: minutesOf(e.target.value) }) }} /></label></div>
      <div><Label>An diesen Tagen, bis wann?</Label>
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">{WEEKDAYS.map((d, i) => { const end = school.ends[i] ?? 0; return (
          <div key={d} className={`rounded-xl p-1.5 ${end ? 'bg-white/90 shadow-sm' : 'bg-white/40'}`}>
            <button type="button" aria-pressed={end > 0} aria-label={`${d}: ${end ? 'feste Zeit' : 'frei'}`} onClick={() => set(i, end ? 0 : usual)} className="flex w-full items-center justify-between px-1 text-xs font-semibold">{d.slice(0, 2)}<span className={`grid size-4.5 place-items-center rounded-full ${end ? 'bg-(--btn) text-white' : 'bg-track'}`}>{end > 0 && <Check size={11} strokeWidth={3} />}</span></button>
            {end > 0 ? <input type="time" aria-label={`${d} bis`} className="mt-1 w-full rounded-lg bg-transparent px-1 py-0.5 text-[13px] outline-none focus:bg-white" value={clock(end).padStart(5, '0')} onChange={e => { const v = e.target.value && minutesOf(e.target.value); if (v) set(i, v) }} /> : <p className="mt-1 px-1 py-0.5 text-[13px] text-soft">frei</p>}
          </div>) })}</div></div>
      <p className="text-xs text-soft">Die deutschen Feiertage sind schon als frei eingetragen.</p>
    </div>
  )
}

export function AreasEdit({ labels, hidden, onChange }: Pick<Data, 'labels' | 'hidden'> & { onChange: (p: Partial<Pick<Data, 'labels' | 'hidden'>>) => void }) {
  const same = (x: Record<Category, string>) => CATEGORIES.every(c => labels[c] === x[c]), on = CATEGORIES.length - hidden.length
  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-center gap-1.5 text-xs text-soft">Namen auf {([['Deutsch', GERMAN], ['Englisch', ENGLISH]] as const).map(([t, x]) => <button key={t} type="button" aria-pressed={same(x)} className={`chip ${same(x) ? '!bg-ink text-white' : 'text-ink'}`} onClick={() => onChange({ labels: { ...x } })}>{t}</button>)}oder einfach eigene hineinschreiben</div>
      <ul className="grid gap-2 sm:grid-cols-2">{CATEGORIES.map(c => { const show = !hidden.includes(c); return (
        <li key={c} className={`flex items-center gap-2 rounded-2xl py-1.5 pr-2.5 pl-2.5 ${show ? 'bg-white/90 shadow-sm' : 'bg-white/35'}`}>
          <i className="pearl size-4" style={{ '--c': show ? COLOR[c] : undefined } as CSSProperties} />
          <input aria-label={`Name für ${GERMAN[c]}`} value={labels[c]} maxLength={12} onChange={e => onChange({ labels: { ...labels, [c]: e.target.value } })} className={`min-w-0 flex-1 rounded-lg bg-transparent px-1.5 py-1 text-sm font-semibold outline-none focus:bg-white focus:ring-2 focus:ring-rose/40 ${show ? '' : 'text-faint'}`} />
          <button type="button" role="switch" aria-checked={show} aria-label={`${GERMAN[c]} zeigen`} disabled={show && on <= 3} onClick={() => onChange({ hidden: show ? [...hidden, c] : hidden.filter(x => x !== c) })} className={`relative h-5.5 w-10 rounded-full transition disabled:opacity-50 ${show ? 'bg-(--btn)' : 'bg-track'}`}><i className={`absolute top-0.5 size-4.5 rounded-full bg-white shadow transition-all ${show ? 'left-5' : 'left-0.5'}`} /></button>
        </li>) })}</ul>
      {on <= 3 && <p className="text-xs text-soft">Drei Bereiche bleiben mindestens, sonst hat die Balance nichts zu zeigen.</p>}
    </div>
  )
}

export const PagesEdit = ({ off, onChange }: Pick<Data, 'off'> & { onChange: (off: Data['off']) => void }) => (
  <div className="grid gap-2 sm:grid-cols-2">{PAGES.map(([id, title, text]) => { const on = !off.includes(id); return (
    <button key={id} type="button" role="switch" aria-checked={on} onClick={() => onChange(on ? [...off, id] : off.filter(x => x !== id))} className={`flex items-center gap-3 px-3.5 py-2.5 ${pickStyle(on)}`}>
      <span className="min-w-0 flex-1"><span className="block text-sm font-semibold">{title}</span><span className="block text-xs text-soft">{text}</span></span><span className={`grid size-5.5 shrink-0 place-items-center rounded-full ${on ? 'bg-(--btn) text-white' : 'bg-track'}`}>{on && <Check size={13} strokeWidth={3} />}</span>
    </button>) })}</div>
)

export const AreaPick = ({ value, labels, onChange, list = CATEGORIES }: { value: Category; labels: Record<Category, string>; onChange: (c: Category) => void; list?: Category[] }) => (
  <div className="flex flex-wrap gap-1.5" role="group" aria-label="Bereich">{list.map(c => <button type="button" key={c} aria-pressed={value === c} onClick={() => onChange(c)} className="chip" style={value === c ? { background: `color-mix(in oklab, ${COLOR[c]}, #3d2a35 18%)`, color: '#fff' } : undefined}><i className="size-2 rounded-full" style={{ background: value === c ? '#fff' : COLOR[c] }} />{labels[c]}</button>)}</div>
)
