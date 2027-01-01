export type Category = 'study' | 'projects' | 'money' | 'mind' | 'body' | 'career' | 'love' | 'home' | 'travel' | 'creative'

/** Days are plain integers, 1 (Jan 1) to 365 (Dec 31), because the app covers exactly one year. */
export type Day = number

export interface LittleGoal {
  id: string
  title: string
  cat: Category
  /** null = not planned for a day yet; ticking it off puts it on the current day. */
  day: Day | null
  done: boolean
  /** The goal had no day of its own, so unticking it takes the day away again. */
  floating?: boolean
  /** Big goal this one feeds, and how much it adds (hours, euros, ...). */
  goalId?: string
  amount?: number
  /** Ticked in the balance or mind view as something good for this area. */
  care?: boolean
}

export interface Milestone { id: string; title: string; doneDay: Day | null; due?: Day }

export type ArtName = 'prag' | 'uhr' | 'paris' | 'london' | 'barcelona' | 'meer' | 'zeugnis' | 'auto' | 'gym' | 'projekt' | 'glas' | 'studium' | 'home' | 'books' | 'pottery' | 'sky'

export interface BigGoal {
  id: string
  /** Title is "lead accent"; the accent is set in serif italics. */
  lead: string
  accent: string
  dream: string
  cat: Category
  /** How progress is measured: logged amounts, ticked milestones, pages read, or the days of a habit. */
  kind: 'sum' | 'milestones' | 'pages' | 'habit'
  habitId?: string
  unit: string
  target: number
  log: { day: Day; amount: number }[]
  milestones: Milestone[]
  pace: { value: number; min: number; max: number; step: number; label: string; perUnit: number }
  finishLabel: string
  /** A note in your own words; a real date goes into `due`. */
  deadline: string
  /** Should be reached by this day. The pace then follows from it. */
  due?: Day
  art: ArtName
  image?: string
}

/** `week` = [at least, at best] times a week; without it the habit is meant for every day. */
export interface Habit { id: string; title: string; short: string; cat: Category; icon: string; days: Day[]; week?: [number, number] }
export interface Block { id: string; title: string; cat: Category; day: Day; start: number; dur: number }
export interface Thought { id: string; title: string; cat: Category }
export interface Book { id: string; title: string; author: string; pages: number; page: number; finished: Day | null; color: string }
export interface Note { id: string; title: string; body: string; cat: Category; day: Day }

export interface Mood { value: number; words: string[]; note: string }
export interface Worry { id: string; text: string; day: Day; step?: string; released?: Day }

/** One idea of what to study. */
export interface Path { id: string; name: string; place: string; need: string; until: string; note: string; fit: number; fav: boolean }
export interface Career { interests: string[]; strengths: string[]; paths: Path[] }

/** x, y and w are percentages of the board, so it looks the same on every screen. */
export interface Pin { id: string; kind: 'art' | 'photo' | 'text'; x: number; y: number; w: number; tilt: number; text?: string; image?: string; art?: ArtName }
export interface Cost { id: string; label: string; amount: number }
export interface Trip { id: string; goalId: string; where: string; art: ArtName; month: number | null; nights: number; how: string; who: string; pins: Pin[]; costs: Cost[] }

/** What fills the days; it decides which questions and ideas fit. */
export type Role = 'schule' | 'studium' | 'ausbildung' | 'arbeit' | 'zuhause' | 'ruhestand' | 'anderes'
/** The sunset it was designed with, or any other hue from 0 to 360. */
export type Theme = 'abend' | number

/** The fixed part of a day: school, work, or nothing at all. */
export interface School {
  title: string
  start: number
  /** End per weekday from Monday on, in minutes; 0 = free. */
  ends: number[]
  /** Exceptions for single days: another end, or 0 for a day off. */
  days: Record<number, number>
}

export interface Data {
  /** False until the questions at the beginning are answered. */
  ready: boolean
  name: string
  /** First day that counts. */
  start: Day
  /** Greeting in the morning, by day, in the evening. */
  hello: string[]
  motto: string
  theme: Theme
  role: Role
  labels: Record<Category, string>
  /** Areas and pages switched off. */
  hidden: Category[]
  off: View[]
  day: Day
  goals: LittleGoal[]
  bigGoals: BigGoal[]
  habits: Habit[]
  blocks: Block[]
  thoughts: Thought[]
  books: Book[]
  /** Pages read per day, and the daily goal in January and in December. */
  pages: Record<number, number>
  pagePlan: { from: number; to: number; start?: Day }
  notes: Note[]
  energy: Record<number, number>
  water: Record<number, number>
  moods: Record<number, Mood>
  thanks: Record<number, string[]>
  worries: Worry[]
  career: Career
  trips: Trip[]
  school: School
  /** Monthly self-rating per life area, 12 values each. */
  balance: Record<Category, number[]>
}

export type View = 'home' | 'today' | 'year' | 'goals' | 'habits' | 'mind' | 'career' | 'travel' | 'balance' | 'dreams' | 'adds' | 'reading' | 'notes'
