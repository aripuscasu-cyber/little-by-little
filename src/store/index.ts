import { create } from 'zustand'
import { persist, type PersistStorage } from 'zustand/middleware'
import { YEAR, clampDay, realDay } from '../lib/dates'
import { assemble, blankData, buildData, newTrip, pickFrom, tripDue, tripGoal, uid, upgrade, type GoalPick, type Setup } from '../lib/seed'
import { GOALS, HABITS } from '../lib/catalog'
import { pagesGoal, pagesInYear } from '../lib/select'
import { guessCategory, setAreas } from '../lib/categories'
import type { BigGoal, Block, Book, Career, Category, Data, Habit, LittleGoal, Mood, Note, School, Theme, Trip, View } from '../lib/types'
import { useCloud } from './cloud'
import { forget, keep, keyOf, people, person, stranger, use, type Person } from './people'

interface Focus { total: number; left: number; endsAt: number | null; label: string; /** Big goal the time is added to. */ goalId: string }

interface Actions {
  setDay(day: number): void
  setName(name: string): void
  /** Greeting, motto, colours, areas, pages: everything from the settings. */
  setLook(patch: Partial<Pick<Data, 'hello' | 'motto' | 'theme' | 'role' | 'labels' | 'hidden' | 'off'>>): void
  setStart(day: number): void
  addGoal(title: string, extra?: Partial<LittleGoal>): void
  updateGoal(id: string, patch: Partial<LittleGoal>): void
  toggleGoal(id: string): void
  removeGoal(id: string): void
  addBigGoal(pick: Omit<GoalPick, 'key'>): string
  /** Adds a goal from the list of ideas, with its steps and habit. */
  addIdea(tpl: string): string
  updateBigGoal(id: string, patch: Partial<BigGoal>): void
  removeBigGoal(id: string): void
  logProgress(id: string, amount: number): void
  toggleMilestone(goalId: string, id: string): void
  toggleHabit(id: string, day: number, on?: boolean): void
  saveHabit(habit: Partial<Habit> & { title: string }): void
  removeHabit(id: string): void
  saveBlock(block: Omit<Block, 'id'> & { id?: string }): string
  removeBlock(id: string): void
  addThought(title: string, cat?: Category): void
  removeThought(id: string): void
  setEnergy(value: number): void
  setWater(value: number): void
  readPages(pages: number, bookId?: string): void
  setPagePlan(plan: Data['pagePlan']): void
  setMood(patch: Partial<Mood>): void
  setThanks(index: number, text: string): void
  addWorry(text: string): void
  stepWorry(id: string, step: string): void
  releaseWorry(id: string): void
  setCareer(patch: Partial<Career>): void
  setSchool(patch: Partial<School>): void
  addTrip(where: string): string
  updateTrip(id: string, patch: Partial<Trip>): void
  removeTrip(id: string): void
  tripSavings(id: string): void
  rateArea(area: Category, month: number, value: number): void
  saveBook(book: Partial<Book> & { id?: string }): void
  removeBook(id: string): void
  saveNote(note: Partial<Note> & { id?: string }): string
  removeNote(id: string): void
  focusStart(): void
  focusPause(): void
  focusReset(minutes?: number): void
  focusLabel(label: string): void
  focusFor(goalId: string): void
  focusDone(): void
  /** Ends the questions and opens the year made from the answers. */
  finish(setup: Setup): void
  /** Someone else, or the same person in another year: back to the questions. */
  newPerson(year?: number, name?: string): void
  switchTo(p: Person): void
  /** Deletes everything of the current person. */
  startFresh(): void
  /** The person on screen is gone: on to someone else, or to the questions. */
  leave(): void
  restore(data: Partial<Data> & { year?: number }): void
  /* not stored */
  go(view: View): void
  openGoal(id: string): void
  setFilter(cat: Category | null): void
  say(text: string): void
}

export interface AppState extends Data, Actions {
  focus: Focus
  view: View
  goalId: string
  tripId: string
  filter: Category | null
  /** Who was here before the questions were opened again, to go back to. */
  from: Person | null
  toast: { text: string; at: number } | null
}

