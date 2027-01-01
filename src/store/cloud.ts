import { create } from 'zustand'
import { canon, join } from '../lib/join'
import { blankData } from '../lib/seed'
import type { Data } from '../lib/types'
import { adopt, forget, keyOf, people, person, wipe, type Person } from './people'
import { memory, saved, useApp, write } from './index'

/* Opened as an artifact on claude.ai, every year is also kept in the viewer's own account, so a tablet and a computer
   show the same. Each part of the data (goals, habits, …) is a document of its own: changes to different parts never meet.
   Opened as a plain file there is no account, and the browser alone keeps everything. */

interface Snap { id: string; exists: boolean; data(): Record<string, unknown> | undefined; metadata: { fromCache: boolean } }
interface Query { docs: Snap[]; metadata: { fromCache: boolean } }
interface Doc { set(d: object): Promise<void>; delete(): Promise<void> }
interface Collection { doc(id: string): Doc; onSnapshot(next: (q: Query) => void, error?: (e: { code: string }) => void): () => void }
interface Db { collection(path: string): Collection }
interface Claude { use(name: 'db'): Promise<Db | null>; use(name: 'user'): Promise<{ id(): Promise<string | null> } | null>; use(name: 'downloads'): Promise<{ save(f: { filename: string; data: string }): Promise<unknown> } | null> }
declare global { interface Window { claude?: Claude } }

type State = 'local' | 'loading' | 'slow' | 'on' | 'offline' | 'full'
export const useCloud = create<{ state: State }>(() => ({ state: window.claude?.use ? 'loading' : 'local' }))
const show = (state: State) => { if (useCloud.getState().state !== state) useCloud.setState({ state }) }

/** What is known about one person's year: the last contents both sides agreed on, and which remote writes were looked at. */
interface Side { agreed: Record<string, string>; seen: Record<string, string>; last: Map<string, { value: unknown; text: string; photos: string[] }>; photos: Map<string, string>; stored: Set<string> }
const sides = new Map<string, Side>()
const ME = Math.random().toString(36).slice(2, 10), LIMIT = 150_000
let db: Db, home = '', count = 0, timer = 0, running = false, again = false, listening = '', stop = () => {}
const named = new Map<string, string>() // people already in the account, with the name stored there

const slug = (p: Person) => `${p.id}~${p.year}`
const MARK = 'little-by-little:abgleich:', ACCOUNT = 'little-by-little:konto'
const read = (k: string) => { try { return localStorage.getItem(k) } catch { return null } }
const put = (k: string, v: string) => { try { localStorage.setItem(k, v) } catch { /* only a comfort: without it both sides are joined */ } }

function hash(s: string) {
  let a = 0xdeadbeef, b = 0x41c6ce57
  for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677) }
  return (a >>> 0).toString(36) + (b >>> 0).toString(36)
}
function sideOf(p: Person): Side {
  const k = slug(p)
  let s = sides.get(k)
  if (!s) { let agreed = {}; try { agreed = JSON.parse(read(MARK + k) ?? '{}') } catch { /* starts empty */ } sides.set(k, s = { agreed, seen: {}, last: new Map(), photos: new Map(), stored: new Set() }) }
  return s
}
const note = (p: Person) => put(MARK + slug(p), JSON.stringify(sideOf(p).agreed))
const stateOf = (p: Person) => (memory(keyOf(p))?.state ?? null) as Data | null

/** One part as text, with photos taken out: those are stored once each, and never written again. */
function partOf(s: Side, key: string, value: unknown) {
  const old = s.last.get(key)
  if (old && old.value === value) return old
  const photos: string[] = []
  const text = canon(JSON.parse(JSON.stringify(value ?? null), (_, x) => {
    if (typeof x !== 'string' || !x.startsWith('data:image/')) return x
    const id = hash(x); photos.push(id); s.photos.set(id, x)
    return `foto:${id}`
  }))
  const part = { value, text, photos }
  s.last.set(key, part)
  return part
}

/** The newest answer of the account itself, never a copy from an earlier visit. */
const fresh = (path: string) => new Promise<Snap[]>((ok, no) => {
  let end = () => {}, done = false
  const finish = (f: () => void) => { if (done) return; done = true; clearTimeout(t); setTimeout(() => end()); f() }
  const t = setTimeout(() => finish(() => no({ code: 'unavailable' })), 45_000)
  end = db.collection(path).onSnapshot(q => { if (!q.metadata.fromCache) finish(() => ok(q.docs)) }, e => finish(() => no(e)))
})

