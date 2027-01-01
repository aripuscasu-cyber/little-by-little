import { areas, COLOR, LABEL } from '../lib/categories'
import type { Category } from '../lib/types'
import { useApp } from '../store'

/** The category filter is shared by every view that shows it. */
export function CategoryChips({ counts }: { counts?: Record<Category, number> }) {
  const { filter, setFilter } = useApp()
  return (
    <div className="flex flex-wrap gap-1.5" role="group" aria-label="Nach Kategorie filtern">
      {areas().map(c => {
        const on = filter === c
        return <button key={c} aria-pressed={on} onClick={() => setFilter(on ? null : c)} className="chip" style={on ? { background: `color-mix(in oklab, ${COLOR[c]}, #3d2a35 18%)`, color: '#fff' } : undefined}>
          <i className="size-2 rounded-full" style={{ background: on ? '#fff' : COLOR[c] }} />{LABEL[c]}{counts && <b className="font-semibold tabular-nums">{counts[c]}</b>}
        </button>
      })}
    </div>
  )
}
