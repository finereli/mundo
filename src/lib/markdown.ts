// The little markdown the tutor writes: paragraphs, lists, tables, headings,
// **bold**, *italic*, `code`, ``` blocks, {{mark: ec[o]nomy}} letters, [links](https://...), > quotes, and [[words]]
// to hear, which become buttons that play them. Everything is escaped first;
// only these come back as markup, and only http(s) links. Adapted from Slow
// Reader's lib/markdown.ts.
import { type Task, type Tool, task } from './sentence'
import { BLOCKS, ECHOES, PLOTS, braced } from './widgets'
import { picture } from './picture'
import { dirOf, dress, hasHebrew, wholeLetters } from './hebrew'

export const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

// Math, for the math courses: \( inline \) and \[ display \] LaTeX, drawn by
// KaTeX. KaTeX is loaded only for a course that has math (loadMath, from the
// chat); until it's there, the LaTeX shows as code.
type Katex = { renderToString: (tex: string, o: { displayMode: boolean; throwOnError: boolean }) => string }
let katex: Katex | null = null
export async function loadMath() {
  if (katex) return
  const [k] = await Promise.all([import('katex'), import('katex/dist/katex.min.css')])
  katex = k.default
}
const tex = (s: string, display: boolean) => (katex ? katex.renderToString(s.trim(), { displayMode: display, throwOnError: false }) : `<code>${esc(s.trim())}</code>`)
const MATH = /\\\[([\s\S]+?)\\\]|\\\(([\s\S]+?)\\\)/g
let maths: string[] = []
// Math comes out before anything else, so * and _ inside it stay LaTeX.
const takeMath = (s: string) =>
  s.replace(MATH, (_, d: string | undefined, i: string | undefined) => {
    maths.push(tex(d ?? i!, d !== undefined))
    return `\u0004${maths.length - 1}\u0004`
  })
const putMath = (h: string) => h.replace(/\u0004(\d+)\u0004/g, (_, i: string) => maths[Number(i)])

// The learner's own words with their math drawn: escaped, nothing else.
export const withMath = (s: string) => {
  maths = []
  return putMath(esc(takeMath(s)))
}

const SPEAKER = '<svg class="ear" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/></svg>'

