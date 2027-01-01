import type { ArtName, Category, Role, Theme, View } from './types'

/* Everything the questions at the beginning can offer. Nothing here is fixed: each pick can be changed or deleted later. */

export interface GoalTemplate {
  id: string; title: string; lead: string; accent: string; cat: Category; art: ArtName
  kind: 'sum' | 'milestones' | 'pages' | 'habit'
  unit: string; target: number
  /** pace: value, max, unit per week; perUnit turns it into progress. */
  pace: [number, number, string, number?]
  finish: string
  steps: string[]
  /** Small first steps; a number is what the step adds to the goal. */
  little: [string, number?][]
  /** Habit that comes with it. */
  habit?: string
  /** Shown first for these people. */
  for?: Role[]
}

const YOUNG: Role[] = ['schule', 'studium', 'ausbildung'], GROWN: Role[] = ['arbeit', 'zuhause', 'ruhestand', 'anderes']
const HOURS = 'Stunden pro Woche', EURO = 'Euro pro Woche'

export const GOALS: GoalTemplate[] = [
  { id: 'zeugnis', title: 'Ein gutes Zeugnis', lead: 'Ein richtig', accent: 'gutes Zeugnis', cat: 'study', art: 'zeugnis', kind: 'sum', unit: 'Stunden', target: 120, pace: [5, 12, HOURS], finish: 'Alles gelernt habe ich im', for: ['schule'], habit: 'lernen',
    steps: ['Wunschnoten', 'Lernplan', 'Schwerstes Fach', 'Alles wiederholt', 'Gutes Zeugnis'], little: [['Wunschnote pro Fach aufschreiben'], ['Eine Stunde fürs schwerste Fach', 1], ['Zusammenfassung für ein Fach', 1]] },
  { id: 'pruefung', title: 'Prüfung bestehen', lead: 'Die Prüfung', accent: 'bestehen', cat: 'study', art: 'zeugnis', kind: 'sum', unit: 'Stunden', target: 80, pace: [4, 20, HOURS], finish: 'Bereit bin ich im', for: ['studium', 'ausbildung'], habit: 'lernen',
    steps: ['Themenliste', 'Lernplan', 'Einmal durch', 'Probeprüfung', 'Bestanden'], little: [['Alle Themen aufschreiben'], ['Eine Stunde fürs schwerste Thema', 1]] },
  { id: 'fuehrerschein', title: 'Führerschein', lead: 'Endlich den', accent: 'Führerschein', cat: 'projects', art: 'auto', kind: 'milestones', unit: 'Schritte', target: 5, pace: [2, 6, HOURS, 1 / 12], finish: 'Ich fahre selbst im', for: YOUNG,
    steps: ['Fahrschule', 'Sehtest, Erste Hilfe', 'Theorie bestehen', 'Fahrstunden', 'Praxis bestehen'], little: [['Zwei Fahrschulen vergleichen'], ['Passfotos machen'], ['Erste-Hilfe-Kurs suchen']] },
  { id: 'reise', title: 'Eine Reise', lead: 'Ein paar Tage in', accent: '', cat: 'travel', art: 'meer', kind: 'sum', unit: 'Euro', target: 450, pace: [15, 60, EURO], finish: 'Das Geld ist da im',
    steps: ['Zeitraum festlegen', 'Mit wem?', 'Anreise buchen', 'Unterkunft buchen', 'Koffer packen'], little: [['Drei Zeiträume notieren'], ['Zug und Bus vergleichen'], ['10 € für die Reise zurücklegen', 10]] },
  { id: 'polster', title: 'Geld zurücklegen', lead: 'Ein kleines', accent: 'Polster', cat: 'money', art: 'glas', kind: 'sum', unit: 'Euro', target: 300, pace: [10, 60, EURO], finish: 'Voll ist das Glas im',
    steps: ['Glas oder Konto', 'Die ersten 20 €', 'Die Hälfte', 'Geschafft'], little: [['5 € ins Glas', 5], ['Etwas Altes verkaufen', 15]] },
  { id: 'gym', title: 'Fitter werden', lead: 'Stärker und', accent: 'fitter werden', cat: 'body', art: 'gym', kind: 'habit', unit: 'Trainings', target: 120, pace: [3, 7, 'Mal pro Woche'], finish: 'Alle Trainings habe ich im', habit: 'gym',
    steps: ['Erstes Training', 'Fester Plan', '25 Trainings', '75 Trainings', 'Alle geschafft'], little: [['Trainingsplan aufschreiben'], ['Sporttasche packen']] },
  { id: 'laufen', title: 'Mehr laufen', lead: 'Kilometer für', accent: 'Kilometer', cat: 'body', art: 'sky', kind: 'sum', unit: 'Kilometer', target: 200, pace: [5, 40, 'Kilometer pro Woche'], finish: 'Alle Kilometer habe ich im',
    steps: ['Erste Runde', '5 km am Stück', '100 km', 'Ziellinie'], little: [['Eine Lieblingsrunde finden'], ['Einmal um den Block', 1]] },
  { id: 'lesen', title: 'Mehr lesen', lead: 'Jeden Tag ein paar', accent: 'Seiten lesen', cat: 'study', art: 'books', kind: 'pages', unit: 'Seiten', target: 1, pace: [18, 60, 'Seiten am Tag', 7], finish: 'Alle Seiten habe ich im', habit: 'lesen',
    steps: ['Leseliste', 'Erstes Buch', '1.000 Seiten', '3.000 Seiten', 'Die letzte Seite'], little: [['Drei Bücher aussuchen'], ['Buch neben das Bett legen']] },
  { id: 'projekt', title: 'Mein eigenes Projekt', lead: 'Mein', accent: 'eigenes Projekt', cat: 'projects', art: 'projekt', kind: 'sum', unit: 'Stunden', target: 50, pace: [2, 12, HOURS], finish: 'Fertig bin ich im',
    steps: ['Ideen sammeln', 'Eine Idee wählen', 'Kleiner Plan', 'Erster Test', 'Losgehen'], little: [['Zehn Ideen aufschreiben, auch verrückte', 1], ['Jemandem davon erzählen', 1]] },
  { id: 'studium', title: 'Mein Weg zum Studium', lead: 'Mein Weg zum', accent: 'Studium', cat: 'career', art: 'studium', kind: 'milestones', unit: 'Schritte', target: 5, pace: [1, 5, HOURS, 1 / 8], finish: 'Meinen Plan habe ich im', for: ['schule'],
    steps: ['Interessen', '5 Studiengänge', 'Studierende fragen', 'Hochschultag', 'Drei Favoriten'], little: [['Einen Interessentest machen'], ['Lieblingsfächer aufschreiben']] },
  { id: 'beruf', title: 'Beruflich weiterkommen', lead: 'Beruflich', accent: 'weiterkommen', cat: 'career', art: 'projekt', kind: 'milestones', unit: 'Schritte', target: 5, pace: [1, 5, HOURS, 1 / 8], finish: 'So weit bin ich im', for: ['arbeit', 'ausbildung', 'studium', 'zuhause', 'anderes'],
    steps: ['Was will ich?', 'Was kann ich?', 'Gespräch führen', 'Lebenslauf frisch', 'Nächster Schritt'], little: [['Aufschreiben, was mir Spaß macht'], ['Lebenslauf heraussuchen']] },
  { id: 'zuhause', title: 'Zuhause schöner machen', lead: 'Ein Zuhause zum', accent: 'Wohlfühlen', cat: 'home', art: 'home', kind: 'milestones', unit: 'Schritte', target: 5, pace: [2, 8, HOURS, 1 / 8], finish: 'Alles schön ist es im', for: GROWN,
    steps: ['Ausmisten', 'Ein Zimmer wählen', 'Farben und Licht', 'Umräumen', 'Fertig und genießen'], little: [['Eine Schublade aussortieren'], ['Fünf Dinge verschenken']] },
  { id: 'sprache', title: 'Eine Sprache lernen', lead: 'Eine neue', accent: 'Sprache', cat: 'study', art: 'books', kind: 'sum', unit: 'Stunden', target: 60, pace: [2, 12, HOURS], finish: 'Alle Stunden habe ich im',
    steps: ['Sprache wählen', 'Erste 50 Wörter', 'Ein kurzes Gespräch', 'Ein Film im Original'], little: [['Zehn Wörter lernen', 0.5], ['Eine App oder einen Kurs aussuchen']] },
  { id: 'kreativ', title: 'Ein Hobby anfangen', lead: 'Endlich ein', accent: 'neues Hobby', cat: 'creative', art: 'pottery', kind: 'sum', unit: 'Stunden', target: 40, pace: [1, 10, HOURS], finish: 'So viel Zeit für mich hatte ich im',
    steps: ['Ausprobieren', 'Material besorgen', 'Erstes Ergebnis', 'Jemandem zeigen'], little: [['Einen Kurs in der Nähe suchen'], ['Eine Stunde einfach anfangen', 1]] },
  { id: 'familie', title: 'Mehr Zeit für meine Liebsten', lead: 'Mehr Zeit für', accent: 'meine Liebsten', cat: 'love', art: 'sky', kind: 'sum', unit: 'Mal', target: 40, pace: [1, 7, 'Mal pro Woche'], finish: 'So oft gesehen haben wir uns bis', for: GROWN,
    steps: ['Liste meiner Liebsten', 'Ein fester Tag', 'Ein Ausflug', 'Ein richtiges Fest'], little: [['Jemanden anrufen', 1], ['Ein Treffen ausmachen']] },
]

