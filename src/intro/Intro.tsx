import { useEffect, useRef, useState } from 'react'
import { Backdrop } from '../components/Backdrop'
import { Pearl } from '../components/ui'
import { LABEL, areas } from '../lib/categories'
import { YEAR, genitive } from '../lib/dates'
import { calm } from '../lib/hooks'
import { yearSpan } from '../lib/select'
import { useApp } from '../store'


export function Intro({ onOpen }: { onOpen: () => void }) {
  const { name: raw, motto, start, habits } = useApp(), name = raw.trim(), span = yearSpan(start)
  const canvas = useRef<HTMLCanvasElement>(null)
  const scene = useRef<{ replay(): void; dispose(): void } | null>(null)
  const [count, setCount] = useState(0)
  const [flat, setFlat] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const done = count >= 365

  useEffect(() => {
    let gone = false
    const start = async () => {
      const [{ createScene }] = await Promise.all([import('./scene'), document.fonts.load('800 40px "Inter Variable"').catch(() => null)])
      if (gone || !canvas.current) return
      try { scene.current = createScene(canvas.current, { calm: calm(), onCount: setCount, year: String(YEAR), own: habits.map(h => h.short.toLowerCase()) }) }
      catch { setFlat(true); setCount(365) } // no WebGL: plain digits, same way in
    }
    start()
    return () => { gone = true; scene.current?.dispose(); scene.current = null }
  }, [])

  const open = () => {
    if (leaving) return
    setLeaving(true)
    setTimeout(onOpen, calm() ? 0 : 650)
  }

  return (
    <div className={`fixed inset-0 z-40 overflow-hidden transition duration-700 ease-in ${leaving ? 'pointer-events-none scale-110 opacity-0 blur-md' : ''}`}>
      <Backdrop />
      {flat
        ? <div className="absolute inset-0 grid place-items-center bg-gradient-to-r from-rose via-[var(--mid)] to-sky bg-clip-text text-[24vw] font-extrabold tracking-tight text-transparent">{YEAR}</div>
        : <canvas ref={canvas} role="img" aria-label={`Kleine Scheiben bilden eine Kugel und dann die Zahl ${YEAR}`} onClick={() => scene.current?.replay()} className="intro-canvas absolute inset-0 size-full" />}

      <div className="pointer-events-none absolute top-6 left-6 sm:top-10 sm:left-12">
        <div className="text-6xl font-bold tracking-tight tabular-nums sm:text-7xl">{Math.round((count / 365) * span)}</div>
        <div className="font-serif text-2xl sm:text-3xl">kleine Ziele</div>
      </div>

      <ul className={`pointer-events-none absolute top-10 right-10 hidden w-48 rounded-2xl bg-white/45 p-3 text-sm transition-opacity duration-700 sm:block ${count > 12 && count < 250 ? '' : 'opacity-0'}`}>
        {areas().map((c, i) => (
          <li key={c} className="flex items-center gap-2 px-1 py-0.5 font-medium"><Pearl area={c} size={11} />{LABEL[c]}<span className="ml-auto font-semibold tabular-nums">{Math.floor(((count / 365) * span + i) / areas().length)}</span></li>
        ))}
      </ul>

      <p className={`pointer-events-none absolute bottom-24 left-6 font-serif text-4xl transition duration-1000 sm:bottom-10 sm:left-12 sm:text-5xl ${done ? '' : 'translate-y-3 opacity-0'}`}>{name ? `${genitive(name)} ` : 'Ein '}<em className="text-berry">großes Jahr.</em><span className="mt-1 block text-2xl text-soft sm:text-3xl">{motto}</span></p>
      <button onClick={open} className={`btn-dark absolute right-6 bottom-8 sm:right-12 sm:bottom-10 ${done ? '' : '!bg-ink/70'}`}>Mein Jahr öffnen</button>
    </div>
  )
}
