import { Plus, Trash2 } from 'lucide-react'
import { COLOR, LABEL, nextArea } from '../lib/categories'
import { shortDate } from '../lib/dates'
import { useApp } from '../store'
import { CategoryChips } from '../components/CategoryChips'
import { PageHeader, Pearl } from '../components/ui'

export function Notes() {
  const { notes, filter, saveNote, removeNote } = useApp()
  const list = notes.filter(n => !filter || n.cat === filter)
  const add = () => { const id = saveNote({ cat: filter ?? 'mind' }); setTimeout(() => document.getElementById(`note-${id}`)?.focus(), 40) }
  return (
    <>
      <PageHeader over="Hier muss nichts fertig werden" lead="Kleine" accent="Notizen"><CategoryChips /></PageHeader>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <button onClick={add} className="grid min-h-52 place-items-center rounded-3xl border-2 border-dashed border-white/90 bg-white/25 text-sm font-semibold transition hover:bg-white/50"><span className="flex items-center gap-2"><Plus size={16} />Etwas aufschreiben</span></button>
        {list.map(n => (
          <article key={n.id} className="card min-h-52" style={{ background: `linear-gradient(165deg, #ffffffe0, color-mix(in srgb, ${COLOR[n.cat]} 20%, #ffffffc4))` }}>
            <input id={`note-${n.id}`} value={n.title} onChange={e => saveNote({ id: n.id, title: e.target.value })} placeholder="Vielleicht ein Titel" aria-label="Titel" className="rounded-lg bg-transparent font-serif text-2xl outline-none" />
            <textarea value={n.body} onChange={e => saveNote({ id: n.id, body: e.target.value })} placeholder="Was geht dir durch den Kopf?" aria-label={`Notiz: ${n.title || 'ohne Titel'}`} className="mt-1 min-h-24 flex-1 resize-none rounded-lg bg-transparent text-sm leading-relaxed outline-none" />
            <footer className="mt-2 flex items-center gap-2 text-xs text-soft"><button className="flex items-center gap-1.5 rounded-full bg-white/70 px-2.5 py-1 font-medium text-ink" data-tip="Farbe ändern" onClick={() => saveNote({ id: n.id, cat: nextArea(n.cat) })}><Pearl area={n.cat} size={11} />{LABEL[n.cat]}</button>{shortDate(n.day)}<button aria-label={`Löschen: ${n.title || 'Notiz'}`} className="ml-auto rounded-full p-1.5 hover:bg-white hover:text-berry" onClick={() => removeNote(n.id)}><Trash2 size={14} /></button></footer>
          </article>
        ))}
      </div>
    </>
  )
}
