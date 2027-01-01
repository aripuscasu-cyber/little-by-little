import { GOALS, HABITS, HELLOS, MOTTOS, type GoalTemplate, type HabitTemplate } from './catalog'
import { ART, CATEGORIES, ENGLISH, GERMAN } from './categories'
import { MONTH_START, holidays, realDay } from './dates'
import { pagesInYear } from './select'
import type { ArtName, BigGoal, Category, Cost, Data, LittleGoal, Pin, Trip } from './types'

/** Borrowed when a day is still empty. */
export const IDEAS: Record<Category, string[]> = {
  study: ['20 Minuten lernen', 'Ein Kapitel lesen', 'Fünf neue Wörter lernen', 'Ein Thema wiederholen', 'Etwas nachschlagen, das mich interessiert'],
  projects: ['Eine Idee fürs Projekt aufschreiben', '30 Minuten am Projekt', 'Den nächsten Schritt festlegen'],
  money: ['5 € zurücklegen', 'Ausgaben der Woche anschauen', 'Etwas Altes verkaufen', 'Heute nichts bestellen'],
  mind: ['Zehn ruhige Minuten', 'Drei Dinge, die schön waren', 'Handy ab 21 Uhr weg', 'Fünf tiefe Atemzüge'],
  body: ['Gym', 'Zehn Minuten dehnen', 'Acht Gläser Wasser', 'Vor elf schlafen', 'Spazieren gehen'],
  career: ['Drei Stärken aufschreiben', 'Jemanden nach seinem Beruf fragen', 'Eine Idee für später notieren'],
  love: ['Jemanden anrufen, den ich mag', 'Danke sagen', 'Zeit mit der Familie', 'Eine Nachricht schreiben'],
  home: ['Zehn Minuten aufräumen', 'Eine Schublade sortieren', 'Pflanzen gießen', 'Frische Bettwäsche'],
  travel: ['Ein Foto fürs Reise-Board', 'Zugpreise vergleichen', 'Einen Ort aussuchen, den ich sehen will'],
  creative: ['Etwas zeichnen', 'Eine Playlist machen', 'Fünf schöne Fotos', 'Etwas Neues backen'],
}

/** Good for me: shown in Balance for the area that needs it most. */
export const CARE: Record<Category, string[]> = {
  study: ['Eine Sache, zwanzig Minuten', 'Den Schreibtisch freiräumen', 'Etwas Schweres erklären lassen'],
  projects: ['Einen winzigen Schritt gehen', 'Die Idee jemandem erzählen', 'Den Plan kürzer machen'],
  money: ['Einmal aufs Konto schauen', '5 € zurücklegen', 'Heute selbst kochen'],
  mind: ['Zehn Minuten ohne Handy', 'Aufschreiben, was drückt', 'Früh ins Bett'],
  body: ['Eine Runde um den Block', 'Auf dem Boden dehnen', 'Erst mal ein Glas Wasser'],
  career: ['Eine Frage zur Zukunft klären', 'Einen Traumberuf googeln', 'Mit jemandem darüber reden'],
  love: ['Jemanden anrufen', 'Ein Foto verschicken', 'Essen ohne Bildschirm'],
  home: ['Eine Schublade', 'Frische Bettwäsche', 'Blumen auf den Tisch'],
  travel: ['Ein Bild fürs Board suchen', 'Einen Ausflug planen', 'Einen neuen Weg nach Hause'],
  creative: ['Zehn Minuten kritzeln', 'In der Küche tanzen', 'Ein Lied ganz laut'],
}

const ms = (titles: string[]) => titles.map((title, i) => ({ id: `m${i}`, title, doneDay: null }))
const uid = () => Math.random().toString(36).slice(2, 10)

/** "Ein Lied auf der Gitarre" -> lead "Ein Lied auf", accent "der Gitarre". */
export function splitTitle(title: string) {
  const words = title.trim().split(/\s+/), cut = Math.ceil(words.length / 2)
  return { dream: title.trim(), lead: words.length > 1 ? words.slice(0, cut).join(' ') : '', accent: words.length > 1 ? words.slice(cut).join(' ') : title.trim() }
}