/** Long lists are spread over several documents, because one holds 256 KB at most. */
function pieces(text: string): unknown[] {
  const value = JSON.parse(text), size = new TextEncoder().encode(text).length
  if (!Array.isArray(value) || size < LIMIT) return [value]
  const n = Math.ceil(size / LIMIT) * 2, per = Math.ceil(value.length / n)
  return Array.from({ length: Math.ceil(value.length / per) }, (_, i) => value.slice(i * per, (i + 1) * per))
}
function readParts(docs: Snap[]) {
  const all = new Map(docs.map(d => [d.id, d.data() as { v: unknown; n: number; w: string }])), out: { key: string; value: unknown; w: string }[] = []
  for (const [key, d] of all) {
    if (key.includes('.') || !d) continue
    const rest = Array.from({ length: d.n - 1 }, (_, i) => all.get(`${key}.${i + 1}`))
    if (rest.some(r => r?.w !== d.w)) continue // a write is still on its way
    out.push({ key, value: d.n > 1 ? [d, ...rest].flatMap(x => x!.v as unknown[]) : d.v, w: d.w })
  }
  return out
}

/** Takes over what the account has and this device has not. */
async function take(p: Person, docs: Snap[]) {
  const s = sideOf(p), news = readParts(docs).filter(d => s.seen[d.key] !== d.w && !d.w.startsWith(ME))
  if (!news.length) return
  const wanted = [...new Set([...canon(news.map(n => n.value)).matchAll(/"foto:(\w+)"/g)].map(m => m[1]))]
  for (const id of wanted) s.stored.add(id)
  if (wanted.some(id => !s.photos.has(id))) for (const d of await fresh(`${home}/${slug(p)}/photos`)) s.photos.set(d.id, String(d.data()?.src ?? ''))
  const now = stateOf(p), patch: Record<string, unknown> = {}, allowed = Object.keys(saved(blankData()))
  for (const { key, value, w } of news) {
    if (s.seen[key] === w || !allowed.includes(key)) continue
    s.seen[key] = w
    const theirs = canon(value), mine = now ? partOf(s, key, now[key as keyof Data]).text : null, agreed = s.agreed[key]
    s.agreed[key] = theirs
    if (mine === theirs || (mine !== null && agreed === theirs)) continue // same, or only changed here
    const next = mine === null ? value : join(agreed === undefined ? undefined : JSON.parse(agreed), JSON.parse(mine), value)
    patch[key] = JSON.parse(JSON.stringify(next), (_, x) => (typeof x === 'string' && x.startsWith('foto:') ? s.photos.get(x.slice(5)) ?? x : x))
  }
  note(p)
  if (!Object.keys(patch).length) return
  if (p.id === person.id && useApp.getState().ready) useApp.setState(patch)
  else write(keyOf(p), { state: { ...blankData(), ...now, ...patch }, version: 1 })
}

const wait = () => { clearTimeout(timer); timer = window.setTimeout(send, 700) }
const failed = (e: unknown) => {
  const code = (e as { code?: string })?.code
  if (code === 'quota_exceeded') return show('full')
  if (code === 'unavailable' || code === 'resource_exhausted' || !code) { show('offline'); clearTimeout(timer); timer = window.setTimeout(send, 8000 + Math.random() * 4000); return }
  show('local') // no right to write here: the browser alone keeps it
}

/** Brings everything changed on this device to the account, one document after the other. */
async function send() {
  if (running) { again = true; return }
  running = true
  try {
    for (const p of people()) {
      const s = sideOf(p), state = stateOf(p), path = `${home}/${slug(p)}`
      if (!state?.ready) continue
      const before = new Set(s.stored), used = new Set<string>()
      let changed = false
      for (const [key, value] of Object.entries(saved(state))) {
        const part = partOf(s, key, value), now = part.text, old = s.agreed[key]
        part.photos.forEach(x => used.add(x))
        if (now === old) continue
        for (const id of part.photos) if (!s.stored.has(id)) { await db.collection(`${path}/photos`).doc(id).set({ src: s.photos.get(id)! }); s.stored.add(id) }
        const list = pieces(part.text), w = `${ME}.${++count}`
        s.agreed[key] = now
        try { for (let i = list.length - 1; i >= 0; i--) await db.collection(`${path}/parts`).doc(i ? `${key}.${i}` : key).set({ v: list[i], n: list.length, w }) } catch (e) { if (old === undefined) delete s.agreed[key]; else s.agreed[key] = old; throw e }
        changed = true
      }
      for (const id of before) if (!used.has(id)) { s.stored.delete(id); await db.collection(`${path}/photos`).doc(id).delete() }
      if (changed) note(p)
      if (changed || named.get(slug(p)) !== p.name) { await db.collection(home).doc(slug(p)).set({ name: p.name, year: p.year, at: Date.now() }); named.set(slug(p), p.name) }
    }
    // Years deleted here are marked, so that no other device brings them back.
    for (const k of [...named.keys()]) if (!people().some(p => slug(p) === k)) {
      await db.collection(home).doc(k).set({ gone: true, at: Date.now() })
      for (const sub of ['parts', 'photos']) for (const d of await fresh(`${home}/${k}/${sub}`)) await db.collection(`${home}/${k}/${sub}`).doc(d.id).delete()
      named.delete(k); sides.delete(k)
      try { localStorage.removeItem(MARK + k) } catch { /* nothing there */ }
    }
    show('on')
  } catch (e) { failed(e) } finally { running = false; if (again) { again = false; wait() } }
}