export interface HabitTemplate { id: string; title: string; short: string; cat: Category; icon: string; week?: [number, number] }
/** The first five ids are known to the app: pages, study time and check-ins tick them by themselves. */
export const HABITS: HabitTemplate[] = [
  { id: 'lesen', title: 'Lesen', short: 'Lesen', cat: 'study', icon: 'book' },
  { id: 'gym', title: 'Sport', short: 'Sport', cat: 'body', icon: 'gym', week: [3, 3] },
  { id: 'lernen', title: 'Lernen', short: 'Lernen', cat: 'study', icon: 'pen' },
  { id: 'mind', title: 'Dankbarkeit & Gefühle', short: 'Dankbarkeit', cat: 'mind', icon: 'heart' },
  { id: 'spazieren', title: 'Spazieren gehen', short: 'Spazieren', cat: 'body', icon: 'walk' },
  { id: 'schlaf', title: 'Früh ins Bett', short: 'Schlaf', cat: 'body', icon: 'moon' },
  { id: 'wasser', title: 'Genug trinken', short: 'Wasser', cat: 'body', icon: 'drop' },
  { id: 'kochen', title: 'Selbst kochen', short: 'Kochen', cat: 'home', icon: 'pot', week: [4, 4] },
  { id: 'ordnung', title: 'Zehn Minuten aufräumen', short: 'Ordnung', cat: 'home', icon: 'house' },
  { id: 'anruf', title: 'Mich bei jemandem melden', short: 'Melden', cat: 'love', icon: 'phone', week: [2, 2] },
  { id: 'handyfrei', title: 'Eine Stunde ohne Handy', short: 'Handyfrei', cat: 'mind', icon: 'phoneoff' },
  { id: 'kreativzeit', title: 'Etwas Kreatives', short: 'Kreativ', cat: 'creative', icon: 'brush', week: [1, 1] },
  { id: 'vokabeln', title: 'Vokabeln üben', short: 'Vokabeln', cat: 'study', icon: 'pen' },
]