// The direction of a line, as an attribute, from what the learner sees in it:
// not a hidden word, a marker's name or a link's address.
// Hebrew, Arabic and the other scripts written from the right.
const RIGHT = /[\u0590-\u08ff\ufb1d-\ufdff\ufe70-\ufefc]/
// Mixed lines (Hebrew with an English word in it) go by their first letter, as
// anywhere on the web, except in the Hebrew course, where an English sentence
// can start with a Hebrew word.
let auto = true
const way = (s: string) => {
  const seen = s.replace(/\[\[\?[^\]]*\]\]/g, '').replace(/\{\{\s*\w+:/g, '').replace(/https?:\S+/g, '')
  return dirOf(seen) ? ' dir="rtl"' : auto && RIGHT.test(seen) ? ' dir="auto"' : ''
}

// The name of a concept with a reminder behind it, {{remind: tag test | ...}}
// (widgets.ts). The reminder can have marked letters in it. The page opens it
// from the button (Chat.svelte), so it's kept there as HTML.
const REMIND = /\{\{\s*remind:\s*([^|{}\n]{1,80})\|((?:[^{}\n]|\{\{[^{}\n]*\}\})+)\}\}/g

function inline(s: string): string {
  const reminders: string[] = []
  s = s
    .replace(REMIND, (_, name: string, about: string) => {
      reminders.push(`<button type="button" class="remind" aria-haspopup="dialog" data-remind="${esc(inline(about.trim()))}">${inline(name.trim())}</button>`)
      return `\u0006${reminders.length - 1}\u0006`
    })
    // One still being written, or with no reminder, is only the name.
    .replace(/\{\{\s*remind:\s*([^|{}\n]*)\}\}/g, '$1')
    .replace(/\{\{\s*remind:\s*([^|}\n]*)(?:[|}].*)?$/, '$1')
  // The words to hear come out first, so emphasis inside them can't break the button.
  const says: string[] = []
  s = s.replace(/\[\[([^\[\]\n]{1,300})\]\]/g, (_, t: string) => {
    says.push(t.trim())
    return `\u0000${says.length - 1}\u0000`
  })
  // A word with letters to look at, {{mark: ec[o]nomy}}, comes out first too.
  const marks: string[] = []
  s = s.replace(/\{\{\s*mark:\s*([^}\n]{1,80})\}\}/g, (_, w: string) => {
    marks.push(wholeLetters(w.trim()))
    return `\u0002${marks.length - 1}\u0002`
  })
  // A blank to fill in (the ___ dog) isn't emphasis: keep it out of the way.
  s = s.replace(/_{3,}/g, '\u0001')
  let h = esc(s)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    // Bold can hold italics: **two subjects, *I* and *the roof*: which?**
    .replace(/\*\*((?:[^*]|\*(?!\*))+?)\*\*/g, '<b>$1</b>')
    .replace(/__((?:[^_]|_(?!_))+?)__/g, '<b>$1</b>')
    .replace(/(^|[^*\w])\*([^*\n]+)\*/g, '$1<i>$2</i>')
    .replace(/(^|[^_\w])_([^_\n]+)_(?!\w)/g, '$1<i>$2</i>')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
  h = h.replace(/\u0001/g, '___')
  // [_] is a blank where a letter goes, a highlighted underscore (hair spaces
  // keep two of them from running together), for when the
  // tutor asks which letter it is: highlighting the letter would answer it.
  const mark = (m: string) => (/^_+$/.test(m) ? `<mark aria-label="blank">${[...m].join('\u200a')}</mark>` : `<mark>${m}</mark>`)
  h = h.replace(/\u0002(\d+)\u0002/g, (_, i: string) => `<span class="marked"${way(marks[Number(i)])}>${esc(marks[Number(i)]).replace(/\[([^\]]+)\]/g, (_m, m: string) => mark(m))}</span>`)
  // [[?human]] plays the word without showing it, for when the question is
  // how it's spelled.
  // A bare speaker looked lost, so the button says which word it is, in
  // the tutor's words: [[?cabin | first word]]. Without one it's "the word".
  // Several in a row are numbered, [[?cabin | 1]] [[?paper | 2]], and drawn
  // as 1) 2) on one line: "first word, second word" read oddly.
  h = h.replace(/\u0000(\d+)\u0000/g, (_, i: string) => {
    const raw = says[Number(i)].replace(/\*/g, '')
    const hidden = raw.startsWith('?')
    const [word, label] = (hidden ? raw.slice(1) : raw).split('|').map((x) => x.trim())
    const t = esc(word)
    // Hebrew can be heard with its vowels and shown without them:
    // [[\u05e1\u05b5\u05e4\u05b6\u05e8 | \u05e1\u05e4\u05e8]].
    const shown = label && hasHebrew(word) && hasHebrew(label) ? label : word
    if (hidden && label && /^\d+$/.test(label))
      return `<button type="button" class="say hidden num" data-say="${t}" aria-label="word ${label}">${label})${SPEAKER}</button>`
    return hidden
      ? `<button type="button" class="say hidden" data-say="${t}">${esc(label || 'the word')}${SPEAKER}</button>`
      : `<button type="button" class="say" data-say="${t}"${way(shown)}>${esc(shown)}${SPEAKER}</button>`
  })
  return putMath(dress(h)).replace(/\u0006(\d+)\u0006/g, (_, i: string) => reminders[Number(i)])
}

// A paragraph; one that mixes Hebrew lines and English lines is split where
// the direction changes, so each reads from its own side.
function lines(para: string[]): string[] {
  const runs: string[][] = []
  para.forEach((l, i) => (i && way(l) === way(para[i - 1]) ? runs.at(-1)!.push(l) : runs.push([l])))
  return runs.map((r) => `<p${way(r[0])}>${r.map(inline).join('<br>')}</p>`)
}

