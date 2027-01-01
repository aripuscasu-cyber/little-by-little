import { afterEach, describe, expect, it } from 'vitest'
import { CATEGORIES, guessCategory } from './categories'
import { clock, dateOf, dayFromIso, dayOf, genitive, greeting, holidays, isoOf, longDate, monthOf, setYear, weekday } from './dates'
import { assemble, blankData, buildData, newTrip, pickFrom, startCosts, tripDue, upgrade, type Setup } from './seed'
import { join } from './join'
import { GOALS, HABITS, HELLOS } from './catalog'
import { areaScore, blocksOn, doneBy, forecast, growth, longestRun, paceOf, pagesGoal, pagesInYear, percentOf, progressAt, progressText, schoolBlock, streak, timesThisWeek, weekdayRates, yearPercent } from './select'
import type { Data, LittleGoal } from './types'

const PAGE_PLAN = { from: 10, to: 25 }
const setup = (extra: Partial<Setup> = {}): Setup => {
  const { name: _, ...b } = blankData()
  return { ...b, name: 'Mia', year: 2027, school: { title: 'Schule', start: 480, ends: [810, 810, 810, 810, 810, 0, 0], days: {} }, pagePlan: PAGE_PLAN, habits: HABITS.slice(0, 4),
    goals: [...['zeugnis', 'gym', 'lesen'].map(id => pickFrom(GOALS.find(g => g.id === id)!)), { ...pickFrom(GOALS.find(g => g.id === 'reise')!), key: 'prag', where: 'Prag' }], ...extra }
}
const base = buildData(setup())
afterEach(() => setYear(2027))
const done = (day: number, extra: Partial<LittleGoal> = {}): LittleGoal => ({ id: `g${day}${extra.goalId ?? ''}`, title: 'x', cat: 'money', day, done: true, ...extra })
const goal = (data: Data, id: string) => data.bigGoals.find(g => g.id === id)!

describe('dates in 2027', () => {
  it('knows the calendar', () => {
    expect(longDate(1)).toBe('Freitag, 1. Januar')
    expect(longDate(365)).toBe('Freitag, 31. Dezember')
    for (let d = 1; d <= 365; d++) {
      const real = new Date(Date.UTC(2027, 0, d))
      expect([monthOf(d), dateOf(d), weekday(d)]).toEqual([real.getUTCMonth(), real.getUTCDate(), (real.getUTCDay() + 6) % 7])
      expect(dayOf(monthOf(d), dateOf(d))).toBe(d)
    }
  })
  it('works for other years, leap years included', () => {
    setYear(2028)
    expect([longDate(1), longDate(60), longDate(366)]).toEqual(['Samstag, 1. Januar', 'Dienstag, 29. Februar', 'Sonntag, 31. Dezember'])
    expect([isoOf(366), dayFromIso('2028-03-01'), dayFromIso('2027-03-01')]).toEqual(['2028-12-31', 61, null])
    expect(holidays().slice(1, 3).map(longDate)).toEqual(['Freitag, 14. April', 'Montag, 17. April'])
  })
  it('greets by the time of day', () => {
    expect([5, 6, 11, 12, 17, 18].map(h => greeting(h, HELLOS[0]))).toEqual(['Guten Abend', 'Guten Morgen', 'Guten Morgen', 'Guten Tag', 'Guten Tag', 'Guten Abend'])
    expect([genitive('Mia'), genitive('Max'), clock(810)]).toEqual(['Mias', 'Max’', '13:30'])
  })
})

