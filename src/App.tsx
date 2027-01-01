import { useEffect, useState } from 'react'
import { Backdrop } from './components/Backdrop'
import { Sidebar, MobileNav } from './components/Sidebar'
import { Toast } from './components/Toast'
import { TopBar } from './components/TopBar'
import { Tooltip } from './components/ui'
import { Intro } from './intro/Intro'
import { focusLeft, useApp, viewFromHash } from './store'
import { startAnyway, useCloud } from './store/cloud'
import { realDay } from './lib/dates'
import type { View } from './lib/types'
import { AddsUp } from './views/AddsUp'
import { Balance } from './views/Balance'
import { CareerView } from './views/Career'
import { Dreams } from './views/Dreams'
import { Goals } from './views/Goals'
import { Habits } from './views/Habits'
import { Home } from './views/Home'
import { Mind } from './views/Mind'
import { Notes } from './views/Notes'
import { Reading } from './views/Reading'
import { Today } from './views/Today'
import { Travel } from './views/Travel'
import { Welcome } from './views/Welcome'
import { Year } from './views/Year'

const VIEWS: Record<View, () => React.ReactNode> = {
  home: Home, today: Today, year: Year, goals: Goals, habits: Habits, mind: Mind, career: CareerView, travel: Travel, balance: Balance, dreams: Dreams, adds: AddsUp, reading: Reading, notes: Notes,
}

/** Ends the focus session wherever the user happens to be in the app. */
function useFocusEnd() {
  const endsAt = useApp(s => s.focus.endsAt)
  useEffect(() => {
    if (endsAt === null) return
    const id = setTimeout(() => {
      const s = useApp.getState()
      if (focusLeft(s.focus) > 0) return
      s.say(`Zeit um. Gut gemacht: ${s.focus.label || 'das war’s'}.`)
      s.focusDone()
    }, Math.max(0, endsAt - Date.now()) + 50)
    return () => clearTimeout(id)
  }, [endsAt])
}

/** Left open overnight, the app moves on to the new day by itself. */
function useNewDay() {
  useEffect(() => {
    let last = realDay()
    const check = () => { const now = realDay(); if (now !== last) { if (useApp.getState().day === last) useApp.setState({ day: now }); last = now } }
    const id = setInterval(check, 60_000)
    document.addEventListener('visibilitychange', check)
    return () => { clearInterval(id); document.removeEventListener('visibilitychange', check) }
  }, [])
}

/** Shown until the account has answered whether there already is a year. */
const Waiting = ({ slow, onSkip }: { slow: boolean; onSkip: () => void }) => (
  <div className="fixed inset-0 grid place-items-center p-6 text-center"><Backdrop />
    <div className="relative grid justify-items-center gap-3" role="status"><p className="font-serif text-4xl text-berry italic">little by little</p><p className="text-sm text-soft">{slow ? 'Das dauert gerade länger. Bist du online?' : 'Ich schaue nach deinem Jahr…'}</p>
      {slow && <button className="btn-soft !text-sm" onClick={onSkip}>Trotzdem anfangen</button>}</div></div>
)

export function App() {
  // A link straight to a view, or a reload inside the app, skips the intro.
  const [intro, setIntro] = useState(viewFromHash() === null)
  const view = useApp(s => s.view), ready = useApp(s => s.ready)
  const cloud = useCloud(s => s.state), [anyway, setAnyway] = useState(false), waiting = !anyway && (cloud === 'loading' || cloud === 'slow')
  const Current = VIEWS[view]
  useFocusEnd()
  useNewDay()
  useEffect(() => {
    const onHash = () => { const v = viewFromHash(); if (v) useApp.setState({ view: v }) }
    addEventListener('hashchange', onHash)
    return () => removeEventListener('hashchange', onHash)
  }, [])

  return (
    <>
      {!ready && waiting ? <Waiting slow={cloud === 'slow'} onSkip={() => { startAnyway(); setAnyway(true) }} /> : !ready ? <Welcome onDone={() => setIntro(true)} /> : intro ? <Intro onOpen={() => { useApp.getState().go(view); setIntro(false) }} /> : (
        <div className="fade relative flex h-full flex-col">
          <Backdrop />
          <TopBar onIntro={() => setIntro(true)} />
          <div className="relative flex min-h-0 flex-1 gap-4 px-3 pb-3 sm:px-5 sm:pb-5">
            <Sidebar />
            <main key={view} className="view-enter min-w-0 flex-1 overflow-x-hidden overflow-y-auto px-1 pt-1 pb-24 lg:pb-1"><Current /></main>
          </div>
          <MobileNav />
        </div>
      )}
      <Toast />
      <Tooltip />
    </>
  )
}
