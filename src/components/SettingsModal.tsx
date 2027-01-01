import { createElement, useRef, useState } from 'react'
import { create } from 'zustand'
import { ROLES } from '../lib/catalog'
import { DAYS, YEAR, monthDate, realDay } from '../lib/dates'
import { backup, useApp } from '../store'
import { saveFile, useCloud } from '../store/cloud'
import { people, person, thisYear } from '../store/people'
import { AreasEdit, HelloEdit, Label, PagesEdit, ThemePick, TimesEdit, pickStyle } from './editors'
import { DateField, Modal } from './ui'

const TABS = [['ich', 'Ich'], ['farbe', 'Farbe'], ['bereiche', 'Bereiche'], ['seiten', 'Seiten'], ['alltag', 'Alltag'], ['daten', 'Personen & Daten']] as const
type Tab = (typeof TABS)[number][0]
export const useSettings = create<{ tab: Tab | null }>(() => ({ tab: null }))
export const openSettings = (tab: Tab) => useSettings.setState({ tab })

export function SettingsModal({ onIntro, onCompare }: { onIntro: () => void; onCompare: () => void }) {
  const s = useApp(), tab = useSettings(x => x.tab)!, close = () => useSettings.setState({ tab: null })
  return (
    <Modal wide title={<>Alles so, wie <em className="text-berry">ich es mag</em></>} onClose={close}>
      <div role="tablist" className="mb-4 flex flex-wrap gap-1.5">{TABS.map(([id, t]) => <button key={id} role="tab" aria-selected={tab === id} className={`chip ${tab === id ? '!bg-ink text-white' : ''}`} onClick={() => openSettings(id)}>{t}</button>)}</div>
      <div className="min-h-80">
        {tab === 'ich' && <div className="grid gap-4">
          <div className="grid gap-3 sm:grid-cols-2"><label className="text-xs font-semibold">Wie soll ich dich nennen?<input className="field mt-1.5 font-normal" value={s.name} maxLength={24} onChange={e => s.setName(e.target.value)} /></label>
            <div className="text-xs font-semibold">Mein Jahr {YEAR} zählt ab<div className="mt-1.5 font-normal"><DateField label="Mein Jahr zählt ab" value={s.start} onChange={d => s.setStart(d ?? 1)} /></div></div></div>
          <HelloEdit hello={s.hello} motto={s.motto} name={s.name} onChange={s.setLook} />
        </div>}
        {tab === 'farbe' && <ThemePick value={s.theme} onChange={theme => s.setLook({ theme })} />}
        {tab === 'bereiche' && <AreasEdit labels={s.labels} hidden={s.hidden} onChange={s.setLook} />}
        {tab === 'seiten' && <><p className="mb-3 text-sm text-soft">Was du nicht brauchst, verschwindet links aus der Leiste. Deine Einträge bleiben erhalten.</p><PagesEdit off={s.off} onChange={off => s.setLook({ off })} /></>}
        {tab === 'alltag' && <Everyday />}
        {tab === 'daten' && <Storage onIntro={() => { close(); onIntro() }} onCompare={() => { close(); onCompare() }} close={close} />}
      </div>
    </Modal>
  )
}

function Everyday() {
  const { school, setSchool, role, setLook, say } = useApp(), [from, setFrom] = useState<number | null>(null), [to, setTo] = useState<number | null>(null)
  const off = () => {
    if (!from) return
    const end = to ?? from, days = { ...school.days }
    if (end < from) return say('Das Ende liegt vor dem Anfang')
    for (let d = from; d <= end; d++) days[d] = 0
    setSchool({ days }); setFrom(null); setTo(null); say('Eingetragen. Schöne freie Zeit!')
  }
  return (
    <div className="grid gap-4">
      <label className="text-xs font-semibold">Mein Alltag<select className="field mt-1.5 font-normal" value={role} onChange={e => setLook({ role: e.target.value as typeof role })}>{ROLES.map(([id, t]) => <option key={id} value={id}>{t}</option>)}</select></label>
      <TimesEdit school={school} onChange={setSchool} />
      <div><Label>Urlaub oder Ferien eintragen</Label><div className="flex flex-wrap items-center gap-2 text-xs"><DateField label="Frei ab" value={from} onChange={setFrom} />bis<DateField label="Frei bis" value={to} onChange={setTo} /><button className="btn-pink !px-4 !text-xs" disabled={!from} onClick={off}>Eintragen</button></div></div>
    </div>
  )
}

