// Facts worth knowing by heart, and how well each one has held: a list
// beside the record of concepts (worker/record.ts), run the same way. A concept
// on the map is something to understand; a fact (14 × 17) is something to
// have ready, and there are too many of them for the map.
//
// The app writes down every drill answer, exactly and by itself. The tutor
// writes down what it sees in a lesson, above all a fact they misremember,
// so it goes back into drills. The code only counts: which facts to ask
// next is the tutor's to judge.
import type { Course } from './courses'
import type { Tool } from './model'
import { answered, lines, sum } from '../src/lib/drill'
import { daysAgo, line, localDay } from './record'

const SEEN = ['recalled', 'worked_out', 'missed'] as const
export interface Fact {
  fact: string
  source: 'drill' | 'lesson'
  what: 'right' | (typeof SEEN)[number]
  seconds: number | null
  note: string | null
}
interface Row extends Fact {
  seq: number
  day: string
  created_at: number
}

export const hasFacts = (c: Course) => c.widgets.includes('drill')

// 17 × 14 and 14 × 17 are one fact, as are 8 + 5 and 5 + 8, and 15² is
// 15 × 15. 24 ÷ 8 stays apart from 3 × 8: someone can know one and not the
// other.
function factOf(s: unknown): string {
  const text = line(s, 80) ?? ''
  const q = sum(text)
  if (!q) return text
  const [a, sign, b] = q.ask.replace(/^(\d+)²$/, '$1 × $1').split(' ')
  return sign === '×' || sign === '+' ? [a, b].sort((x, y) => Number(x) - Number(y)).join(` ${sign} `) : q.ask
}

// A question to tap keeps its answer, since the app can't work it out later:
// "___ café? (querer, asking a friend) = queres".
//
// The answers in a message from a drill. Only the first try counts: when
// one comes back at the end, they've just been shown the answer.
export function drilled(text: string): Fact[] {
  return answered(text)
    .flatMap(lines)
    .filter((l) => l.state !== 'left')
    .map((l) => ({
      fact: l.tapped ? line(`${l.ask} = ${l.answer}`, 160)! : factOf(l.ask),
      source: 'drill',
      what: l.state === 'right' ? 'right' : 'missed',
      seconds: l.time ? parseFloat(l.time) : null,
      note: l.state === 'wrong' ? `said ${l.said.slice(0, 20)}` : l.state === 'unknown' ? "didn't know" : null,
    }))
}

// ------------------------------------------------------------- the prompt

const TIMES = 5 // the latest drill times shown for a fact
// There are only so many sums, but no end of sentences with a gap, so the
// tutor reads the latest of those.
const LATEST = 100
const times = (n: number) => (n === 1 ? 'once' : `${n} times`)

// "- 14 × 17: drills: right 3 of 4, on 3 days, 6.1, 3.0, 2.2 s; lessons:
// missed 2 days ago (said 228); last came up yesterday"
function counted(fact: string, rows: Row[], today: string): string {
  const drill = rows.filter((r) => r.source === 'drill')
  const lesson = rows.filter((r) => r.source === 'lesson')
  const out: string[] = []
  if (drill.length) {
    const right = drill.filter((r) => r.what === 'right')
    const days = new Set(drill.map((r) => r.day)).size
    const secs = right.filter((r) => r.seconds !== null).slice(-TIMES).map((r) => r.seconds!.toFixed(1))
    const miss = drill.filter((r) => r.what === 'missed').at(-1)
    out.push(
      [`drills: right ${right.length} of ${drill.length}`, `on ${days} ${days === 1 ? 'day' : 'days'}`, secs.length ? `${secs.join(', ')} s` : '', miss ? `last missed ${daysAgo(miss.day, today)}${miss.note ? ` (${miss.note})` : ''}` : '']
        .filter(Boolean)
        .join(', ')
    )
  }
  if (lesson.length) {
    const parts = SEEN.map((w) => {
      const of = lesson.filter((r) => r.what === w)
      const last = of.at(-1)
      return last ? `${w.replace('_', ' ')} ${times(of.length)}, last ${daysAgo(last.day, today)}${last.note ? ` (${last.note})` : ''}` : ''
    }).filter(Boolean)
    out.push(`lessons: ${parts.join('; ')}`)
  }
  return `- ${fact}: ${out.join('; ')}; last came up ${daysAgo(rows.at(-1)!.day, today)}`
}

