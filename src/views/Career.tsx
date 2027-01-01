import { ArrowRight, Heart, Plus, X } from 'lucide-react'
import { useState } from 'react'
import { COLOR, LABEL } from '../lib/categories'
import { shortDate } from '../lib/dates'
import { percentOf } from '../lib/select'
import type { Path } from '../lib/types'
import { useApp } from '../store'
import { DreamArt } from '../components/DreamArt'
import { Bar, Card, Modal, PageHeader, Tick } from '../components/ui'

/** Interest -> fields of study worth a first look. */
const FIELDS: Record<string, string[]> = {
  'Menschen helfen': ['Psychologie', 'Soziale Arbeit', 'Medizin', 'Pflegewissenschaft'],
  'Mode & Design': ['Modedesign', 'Kommunikationsdesign', 'Modemanagement'],
  'Schreiben & Sprache': ['Germanistik', 'Journalismus', 'Übersetzen'],
  'Zahlen & Logik': ['Mathematik', 'Wirtschaftsinformatik', 'Statistik'],
  'Wirtschaft & Gründen': ['Betriebswirtschaft', 'Marketing', 'Entrepreneurship'],
  'Natur & Umwelt': ['Biologie', 'Umweltwissenschaften', 'Geografie'],
  'Technik & Computer': ['Informatik', 'Mediendesign', 'Maschinenbau'],
  'Kinder & Lernen': ['Lehramt', 'Kindheitspädagogik', 'Erziehungswissenschaft'],
  'Recht & Politik': ['Rechtswissenschaft', 'Politikwissenschaft', 'Internationale Beziehungen'],
  'Kunst & Musik': ['Kunstgeschichte', 'Musikwissenschaft', 'Theaterwissenschaft'],
  'Medien & Social Media': ['Medienwissenschaft', 'Kommunikationswissenschaft', 'Medienmanagement'],
  'Reisen & Kulturen': ['Tourismusmanagement', 'Ethnologie', 'Kulturwissenschaft'],
  'Körper & Sport': ['Sportwissenschaft', 'Ernährungswissenschaft', 'Physiotherapie'],
  'Räume & Bauen': ['Architektur', 'Innenarchitektur', 'Stadtplanung'],
}
/** The same interests for everyone who is done with school: jobs, side jobs and things worth trying. */
const JOBS: Record<string, string[]> = {
  'Menschen helfen': ['Beratung', 'Pflege', 'Coaching', 'Ehrenamt'], 'Mode & Design': ['Grafikdesign', 'Schneiderei', 'Eigener Laden'], 'Schreiben & Sprache': ['Redaktion', 'Übersetzen', 'Ein eigenes Buch'],
  'Zahlen & Logik': ['Buchhaltung', 'Datenanalyse', 'Controlling'], 'Wirtschaft & Gründen': ['Selbstständig machen', 'Projektleitung', 'Vertrieb'], 'Natur & Umwelt': ['Gärtnerei', 'Umweltbildung', 'Floristik'],
  'Technik & Computer': ['Webentwicklung', 'IT-Support', 'Handwerk'], 'Kinder & Lernen': ['Erziehung', 'Nachhilfe geben', 'Quereinstieg Lehramt'], 'Recht & Politik': ['Verwaltung', 'Betriebsrat', 'Lokalpolitik'],
  'Kunst & Musik': ['Kurse geben', 'Fotografie', 'Musikunterricht'], 'Medien & Social Media': ['Social Media', 'Podcast', 'Öffentlichkeitsarbeit'], 'Reisen & Kulturen': ['Reiseleitung', 'Hotellerie', 'Eventplanung'],
  'Körper & Sport': ['Yogakurse geben', 'Ernährungsberatung', 'Physiotherapie'], 'Räume & Bauen': ['Einrichtungsberatung', 'Handwerk', 'Immobilien'],
}
const STRENGTHS = ['kreativ', 'organisiert', 'geduldig', 'mutig', 'neugierig', 'zuverlässig', 'einfühlsam', 'logisch', 'kann gut erklären', 'ehrgeizig', 'teamfähig', 'genau']

