// The drill (Drill.svelte): a minute of quick questions the tutor starts from
// the lesson, {{drill: 17 × 14 | 13 × 18}}. The app works out the answers
// itself, since a model can get a product wrong, and times each one. What
// happened goes back to the tutor as the same marker, filled in:
// {{drill: 17 × 14: 238, right, 2.1 s | 13 × 18: 224, wrong, 5.0 s; again: 234, right, 3.2 s}}
//
// Any other question comes with its answer, and they tap it among a few:
// {{drill: ___ café? (querer, asking a friend) = queres / quero / quer | A Ana com__ fruta. = e}}
// It goes back as
// {{drill: ___ café? (querer, asking a friend) = queres: quero, wrong, 3.4 s; again: queres, right, 1.2 s | ...}}

export interface Question {
  ask: string // "17 × 14"
  answer: string // "238"
  choices?: string[] // what they tap; without it, they type digits
}

// One try at a question. No answer means they didn't know it; no time means
// they left the app in the middle, so the clock says nothing.
export interface Try {
  said: string | null
  right: boolean
  seconds: number | null
}

// The signs a tutor might type, as we show them.
const SIGNS: Record<string, string> = { '+': '+', '-': '−', '–': '−', '−': '−', '×': '×', x: '×', X: '×', '*': '×', '·': '×', '÷': '÷', '/': '÷' }

// Whole numbers in and out, since the drill has only digits to answer with:
// a question whose answer is a fraction or below zero is left out. It's read
// however the tutor writes its signs, and an answer it added is dropped.
export function sum(raw: string): Question | null {
  const s = raw.replace(/\\(times|cdot)/g, '×').replace(/\\div/g, '÷').replace(/\\[()]/g, '').replace(/=.*$/, '').trim()
  const power = s.match(/^(\d{1,3})\s*(?:\^\s*([23])|([²³]))$/)
  if (power) {
    const n = Number(power[1])
    const cube = (power[2] ?? power[3]) === '3' || power[3] === '³'
    return { ask: `${n}${cube ? '³' : '²'}`, answer: String(cube ? n ** 3 : n ** 2) }
  }
  const m = s.match(/^(\d{1,4})\s*([-+–−×xX*·÷/])\s*(\d{1,4})$/)
  if (!m) return null
  const [a, b, sign] = [Number(m[1]), Number(m[3]), SIGNS[m[2]]]
  const n = sign === '+' ? a + b : sign === '−' ? a - b : sign === '×' ? a * b : a / b
  return Number.isInteger(n) && n >= 0 ? { ask: `${a} ${sign} ${b}`, answer: String(n) } : null
}

// An answer that fills the gap with nothing (Ele quer__ café).
const NOTHING = '(nothing)'
const collator = new Intl.Collator('en', { numeric: true })
// The same order every time, so nobody learns that the first one is right,
// and a key stays where it was for the whole drill and in the next one.
const ordered = (list: string[]) => [...new Set(list)].sort((a, b) => Number(a === NOTHING) - Number(b === NOTHING) || collator.compare(a, b))

// "question = answer / another / another". The right answer comes first, and
// when there are no others, they choose among all the answers of the drill.
function choice(raw: string): { ask: string; answer: string; others: string[] } | null {
  const i = raw.lastIndexOf('=')
  const ask = raw.slice(0, i).trim()
  const [answer, ...others] = raw.slice(i + 1).split('/').map((a) => a.trim()).filter(Boolean)
  return i > 0 && ask && answer ? { ask, answer, others } : null
}

export function questions(body: string): Question[] {
  const raws = body.split('|')
  const shared = raws.flatMap((r) => (sum(r) ? [] : (choice(r) ?? []))).filter((c) => !c.others.length).map((c) => c.answer)
  const out: Question[] = []
  for (const raw of raws) {
    let q = sum(raw)
    const c = q ? null : choice(raw)
    if (c) q = { ask: c.ask, answer: c.answer, choices: ordered(c.others.length ? [c.answer, ...c.others] : shared) }
    if (!q || (q.choices && q.choices.length < 2)) continue
    if (!out.some((o) => o.ask === q.ask)) out.push(q)
  }
  return out
}

// A question to tap, taken apart to be drawn: the note in brackets at its end
// goes under it, and the answer goes in the gap, if there is one.
export function sentence(ask: string) {
  const [, text, note = ''] = ask.match(/^(.+?)(?:\s*\(([^()]*)\))?$/) ?? ['', ask]
  const gap = text.match(/_{2,}/)
  return { before: gap ? text.slice(0, gap.index) : text, after: gap ? text.slice(gap.index! + gap[0].length) : '', gap: gap?.[0].length ?? 0, note }
}
// A word that opens the sentence gets its capital.
export const inGap = (answer: string, before: string) => (answer === NOTHING ? '' : before.trim() ? answer : answer.charAt(0).toUpperCase() + answer.slice(1))
// What to hear once the gap is filled. Without a gap we can't tell which side
// is in the course's language, so there's nothing to play.
export function spoken(q: Question): string {
  const s = sentence(q.ask)
  return s.gap ? `${s.before}${inGap(q.answer, s.before)}${s.after}`.replace(/\s+/g, ' ').trim() : ''
}

const written = (t: Try) =>
  [t.said ?? "didn't know", ...(t.said === null ? [] : [t.right ? 'right' : 'wrong']), t.seconds === null ? 'not timed' : `${t.seconds.toFixed(1)} s`].join(', ')

// The message to the tutor. A question they stopped before has no tries.
export function results(asked: Question[], tries: Map<string, Try[]>): string {
  const lines = asked.map((q) => {
    const t = tries.get(q.ask) ?? []
    return `${q.ask}${q.choices ? ` = ${q.answer}` : ''}: ${t.length ? t.map(written).join('; again: ') : 'not reached'}`
  })
  return `{{drill: ${lines.join(' | ')}}}`
}

// The drills in a message, without their braces.
export const answered = (text: string) => [...text.matchAll(/^\{\{\s*drill:\s*([^}]*)\}\}\s*$/gm)].map((m) => m[1])

// Their bubble, from the message.
export interface Line {
  ask: string
  answer: string
  tapped: boolean // chosen, not typed
  state: 'right' | 'wrong' | 'unknown' | 'left'
  said: string // what they answered, when it was wrong
  time: string
}
const TAPPED = /^(.+) = ([^=]+?): ((?:not reached|didn't know, |[^=]+?, (?:right|wrong), ).*)$/
export function lines(body: string): Line[] {
  return body.split('|').flatMap((raw): Line[] => {
    const i = raw.indexOf(':')
    const typed = i < 0 ? null : sum(raw.slice(0, i))
    const tapped = typed ? null : raw.trim().match(TAPPED)
    const q = typed ?? (tapped && { ask: tapped[1], answer: tapped[2] })
    if (!q) return []
    const first = (tapped ? tapped[3] : raw.slice(i + 1)).split(';')[0].trim()
    const state = first === 'not reached' ? 'left' : first.startsWith("didn't know") ? 'unknown' : /, right\b/.test(first) ? 'right' : 'wrong'
    return [{ ...q, tapped: !!tapped, state, said: state === 'wrong' ? first.replace(/, wrong, [^,]*$/, '') : '', time: first.match(/[\d.]+ s$/)?.[0] ?? '' }]
  })
}