/** Follows the year on screen live. */
function listen() {
  const k = people().some(p => p.id === person.id) ? slug(person) : ''
  if (k === listening) return
  stop(); listening = k; stop = () => {}
  if (!k) return
  const p = person
  stop = db.collection(`${home}/${k}/parts`).onSnapshot(q => { if (!q.metadata.fromCache) void take(p, q.docs).then(wait, failed) }, failed)
}

async function peopleFrom(docs: Snap[]) {
  const list: { p: Person; at: number }[] = []
  for (const d of docs) {
    const v = d.data() as { name?: string; year: number; at: number; gone?: boolean } | undefined, i = d.id.lastIndexOf('~'), year = +d.id.slice(i + 1)
    if (!v || i < 1 || !year) continue
    const p = { id: d.id.slice(0, i), name: v.name ?? '', year }, here = people().find(x => x.id === p.id)
    if (v.gone) {
      if (!here || here.year !== year || named.get(d.id) === undefined && !read(MARK + d.id)) continue
      named.delete(d.id); sides.delete(d.id); try { localStorage.removeItem(MARK + d.id) } catch { /* nothing there */ }
      const active = here.id === person.id
      forget(here)
      if (active) useApp.getState().leave()
      continue
    }
    if (here && here.year !== year) continue
    const first = !named.has(d.id), renamed = !first && here && here.name === named.get(d.id) && p.name !== here.name
    if (first) await take(p, await fresh(`${home}/${d.id}/parts`))
    if (!here && first && stateOf(p)?.ready) adopt(p)
    else if (here && (renamed || first)) adopt({ ...here, name: renamed ? p.name : stateOf(p)?.name ?? p.name })
    named.set(d.id, p.name); list.push({ p, at: v.at })
  }
  return list.sort((a, b) => b.at - a.at).map(x => x.p).filter(p => people().some(x => x.id === p.id))
}

/** Called once at the start; the app is usable meanwhile if this browser already knows someone. */
export async function connect() {
  if (!window.claude?.use) return
  const slow = setTimeout(() => show('slow'), 12_000)
  try {
    const [d, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]), id = await user?.id()
    if (!d || !id) return show('local')
    db = d; home = `data/users/${id}`
    // Someone else's account in the same browser: what is here belongs to the other one.
    const last = read(ACCOUNT)
    if (last && last !== id) { wipe(); useApp.getState().leave() }
    put(ACCOUNT, id)
    const list = await peopleFrom(await fresh(home)), s = useApp.getState()
    if (!s.ready && list[0]) { if (useCloud.getState().state === 'slow' && started) useApp.setState({ from: list[0] }); else s.switchTo(list[0]) }
    show('on')
    listen()
    let chain = Promise.resolve()
    db.collection(home).onSnapshot(q => { if (!q.metadata.fromCache) chain = chain.then(() => peopleFrom(q.docs)).then(() => listen()).catch(failed) }, failed)
    useApp.subscribe(() => { listen(); wait() })
    document.addEventListener('visibilitychange', () => { if (document.hidden) { clearTimeout(timer); void send() } })
    addEventListener('online', wait)
    wait()
  } catch { show('local') } finally { clearTimeout(slow) }
}
let started = false
/** Somebody did not want to wait for the account any longer. */
export const startAnyway = () => { started = true; useApp.setState({}) }

/** Saves a file where pages may not download by themselves; false if this is a plain file and the browser can do it. */
export async function saveFile(filename: string, data: string) {
  if (!window.claude?.use) return false
  const d = await window.claude.use('downloads')
  if (!d) throw new Error('unavailable')
  await d.save({ filename, data })
  return true
}
