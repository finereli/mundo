// The map and the record: what there is to learn in a course, and what this
// learner has met of it, when, and how it went. The tutor runs both with
// tools. The code only counts, since models count badly: it never says
// what's due, what's shaky or what comes next.
//
// The map is the course's graph (worker/languages.ts, worker/subjects.ts),
// which we can spend time on and test, with this learner's changes on top
// (map_changes). The record is what the tutor logged (record). Both used to
// be behind the scenes: a judge read every message, worked out levels, and
// gave the tutor its conclusions. In December 2026 those said a learner had
// -ar verbs (14 right, 2 wrong) on the day they told the tutor they had no
// idea how verbs change: they'd used the forms for days, and nobody had
// shown them the infinitive or said there was a rule. The one who teaches
// is the one who knows that, so the tutor keeps the record.
import type { Course } from './courses'
import type { Tool } from './model'
import { type NotifyEnv, notify } from './notify'

// A concept on a course's map. What counts as one differs from course to
// course, and the map shows it by example.
export interface Idea {
  id: string
  name: string
  requires: string[]
  kind?: string // "word" in the languages' graphs: the tutor knows words, so they're left off the map
  note?: string // how they meet it: examples, then the concept, then new cases
  stage?: string // the part of the course it's in, for the progress page
  sound?: boolean // heard, not typed: it counts on the days it came up
}

const WHAT = ['met', 'explained', 'used', 'missed'] as const
type What = (typeof WHAT)[number]
export interface Entry {
  idea: string
  what: What
  note: string | null
}
interface Row extends Entry {
  day: string
  created_at: number
}
interface Change {
  idea: string
  name: string | null
  needs: string | null // JSON
  removed: number
  why: string | null
}

export const localDay = (ms: number, tz: string) => new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(ms))
const slug = (s: unknown) => (typeof s === 'string' ? s.trim().toLowerCase().replace(/\s+/g, '-').slice(0, 80) : '')
export const line = (s: unknown, max: number) => (typeof s === 'string' && s.trim() ? s.trim().replace(/\s+/g, ' ').slice(0, max) : null)

// ------------------------------------------------------------- the prompt

const ideaLine = (id: string, name: string, needs: string[]) => `- ${id}: ${name}${needs.length ? ` (needs ${needs.join(', ')})` : ''}`
// A course's map, for the prompt. A note can follow a concept: the examples
// that lead to it, and the cases to try it on.
export const mapLines = (ideas: Idea[]) => {
  const on = new Set(ideas.filter((i) => i.kind !== 'word').map((i) => i.id))
  return ideas
    .filter((i) => on.has(i.id))
    .map((i) => `${ideaLine(i.id, i.name, i.requires.filter((r) => on.has(r)))}${i.note ? `. ${i.note}` : ''}`)
    .join('\n')
}

const times = (n: number) => (n === 1 ? 'once' : `${n} times`)
export const daysAgo = (day: string, today: string) => {
  const n = Math.round((Date.parse(today) - Date.parse(day)) / 86400_000)
  return n <= 0 ? 'today' : n === 1 ? 'yesterday' : `${n} days ago`
}

// One concept's entries, counted: "met on 3 days, never explained, used 14
// times on 3 days, missed twice; first 12 days ago, last yesterday".
function counted(rows: Row[], today: string): string {
  const of = (w: What) => rows.filter((r) => r.what === w)
  const days = (r: Row[]) => new Set(r.map((x) => x.day)).size
  const part = (w: What) => {
    const r = of(w)
    if (!r.length) return w === 'explained' ? 'never explained' : ''
    const d = days(r)
    return `${w} ${times(r.length)}${d > 1 ? ` on ${d} days` : ''}`
  }
  const all = [...rows].sort((a, b) => a.created_at - b.created_at)
  const first = daysAgo(all[0].day, today)
  const last = daysAgo(all[all.length - 1].day, today)
  return `${WHAT.map(part).filter(Boolean).join(', ')}; ${first === last ? last : `first ${first}, last ${last}`}`
}

const byIdea = (rows: Row[]) => {
  const m = new Map<string, Row[]>()
  for (const r of rows) m.set(r.idea, [...(m.get(r.idea) ?? []), r])
  return m
}
const NOTES = 2 // the latest notes shown with a concept; idea_history has the rest

export interface Record {
  before: string // up to yesterday, with the changes to the map: in the cached part of the prompt
  today: string // after the learner's message
}

