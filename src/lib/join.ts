/** The same contents always give the same text, whatever order a database returns the fields in. */
export const canon = (v: unknown): string => JSON.stringify(v, (_, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.entries(x).sort(([a], [b]) => (a < b ? -1 : 1))) : x)) ?? 'null'

type Item = Record<string, unknown>
const same = (a: unknown, b: unknown) => canon(a) === canon(b)
/** Joins two versions that both grew out of `base`: what only one side changed is taken from there, and for the same spot mine counts. */
export function join(base: unknown, mine: unknown, theirs: unknown): unknown {
  if (same(mine, theirs) || same(theirs, base)) return mine
  if (base !== undefined && same(mine, base)) return theirs
  if (Array.isArray(mine) && Array.isArray(theirs)) {
    const was = Array.isArray(base) ? base : [], all = [...mine, ...theirs], of = (l: unknown[], id: unknown) => l.find(x => (x as Item).id === id)
    if (all.every(x => x && typeof x === 'object' && 'id' in x)) return [...new Set(all.map(x => (x as Item).id))].flatMap(id => {
      const b = of(was, id), m = of(mine, id), t = of(theirs, id)
      if (m && t) return [join(b, m, t)]
      return b && same(b, m ?? t) ? [] : [m ?? t] // deleted on one side and untouched on the other
    })
    if (all.every(x => typeof x === 'number')) return [...new Set(all as number[])].filter(x => (mine.includes(x) && theirs.includes(x)) || !was.includes(x)).sort((a, b) => a - b)
    if (all.every(x => x && typeof x === 'object')) { const left = was.map(canon); return [...mine, ...theirs.filter(x => { const k = left.indexOf(canon(x)); if (k >= 0) left.splice(k, 1); return k < 0 })] }
    return mine.length === theirs.length ? mine.map((m, k) => join(was[k], m, theirs[k])) : mine
  }
  if (mine && theirs && typeof mine === 'object' && typeof theirs === 'object' && !Array.isArray(mine) && !Array.isArray(theirs)) {
    const b = (base && typeof base === 'object' ? base : {}) as Item, m = mine as Item, t = theirs as Item
    return Object.fromEntries([...new Set([...Object.keys(m), ...Object.keys(t)])].flatMap(k => {
      if (k in m && k in t) return [[k, join(b[k], m[k], t[k])]]
      const v = k in m ? m[k] : t[k]
      return k in b && same(b[k], v) ? [] : [[k, v]]
    }))
  }
  return mine
}