// A table, the way markdown writes one: a row of names, a row of dashes, then
// the rows. The tutor writes them unasked, so the app draws them.
const RULE = /^\s*\|?\s*:?-+:?\s*(?:\|\s*:?-+:?\s*)*\|?\s*$/
// The cells of a row. A | inside a marker, a word to hear or code isn't an edge.
function cells(row: string): string[] {
  const out = ['']
  for (const m of row.trim().replace(/^\|/, '').matchAll(/\[\[[^\]]*\]\]|\{\{(?:[^{}]|\{\{[^{}]*\}\})*\}\}|`[^`]*`|\\\||[\s\S]/g))
    m[0] === '|' ? out.push('') : (out[out.length - 1] += m[0] === '\\|' ? '|' : m[0])
  if (out.length > 1 && !out.at(-1)!.trim()) out.pop()
  return out.map((c) => c.trim())
}
const isTable = (head: string, rule = '') => head.includes('|') && rule.includes('|') && RULE.test(rule) && cells(head).length === cells(rule).length
function table(head: string, rule: string, rows: string[]): string {
  const names = cells(head)
  const align = cells(rule).map((c) => (c.endsWith(':') ? (c.startsWith(':') ? 'center' : 'end') : ''))
  const row = (cs: string[], tag: 'th' | 'td') =>
    `<tr>${names.map((_, i) => `<${tag}${way(cs[i] ?? '')}${align[i] ? ` style="text-align:${align[i]}"` : ''}>${inline(cs[i] ?? '')}</${tag}>`).join('')}</tr>`
  return `<div class="table"${way(names.join(' '))}><table>${names.some(Boolean) ? `<thead>${row(names, 'th')}</thead>` : ''}<tbody>${rows.map((x) => row(cells(x), 'td')).join('')}</tbody></table></div>`
}

// The tutor's own drawings (lib/picture.ts) come out before the math, each
// a paragraph of its own. One still being written shows a line in its place.
const SVG = /(?:^[ \t]*```\w*[ \t]*\n\s*)?<svg\b[\s\S]*?(?:<\/svg>(?:\s*?\n[ \t]*```[ \t]*$)?|$(?![\s\S]))/gm

export function markdown(src: string): string {
  maths = []
  const pics: string[] = []
  src = src.replace(SVG, (s) => {
    pics.push(s.includes('</svg>') ? picture(s.slice(s.indexOf('<svg'), s.lastIndexOf('</svg>') + 6)) : '<p class="drawing">Drawing...</p>')
    return `\n\n\u0005${pics.length - 1}\u0005\n\n`
  })
  src = takeMath(src)
  const out: string[] = []
  let list: { tag: 'ul' | 'ol'; items: string[] } | null = null
  let para: string[] = []
  const flushPara = () => {
    if (para.length) out.push(...lines(para))
    para = []
  }
  const flushList = () => {
    if (list) out.push(`<${list.tag}>${list.items.map((i) => `<li${way(i)}>${inline(i)}</li>`).join('')}</${list.tag}>`)
    list = null
  }
  // A fenced block (```) is set in a fixed-width font as is: the tutor draws
  // sentences with brackets and labels that must line up.
  let pre: string[] | null = null
  const all = src.replace(/\r/g, '').split('\n')
  for (let i = 0; i < all.length; i++) {
    const raw = all[i]
    const line = raw.trimEnd()
    if (/^\s*```/.test(line)) {
      if (pre) {
        out.push(`<pre>${putMath(esc(pre.join('\n')))}</pre>`)
        pre = null
      } else {
        flushPara()
        flushList()
        pre = []
      }
      continue
    }
    if (pre) {
      pre.push(raw)
      continue
    }
    if (isTable(line, all[i + 1])) {
      flushPara()
      flushList()
      const from = i + 2
      i++
      while (all[i + 1]?.includes('|')) i++
      out.push(table(line, all[from - 1], all.slice(from, i + 1)))
      continue
    }
    const ul = line.match(/^\s*[-*•]\s+(.*)$/)
    const ol = line.match(/^\s*\d+[.)]\s+(.*)$/)
    const h = line.match(/^#{1,6}\s+(.*)$/)
    const q = line.match(/^>\s?(.*)$/)
    if (!line.trim()) {
      flushPara()
      flushList()
    } else if (ul || ol) {
      flushPara()
      const tag = ul ? 'ul' : 'ol'
      if (list && list.tag !== tag) flushList()
      list ??= { tag, items: [] }
      list.items.push((ul ?? ol)![1])
    } else if (h) {
      flushPara()
      flushList()
      out.push(`<p class="h"${way(h[1])}>${inline(h[1])}</p>`)
    } else if (q) {
      flushPara()
      flushList()
      out.push(`<blockquote${way(q[1])}>${inline(q[1])}</blockquote>`)
    } else {
      flushList()
      para.push(line)
    }
  }
  if (pre) out.push(`<pre>${esc(pre.join('\n'))}</pre>`)
  flushPara()
  flushList()
  return out.join('').replace(/<p>\u0005(\d+)\u0005<\/p>/g, (_, i: string) => pics[Number(i)])
}

// A reply in pieces: the tutor's writing, passages of the book (put in by
// the server where the tutor wrote {{read ...}} or {{next}}, see
// worker/books.ts), {{choose: a | b}} buttons, and sentences to tap
// ({{pick: ...}}, {{bracket: ...}}, {{split: ...}} and {{show: ...}}, see
// lib/sentence.ts).
export type Part =
  | { kind: 'text'; html: string }
  | { kind: 'tool'; task: Task }
  | { kind: 'show'; text: string }
  | { kind: 'passage'; story: string; n: number; of: number; title: string; en: string; lines: string[][] }
  | { kind: 'choices'; options: string[] }
  | { kind: 'plot'; widget: Plot; body: string }
  | { kind: 'blanks'; body: string }
  | { kind: 'drill'; body: string }
  | { kind: 'problem'; html: string }
  | { kind: 'edit'; html: string; text: string }

// The pictures of numbers (lib/plot.ts), from the registry.
export type Plot = 'numberline' | 'graph'
// The learner's bubble draws their answers again: a {{show}} line, a plot,
// or filled blanks.
const ECHO = new RegExp(`^\\{\\{\\s*(${['show', ...ECHOES].join('|')}):\\s*([^}]*)\\}\\}\\s*$`, 'gm')

// The tutor's mark that it closed the session.
export const END = /^\{\{\s*end\s*\}\}\s*$/gm
export const closes = (s: string) => /^\{\{\s*end\s*\}\}\s*$/m.test(s)

const PASSAGE = /<passage ([^>]*)>\n?([\s\S]*?)\n?<\/passage>/g
// A problem in a card, or words to edit (widgets.ts, problem and edit): two
// lines of their own around it, since math has braces the one-line markers
// can't hold.
const CARD = /^\{\{\s*(problem|edit)\s*\}\}\s*$([\s\S]*?)^\{\{\s*\/\1\s*\}\}\s*$/gm
// The other markers are {{name: ...}}, so the tutor may write this one that way too.
const ONE_LINE = /^\{\{\s*edit:\s*(.*?)\s*\}\}[ \t]*$/gm

// The words of an edit card as they'd type them, for the box.
const typedText = (s: string) =>
  s
    .replace(/\{\{\s*mark:\s*([^}\n]*)\}\}/g, (_, w: string) => w.replace(/[[\]]/g, ''))
    .replace(/\[\[\??([^\]|]+)(?:\|[^\]]*)?\]\]/g, (_, w: string) => w.trim())
    .replace(/\\\[([\s\S]*?)\\\]/g, (_, m: string) => `\\(${m.trim()}\\)`)
    .split(/(\\\([\s\S]*?\\\))/)
    .map((t, i) => (i % 2 ? t : t.replace(/(\*{1,2})(?=\S)([^*\n]+?)\1/g, '$2').replace(/^> ?/gm, '')))
    .join('')
    .trim()
// The block widgets, from the registry (lib/widgets.ts).
const MARKER = new RegExp(`^\\{\\{\\s*(${BLOCKS.join('|')}):\\s*([^}]*)\\}\\}\\s*$`, 'gm')

const attrs = (s: string) => Object.fromEntries([...s.matchAll(/(\w+)="([^"]*)"/g)].map((m) => [m[1], m[2]]))

// Sentences to tap and hear, each short enough for the voice (300
// characters): long ones break at a comma or semicolon.
function sentences(line: string): string[] {
  const out: string[] = []
  for (const s of line.split(/(?<=[.!?…])\s+(?=["*\-A-ZÀ-Ú])/)) {
    if (s.length <= 280) {
      out.push(s)
      continue
    }
    let cur = ''
    for (const bit of s.split(/(?<=[,;:])\s+/)) {
      if (cur && cur.length + bit.length > 260) (out.push(cur), (cur = ''))
      cur = cur ? `${cur} ${bit}` : bit
    }
    if (cur) out.push(cur)
  }
  return out
}

// hebrew: this is the Hebrew course (way).
export function parts(src: string, streaming = false, hebrew = false): Part[] {
  auto = !hebrew
  src = braced(src).replace(ONE_LINE, '{{edit}}\n$1\n{{/edit}}')
  // While a reply streams, a marker can be half-written: hide it until it's
  // whole. A card still being written fills as it comes.
  if (streaming) {
    src = src.replace(/\{\{(?!\s*remind:)[^}]*\}?$/, '')
    // The first row of a table looks like a line of bars until its dashes come.
    src = src.replace(/(^|\n)\|[^\n]*(?:\n[|\s:-]*)?$/, (all, _, at: number) => {
      const [head, rule] = all.replace(/^\n/, '').split('\n')
      return /(^|\n)\|[^\n]*$/.test(src.slice(0, at)) || isTable(head, rule) ? all : ''
    })
    const card = [...src.matchAll(/^\{\{\s*(\/?)(problem|edit)\s*\}\}\s*$/gm)].at(-1)
    if (card && !card[1]) src += `\n{{/${card[2]}}}`
  }
  // A note that the tutor read a tool (worker/index.ts), for its own history.
  src = src.replace(/^<used [^>]*\/>\n?/gm, '')
  // The tutor closing the session (widgets.ts, end): Chat.svelte draws the end.
  src = src.replace(END, '')
  const out: Part[] = []
  const text = (t: string) => {
    let last = 0
    for (const m of t.matchAll(MARKER)) {
      if (m.index! > last) pushText(t.slice(last, m.index))
      if (m[1] === 'choose') {
        const options = m[2].split('|').map((o) => o.trim()).filter(Boolean)
        if (options.length) out.push({ kind: 'choices', options })
      } else if (m[1] === 'show') out.push({ kind: 'show', text: m[2].trim() })
      else if (m[1] === 'blanks') out.push({ kind: 'blanks', body: m[2].trim() })
      else if (m[1] === 'drill') out.push({ kind: 'drill', body: m[2].trim() })
      else if (PLOTS.includes(m[1])) out.push({ kind: 'plot', widget: m[1] as Plot, body: m[2].trim() })
      else out.push({ kind: 'tool', task: task(m[1] as Tool, m[2]) })
      last = m.index! + m[0].length
    }
    pushText(t.slice(last))
  }
  const pushText = (t: string) => {
    if (t.trim()) out.push({ kind: 'text', html: markdown(t) })
  }
  const textAndCards = (t: string) => {
    let last = 0
    for (const m of t.matchAll(CARD)) {
      text(t.slice(last, m.index))
      // A widget the tutor put inside the card is drawn right under it.
      const said = m[2].replace(MARKER, '').trim()
      if (said) out.push(m[1] === 'edit' ? { kind: 'edit', html: markdown(said), text: typedText(said) } : { kind: 'problem', html: markdown(said) })
      text((m[2].match(MARKER) ?? []).join('\n'))
      last = m.index! + m[0].length
    }
    text(t.slice(last))
  }
  let last = 0
  for (const m of src.matchAll(PASSAGE)) {
    textAndCards(src.slice(last, m.index))
    const a = attrs(m[1])
    out.push({ kind: 'passage', story: a.story, n: Number(a.n), of: Number(a.of), title: a.title, en: a.en, lines: m[2].split('\n').filter((l) => l.trim()).map(sentences) })
    last = m.index! + m[0].length
  }
  textAndCards(src.slice(last))
  return out
}

// A sentence of the book, as HTML: escaped, with its *italics*.
export const bookText = (s: string) => esc(s).replace(/\*([^*]+)\*/g, '<i>$1</i>')

// The learner's own message: plain text, and any answer they sent from a
// sentence to tap, a number line or a graph, drawn again.
export function mine(src: string): Array<{ kind: 'plain' | 'show' | 'blanks' | 'drill' | Plot; text: string }> {
  const out: Array<{ kind: 'plain' | 'show' | 'blanks' | 'drill' | Plot; text: string }> = []
  let last = 0
  for (const m of src.matchAll(ECHO)) {
    if (src.slice(last, m.index).trim()) out.push({ kind: 'plain', text: src.slice(last, m.index).trim() })
    out.push({ kind: m[1] as 'show' | 'blanks' | 'drill' | Plot, text: m[2].trim() })
    last = m.index! + m[0].length
  }
  if (src.slice(last).trim()) out.push({ kind: 'plain', text: src.slice(last).trim() })
  return out
}

// Which of the tutor's widgets the learner's next message answers, by place
// in its parts. Their bubble draws the same sentence with the answer in it, so
// the widget goes. One they didn't use stays, since what they typed instead is
// often about it.
const letters = (s: string) => s.replace(/\]\([^)]*\)/g, '').replace(/[^\p{L}\p{M}\p{N}]/gu, '')
export function answers(ps: Part[], said = ''): Set<number> {
  const out = new Set<number>()
  for (const a of mine(said)) {
    const kind = a.kind === 'show' ? 'tool' : a.kind
    if (kind !== 'tool' && kind !== 'blanks' && kind !== 'drill') continue
    const same = (p: Part) =>
      p.kind === 'tool' ? letters(p.task.text) === letters(a.text)
      : p.kind === 'blanks' ? letters(p.body) === letters(a.text.replace(/\*[^*]+\*/g, ''))
      : p.kind === 'drill' && a.text.includes(p.body.split(/[|=]/)[0].trim())
    const all = ps.flatMap((p, i) => (p.kind === kind && !out.has(i) ? [i] : []))
    const i = all.length === 1 ? all[0] : all.find((i) => same(ps[i]))
    if (i !== undefined) out.add(i)
  }
  return out
}