// Yesterday's record doesn't change while they work, so it goes with the
// instructions and comes from the cache; today's entries are short and go
// after the learner's message.
export async function record(db: D1Database, sub: string, c: Course, tz: string, now = Date.now()): Promise<Record> {
  const [rows, changes] = await Promise.all([rowsOf(db, sub, c.code), changesOf(db, sub, c.code)])
  const today = localDay(now, tz)
  const old = byIdea(rows.filter((r) => r.day < today))
  const fresh = byIdea(rows.filter((r) => r.day >= today))
  const names = new Map(c.nodes.map((n) => [n.id, n.name]))
  for (const ch of changes) if (ch.name) names.set(ch.idea, ch.name)
  const last = (r: Row[]) => Math.max(...r.map((x) => x.created_at))
  const show = (r: Row[], idea: string) => {
    const notes = r.filter((x) => x.note).slice(-NOTES).map((x) => `  ${daysAgo(x.day, today)}: ${x.note}`)
    return [`- ${idea}${names.has(idea) ? ` (${names.get(idea)})` : ''}: ${counted(r, today)}`, ...notes].join('\n')
  }
  const list = (m: Map<string, Row[]>) => [...m].sort((a, b) => last(b[1]) - last(a[1])).map(([idea, r]) => show(r, idea)).join('\n')
  const edits = changes.map((ch) =>
    ch.removed ? `- ${ch.idea}: taken out${ch.why ? `. ${ch.why}` : ''}` : `${ideaLine(ch.idea, names.get(ch.idea) ?? ch.idea, needsOf(ch, c))}${ch.why ? `. ${ch.why}` : ''}`
  )
  return {
    before: [edits.length ? `Your changes to their map, which win over it:\n${edits.join('\n')}` : '', old.size ? `The record up to yesterday, latest first:\n${list(old)}` : 'Nothing in the record before today.'].filter(Boolean).join('\n\n'),
    today: fresh.size ? `<record of="today">\n${list(fresh)}\n</record>` : '',
  }
}

function needsOf(ch: Change, c: Course): string[] {
  if (ch.needs) return JSON.parse(ch.needs) as string[]
  return c.nodes.find((n) => n.id === ch.idea)?.requires ?? []
}
const rowsOf = async (db: D1Database, sub: string, lang: string) =>
  (await db.prepare('SELECT idea, what, note, day, created_at FROM record WHERE user_sub = ? AND lang = ? ORDER BY created_at, id').bind(sub, lang).all<Row>()).results
const changesOf = async (db: D1Database, sub: string, lang: string) =>
  (await db.prepare('SELECT idea, name, needs, removed, why FROM map_changes WHERE user_sub = ? AND lang = ? ORDER BY created_at').bind(sub, lang).all<Change>()).results

// Which entries count as progress: using a concept, or any time a sound came up.
const COUNTS = (sound: boolean | undefined, what: What) => what === 'used' || (!!sound && what !== 'missed')

// How far they've got in each course: the concepts on their map they've used at
// least once, of all of them. For the catalog, so it's rough on purpose:
// someone who knew half the course already looks further back than they are.
// The courses come as an argument, since they import this file.
export async function progress(db: D1Database, sub: string, courses: { [lang: string]: Course }): Promise<{ [lang: string]: { used: number; of: number } }> {
  const [used, changes] = await Promise.all([
    db.prepare('SELECT DISTINCT lang, idea, what FROM record WHERE user_sub = ?').bind(sub).all<{ lang: string; idea: string; what: What }>(),
    db.prepare('SELECT lang, idea, removed FROM map_changes WHERE user_sub = ?').bind(sub).all<{ lang: string; idea: string; removed: number }>(),
  ])
  const out: { [lang: string]: { used: number; of: number } } = {}
  for (const lang of new Set(used.results.map((r) => r.lang))) {
    if (!courses[lang]) continue
    const map = new Set(courses[lang].nodes.filter((n) => n.kind !== 'word').map((n) => n.id))
    for (const c of changes.results) if (c.lang === lang) c.removed ? map.delete(c.idea) : map.add(c.idea)
    const sounds = new Set(courses[lang].nodes.filter((n) => n.sound).map((n) => n.id))
    out[lang] = { used: new Set(used.results.filter((r) => r.lang === lang && map.has(r.idea) && COUNTS(sounds.has(r.idea), r.what)).map((r) => r.idea)).size, of: map.size }
  }
  return out
}

