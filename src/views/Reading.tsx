import { Check, Minus, Plus, RotateCcw, X } from 'lucide-react'
import { useState } from 'react'
import { COLOR } from '../lib/categories'
import { DAYS, MONTHS, MONTH_LENGTH, MONTH_START, monthOf, shortDate } from '../lib/dates'
import { num, pagesGoal, streak } from '../lib/select'
import type { Book } from '../lib/types'
import { useApp } from '../store'
import { Bar, Card, Modal, Num, PageHeader, Ring, Slider } from '../components/ui'

const Cover = ({ b, className = '' }: { b: Book; className?: string }) => (
  <div className={`relative flex aspect-[2/3] shrink-0 flex-col justify-between overflow-hidden rounded-r-lg rounded-l-sm p-2 shadow-md ${className}`} style={{ background: `linear-gradient(150deg, ${b.color}, color-mix(in oklab, ${b.color}, #fff 45%))` }}><i className="absolute inset-y-0 left-1.5 w-px bg-white/70" /><span className="pl-1.5 font-serif text-[13px] leading-[1.05]">{b.title}</span><span className="truncate pl-1.5 text-[8px] font-medium opacity-80">{b.author}</span></div>
)

/** Monthly goal as an outline, what was really read per day as the filled part. */
function Ladder() {
  const { pages, pagePlan, day, setPagePlan, start } = useApp(), first = monthOf(start), now = monthOf(day)
  const months = MONTHS.slice(first).map((m, k) => {
    const i = k + first, from = Math.max(start, MONTH_START[i]), days = i > now ? 0 : Math.max(0, (i < now ? MONTH_START[i] + MONTH_LENGTH[i] - 1 : day) - from + 1)
    const sum = Array.from({ length: days }, (_, d) => pages[from + d] ?? 0).reduce((a, b) => a + b, 0)
    return { m, goal: pagesGoal(pagePlan, MONTH_START[i]), real: days ? sum / days : 0 }
  })
  const max = Math.max(...months.map(x => Math.max(x.goal, x.real)))
  return (
    <Card title="Jeden Monat ein bisschen mehr" aside={<span className="flex gap-3"><span><i className="mr-1.5 inline-block size-2 rounded-sm border border-dashed border-rose" />Ziel</span><span><i className="mr-1.5 inline-block size-2 rounded-sm bg-rose" />gelesen pro Tag</span></span>} className="flex-1">
      <div className="flex min-h-36 flex-1 gap-1.5 sm:gap-2.5">{months.map(({ m, goal, real }, k) => { const i = k + first; return (
        <div key={m} tabIndex={0} data-tip={`${m}: Ziel ${goal} Seiten am Tag${i <= now ? `\ngelesen: ${num(real)} am Tag` : ''}`} className="flex flex-1 flex-col items-center gap-1">
          <div className="relative w-full flex-1">
            <i className={`absolute inset-x-0 bottom-0 mx-auto max-w-10 rounded-t-lg border border-dashed border-rose/60 ${i === now ? 'bg-rose/20' : 'bg-white/45'}`} style={{ height: `${(goal / max) * 86}%` }} />
            <i className="absolute inset-x-0 bottom-0 mx-auto max-w-10 rounded-t-lg bg-rose transition-[height] duration-700" style={{ height: `${(real / max) * 86}%` }} />
            <span className={`absolute inset-x-0 text-center text-[11px] tabular-nums ${i === now ? 'font-bold' : 'text-soft'}`} style={{ bottom: `calc(${(Math.max(goal, real) / max) * 86}% + 2px)` }}>{goal}</span>
          </div>
          <span className={`text-[10px] ${i === now ? 'font-bold' : 'text-soft'}`}>{m.slice(0, 3)}</span>
        </div>) })}
      </div>
      <div className="mt-3 grid grid-cols-2 gap-5 text-xs text-soft">
        <label>Im {MONTHS[first]} <b className="text-ink">{pagePlan.from} Seiten</b> am Tag<Slider label="Seitenziel am Anfang" value={pagePlan.from} min={1} max={40} onChange={from => setPagePlan({ from, to: Math.max(from, pagePlan.to) })} /></label>
        <label>Im Dezember <b className="text-ink">{pagePlan.to} Seiten</b> am Tag<Slider label="Seitenziel im Dezember" value={pagePlan.to} min={1} max={60} onChange={to => setPagePlan({ from: Math.min(pagePlan.from, to), to })} /></label>
      </div>
    </Card>
  )
}

