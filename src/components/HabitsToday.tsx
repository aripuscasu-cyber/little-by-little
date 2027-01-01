import { Plus } from 'lucide-react'
import { num, pagesGoal, timesThisWeek } from '../lib/select'
import { useApp } from '../store'
import { Card, Tick } from './ui'

/** The habits of the day, wherever they are needed: one tap each. */
export function HabitsToday({ className = '' }: { className?: string }) {
  const s = useApp(), { habits, day, toggleHabit, readPages, say, go } = s
  const kept = habits.filter(h => h.days.includes(day)).length, pages = s.pages[day] ?? 0, goal = pagesGoal(s.pagePlan, day)
  const open = s.books.find(b => b.finished === null && b.page > 0)
  return (
    <Card title="Heute dranbleiben" aside={<button className="hover:text-ink" onClick={() => go('habits')}>{kept} von {habits.length}</button>} className={className}>
      <ul className="flex flex-1 flex-col justify-evenly gap-1">{habits.map(h => { const on = h.days.includes(day); return (
        <li key={h.id} className="flex min-h-8 items-center gap-2.5 text-[13px] font-medium">
          <Tick done={on} area={h.cat} label={`${h.title} heute`} onClick={() => { toggleHabit(h.id, day); if (!on) say('Dranbleiben zählt.') }} />
          <span className="min-w-0 flex-1 truncate">{h.title}</span>
          {h.id === 'lesen' ? <><span className="text-xs text-soft tabular-nums">{num(pages)} von {goal} S.</span><button className="btn-soft flex items-center !px-2 !py-1" aria-label="5 Seiten gelesen" data-tip={open ? `5 Seiten in „${open.title}“` : '5 Seiten gelesen'} onClick={() => readPages(5, open?.id)}><Plus size={11} />5</button></>
            : h.week && <span className="text-xs text-soft tabular-nums">{timesThisWeek(h, day)} von {h.week[0] === h.week[1] ? h.week[0] : h.week.join('–')} diese Woche</span>}
        </li>) })}
        {!habits.length && <li className="py-3 text-center text-sm text-soft">Noch keine Gewohnheit.</li>}
      </ul>
    </Card>
  )
}