/** localStorage can be full or blocked (private windows, sandboxed frames); the app then keeps running in memory. */
let full = false
const kept = new Map<string, { state: unknown; version?: number }>()
/** What is stored for one person: from memory, or from the browser on the first look. */
export function memory(k: string) {
  if (!kept.has(k)) try { const v = JSON.parse(localStorage.getItem(k) ?? 'null'); if (v) kept.set(k, { ...v, state: upgrade(v.state) }) } catch { /* nothing readable */ }
  return kept.get(k) ?? null
}
const storage: PersistStorage<Partial<AppState>> = {
  getItem: k => memory(k) as never,
  setItem: (k, v) => write(k, v as never),
  removeItem: k => { kept.delete(k); try { localStorage.removeItem(k) } catch { /* nothing to remove */ } },
}
export function write(k: string, v: { state: { ready?: boolean }; version?: number }) {
  if (!v.state.ready) return // nothing worth keeping before the questions are answered
  kept.set(k, v)
  try { localStorage.setItem(k, JSON.stringify(v)); full = false } catch {
    if (full) return
    full = true // said once, until saving works again; with an account behind it, a full browser does no harm
    setTimeout(() => useCloud.getState().state === 'local' && useApp.getState().say('Speichern klappt nicht. Vielleicht sind es zu viele Fotos?'))
  }
}

const freshFocus = (minutes = 25, label = 'eine Sache', goalId = ''): Focus => ({ total: minutes * 60, left: minutes * 60, endsAt: null, label, goalId })
export const focusLeft = (f: Focus) => (f.endsAt ? Math.max(0, Math.ceil((f.endsAt - Date.now()) / 1000)) : f.left)