export function Reading() {
  const s = useApp(), { books, day, pages, saveBook, removeBook, readPages, say } = s
  const [adding, setAdding] = useState(false)
  const read = books.filter(b => b.finished !== null && b.finished <= day), now = books.filter(b => b.finished === null && b.page > 0), next = books.filter(b => b.finished === null && b.page === 0)
  const today = pages[day] ?? 0, goal = pagesGoal(s.pagePlan, day), all = Object.entries(pages).reduce((t, [d, n]) => (+d <= day ? t + n : t), 0)
  const habit = s.habits.find(h => h.id === 'lesen'), row = streak((habit?.days ?? []).map(d => ({ id: `${d}`, title: '', cat: 'study', day: d, done: true })), day)
  const turn = (b: Book, by: number) => { readPages(by, b.id); if (b.page + by >= b.pages) say(`„${b.title}“ ist ausgelesen!`) }
  const addToday = (by: number) => (now[0] && by > 0 ? turn(now[0], by) : readPages(by))
  return (
    <div className="flex flex-col xl:h-full xl:min-h-[680px]">
      <PageHeader over={`Heute sind es ${goal} Seiten`} lead="Was ich" accent="gerade lese"><button className="chip" onClick={() => setAdding(true)}><Plus size={14} />Neues Buch</button></PageHeader>
      <div className="grid flex-1 content-start gap-3 lg:grid-cols-[17rem_1fr] xl:min-h-0 xl:grid-cols-[17rem_1.35fr_1fr] xl:grid-rows-[minmax(0,1fr)] xl:content-stretch">
        <div className="grid content-start gap-3 sm:grid-cols-2 lg:flex lg:min-h-0 lg:flex-col">
          <Card title="Heute gelesen" aside={`Ziel: ${goal}`} className="lg:flex-1">
            <div className="grid flex-1 place-items-center gap-3 py-2"><Ring value={(today / goal) * 100} size={156}><p className="big text-4xl"><Num value={today} /></p><p className="text-xs text-soft">von {goal} Seiten</p></Ring>
              <div className="flex gap-1.5"><button className="icon-btn" aria-label="Eine Seite weniger" disabled={!today} onClick={() => readPages(-1)}><Minus size={14} /></button><button className="btn-soft" onClick={() => addToday(1)}>+1</button><button className="btn-soft" onClick={() => addToday(5)}>+5</button><button className="btn-pink !px-4 !py-1.5" onClick={() => addToday(10)}>+10</button></div>
              <p className="text-center text-xs text-soft">{today >= goal ? 'Tagesziel geschafft. Die Perle ist auf der Kette.' : now[0] ? `zählt für „${now[0].title}“` : 'zählt auch ohne Buch'}</p></div>
          </Card>
          <Card title="Dieses Jahr"><div className="grid grid-cols-3 gap-2 text-center">{([[all, 'Seiten'], [read.length, read.length === 1 ? 'Buch' : 'Bücher'], [row.current, row.current === 1 ? 'Tag am Stück' : 'Tage am Stück']] as const).map(([v, t]) => <p key={t}><span className="big block text-2xl"><Num value={v} /></span><span className="text-[11px] leading-tight text-soft">{t}</span></p>)}</div></Card>
        </div>
        <div className="flex min-h-0 flex-col gap-3">
          <Ladder />
          <Card title="Auf dem Nachttisch" aside={now.length ? `${now.length} offen` : ''} className="xl:max-h-[52%]">
            {now.length ? <ul className="grid min-h-0 gap-4 overflow-y-auto">{now.map(b => <li key={b.id} className="flex gap-4"><Cover b={b} className="w-20" /><div className="flex min-w-0 flex-1 flex-col justify-center"><p className="font-serif text-xl leading-tight">{b.title}</p><p className="text-xs text-soft">{b.author}</p><Bar value={(b.page / b.pages) * 100} color={COLOR.study} className="mt-3 mb-1.5 !h-2" />
              <label className="text-xs text-soft">Seite <input type="number" min={0} max={b.pages} aria-label={`Seite in ${b.title}`} key={b.page} defaultValue={b.page} className="w-14 rounded-lg bg-white/80 px-1.5 py-0.5 text-center text-ink outline-none focus:ring-2 focus:ring-rose/40" onKeyDown={e => e.key === 'Enter' && e.currentTarget.blur()} onBlur={e => { const p = Math.round(+e.target.value); if (Number.isFinite(p) && p !== b.page) turn(b, p - b.page) }} /> von {b.pages}</label>
              <div className="mt-2 flex flex-wrap gap-1.5"><button className="btn-soft" onClick={() => turn(b, 5)}>+5 Seiten</button><button className="btn-soft" onClick={() => turn(b, 10)}>+10</button><button className="btn-soft flex items-center gap-1" onClick={() => turn(b, b.pages - b.page)}><Check size={12} />Ausgelesen</button></div></div></li>)}</ul>
              : <div className="grid justify-items-center gap-3 py-5 text-center text-sm text-soft">{next.length ? 'Gerade nichts offen. Fang eins von deiner Liste an.' : <>Welches Buch liest du gerade?<button className="btn-pink" onClick={() => setAdding(true)}>Mein erstes Buch</button></>}</div>}
          </Card>
        </div>
        <div className="flex min-h-0 flex-col gap-3 lg:col-span-2 xl:col-span-1">
          <Card title="Als Nächstes" aside={next.length ? `${next.length} warten` : ''} className="min-h-32 flex-1">{next.length ? <ul className="grid min-h-0 content-start gap-1.5 overflow-y-auto">{next.map(b => <li key={b.id} className="group flex items-center gap-3 rounded-xl bg-white/50 p-2 text-[13px] font-medium"><i className="h-8 w-5 shrink-0 rounded-r" style={{ background: b.color }} /><span className="min-w-0 flex-1 truncate">{b.title}<span className="block text-[11px] font-normal text-soft">{b.author}</span></span><button aria-label={`Entfernen: ${b.title}`} className="text-faint opacity-0 group-hover:opacity-100 focus-visible:opacity-100" onClick={() => removeBook(b.id)}><X size={14} /></button><button className="btn-soft" onClick={() => saveBook({ id: b.id, page: 1 })}>Anfangen</button></li>)}</ul> : <p className="m-auto py-4 text-center text-sm text-soft">Hier sammelst du Bücher, die du lesen möchtest.</p>}</Card>
          <Card title="Ausgelesen" aside={read.length ? `${read.length} bisher` : ''} className="min-h-40 flex-[1.4]">{read.length ? <ul className="grid min-h-0 flex-1 grid-cols-3 content-start gap-x-3 gap-y-4 overflow-y-auto p-1 sm:grid-cols-5 xl:grid-cols-3">{[...read].reverse().map(b => <li key={b.id} className="group relative"><Cover b={b} className="w-full" /><p className="mt-1 text-center text-[10px] text-soft">{shortDate(b.finished!)}</p><button aria-label={`${b.title} zurück auf den Nachttisch`} data-tip="Zurück auf den Nachttisch" onClick={() => saveBook({ id: b.id, finished: null, page: Math.max(1, b.pages - 1) })} className="absolute -top-1.5 -right-1.5 grid size-6 place-items-center rounded-full bg-white opacity-0 shadow group-hover:opacity-100 focus-visible:opacity-100"><RotateCcw size={11} /></button></li>)}</ul> : <p className="m-auto max-w-52 py-4 text-center text-sm text-soft">Dein Regal für dieses Jahr. Noch {DAYS - day} Abende, um es zu füllen.</p>}</Card>
        </div>
      </div>
      {adding && <Modal title={<>Ein neues <em className="text-berry">Buch</em></>} onClose={() => setAdding(false)}><form className="grid gap-3" onSubmit={e => {
        e.preventDefault(); const f = new FormData(e.currentTarget), t = String(f.get('t')).trim(), total = Math.max(1, +String(f.get('p')) || 250); if (!t) return
        saveBook({ title: t, author: String(f.get('a')).trim(), pages: total, page: f.get('now') ? Math.min(total - 1, Math.max(1, +String(f.get('s')) || 1)) : 0 }); setAdding(false)
      }}><input autoFocus name="t" className="field !bg-white" placeholder="Titel" aria-label="Titel" /><input name="a" className="field !bg-white" placeholder="Autorin oder Autor" aria-label="Autorin oder Autor" />
        <div className="grid grid-cols-2 gap-3"><input name="p" type="number" min={1} className="field !bg-white" placeholder="Wie viele Seiten?" aria-label="Seiten" /><input name="s" type="number" min={0} className="field !bg-white" placeholder="Ich bin auf Seite…" aria-label="Aktuelle Seite" /></div>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="now" defaultChecked className="size-4 accent-[var(--color-rose)]" />Das lese ich gerade</label><button className="btn-pink">Auf den Stapel</button></form></Modal>}
    </div>
  )
}