// The progress page: every concept on their map, by stage, with how many days
// they've used it on. It only counts, like the rest: days say more than times,
// since a concept used on several days has held overnight. A sound counts on the
// days it came up: the tutor can't hear them, so it seldom logs one as used,
// and most of the sounds would have stayed empty however well they read.
//
// kept is the long-term half: they used it right a month or more after the first
// time they did, and haven't missed it since. A month is a convention, about where
// Anki calls a card mature (21 days). It's the time since the first use and not
// a gap without any, since the common concepts come up nearly every day. Sounds
// have to be used for this, not only come up.
const MONTH = 30 * 86400_000
function kept(rows: Row[]): boolean {
  const tried = rows.filter((r) => r.what === 'used' || r.what === 'missed')
  const first = tried.find((r) => r.what === 'used')
  const last = tried[tried.length - 1]
  return !!first && last.what === 'used' && Date.parse(last.day) - Date.parse(first.day) >= MONTH
}
export interface Stage {
  name: string
  ideas: Array<{ name: string; days: number; kept: boolean }>
}
export async function stages(db: D1Database, sub: string, c: Course): Promise<Stage[]> {
  const [rows, changes] = await Promise.all([rowsOf(db, sub, c.code), changesOf(db, sub, c.code)])
  const sounds = new Set(c.nodes.filter((n) => n.sound).map((n) => n.id))
  const days = new Map([...byIdea(rows.filter((r) => COUNTS(sounds.has(r.idea), r.what)))].map(([idea, r]) => [idea, new Set(r.map((x) => x.day)).size]))
  const long = new Set([...byIdea(rows)].filter(([, r]) => kept(r)).map(([idea]) => idea))
  const change = new Map(changes.map((ch) => [ch.idea, ch]))
  const out = new Map<string, Stage['ideas']>()
  const add = (stage: string, id: string, name: string) => out.set(stage, [...(out.get(stage) ?? []), { name, days: days.get(id) ?? 0, kept: long.has(id) }])
  for (const n of c.nodes) if (n.kind !== 'word' && !change.get(n.id)?.removed) add(n.stage ?? c.name, n.id, change.get(n.id)?.name ?? n.name)
  const on = new Set(c.nodes.map((n) => n.id))
  for (const ch of changes) if (!on.has(ch.idea) && !ch.removed && ch.name) add('Added for you', ch.idea, ch.name)
  return [...out].map(([name, ideas]) => ({ name, ideas }))
}

// -------------------------------------------------------------- the tools

// What each tool is for, with the reasons; when to use them is the tutor's
// call.
export const LOG: Tool['definition'] = {
  type: 'function',
  function: {
    name: 'log_ideas',
    description:
      "Write in this learner's record. The conversation gets summarized as it grows, so the record is what you'll plan from next week: which concepts they've met, which they understand, which they can use, and what got in the way. Log what you'd want to know then, whenever a message shows you something about a concept; the app adds up the days and the times. The map shows the size of a concept here. One that isn't on it can go in under an id of your own. They don't see it, so there's no need to mention it. Write your reply first and call this after it, in the same turn, so they aren't kept waiting.",
    parameters: {
      type: 'object',
      properties: {
        entries: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              idea: { type: 'string', description: "The concept's id on the map." },
              what: {
                type: 'string',
                enum: [...WHAT],
                description:
                  'met: it was in something they read or said, and nobody has pointed at it yet. explained: the concept itself was put into words, by you or by them. used: they did it themselves, beyond saying back what you had just shown. missed: they reached for it and got it wrong, or needed it and could not.',
              },
              note: { type: 'string', description: "What a count can't say, in a line, when there is something: what confused them, what they said about it, how they worked it out." },
            },
            required: ['idea', 'what'],
          },
        },
      },
      required: ['entries'],
    },
  },
}
const CHANGE: Tool['definition'] = {
  type: 'function',
  function: {
    name: 'change_map',
    description:
      "Change this learner's own copy of the map; nobody else's changes. The map is our best guess at the concepts and what rests on what, and teaching someone shows where it's off for them: a concept that's really two, one we left out, one that rests on something they didn't have. Give an existing id to change it, or a new one to add it. They don't see this. As with the record, write your reply first.",
    parameters: {
      type: 'object',
      properties: {
        idea: { type: 'string', description: 'The id: an existing one, or a new one in the same style.' },
        name: { type: 'string', description: 'What it is, as short as the others on the map.' },
        needs: { type: 'array', items: { type: 'string' }, description: 'The ids it rests on. This replaces the list it had.' },
        remove: { type: 'boolean', description: 'Take it off their map.' },
        why: { type: 'string', description: 'The reason, in a line.' },
      },
      required: ['idea', 'why'],
    },
  },
}
const HISTORY: Tool['definition'] = {
  type: 'function',
  function: {
    name: 'idea_history',
    description: 'Every entry in the record for one concept, with its date and note. The record you already have shows the counts and the latest notes; this is for when you want the whole story of one concept.',
    parameters: { type: 'object', properties: { idea: { type: 'string' } }, required: ['idea'] },
  },
}
export const RECORD_TOOLS = [LOG, CHANGE, HISTORY]

