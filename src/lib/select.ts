import { CATEGORIES, areas } from './categories'
import { DAYS, MONTHS, MONTH_LENGTH, MONTH_START, YEAR, monthOf, weekday } from './dates'
import type { BigGoal, Block, Book, Category, Data, Habit, LittleGoal, School } from './types'

/* Everything shown in the app is derived here from the stored data, as seen from one day. */

export const doneBy = (goals: LittleGoal[], day: number) => goals.filter(g => g.done && g.day !== null && g.day <= day)
export const goalsOn = (goals: LittleGoal[], day: number) => goals.filter(g => g.day === day)
/** Days from the first one that counts to New Year's Eve: one little goal for each. */
export const yearSpan = (start: number) => DAYS - start + 1
export const yearPercent = (done: number, start = 1) => Math.min(100, Math.round((done / yearSpan(start)) * 100))

export function countByCategory(goals: LittleGoal[]) {
  const out = Object.fromEntries(CATEGORIES.map(c => [c, 0])) as Record<Category, number>
  for (const g of goals) out[g.cat]++
  return out
}

/** Days in a row with at least one little goal done. Today only breaks the row once it is over. */
export function streak(goals: LittleGoal[], day: number) {
  const days = new Set(doneBy(goals, day).map(g => g.day))
  let d = days.has(day) ? day : day - 1, n = 0
  while (d >= 1 && days.has(d)) { n++; d-- }
  let best = 0, run = 0
  for (let i = 1; i <= day; i++) { run = days.has(i) ? run + 1 : 0; best = Math.max(best, run) }
  return { current: n, best }
}

type Sources = Pick<Data, 'goals' | 'habits' | 'pages'>

/** Every step a big goal has taken, oldest first. */
export function contributions(goal: BigGoal, { goals, habits, pages }: Sources) {
  const list =
    goal.kind === 'milestones' ? goal.milestones.filter(m => m.doneDay !== null).map(m => ({ day: m.doneDay!, amount: 1 }))
    : goal.kind === 'pages' ? Object.entries(pages).map(([d, n]) => ({ day: +d, amount: n }))
    : goal.kind === 'habit' ? (habits.find(h => h.id === goal.habitId)?.days ?? []).map(day => ({ day, amount: 1 }))
    : [...goal.log, ...goals.filter(g => g.done && g.goalId === goal.id && g.amount && g.day !== null).map(g => ({ day: g.day!, amount: g.amount! }))]
  return list.sort((a, b) => a.day - b.day)
}
export const progressAt = (goal: BigGoal, src: Sources, day: number) =>
  Math.min(goal.target, contributions(goal, src).reduce((s, c) => (c.day <= day ? s + c.amount : s), 0))
export const percentOf = (goal: BigGoal, src: Sources, day: number) => Math.min(100, Math.round((progressAt(goal, src, day) / goal.target) * 100))

/** With a date set, the pace is whatever it takes to get there in time; otherwise it is the chosen one. */
export const paceOf = (goal: BigGoal, src: Sources, day: number) =>
  goal.due && goal.due > day ? (goal.target - progressAt(goal, src, day)) / ((goal.due - day) / 7) / goal.pace.perUnit : goal.pace.value

/** When the goal is reached if the pace holds. */
export function forecast(goal: BigGoal, src: Sources, day: number, pace = paceOf(goal, src, day)) {
  const left = goal.target - progressAt(goal, src, day)
  if (left <= 0) return { reached: true, weeks: 0, day, month: 'Jetzt' }
  const weeks = left / (pace * goal.pace.perUnit)
  const at = Math.round(day + weeks * 7)
  if (at <= DAYS) return { reached: false, weeks: Math.round(weeks), day: at, month: MONTHS[monthOf(at)] }
  const d = new Date(Date.UTC(YEAR, 0, at))
  return { reached: false, weeks: Math.round(weeks), day: at, month: `${MONTHS[d.getUTCMonth()].slice(0, 3)} ${d.getUTCFullYear()}` }
}

export const num = (n: number) => n.toLocaleString('de-DE', { maximumFractionDigits: 1 })
const ONE: Record<string, string> = { Stunden: 'Stunde', Schritte: 'Schritt', Seiten: 'Seite', Trainings: 'Training', Bilder: 'Bild' }
/** "1 Stunde", "3 Stunden", "20 €" */
export const withUnit = (n: number, unit: string) => `${num(n)} ${unit === 'Euro' ? '€' : n === 1 ? ONE[unit] ?? unit : unit}`
export const progressText = (goal: BigGoal, value: number) => `${num(value)} von ${withUnit(goal.target, goal.unit)}`