describe('the fresh year', () => {
  it('starts at zero everywhere', () => {
    expect(doneBy(base.goals, 365)).toEqual([])
    for (const g of base.bigGoals) expect(progressAt(g, base, 365), g.id).toBe(0)
    expect(base.habits.every(h => !h.days.length)).toBe(true)
    expect(CATEGORIES.map(c => areaScore(base, c, 0))).toEqual(Array(10).fill(50))
  })
  it('has steps that belong to real goals, and a trip with matching savings', () => {
    for (const g of base.goals) expect(base.bigGoals.some(b => b.id === g.goalId), g.title).toBe(true)
    expect(goal(base, 'prag').target).toBe(base.trips[0].costs.reduce((s, c) => s + c.amount, 0))
    for (const total of [400, 450, 500]) expect(startCosts(total).reduce((s, c) => s + c.amount, 0)).toBe(total)
    expect(newTrip('x', 'Rom').pins.length).toBeGreaterThan(1)
  })
})

describe('progress', () => {
  const data: Data = { ...base, goals: [done(3, { goalId: 'prag', amount: 20 }), done(4), done(5)], habits: base.habits.map(h => (h.id === 'gym' ? { ...h, days: [4, 6, 8, 11] } : h)), pages: { 1: 10, 2: 15 } }
  it('reads every kind of goal from its own source', () => {
    expect(progressAt(goal(data, 'prag'), data, 5)).toBe(20)
    expect(progressText(goal(data, 'prag'), 20)).toBe('20 von 450 €')
    expect(progressAt(goal(data, 'gym'), data, 10)).toBe(3)
    expect(progressAt(goal(data, 'lesen'), data, 1)).toBe(10)
    expect(progressAt(goal(data, 'lesen'), data, 9)).toBe(25)
    expect(percentOf(goal(data, 'gym'), data, 365)).toBe(3)
  })
  it('counts days in a row', () => {
    expect(streak(data.goals, 6)).toEqual({ current: 3, best: 3 })
    expect(longestRun(data.habits[1], 11)).toBe(1)
    expect(yearPercent(3)).toBe(1)
  })
  it('stacks up to the running total and one goal a day after that', () => {
    const g = growth(data.goals, 5), sum = (r: Record<string, number>) => Object.values(r).reduce((a, b) => a + b, 0)
    expect([sum(g.rows[5]), Math.round(sum(g.rows[365])), g.final]).toEqual([3, 363, 363])
  })
  it('predicts the month from the pace', () => {
    expect(forecast(goal(base, 'zeugnis'), base, 1, 5)).toMatchObject({ weeks: 24, month: 'Juni' })
    expect(forecast(goal(base, 'prag'), base, 1, 15)).toMatchObject({ weeks: 30, month: 'Juli' })
    expect(forecast(goal(base, 'prag'), base, 1, 5).month).toBe('Sep 2028')
  })
})

it('asks for more pages every month', () => {
  const months = Array.from({ length: 12 }, (_, m) => pagesGoal(PAGE_PLAN, dayOf(m, 1)))
  expect([months[0], months[11]]).toEqual([10, 25])
  for (let m = 1; m < 12; m++) expect(months[m]).toBeGreaterThan(months[m - 1])
  expect(goal(base, 'lesen').target).toBe(pagesInYear(PAGE_PLAN))
})

it('counts a weekly habit from Monday to Sunday and leaves it out of the daily rates', () => {
  const gym = { ...base.habits[1], days: [3, 4, 6, 10, 11] } // January 4 is a Monday
  expect([timesThisWeek(gym, 3), timesThisWeek(gym, 10), timesThisWeek(gym, 11)]).toEqual([1, 3, 1])
  expect(weekdayRates([gym], 11)).toEqual(Array(7).fill(0))
})

it('puts school into weekdays, with holidays and longer days', () => {
  expect(schoolBlock(base.school, 1)).toBeNull() // New Year
  expect(schoolBlock(base.school, 2)).toBeNull() // Saturday
  expect(schoolBlock(base.school, 4)).toMatchObject({ start: 480, dur: 330 })
  expect(schoolBlock({ ...base.school, days: { 4: 885 } }, 4)!.dur).toBe(405)
  expect(blocksOn(base, 4).map(b => b.title)).toEqual(['Schule'])
})