function Choice({ title, hint, options, picked, onChange }: { title: string; hint: string; options: string[]; picked: string[]; onChange: (list: string[]) => void }) {
  const toggle = (x: string) => onChange(picked.includes(x) ? picked.filter(y => y !== x) : [...picked, x])
  return (
    <Card title={title} aside={picked.length ? `${picked.length} gewählt` : hint}>
      <div className="flex flex-wrap gap-1.5">{[...options, ...picked.filter(p => !options.includes(p))].map(o => { const on = picked.includes(o); return <button key={o} aria-pressed={on} onClick={() => toggle(o)} className="rounded-full px-2.5 py-1 text-xs font-medium transition" style={{ background: on ? '#40609f' : '#ffffffb8', color: on ? '#fff' : undefined }}>{o}</button> })}
        <form onSubmit={e => { e.preventDefault(); const f = e.currentTarget, t = String(new FormData(f).get('t')).trim(); if (t && !picked.includes(t)) onChange([...picked, t]); f.reset() }}><input name="t" size={9} maxLength={30} aria-label={`${title}: etwas Eigenes`} placeholder="+ Eigenes" className="rounded-full bg-white/50 px-2.5 py-1 text-xs outline-none focus:bg-white" /></form></div>
    </Card>
  )
}

const EMPTY: Path = { id: '', name: '', place: '', need: '', until: '', note: '', fit: 3, fav: false }

function PathModal({ path, onClose }: { path: Path; onClose: () => void }) {
  const { career, setCareer, role } = useApp(), school = role === 'schule', [p, setP] = useState(path)
  const field = (key: 'name' | 'place' | 'need' | 'until', label: string, hint: string) => <label className="text-xs font-semibold">{label}<input autoFocus={key === 'name' && !path.name} className="field mt-1 !bg-white font-normal" value={p[key]} placeholder={hint} maxLength={60} onChange={e => setP({ ...p, [key]: e.target.value })} /></label>
  return (
    <Modal title={<>Ein möglicher <em className="text-berry">Weg</em></>} onClose={onClose}>
      <form className="grid gap-3" onSubmit={e => {
        e.preventDefault(); if (!p.name.trim()) return
        setCareer({ paths: path.id ? career.paths.map(x => (x.id === path.id ? p : x)) : [...career.paths, { ...p, id: Math.random().toString(36).slice(2, 10) }] }); onClose()
      }}>
        {school ? field('name', 'Studiengang', 'zum Beispiel Psychologie') : field('name', 'Idee', 'zum Beispiel Selbstständig machen')}
        <div className="grid grid-cols-2 gap-3">{field('place', 'Wo?', school ? 'Stadt oder Hochschule' : 'Firma oder Ort')}{field('until', 'Bis wann?', 'zum Beispiel 15. Juli')}</div>
        {field('need', 'Was brauche ich dafür?', school ? 'NC, Praktikum, Mappe…' : 'Kurs, Geld, Zeit…')}
        <label className="text-xs font-semibold">Was spricht dafür, was dagegen?<textarea className="field mt-1 min-h-20 resize-none !bg-white font-normal" value={p.note} onChange={e => setP({ ...p, note: e.target.value })} /></label>
        <div className="flex gap-2"><button className="btn-pink flex-1" disabled={!p.name.trim()}>Speichern</button>{path.id && <button type="button" className="btn-soft !text-sm" onClick={() => { setCareer({ paths: career.paths.filter(x => x.id !== path.id) }); onClose() }}>Löschen</button>}</div>
      </form>
    </Modal>
  )
}

