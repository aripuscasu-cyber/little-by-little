import { useEffect } from 'react'
import { useApp } from '../store'

export function Toast() {
  const toast = useApp(s => s.toast)
  useEffect(() => {
    if (!toast) return
    const id = setTimeout(() => useApp.setState({ toast: null }), 2800)
    return () => clearTimeout(id)
  }, [toast])
  return <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-24 z-[55] grid place-items-center lg:bottom-8">
    {toast && <p key={toast.at} className="pop rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-white shadow-xl">{toast.text}</p>}
  </div>
}