/** One answer to "What do you want to reach?", from the list or in your own words. */
export interface GoalPick { key: string; tpl?: string; title: string; cat: Category; unit: string; target: number; due: number | null; /** Trips only. */ where?: string; month?: number | null }
export const pickFrom = (t: GoalTemplate): GoalPick => ({ key: t.id, tpl: t.id, title: t.title, cat: t.cat, unit: t.unit, target: t.target, due: null, ...(t.id === 'reise' && { where: '', month: null }) })

/** Turns a pick into a big goal with its first small steps, and a board if it is a trip. */
export function assemble(p: GoalPick, id: string, plan: Data['pagePlan']): { goal: BigGoal; steps: LittleGoal[]; trip?: Trip } {
  const t = GOALS.find(x => x.id === p.tpl), due = p.due ?? undefined
  if (t?.id === 'reise') {
    const where = p.where?.trim() || 'Irgendwohin', trip = { ...newTrip(id, where, p.target), month: p.month ?? null }
    return { goal: tripGoal(id, where, trip.art, p.target, due), trip, steps: little(t, id) }
  }
  const target = t?.kind === 'pages' ? pagesInYear(plan) : t?.kind === 'milestones' ? t.steps.length : Math.max(1, p.target)
  if (t) {
    const [value, max, label, perUnit = 1] = t.pace
    return {
      goal: { id, ...(p.title.trim() && p.title !== t.title ? splitTitle(p.title) : { lead: t.lead, accent: t.accent, dream: t.title }), cat: p.cat, kind: t.kind, unit: t.unit, target, art: t.art, log: [], due,
        ...(t.kind === 'habit' && { habitId: t.habit }), finishLabel: t.finish, deadline: '', milestones: ms(t.steps), pace: { value, min: 1, max, step: 1, label, perUnit } },
      steps: little(t, id),
    }
  }
  const pace = Math.max(1, Math.round(target / 30))
  return {
    goal: { id, ...splitTitle(p.title), cat: p.cat, kind: 'sum', unit: p.unit, target, art: ART[p.cat], log: [], due, finishLabel: 'Geschafft habe ich es im', deadline: '',
      milestones: ms(['Der erste Schritt', 'Die Hälfte', 'Fast da', 'Geschafft']), pace: { value: pace, min: 1, max: Math.max(6, pace * 4), step: 1, label: `${p.unit} pro Woche`, perUnit: 1 } },
    steps: [],
  }
}
/** Small first steps without a day of their own. */
const little = (t: GoalTemplate, goalId: string): LittleGoal[] => t.little.map(([title, amount], i) => ({ id: `s-${goalId}-${i}`, title, cat: t.cat, goalId, amount, day: null, floating: true, done: false }))

export function tripGoal(id: string, where: string, art: ArtName, target: number, due?: number): BigGoal {
  const t = GOALS.find(x => x.id === 'reise')!
  return {
    id, lead: t.lead, accent: where, dream: where, cat: 'travel', kind: 'sum', unit: 'Euro', target, art, log: [], due,
    finishLabel: t.finish, deadline: '', pace: { value: 15, min: 1, max: 60, step: 1, label: 'Euro pro Woche', perUnit: 1 }, milestones: ms(t.steps),
  }
}
/** The money has to be there when the month of the trip begins. */
export const tripDue = (month: number | null, day: number) => (month !== null && MONTH_START[month] > day ? MONTH_START[month] : null)

/** A budget to start from, split the same way for every trip and editable line by line. */
export function startCosts(total: number): Cost[] {
  const share: [string, number][] = [['Anreise', .2], ['Unterkunft', .35], ['Essen', .2], ['Ausflüge & Eintritt', .15]]
  const list = share.map(([label, k], i) => ({ id: `c${i}`, label, amount: Math.round((total * k) / 5) * 5 }))
  return [...list, { id: 'c9', label: 'Taschengeld', amount: total - list.reduce((s, c) => s + c.amount, 0) }]
}

const pin = (id: string, kind: Pin['kind'], x: number, y: number, w: number, tilt: number, extra: Partial<Pin>): Pin => ({ id, kind, x, y, w, tilt, ...extra })