const VIEWS: View[] = ['home', 'today', 'year', 'goals', 'habits', 'mind', 'career', 'travel', 'balance', 'dreams', 'adds', 'reading', 'notes']
export const viewFromHash = (): View | null => {
  const v = location.hash.replace(/^#\/?/, '') as View
  return VIEWS.includes(v) ? v : null
}

/** Everything that belongs in the browser's storage and in a backup file. */
export function saved(s: Data) {
  const { ready, name, start, hello, motto, theme, role, labels, hidden, off, goals, bigGoals, habits, blocks, thoughts, books, pages, pagePlan, notes, energy, water, moods, thanks, worries, career, trips, school, balance } = s
  return { ready, name, start, hello, motto, theme, role, labels, hidden, off, goals, bigGoals, habits, blocks, thoughts, books, pages, pagePlan, notes, energy, water, moods, thanks, worries, career, trips, school, balance }
}
export const backup = (s: Data) => ({ year: YEAR, ...saved(s) })

export const useApp = create<AppState>()(
  persist(
    (set, get) => {
      const setHabit = (s: Data, id: string, day: number, on: boolean) =>
        s.habits.map(h => (h.id !== id || h.days.includes(day) === on ? h : { ...h, days: on ? [...h.days, day].sort((a, b) => a - b) : h.days.filter(d => d !== day) }))
      /** Adds pages to a day; reaching the daily goal keeps the reading habit. */
      const addPages = (s: Data, n: number) => {
        const pages = { ...s.pages, [s.day]: Math.max(0, (s.pages[s.day] ?? 0) + n) }
        return { pages, habits: setHabit(s, 'lesen', s.day, pages[s.day] >= pagesGoal(s.pagePlan, s.day)) }
      }
      const mapGoals = (id: string, fn: (g: BigGoal) => BigGoal) => set(s => ({ bigGoals: s.bigGoals.map(g => (g.id === id ? fn(g) : g)) }))
      /** Nothing of the person before may stay on screen. */
      const clean = () => ({ focus: freshFocus(), goalId: '', tripId: '', filter: null, view: 'home' as View, from: null })
      const rename = () => useApp.persist.setOptions({ name: keyOf(person) })
      return {
        ...blankData(),
        ...clean(), view: viewFromHash() ?? 'home', toast: null,

        setDay: day => set({ day: clampDay(day) }),
        setName: name => { set({ name }); keep({ name }) },
        setLook: patch => set(patch),
        setStart: start => set(s => { const pagePlan = { ...s.pagePlan, start }; return { start, pagePlan, bigGoals: s.bigGoals.map(g => (g.kind === 'pages' ? { ...g, target: pagesInYear(pagePlan) } : g)) } }),
        addGoal: (title, extra = {}) => set(s => ({ goals: [...s.goals, { id: uid(), title, cat: extra.cat ?? guessCategory(title), day: s.day, done: false, ...extra }] })),
        updateGoal: (id, patch) => set(s => ({ goals: s.goals.map(g => (g.id === id ? { ...g, ...patch } : g)) })),
        toggleGoal: id => set(s => {
          const goal = s.goals.find(g => g.id === id)
          if (!goal) return s
          const done = !goal.done, day = goal.floating ? (done ? s.day : null) : goal.day
          const big = s.bigGoals.find(b => b.id === goal.goalId), at = { ...s, day: goal.day ?? s.day }
          return {
            goals: s.goals.map(g => (g.id === id ? { ...g, done, day } : g)),
            // A workout or some pages ticked here also count as the habit.
            ...(goal.amount && big?.kind === 'habit' && { habits: setHabit(s, big.habitId!, at.day, done) }),
            ...(goal.amount && big?.kind === 'pages' && addPages(at, done ? goal.amount : -goal.amount)),
          }
        }),
        removeGoal: id => set(s => ({ goals: s.goals.filter(g => g.id !== id) })),
        addBigGoal: pick => {
          const id = get().bigGoals.some(g => g.id === pick.tpl) || !pick.tpl ? uid() : pick.tpl
          const { goal, steps, trip } = assemble({ ...pick, key: id }, id, get().pagePlan)
          const need = HABITS.find(h => h.id === (goal.kind === 'habit' ? goal.habitId : goal.kind === 'pages' ? 'lesen' : ''))
          set(s => ({
            bigGoals: [...s.bigGoals, goal], goals: [...s.goals, ...steps], ...(trip && { trips: [...s.trips, trip], tripId: id }),
            ...(need && !s.habits.some(h => h.id === need.id) && { habits: [...s.habits, { ...need, days: [] }] }),
          }))
          return id
        },
        addIdea: tpl => get().addBigGoal(pickFrom(GOALS.find(g => g.id === tpl)!)),
        updateBigGoal: (id, patch) => mapGoals(id, g => ({ ...g, ...patch })),
        removeBigGoal: id => set(s => ({ bigGoals: s.bigGoals.filter(g => g.id !== id), goals: s.goals.filter(g => g.goalId !== id || g.done), goalId: s.goalId === id ? s.bigGoals.find(g => g.id !== id)?.id ?? '' : s.goalId })),
        logProgress: (id, amount) => mapGoals(id, g => ({ ...g, log: [...g.log, { day: get().day, amount }] })),
        toggleMilestone: (goalId, id) => mapGoals(goalId, g => ({ ...g, milestones: g.milestones.map(m => (m.id === id ? { ...m, doneDay: m.doneDay === null ? get().day : null } : m)) })),
        toggleHabit: (id, day, on) => set(s => {
          const next = on ?? !s.habits.find(h => h.id === id)?.days.includes(day), goal = pagesGoal(s.pagePlan, day)
          return { habits: setHabit(s, id, day, next), ...(id === 'lesen' && next && (s.pages[day] ?? 0) < goal && { pages: { ...s.pages, [day]: goal } }) }
        }),
        saveHabit: h => set(s => ({ habits: h.id && s.habits.some(x => x.id === h.id) ? s.habits.map(x => (x.id === h.id ? { ...x, ...h } : x)) : [...s.habits, { short: h.title, cat: guessCategory(h.title), icon: 'star', days: [], ...h, id: h.id ?? uid() }] })),
        removeHabit: id => set(s => ({ habits: s.habits.filter(h => h.id !== id) })),
        saveBlock: block => {
          const id = block.id ?? uid()
          set(s => ({ blocks: [...s.blocks.filter(b => b.id !== id), { ...block, id }] }))
          return id
        },
        removeBlock: id => set(s => ({ blocks: s.blocks.filter(b => b.id !== id) })),
        addThought: (title, cat) => set(s => ({ thoughts: [{ id: uid(), title, cat: cat ?? guessCategory(title) }, ...s.thoughts] })),
        removeThought: id => set(s => ({ thoughts: s.thoughts.filter(t => t.id !== id) })),
        setEnergy: v => set(s => ({ energy: { ...s.energy, [s.day]: v } })),
        setWater: v => set(s => ({ water: { ...s.water, [s.day]: v } })),
        readPages: (n, bookId) => set(s => {
          const book = s.books.find(b => b.id === bookId)
          if (!book) return addPages(s, n)
          const page = Math.min(book.pages, Math.max(0, book.page + n)), finished = page >= book.pages ? s.day : null
          return { ...addPages(s, page - book.page), books: s.books.map(b => (b.id === bookId ? { ...b, page, finished } : b)) }
        }),
        setPagePlan: plan => set(s => { const pagePlan = { ...plan, start: s.start }; return { pagePlan, bigGoals: s.bigGoals.map(g => (g.kind === 'pages' ? { ...g, target: pagesInYear(pagePlan) } : g)) } }),
        setMood: patch => set(s => ({ moods: { ...s.moods, [s.day]: { ...(s.moods[s.day] ?? { value: 3, words: [], note: '' }), ...patch } }, habits: setHabit(s, 'mind', s.day, true) })),
        setThanks: (i, text) => set(s => {
          const list = [0, 1, 2].map(k => (k === i ? text : s.thanks[s.day]?.[k] ?? ''))
          return { thanks: { ...s.thanks, [s.day]: list }, habits: text.trim() ? setHabit(s, 'mind', s.day, true) : s.habits }
        }),
        addWorry: text => set(s => ({ worries: [{ id: uid(), text, day: s.day }, ...s.worries] })),
        stepWorry: (id, step) => { set(s => ({ worries: s.worries.map(w => (w.id === id ? { ...w, step } : w)) })); get().addGoal(step) },
        releaseWorry: id => set(s => ({ worries: s.worries.map(w => (w.id === id ? { ...w, released: s.day } : w)) })),
        setCareer: patch => set(s => ({ career: { ...s.career, ...patch } })),
        setSchool: patch => set(s => ({ school: { ...s.school, ...patch } })),
        addTrip: where => {
          const id = uid(), trip = newTrip(id, where)
          set(s => ({ trips: [...s.trips, trip], tripId: id, bigGoals: [...s.bigGoals, tripGoal(id, where, trip.art, trip.costs.reduce((t, c) => t + c.amount, 0))] }))
          return id
        },
        // The savings goal follows the trip: same name, and as much money as the plan needs.
        updateTrip: (id, patch) => set(s => {
          const trips = s.trips.map(t => (t.id === id ? { ...t, ...patch } : t)), trip = trips.find(t => t.id === id)!
          return { trips, bigGoals: s.bigGoals.map(g => (g.id !== trip.goalId ? g : { ...g, ...(patch.where !== undefined && { accent: patch.where, dream: patch.where }), ...(patch.month !== undefined && { due: tripDue(patch.month, s.day) ?? undefined }), ...(patch.costs && { target: Math.max(1, patch.costs.reduce((t, c) => t + c.amount, 0)) }) })) }
        }),
        removeTrip: id => { const goalId = get().trips.find(t => t.id === id)?.goalId; if (goalId) get().removeBigGoal(goalId); set(s => ({ trips: s.trips.filter(t => t.id !== id) })) },
        tripSavings: id => set(s => { const t = s.trips.find(x => x.id === id)!; return { bigGoals: [...s.bigGoals, tripGoal(t.goalId, t.where, t.art, Math.max(1, t.costs.reduce((a, c) => a + c.amount, 0)), tripDue(t.month, s.day) ?? undefined)] } }),
        // A new rating holds from that month on, until a later month is rated.
        rateArea: (area, month, value) => set(s => ({ balance: { ...s.balance, [area]: s.balance[area].map((v, i) => (i >= month ? value : v)) } })),
        saveBook: book => set(s => (book.id
          ? { books: s.books.map(b => (b.id === book.id ? { ...b, ...book } as Book : b)) }
          : { books: [...s.books, { title: 'Ohne Titel', author: '', pages: 250, page: 0, finished: null, color: ['#f2b3b8', '#f7c9a8', '#dcb8dc', '#f4d79a', '#c6d3a8'][s.books.length % 5], ...book, id: uid() }] })),
        removeBook: id => set(s => ({ books: s.books.filter(b => b.id !== id) })),
        saveNote: note => {
          const id = note.id ?? uid()
          set(s => ({ notes: s.notes.some(n => n.id === id) ? s.notes.map(n => (n.id === id ? { ...n, ...note, id } : n)) : [{ title: '', body: '', cat: 'mind', day: s.day, ...note, id }, ...s.notes] }))
          return id
        },
        removeNote: id => set(s => ({ notes: s.notes.filter(n => n.id !== id) })),

        focusStart: () => set(s => { const left = focusLeft(s.focus) || s.focus.total; return { focus: { ...s.focus, left, endsAt: Date.now() + left * 1000 } } }),
        focusPause: () => set(s => ({ focus: { ...s.focus, left: focusLeft(s.focus), endsAt: null } })),
        focusReset: minutes => set(s => ({ focus: freshFocus(minutes ?? s.focus.total / 60, s.focus.label, s.focus.goalId) })),
        focusLabel: label => set(s => ({ focus: { ...s.focus, label } })),

        focusFor: goalId => set(s => ({ focus: { ...s.focus, goalId, label: s.bigGoals.find(g => g.id === goalId)?.cat === 'study' ? 'Lernen' : s.bigGoals.find(g => g.id === goalId)?.dream ?? 'eine Sache' } })),
        focusDone: () => {
          const { focus, bigGoals, day } = get(), goal = bigGoals.find(g => g.id === focus.goalId)
          if (goal?.kind === 'sum' && goal.unit === 'Stunden') get().logProgress(goal.id, focus.total / 3600)
          if (goal?.cat === 'study') get().toggleHabit('lernen', day, true)
          get().focusReset()
        },
        finish: setup => {
          keep({ name: setup.name.trim(), year: setup.year }); rename()
          const data = buildData(setup)
          set({ ...data, ...clean(), goalId: data.bigGoals[0]?.id ?? '', tripId: data.trips[0]?.id ?? '' })
        },
        newPerson: (year, name = '') => { const from = people().find(p => p.id === person.id) ?? null; use(stranger(year)); rename(); set({ ...blankData(), ...clean(), name, from }) },
        switchTo: p => { use(p); rename(); set({ ...blankData(), ...clean() }); useApp.persist.rehydrate() },
        startFresh: () => { const { year } = person; forget(person); use(stranger(Math.max(year, new Date().getFullYear()))); rename(); set({ ...blankData(), ...clean() }) },
        leave: () => { const next = people()[0]; if (next) return get().switchTo(next); use(stranger()); rename(); set({ ...blankData(), ...clean() }) },
        restore: ({ year = 2027, ...data }) => { keep({ name: data.name ?? '', year }); rename(); set({ ...blankData(), ...upgrade(data), ...clean(), ready: true, day: realDay() }) },

        go: view => { set({ view }); try { history.replaceState(null, '', `#${view}`) } catch { /* sandboxed frame */ } },
        openGoal: goalId => { set({ goalId }); get().go('goals') },
        setFilter: filter => set({ filter }),
        say: text => set({ toast: { text, at: Date.now() } }),
      }
    },
    {
      name: keyOf(person), version: 1, storage,
      merge: (stored, now) => (stored ? { ...now, ...upgrade(stored as Partial<Data>) } : now),
      // The app always opens on the real day, so `day` is not kept.
      partialize: s => ({ ...saved(s), focus: s.focus }),
    },
  ),
)

/** Puts a colour on the whole page; the questions use it for their preview. */
export function paint(theme: Theme) {
  const root = document.documentElement
  root.toggleAttribute('data-tint', theme !== 'abend')
  if (theme !== 'abend') root.style.setProperty('--h', String(theme))
}

/** Names of areas, and the colours of the page, follow the stored person. Subscribed here so it happens before anything is drawn. */
const dress = (s: Data) => { if (!s.ready) return; setAreas(s.labels, s.hidden); paint(s.theme) }
dress(useApp.getState())
useApp.subscribe(dress)
export const shows = (s: Data, view: View) => !s.off.includes(view)
