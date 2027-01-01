import { goalsOn, streak } from '../lib/select'
import { useApp } from '../store'
import { useSize } from '../lib/hooks'
import { Card, Num, Pearl } from './ui'

export function StreakCard({ className = '' }: { className?: string }) {
  const { goals, day } = useApp()
  const { current, best } = streak(goals, day)
  const [ref, { w }] = useSize<HTMLDivElement>()
  const days = Array.from({ length: 14 }, (_, i) => Math.max(1, day - 13) + i)
  const counts = days.filter(d => d <= day).map(d => streak(goals, d).current), top = Math.max(1, ...counts), h = 40
  const pts = counts.map((c, i) => [(i / Math.max(1, days.length - 1)) * (w - 8) + 4, h - 4 - (c / top) * (h - 10)])
  return (
    <Card title="Gute Tage am Stück" aside={`Rekord: ${best}`} className={className}>
      <div className="flex items-end gap-3">
        <p className="shrink-0"><span className="big text-4xl"><Num value={current} /></span> <span className="text-sm font-medium">{current === 1 ? 'Tag' : 'Tage'}</span></p>
        <div ref={ref} className="h-10 min-w-0 flex-1" aria-hidden>
          {w > 0 && pts.length > 1 && <svg width={w} height={h}><path d={`M${pts.join('L')}L${pts.at(-1)![0]},${h}L4,${h}Z`} fill="var(--color-rose)" opacity=".14" /><path d={`M${pts.join('L')}`} fill="none" stroke="var(--color-rose)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" /></svg>}
        </div>
      </div>
      <div className="mt-3 flex justify-between">{days.map(d => { const g = d <= day && goalsOn(goals, d).find(x => x.done); return <Pearl key={d} area={g ? g.cat : undefined} empty={!g} size={13} /> })}</div>
    </Card>
  )
}