// Split at today, like the record: what's older goes in the cached part.
export async function facts(db: D1Database, sub: string, c: Course, tz: string, now = Date.now()): Promise<{ before: string; today: string }> {
  if (!hasFacts(c)) return { before: '', today: '' }
  const rows = (await db.prepare('SELECT seq, fact, source, what, seconds, note, day, created_at FROM facts WHERE user_sub = ? AND lang = ? ORDER BY created_at, id').bind(sub, c.code).all<Row>()).results
  const today = localDay(now, tz)
  const list = (of: Row[]) => {
    const m = new Map<string, Row[]>()
    for (const r of of) m.set(r.fact, [...(m.get(r.fact) ?? []), r])
    let tapped = 0
    return [...m]
      .sort((a, b) => b[1].at(-1)!.created_at - a[1].at(-1)!.created_at)
      .filter(([f]) => !f.includes(' = ') || ++tapped <= LATEST)
      .map(([f, r]) => counted(f, r, today))
      .join('\n')
  }
  const count = (of: Row[]) => new Set(of.filter((r) => r.source === 'drill').map((r) => r.seq)).size
  const old = rows.filter((r) => r.day < today)
  const fresh = rows.filter((r) => r.day >= today)
  const n = count(old)
  return {
    before: [n ? `Drills up to yesterday: ${n}.` : 'No drills before today.', old.length ? `Their facts up to yesterday, latest first (drill times are the right answers, oldest to latest):\n${list(old)}` : ''].filter(Boolean).join('\n'),
    today: fresh.length ? `<facts of="today" drills="${count(fresh)}">\n${list(fresh)}\n</facts>` : '',
  }
}

// The times table, for the progress page: how each product came the last time.
// The drill says how quickly, so it goes first; a lesson counts where there's
// no drill yet, or when they've missed the fact since.
export interface Product {
  a: number
  b: number
  how: 'quick' | 'steady' | 'slow' | 'missed'
  seconds: number | null
}
const QUICK = 4 // seconds, typing the answer included
const STEADY = 8
export async function table(db: D1Database, sub: string, c: Course): Promise<Product[]> {
  const rows = (await db.prepare("SELECT fact, source, what, seconds FROM facts WHERE user_sub = ? AND lang = ? AND fact LIKE '% × %' ORDER BY created_at, id").bind(sub, c.code).all<Row>()).results
  const last = new Map<string, Row>()
  for (const r of rows) if (r.source === 'drill' || r.what === 'missed' || last.get(r.fact)?.source !== 'drill') last.set(r.fact, r)
  return [...last].flatMap(([fact, r]) => {
    const m = fact.match(/^(\d+) × (\d+)$/)
    if (!m) return []
    const s = r.seconds
    const how = r.what === 'missed' ? 'missed' : r.what === 'recalled' ? 'quick' : r.what === 'worked_out' || (s !== null && s >= STEADY) ? 'slow' : s !== null && s < QUICK ? 'quick' : 'steady'
    return [{ a: Number(m[1]), b: Number(m[2]), how, seconds: r.what === 'right' ? s : null } as Product]
  })
}

// --------------------------------------------------------------- the tool

export const LOG_FACTS: Tool['definition'] = {
  type: 'function',
  function: {
    name: 'log_facts',
    description:
      "Write in this learner's list of facts, when one comes up in the lesson and shows you how well it has held. The one that matters most is a fact they misremembered or got stuck on while working on something else: the list is what you choose drills from, so writing it down is how it comes back. You needn't log every sum or every form they get right. Drill answers are already there, with their times, so never log those. As with the record, write your reply first and call this after it, and there's no need to mention it.",
    parameters: {
      type: 'object',
      properties: {
        entries: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              fact: { type: 'string', description: 'What they have to know, the same way each time so it adds up. A sum without its answer: 14 × 17, 24 − 9, 56 ÷ 8, 15², 4³. A form or a word with what it answers: querer, tu: queres.' },
              what: { type: 'string', enum: [...SEEN], description: 'recalled: they had it ready. worked_out: right, and they had to work it out. missed: wrong, or stuck.' },
              note: { type: 'string', description: "What a count can't say, in a few words, when there is something: what they said instead, or how they got there." },
            },
            required: ['fact', 'what'],
          },
        },
      },
      required: ['entries'],
    },
  },
}

export function parseFacts(list: unknown): Fact[] {
  return (Array.isArray(list) ? list : [])
    .map((e: { fact?: unknown; what?: unknown; note?: unknown }): Fact => ({ fact: factOf(e?.fact), source: 'lesson', what: e?.what as Fact['what'], seconds: null, note: line(e?.note, 200) }))
    .filter((e) => e.fact && (SEEN as readonly string[]).includes(e.what))
}

export const saveFacts = (db: D1Database, sub: string, lang: string, seq: number, now: number, tz: string, list: Fact[]) =>
  list.map((f) =>
    db
      .prepare('INSERT INTO facts (user_sub, lang, seq, fact, source, what, seconds, note, day, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(sub, lang, seq, f.fact, f.source, f.what, f.seconds, f.note, localDay(now, tz), now)
  )