export function CareerView() {
  const s = useApp(), { career, setCareer, day } = s, goal = s.bigGoals.find(g => g.cat === 'career' && g.kind === 'milestones'), school = s.role === 'schule', noun = school ? 'Studiengang' : 'Idee', from = school ? FIELDS : JOBS
  const [open, setOpen] = useState<Path | null>(null)
  const have = new Set(career.paths.map(p => p.name)), ideas = [...new Set(career.interests.flatMap(i => from[i] ?? []))].filter(x => !have.has(x))
  const paths = [...career.paths].sort((a, b) => +b.fav - +a.fav || b.fit - a.fit)
  const change = (id: string, patch: Partial<Path>) => setCareer({ paths: career.paths.map(p => (p.id === id ? { ...p, ...patch } : p)) })
  return (
    <div className="flex flex-col lg:h-full lg:min-h-[700px]">
      <PageHeader over={school ? 'Was ich nach der Schule machen will' : 'Was ich beruflich noch ausprobieren will'} lead={LABEL.career === 'Career' ? 'Career' : 'Wohin'} accent={LABEL.career === 'Career' ? 'Planning' : 'will ich?'}><button className="chip" onClick={() => setOpen(EMPTY)}><Plus size={14} />{noun}</button></PageHeader>
      <div className="grid flex-1 gap-3 lg:min-h-0 lg:grid-cols-[1fr_1.25fr]">
        <div className="flex min-h-0 flex-col gap-3">
          <Choice title="Was mich interessiert" hint="tipp an, was passt" options={Object.keys(FIELDS)} picked={career.interests} onChange={interests => setCareer({ interests })} />
          <Choice title="Was ich gut kann" hint="ehrlich, nicht bescheiden" options={STRENGTHS} picked={career.strengths} onChange={strengths => setCareer({ strengths })} />
          {goal && <Card title="Meine Schritte" aside={<button className="flex items-center gap-1 hover:text-ink" onClick={() => s.openGoal(goal.id)}>Zum Plan<ArrowRight size={12} /></button>} className="flex-1">
            <div className="flex flex-1 items-center gap-4"><ul className="grid flex-1 content-evenly gap-2.5">{goal.milestones.map(m => <li key={m.id} className="flex items-center gap-2.5 text-[13px] font-medium"><Tick label={m.title} area="career" done={m.doneDay !== null} onClick={() => { s.toggleMilestone(goal.id, m.id); if (m.doneDay === null) s.say('Ein Schritt näher.') }} /><span className={m.doneDay !== null ? 'text-faint line-through' : ''}>{m.title}</span><span className="ml-auto text-xs text-soft">{m.doneDay !== null && shortDate(m.doneDay)}</span></li>)}</ul>
              <DreamArt name={goal.art} image={goal.image} percent={percentOf(goal, s, day)} className="hidden h-full max-h-44 w-40 shrink-0 sm:block" /></div>
          </Card>}
        </div>
        <div className="flex min-h-0 flex-col gap-3">
          <Card title="Ideen zum Anschauen" aside="aus deinen Interessen">
            {ideas.length ? <div className="flex max-h-24 flex-wrap gap-1.5 overflow-y-auto">{ideas.map(i => <button key={i} className="btn-soft flex items-center gap-1" onClick={() => { setCareer({ paths: [...career.paths, { ...EMPTY, id: Math.random().toString(36).slice(2, 10), name: i }] }); s.say(`${i} ist auf deiner Liste`) }}><Plus size={12} />{i}</button>)}</div> : <p className="text-sm text-soft">{career.interests.length ? 'Du hast alle Ideen übernommen.' : 'Wähl links aus, was dich interessiert. Dann stehen hier Ideen dazu.'}</p>}
          </Card>
          <Card title={school ? 'Studiengänge im Vergleich' : 'Meine Ideen im Vergleich'} aside={paths.length ? 'Wie gut passt es zu mir?' : ''} className="min-h-64 flex-1">
            {paths.length ? <ul className="grid min-h-0 content-start gap-2 overflow-y-auto pr-1">{paths.map(p => (
              <li key={p.id} className="flex items-center gap-3 rounded-2xl bg-white/65 p-3">
                <button aria-pressed={p.fav} aria-label={`Favorit: ${p.name}`} onClick={() => change(p.id, { fav: !p.fav })} className="shrink-0 transition hover:scale-110"><Heart size={18} fill={p.fav ? COLOR.study : 'none'} color={p.fav ? COLOR.study : '#a98a92'} /></button>
                <button className="min-w-0 flex-1 text-left" onClick={() => setOpen(p)}><span className="block truncate text-[13px] font-semibold">{p.name}</span><span className="block truncate text-[11px] text-soft">{[p.place, p.need, p.until && `bis ${p.until}`].filter(Boolean).join(' · ') || 'Antippen und Infos sammeln'}</span></button>
                <div className="flex gap-0.5" role="group" aria-label={`${p.name}: passt ${p.fit} von 5`}>{[1, 2, 3, 4, 5].map(n => <button key={n} aria-label={`${n} von 5`} onClick={() => change(p.id, { fit: n })} className="p-0.5"><i className="block size-3.5 rounded-full transition" style={{ background: n <= p.fit ? COLOR.career : '#5b7fc72b' }} /></button>)}</div>
                <button aria-label={`Entfernen: ${p.name}`} className="text-faint hover:text-berry" onClick={() => setCareer({ paths: career.paths.filter(x => x.id !== p.id) })}><X size={14} /></button>
              </li>))}</ul> : <div className="m-auto grid max-w-72 justify-items-center gap-3 py-6 text-center text-sm text-soft">Hier vergleichst du, was du machen könntest: wo, was du dafür brauchst und wie gut es zu dir passt.<button className="btn-pink" onClick={() => setOpen(EMPTY)}>{school ? 'Ersten Studiengang eintragen' : 'Erste Idee eintragen'}</button></div>}
            {paths.length > 0 && goal && <Bar value={Math.min(100, paths.length * 20)} color={COLOR.career} className="mt-auto" />}
            {paths.length > 0 && <p className="mt-2 text-xs text-soft">{paths.length < 5 ? `${paths.length} von 5 angesehen. Mehr Auswahl, leichtere Entscheidung.` : `${paths.length} Ideen, ${paths.filter(p => p.fav).length} Favoriten.`}</p>}
          </Card>
        </div>
      </div>
      {open && <PathModal path={open} onClose={() => setOpen(null)} />}
    </div>
  )
}