/** Role -> its name, the word for the fixed part of the day, and usual hours. */
export const ROLES: [Role, string, string, number, number][] = [
  ['schule', 'Ich gehe zur Schule', 'Schule', 480, 810], ['studium', 'Ich studiere', 'Uni', 600, 960], ['ausbildung', 'Ich mache eine Ausbildung', 'Ausbildung', 480, 960],
  ['arbeit', 'Ich arbeite', 'Arbeit', 480, 1020], ['zuhause', 'Ich bin für Familie und Zuhause da', 'Arbeit', 480, 0], ['ruhestand', 'Ich bin im Ruhestand', 'Termine', 600, 0], ['anderes', 'Etwas anderes', 'Termine', 540, 0],
]

export const HELLOS: string[][] = [['Guten Morgen', 'Guten Tag', 'Guten Abend'], ['Hallo', 'Hallo', 'Hallo'], ['Schön, dass du da bist,', 'Schön, dass du da bist,', 'Schön, dass du da bist,'], ['Auf geht’s,', 'Weiter geht’s,', 'Gut gemacht,']]
export const MOTTOS = ['Schritt für Schritt.', 'Mein Tempo. Mein Weg.', 'Klein anfangen, groß träumen.', 'Dieses Jahr gehört mir.']

export const THEMES: [Theme, string][] = [['abend', 'Abendrot'], [150, 'Grün'], [240, 'Blau'], [200, 'Türkis'], [300, 'Lila'], [355, 'Rosa'], [85, 'Honig']]

export const PAGES: [View, string, string][] = [
  ['habits', 'Gewohnheiten', 'Jeden Tag eine Perle'], ['reading', 'Lesen', 'Seitenziel und Bücherregal'], ['mind', 'Gefühle & Ich-Zeit', 'Wie es mir geht, Sorgen, Dankbarkeit'], ['career', 'Zukunft & Beruf', 'Ideen sammeln und vergleichen'],
  ['travel', 'Reisen', 'Vision Board und Budget'], ['balance', 'Balance', 'Wie sich mein Leben anfühlt'], ['dreams', 'Träume', 'Bilder, die Farbe bekommen'], ['adds', 'Alles zählt', 'Was zusammenkommt'], ['notes', 'Notizen', 'Platz zum Aufschreiben'],
]
