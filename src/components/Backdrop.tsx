import type { CSSProperties } from 'react'
import clouds from '../assets/clouds.jpg'

const PEARLS = [[74, 9, 14, '#f6d2cb'], [82, 7, 20, '#fbe9dc'], [97, 46, 16, '#f4d5cf'], [12, 48, 11, '#f8cfbf'], [91, 70, 30, '#f3d0cc'], [60, 82, 13, '#fdeecf'], [78, 78, 22, '#fbe8de'], [33, 90, 10, '#f7d9cf'], [96, 93, 12, '#f6e2ea']] as const

/** A string of pearls hanging between two points, in percent of the screen width and height. */
const string = (x1: number, y1: number, x2: number, y2: number, sag: number, n: number) =>
  Array.from({ length: n }, (_, i) => { const t = i / (n - 1); return [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t + sag * 4 * t * (1 - t)] as const })
const STRINGS = [...string(-1, 76, 34, 103, -9, 52), ...string(72, 103, 101, 68, 6, 50)]

export const Backdrop = () => (
  <div aria-hidden className="absolute inset-0 overflow-hidden">
    <img src={clouds} alt="" className="absolute inset-0 size-full object-cover" />
    {/* Lays the chosen colour over the clouds and keeps their light and shade. */}
    <div className="tint absolute inset-0" />
    {STRINGS.map(([x, y], i) => <i key={i} className="pearl absolute opacity-70" style={{ left: `${x}%`, top: `${y}%`, width: 8, height: 8, '--c': '#fbeae2' } as CSSProperties} />)}
    {PEARLS.map(([x, y, s, c], i) => <i key={i} className="pearl float absolute" style={{ left: `${x}%`, top: `${y}%`, width: s, height: s, '--c': c, animationDelay: `${-i * 1.7}s`, animationDuration: `${7 + i}s` } as CSSProperties} />)}
  </div>
)
