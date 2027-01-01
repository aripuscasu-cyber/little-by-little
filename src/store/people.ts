import { setYear } from '../lib/dates'

/* Several people, or several years, can share one browser. Each has a storage key of its own; this list says who there is. */

export interface Person { id: string; name: string; year: number }
interface Index { active: string; list: Person[] }

const INDEX = 'little-by-little:personen', FIRST: Person = { id: 'meins', name: '', year: 2027 }
export const keyOf = (p: Person) => `little-by-little:${p.id}:${p.year}`
export const thisYear = () => new Date().getFullYear()
const uid = () => Math.random().toString(36).slice(2, 10)
const read = (k: string) => { try { return JSON.parse(localStorage.getItem(k) ?? 'null') } catch { return null } }

let index: Index = { active: '', list: [] }
/** Who the app shows right now; not in the list until the questions are answered. */
export let person: Person

function load() {
  const found = read(INDEX) as Index | null, old = read(keyOf(FIRST))
  // The version before this one knew only one person.
  index = found?.list?.length ? found : old ? { active: FIRST.id, list: [{ ...FIRST, name: old.state?.name ?? '' }] } : index
  person = index.list.find(p => p.id === index.active) ?? index.list[0] ?? { id: uid(), name: '', year: thisYear() }
  setYear(person.year)
}
load()
const write = () => { try { localStorage.setItem(INDEX, JSON.stringify(index)) } catch { /* private window: works until it is closed */ } }

export const people = () => index.list
export function use(p: Person) { person = p; setYear(p.year); if (index.list.some(x => x.id === p.id)) { index.active = p.id; write() } }
export const stranger = (year = thisYear()): Person => ({ id: uid(), name: '', year })
/** Adds the current person to the list, or updates name and year. */
export function keep(patch: Partial<Person>) {
  const before = person
  person = { ...person, ...patch }
  index = { active: person.id, list: index.list.some(p => p.id === person.id) ? index.list.map(p => (p.id === person.id ? person : p)) : [...index.list, person] }
  if (before.year !== person.year) { try { localStorage.removeItem(keyOf(before)) } catch { /* nothing there */ } setYear(person.year) }
  write()
}
/** Adds someone known from another device, or takes over a new name, without changing who is on screen. */
export function adopt(p: Person) {
  index = { ...index, list: index.list.some(x => x.id === p.id) ? index.list.map(x => (x.id === p.id ? p : x)) : [...index.list, p] }
  if (person.id === p.id) person = p
  write()
}
/** Forgets everyone in this browser. */
export function wipe() {
  index = { active: '', list: [] }
  try { for (const k of Object.keys(localStorage)) if (k.startsWith('little-by-little:')) localStorage.removeItem(k) } catch { /* nothing there */ }
}
export function forget(p: Person) {
  index = { ...index, list: index.list.filter(x => x.id !== p.id) }
  try { localStorage.removeItem(keyOf(p)) } catch { /* nothing there */ }
  write()
}