function Storage({ onIntro, onCompare, close }: { onIntro: () => void; onCompare: () => void; close: () => void }) {
  const s = useApp(), file = useRef<HTMLInputElement>(null), [sure, setSure] = useState(false), next = Math.max(YEAR, thisYear()) + (YEAR === thisYear() && realDay() > DAYS - 92 ? 1 : 0)
  const cloud = useCloud(x => x.state), save = async () => {
    const name = `little-by-little-${(s.name || 'sicherung').toLowerCase().replace(/[^a-z0-9äöüß]+/g, '-')}-${YEAR}.json`, text = JSON.stringify(backup(s))
    try { if (await saveFile(name, text)) return } catch (e) { if ((e as { code?: string }).code !== 'declined') s.say('Hier lässt sich gerade keine Datei speichern'); return }
    // Opened from the home screen of a tablet or phone there is no download list, so the share sheet saves the file.
    const file = new File([text], name, { type: 'application/json' })
    if (matchMedia('(display-mode: standalone)').matches && navigator.canShare?.({ files: [file] })) return void navigator.share({ files: [file] }).catch(() => {})
    const url = URL.createObjectURL(new Blob([text], { type: 'application/json' })), a = document.createElement('a')
    a.href = url; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  return (
    <div className="grid gap-4">
      <div><Label>{cloud === 'local' ? 'Wer benutzt die App in diesem Browser?' : 'Wer benutzt die App in meinem Konto?'}</Label>
        <div className="grid gap-2 sm:grid-cols-2">{people().map(p => <button key={p.id} aria-pressed={p.id === person.id} onClick={() => { if (p.id !== person.id) { s.switchTo(p); close() } }} className={`px-4 py-2.5 text-sm ${pickStyle(p.id === person.id)}`}><b className="font-semibold">{p.name || 'Ohne Namen'}</b><span className="ml-2 text-xs text-soft">{p.year}</span></button>)}
          <button className="rounded-2xl border-2 border-dashed border-white bg-white/40 px-4 py-2.5 text-left text-sm font-semibold hover:bg-white/80" onClick={() => { close(); s.newPerson() }}>+ Jemand Neues</button>
          {next > YEAR && <button className="rounded-2xl border-2 border-dashed border-white bg-white/40 px-4 py-2.5 text-left text-sm font-semibold hover:bg-white/80" onClick={() => { close(); s.newPerson(next, s.name) }}>+ Mein Jahr {next}</button>}</div>
        <p className="mt-2 text-xs text-soft">Jede Person hat ihr eigenes Jahr. {cloud === 'local' && ' Wer die App auf einem anderen Gerät öffnet, fängt dort von selbst mit den Fragen an.'}</p></div>
      <div><Label>Meine Daten</Label><div className="grid grid-cols-2 gap-2">
        <button className="btn-soft !py-2.5" onClick={save}>Sicherung speichern</button><button className="btn-soft !py-2.5" onClick={() => file.current?.click()}>Sicherung laden</button>
        <button className="btn-soft !py-2.5" onClick={onIntro}>Intro abspielen</button><button className="btn-soft !py-2.5" onClick={onCompare}>Monate vergleichen</button></div>
        <BackupInput input={file} onDone={close} /></div>
      {sure ? <div className="rounded-2xl bg-white p-4 text-sm"><p className="mb-3">Das löscht das Jahr von <b>{s.name || 'dieser Person'}</b> mit allen Einträgen und Fotos. Rückgängig machen geht nicht. Speichere vorher am besten eine Sicherung.</p><div className="flex flex-wrap gap-2"><button className="btn-dark" onClick={() => { close(); s.startFresh() }}>Alles löschen und neu starten</button><button className="btn-soft !text-sm" onClick={() => setSure(false)}>Behalten</button></div></div>
        : <button className="btn-soft justify-self-start !py-2.5" onClick={() => setSure(true)}>Neu starten…</button>}
      {cloud !== 'local' && createElement('claude-share', { class: 'justify-self-start' })}
      <p className="text-xs text-soft">{{ local: 'Alles bleibt nur in diesem Browser. Nichts wird irgendwohin geschickt.', on: 'Gespeichert in deinem Claude-Konto. Auf jedem Gerät, auf dem du angemeldet bist, ist dasselbe Jahr. Andere sehen es nicht.', loading: 'Der Abgleich mit deinem Konto läuft…', slow: 'Der Abgleich mit deinem Konto läuft…', offline: 'Gerade ohne Verbindung. Hier ist alles gespeichert, der Abgleich kommt, sobald es wieder geht.', full: 'Der Speicher in deinem Konto ist voll. Lösch ein paar Fotos, dann klappt der Abgleich wieder.' }[cloud]} Dein Jahr zählt seit dem {monthDate(s.start)}.</p>
    </div>
  )
}

/** Hidden file input that loads a backup; also used on the very first page. */
export function BackupInput({ input, onDone }: { input: React.RefObject<HTMLInputElement | null>; onDone: () => void }) {
  const { restore, say } = useApp()
  const load = async (f: File) => {
    try {
      const data = JSON.parse(await f.text())
      if (!['goals', 'bigGoals', 'habits', 'trips'].every(k => Array.isArray(data?.[k]))) throw new Error('not a backup')
      restore(data); say('Alles wieder da'); onDone()
    } catch { say('Das ist keine Sicherung aus dieser App') }
  }
  return <input ref={input} type="file" aria-label="Sicherung auswählen" accept="application/json,.json" hidden onChange={e => { const f = e.target.files?.[0]; e.target.value = ''; if (f) load(f) }} />
}