/** Cities from the wish list; each can become a board of its own. */
export const CITIES: { where: string; art: ArtName; budget: number; notes: string[] }[] = [
  { where: 'Prag', art: 'prag', budget: 450, notes: ['Karlsbrücke, ganz früh am Morgen', 'Trdelník probieren', 'Zur Burg hochlaufen'] },
  { where: 'Paris', art: 'paris', budget: 500, notes: ['Croissant mit Aussicht', 'Abends an die Seine', 'Montmartre'] },
  { where: 'London', art: 'london', budget: 500, notes: ['Im Doppeldecker ganz vorn', 'Notting Hill', 'Ein Park, ein Picknick'] },
  { where: 'Barcelona', art: 'barcelona', budget: 500, notes: ['Sagrada Família', 'Ein Nachmittag am Strand', 'Tapas teilen'] },
]

export function newTrip(id: string, where: string, budget?: number): Trip {
  const city = CITIES.find(c => c.where.toLowerCase() === where.trim().toLowerCase()), notes = city?.notes ?? ['Was will ich dort sehen?'], art = city?.art ?? 'meer'
  const spots = [[58, 10, -3], [70, 40, 3], [50, 70, -2]]
  return {
    id, goalId: id, where, art, month: null, nights: 3, how: '', who: '', costs: startCosts(budget ?? city?.budget ?? 400),
    pins: [
      pin('a', 'art', 4, 7, 46, -2, { art }),
      ...(art === 'prag' ? [pin('b', 'art', 22, 56, 22, 3, { art: 'uhr' as const })] : []),
      ...notes.map((text, i) => pin(`n${i}`, 'text', spots[i][0], spots[i][1], 24, spots[i][2], { text })),
    ],
  }
}

/** All answers from the beginning. */
export interface Setup extends Pick<Data, 'name' | 'start' | 'hello' | 'motto' | 'theme' | 'role' | 'school' | 'labels' | 'hidden' | 'off' | 'pagePlan'> {
  year: number
  goals: GoalPick[]
  habits: HabitTemplate[]
}

export const freeDays = () => Object.fromEntries(holidays().map(d => [d, 0]))

/** An empty year: nobody has answered anything yet. */
export function blankData(): Data {
  return {
    ready: false, name: '', start: 1, hello: HELLOS[0], motto: MOTTOS[0], theme: 'abend', role: 'anderes', labels: { ...GERMAN }, hidden: [], off: [],
    day: realDay(), goals: [], bigGoals: [], habits: [], blocks: [], thoughts: [], books: [], notes: [], pages: {}, pagePlan: { from: 10, to: 20 }, energy: {}, water: {}, moods: {}, thanks: {}, worries: [],
    career: { interests: [], strengths: [], paths: [] }, trips: [], school: { title: 'Termine', start: 540, ends: Array(7).fill(0), days: {} },
    balance: Object.fromEntries(CATEGORIES.map(c => [c, Array(12).fill(50)])) as Data['balance'],
  }
}

/** Builds the year from the answers. */
export function buildData(a: Setup): Data {
  const pagePlan = { ...a.pagePlan, start: a.start }, parts = a.goals.map(p => assemble(p, p.key, pagePlan))
  const habits = [...a.habits]
  // Some goals live from a habit, so that one always comes along.
  for (const { goal } of parts) { const need = goal.kind === 'habit' ? goal.habitId : goal.kind === 'pages' ? 'lesen' : undefined, t = HABITS.find(h => h.id === need); if (t && !habits.some(h => h.id === t.id)) habits.push(t) }
  const used = new Set([...parts.map(p => p.goal.cat), ...habits.map(h => h.cat)])
  const { name, start, hello, motto, theme, role, school, labels, off } = a
  return {
    ...blankData(), ready: true, name: name.trim(), start, hello, motto, theme, role, school: { ...school, days: freeDays() }, labels, off, pagePlan, hidden: a.hidden.filter(c => !used.has(c)),
    goals: parts.flatMap(p => p.steps), bigGoals: parts.map(p => p.goal), trips: parts.flatMap(p => p.trip ?? []), habits: habits.map(h => ({ ...h, days: [] })),
  }
}

/** Data from before there were questions belongs to the first version, which was made for a pupil with English areas. */
export function upgrade(data: Partial<Data>): Partial<Data> {
  if (!data.hello) data = { ...data, ready: true, start: 1, hello: ['Guten Morgen', 'Guten Tag', 'Guten Tag'], motto: 'Schritt für Schritt.', theme: 'abend', role: 'schule', labels: { ...ENGLISH }, hidden: [], off: [] }
  return { ...data, school: { ...blankData().school, ...data.school, title: data.school?.title ?? 'Schule' } }
}
export { uid }
