// The drill (Drill.svelte): a minute of quick questions the tutor starts from
// the lesson, {{drill: 17 × 14 | 13 × 18}}. The app works out the answers
// itself, since a model can get a product wrong, and times each one. What
// happened goes back to the tutor as the same marker, filled in:
// {{drill: 17 × 14: 238, right, 2.1 s | 13 × 18: 224, wrong, 5.0 s; again: 234, right, 3.2 s}}

export interface Question {
  ask: string // "17 × 14"
  answer: string // "238"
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
function question(raw: string): Question | null {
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

export function questions(body: string): Question[] {
  const out: Question[] = []
  for (const raw of body.split('|')) {
    const q = question(raw)
    if (q && !out.some((o) => o.ask === q.ask)) out.push(q)
  }
  return out
}

const written = (t: Try) =>
  [t.said ?? "didn't know", ...(t.said === null ? [] : [t.right ? 'right' : 'wrong']), t.seconds === null ? 'not timed' : `${t.seconds.toFixed(1)} s`].join(', ')

// The message to the tutor. A question they stopped before has no tries.
export function results(asked: Question[], tries: Map<string, Try[]>): string {
  const lines = asked.map((q) => {
    const t = tries.get(q.ask) ?? []
    return `${q.ask}: ${t.length ? t.map(written).join('; again: ') : 'not reached'}`
  })
  return `{{drill: ${lines.join(' | ')}}}`
}

// The drills in a message, without their braces.
export const answered = (text: string) => [...text.matchAll(/^\{\{\s*drill:\s*([^}]*)\}\}\s*$/gm)].map((m) => m[1])

// Their bubble, from the message.
export interface Line {
  ask: string
  answer: string
  state: 'right' | 'wrong' | 'unknown' | 'left'
  said: string // what they answered, when it was wrong
  time: string
}
export function lines(body: string): Line[] {
  return body.split('|').flatMap((raw): Line[] => {
    const i = raw.indexOf(':')
    const [q] = questions(raw.slice(0, i))
    if (i < 0 || !q) return []
    const first = raw.slice(i + 1).split(';')[0].trim()
    const state = first === 'not reached' ? 'left' : first.startsWith("didn't know") ? 'unknown' : /, right\b/.test(first) ? 'right' : 'wrong'
    return [{ ...q, state, said: state === 'wrong' ? first.split(',')[0] : '', time: first.match(/[\d.]+ s$/)?.[0] ?? '' }]
  })
}