/** Pages to read on a day: starts small in the first month and grows a little every month until December. */
export function pagesGoal(plan: Data['pagePlan'], day: number) {
  const first = monthOf(plan.start ?? 1)
  return Math.round(plan.from + ((plan.to - plan.from) * Math.max(0, monthOf(day) - first)) / Math.max(1, 11 - first))
}
export function pagesInYear(plan: Data['pagePlan']) {
  let sum = 0
  for (let d = plan.start ?? 1; d <= DAYS; d++) sum += pagesGoal(plan, d)
  return sum
}

/** Times a habit was kept in the week of `day`, up to that day. */
export const timesThisWeek = (habit: Habit, day: number) => habit.days.filter(d => d > day - weekday(day) - 1 && d <= day).length

/** School or work as a block of the day, or nothing on weekends and days off. */
export function schoolBlock(school: School, day: number): Block | null {
  const end = school.days[day] ?? school.ends[weekday(day)] ?? 0
  return end > school.start ? { id: 'school', title: school.title, cat: /schul|uni|studium/i.test(school.title) ? 'study' : 'career', day, start: school.start, dur: end - school.start } : null
}
export const blocksOn = (data: Pick<Data, 'blocks' | 'school'>, day: number) => {
  const school = schoolBlock(data.school, day), own = data.blocks.filter(b => b.day === day)
  return school ? [school, ...own] : own
}

export function longestRun(habit: Habit, day: number) {
  const set = new Set(habit.days)
  let best = 0, run = 0
  for (let d = 1; d <= day; d++) { run = set.has(d) ? run + 1 : 0; best = Math.max(best, run) }
  return best
}
export const pearlsInMonth = (habits: Habit[], month: number, upTo = DAYS) => {
  const from = MONTH_START[month], to = Math.min(upTo, from + MONTH_LENGTH[month] - 1)
  return habits.flatMap(h => h.days.filter(d => d >= from && d <= to).map(d => ({ day: d, cat: h.cat, title: h.title }))).sort((a, b) => a.day - b.day)
}
/** Share of the daily habits kept per weekday over the last 28 days. */
export function weekdayRates(all: Habit[], day: number) {
  const habits = all.filter(h => !h.week)
  const kept = Array(7).fill(0), possible = Array(7).fill(0)
  for (let d = Math.max(1, day - 28); d <= day; d++) {
    possible[weekday(d)] += habits.length
    for (const h of habits) if (h.days.includes(d)) kept[weekday(d)]++
  }
  return kept.map((k, i) => (possible[i] ? k / possible[i] : 0))
}

/** Self-rating plus one point for every goal you ticked yourself in that area. */
export function areaBonus(goals: LittleGoal[], area: Category, month: number) {
  const end = MONTH_START[month] + MONTH_LENGTH[month] - 1
  return Math.min(20, goals.filter(g => g.done && g.day !== null && g.day <= end && g.cat === area).length)
}
export const areaScore = (data: Pick<Data, 'balance' | 'goals'>, area: Category, month: number) =>
  Math.min(100, data.balance[area][month] + areaBonus(data.goals, area, month))
export const yearFeels = (data: Pick<Data, 'balance' | 'goals'>, month: number) =>
  Math.round(areas().reduce((s, a) => s + areaScore(data, a, month), 0) / areas().length)

/** Running total per category: real goals up to `day`, then one a day, shared out as so far. */
export function growth(goals: LittleGoal[], day: number) {
  const done = doneBy(goals, day)
  const now = countByCategory(done)
  const total = done.length
  const final = total + (DAYS - day)
  const perDay = Array.from({ length: DAYS + 1 }, () => Object.fromEntries(CATEGORIES.map(c => [c, 0])) as Record<Category, number>)
  for (const g of done) perDay[g.day!][g.cat]++
  const rows: Record<Category, number>[] = []
  const sum = { ...perDay[0] }
  for (let d = 0; d <= DAYS; d++) {
    if (d <= day) for (const c of CATEGORIES) sum[c] += perDay[d][c]
    else for (const c of CATEGORIES) sum[c] += (total ? now[c] / total : 1 / CATEGORIES.length)
    rows.push({ ...sum })
  }
  return { rows, total, final }
}

export const readCount = (books: Book[], day: number) => books.filter(b => b.finished !== null && b.finished <= day).length