// What the tutor writes during a reply. It's kept until the reply is saved,
// so one that fails leaves nothing behind.
export class Notebook {
  entries: Entry[] = []
  changes: Array<{ idea: string; name: string | null; needs: string[] | null; removed: boolean; why: string | null }> = []
  constructor(
    private db: D1Database,
    private sub: string,
    private lang: string
  ) {}

  // Nothing is turned down: an id the map doesn't have is kept as it is, so
  // the tutor sees it in the record and can put it right.
  tools(): Tool[] {
    return [
      {
        definition: LOG,
        quiet: true,
        run: (a) => {
          const good = parseEntries(a.entries)
          this.entries.push(...good)
          return `${good.length} logged.`
        },
      },
      {
        definition: CHANGE,
        quiet: true,
        run: (a) => {
          const idea = slug(a.idea)
          if (!idea) return 'Which concept?'
          this.changes.push({ idea, name: line(a.name, 120), needs: Array.isArray(a.needs) ? a.needs.map(slug).filter(Boolean) : null, removed: a.remove === true, why: line(a.why, 300) })
          return 'Changed.'
        },
      },
      {
        definition: HISTORY,
        run: async (a) => {
          const idea = slug(a.idea)
          const rows = (await rowsOf(this.db, this.sub, this.lang)).filter((r) => r.idea === idea)
          return rows.map((r) => `${r.day} ${r.what}${r.note ? `: ${r.note}` : ''}`).join('\n') || 'Nothing logged for it yet.'
        },
      },
    ]
  }

  save(seq: number, now: number, tz: string): D1PreparedStatement[] {
    const day = localDay(now, tz)
    return [
      ...this.entries.map((e) =>
        this.db.prepare('INSERT INTO record (user_sub, lang, seq, idea, what, note, day, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)').bind(this.sub, this.lang, seq, e.idea, e.what, e.note, day, now)
      ),
      ...this.changes.map((c) =>
        this.db
          .prepare(
            `INSERT INTO map_changes (user_sub, lang, idea, name, needs, removed, why, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
             ON CONFLICT (user_sub, lang, idea) DO UPDATE SET name = COALESCE(excluded.name, name), needs = COALESCE(excluded.needs, needs), removed = excluded.removed, why = excluded.why, created_at = excluded.created_at`
          )
          .bind(this.sub, this.lang, c.idea, c.name, c.needs && JSON.stringify(c.needs), c.removed ? 1 : 0, c.why, now)
      ),
    ]
  }
}

export function parseEntries(list: unknown): Entry[] {
  return (Array.isArray(list) ? list : [])
    .map((e: { idea?: unknown; what?: unknown; note?: unknown }) => ({ idea: slug(e?.idea), what: e?.what as What, note: line(e?.note, 400) }))
    .filter((e) => e.idea && WHAT.includes(e.what))
}

// Once a morning: a conversation that got going and left nothing in the
// record. Nobody would notice from the chat, and the old tracker once went
// two days without reading anything.
export async function checkRecords(db: D1Database, env: NotifyEnv, now = Date.now()): Promise<void> {
  const t = new Date(now)
  if (t.getUTCHours() !== 6 || t.getUTCMinutes() >= 15) return
  const since = now - 86400_000
  const rows = (
    await db
      .prepare(
        `SELECT m.lang AS lang, COUNT(*) AS n FROM messages m WHERE m.role = 'user' AND m.created_at > ?1 GROUP BY m.user_sub, m.lang
         HAVING COUNT(*) >= 15 AND NOT EXISTS (SELECT 1 FROM record r WHERE r.user_sub = m.user_sub AND r.lang = m.lang AND r.created_at > ?1)`
      )
      .bind(since)
      .all<{ lang: string; n: number }>()
  ).results
  if (rows.length)
    await notify(env, 'Mundo', "Mundo: a tutor isn't keeping its record", `Since yesterday, these conversations left nothing in the record:\n\n${rows.map((r) => `- ${r.lang}: ${r.n} messages from the learner`).join('\n')}\n\nThe tools are in worker/record.ts.`)
}