it('guesses a category', () => {
  expect(['5 € zurücklegen', 'Mama anrufen', 'Ab ins Gym', 'Fahrschule anmelden', 'Zimmer aufräumen', 'Mathe lernen', 'Studiengang anschauen', 'Hostel in Prag', 'Etwas zeichnen', 'Irgendwas'].map(guessCategory))
    .toEqual(['money', 'love', 'body', 'projects', 'home', 'study', 'career', 'travel', 'creative', 'mind'])
})

describe('a year made from answers', () => {
  it('brings along the habit a goal lives from, and keeps its area visible', () => {
    const d = buildData(setup({ habits: [], hidden: ['body', 'love'] }))
    expect(d.habits.map(h => h.id)).toEqual(['gym', 'lesen'])
    expect(d.hidden).toEqual(['love'])
  })
  it('can be completely empty', () => {
    const d = buildData(setup({ goals: [], habits: [] }))
    expect([d.goals, d.bigGoals, d.habits, d.trips, d.ready]).toEqual([[], [], [], [], true])
  })
  it('every idea becomes a working goal', () => {
    for (const t of GOALS) { const g = assemble(pickFrom(t), 'x', PAGE_PLAN).goal; expect(g.target, t.id).toBeGreaterThan(0); expect(forecast(g, base, 1).weeks, t.id).toBeGreaterThan(0) }
  })
  it('counts from the first day on', () => {
    expect(yearPercent(50, 266)).toBe(50)
    const plan = { from: 10, to: 20, start: dayOf(9, 1) }
    expect([dayOf(9, 5), dayOf(10, 5), dayOf(11, 5)].map(d => pagesGoal(plan, d))).toEqual([10, 15, 20])
    expect(pagesInYear(plan)).toBe(310 + 450 + 620)
    expect(pagesInYear({ from: 5, to: 9, start: dayOf(11, 31) })).toBe(5)
  })
  it('follows a date, and goes back to the chosen pace without one', () => {
    const g = { ...goal(base, 'prag'), due: 71 }
    expect(paceOf(g, base, 1)).toBe(45)
    expect(forecast(g, base, 1)).toMatchObject({ day: 71, weeks: 10 })
    expect(paceOf(g, base, 71)).toBe(15)
    expect([tripDue(6, 10), tripDue(0, 10), tripDue(null, 10)]).toEqual([dayOf(6, 1), null, null])
  })
  it('keeps what the first version stored', () => {
    const old = upgrade({ name: 'Mia', school: { start: 480, ends: [810], days: {} } as never })
    expect([old.ready, old.labels!.mind, old.hello![2], old.school!.title, old.start]).toEqual([true, 'Mind', 'Guten Tag', 'Schule', 1])
    expect(upgrade({ ...base, labels: { ...base.labels, mind: 'Ich' } }).labels!.mind).toBe('Ich')
  })
})

describe('two devices that changed the same part', () => {
  const a = { id: 'a', done: false }, b = { id: 'b', done: false }
  it('keeps both changes, and deletions stay deleted', () => {
    expect(join([a, b], [{ ...a, done: true }, b], [a, { ...b, done: true }])).toEqual([{ ...a, done: true }, { ...b, done: true }])
    expect(join([a, b], [b, { id: 'c' }], [a, b, { id: 'd' }])).toEqual([b, { id: 'c' }, { id: 'd' }])
    expect(join([a], [], [{ ...a, done: true }])).toEqual([{ ...a, done: true }])
  })
  it('joins days, entries per day, and logs', () => {
    expect(join([1, 2], [1, 2, 4], [2, 3])).toEqual([2, 3, 4])
    expect(join({ 1: 5 }, { 1: 5, 2: 7 }, { 1: 9 })).toEqual({ 1: 9, 2: 7 })
    expect(join([{ day: 1 }], [{ day: 1 }, { day: 2 }], [{ day: 1 }, { day: 2 }, { day: 3 }])).toEqual([{ day: 1 }, { day: 2 }, { day: 2 }, { day: 3 }])
    expect(join(undefined, [a], [b])).toEqual([a, b])
  })
})
