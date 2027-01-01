import type { ArtName, Category } from './types'

/** Order is fixed and checked for colour-blind separation between neighbours. */
export const CATEGORIES: Category[] = ['study', 'projects', 'money', 'mind', 'body', 'career', 'love', 'home', 'travel', 'creative']

export const COLOR: Record<Category, string> = {
  study: '#e56a86', projects: '#7a3f86', money: '#729a45', mind: '#9a6cc6', body: '#ee8158',
  career: '#5b7fc7', love: '#b82e4e', home: '#16a39a', travel: '#cf9222', creative: '#d765ae',
}
export const ENGLISH: Record<Category, string> = {
  study: 'Study', projects: 'Projects', money: 'Money', mind: 'Mind', body: 'Body', career: 'Career', love: 'Love', home: 'Home', travel: 'Travel', creative: 'Creative',
}
export const GERMAN: Record<Category, string> = {
  study: 'Lernen', projects: 'Projekte', money: 'Geld', mind: 'Seele', body: 'Körper', career: 'Beruf', love: 'Liebe', home: 'Zuhause', travel: 'Reisen', creative: 'Kreativ',
}
/** What the areas are called right now, and which are switched off. The store keeps both in step with the person. */
export const LABEL: Record<Category, string> = { ...GERMAN }
let hidden: Category[] = []
export function setAreas(labels: Record<Category, string>, off: Category[]) { for (const c of CATEGORIES) LABEL[c] = labels[c]?.trim() || GERMAN[c]; hidden = off }
export const areas = () => CATEGORIES.filter(c => !hidden.includes(c))
export const nextArea = (c: Category) => { const all = areas(); return all[(all.indexOf(c) + 1) % all.length] }
/** Picture a new dream starts with. */
export const ART: Record<Category, ArtName> = {
  study: 'zeugnis', projects: 'projekt', money: 'glas', mind: 'sky', body: 'gym', career: 'studium', love: 'sky', home: 'home', travel: 'meer', creative: 'pottery',
}

const WORDS: [Category, RegExp][] = [
  ['money', /€|\b(spar\w*|euro|zahl\w*|budget|geld|konto|versicherung\w*|steuer\w*|taschengeld|rechnung\w*|verkauf\w*)/i],
  ['career', /(studium|studieng\w*|\buni\b|hochschul\w*|bewerb\w*|praktikum|beruf\w*|lebenslauf|numerus|\bnc\b)/i],
  ['travel', /\b(prag|reise\w*|flug|flüge|hostel|hotel|zugticket\w*|koffer|urlaub|paris|london|barcelona)/i],
  ['projects', /(führerschein|fahrschul\w*|fahrstunde\w*|theorie\w*|projekt\w*|sehtest|erste-hilfe)/i],
  ['study', /(lernen|lerne\b|lernst\w*|hausaufgabe\w*|mathe|deutsch|englisch|vokabel\w*|klausur\w*|schul\w*|referat|lesen|lies\b|seiten|kapitel|karteikarte\w*|zeugnis)/i],
  ['body', /\b(gym|sport|training|trainier\w*|lauf\w*|dehn\w*|schlaf\w*|wasser|trink\w*|spazier\w*|yoga|arzt\w*|zahnarzt|schritte)/i],
  ['love', /\b(mama|papa|oma|opa|freund\w*|familie|anruf\w*|geburtstag\w*|schwester|bruder|kinder|enkel\w*|tochter|sohn|mann|frau|treffen)/i],
  ['home', /\b(aufräum\w*|zimmer|wäsche|putz\w*|koch\w*|pflanze\w*|schrank|bett|spül\w*|müll|garten|keller)/i],
  ['creative', /\b(mal\w*|zeichn\w*|foto\w*|musik|bastel\w*|sing\w*|tanz\w*|gestalt\w*|backen)/i],
  ['mind', /\b(atme\w*|meditier\w*|dankbar\w*|tagebuch|pause|ruhe|beten|bete|gefühl\w*|bad\b)/i],
]
/** Best guess for a typed goal, so adding one is a single step. */
export const guessCategory = (text: string): Category => WORDS.find(([c, re]) => !hidden.includes(c) && re.test(text))?.[0] ?? (hidden.includes('mind') ? areas()[0] : 'mind')
