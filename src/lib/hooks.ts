import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { focusLeft, useApp } from '../store'

export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** Eases a number towards its target, starting from 0 on first show. */
export function useCount(target: number, ms = 900) {
  const [value, setValue] = useState(calm() ? target : 0)
  const shown = useRef(value)
  useEffect(() => {
    if (calm()) { shown.current = target; setValue(target); return }
    const from = shown.current, start = performance.now()
    let raf = 0
    const step = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / ms))
      shown.current = from + (target - from) * (1 - (1 - t) ** 3)
      setValue(shown.current)
      if (t < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [target, ms])
  return value
}

/** Measured size of an element, so charts draw in real pixels and text never stretches. */
export function useSize<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const read = () => setSize({ w: el.clientWidth, h: el.clientHeight })
    read()
    const ro = new ResizeObserver(read)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return [ref, size] as const
}

export function useNow(ms: number, active = true) {
  const [, tick] = useState(0)
  useEffect(() => {
    if (!active) return
    const id = setInterval(() => tick(n => n + 1), ms)
    return () => clearInterval(id)
  }, [ms, active])
}

export function useFocusClock() {
  const focus = useApp(s => s.focus)
  useNow(250, focus.endsAt !== null)
  const left = focusLeft(focus)
  return { ...focus, left, running: focus.endsAt !== null, text: `${String(Math.floor(left / 60)).padStart(2, '0')}:${String(left % 60).padStart(2, '0')}` }
}
