// The math box's model (components/MathBox.svelte): one message of text with
// runs of math in it, written in a single box. ∑ switches math on and off
// at the caret. On a computer a number typed in text starts it too; on a
// phone ∑ takes in the formula just typed (absorb). In math, / makes what was just typed the top of a fraction,
// ^ starts a power, a space or → steps out of either, and words like sqrt,
// pi and sin become their symbols. The message goes out as text with each
// run of math in \( ... \), the LaTeX the tutor reads and writes, and comes
// back from that text (a saved draft, a message that failed to send).

export type Atom =
  | { t: 'tx'; c: string } // a character of text
  | { t: 'ch'; c: string; k: 'num' | 'var' | 'op' | 'fn' | 'sym'; tex?: string } // a character of math
  | { t: 'frac'; num: Atom[]; den: Atom[] }
  | { t: 'sup' | 'sqrt'; body: Atom[] }
  | { t: 'math'; body: Atom[]; auto?: boolean } // auto: a digit started it, not ∑

type Pos = { list: Atom[]; i: number }

const kids = (n: Atom): Atom[][] => (n.t === 'frac' ? [n.num, n.den] : n.t === 'sup' || n.t === 'sqrt' || n.t === 'math' ? [n.body] : [])

const GREEK: Record<string, [string, string]> = {
  alpha: ['α', '\\alpha'],
  beta: ['β', '\\beta'],
  gamma: ['γ', '\\gamma'],
  delta: ['δ', '\\delta'],
  Delta: ['Δ', '\\Delta'],
  theta: ['θ', '\\theta'],
  lambda: ['λ', '\\lambda'],
  mu: ['μ', '\\mu'],
  sigma: ['σ', '\\sigma'],
  omega: ['ω', '\\omega'],
  pi: ['π', '\\pi'],
}
const FNS = ['sin', 'cos', 'tan', 'log', 'ln']
const WORDS = ['sqrt', ...Object.keys(GREEK), ...FNS].sort((a, b) => b.length - a.length)
const TYPED: Record<string, string> = { '*': '×', '-': '−' }
const TEX: Record<string, string> = { '×': '\\times', '÷': '\\div', '−': '-', '≤': '\\le', '≥': '\\ge', '≠': '\\ne', '·': '\\cdot', '%': '\\%' }
const FROM_TEX: Record<string, string> = { times: '×', div: '÷', le: '≤', leq: '≤', ge: '≥', geq: '≥', ne: '≠', neq: '≠', cdot: '·' }
// Operators get a little room, and a line may break after them.
const SPACED = '=+−×÷<>≤≥≠'

const ch = (c: string): Atom => ({ t: 'ch', c, k: /[0-9.]/.test(c) ? 'num' : /\p{L}/u.test(c) ? 'var' : 'op' })
const sym = (w: string): Atom => ({ t: 'ch', k: 'sym', c: GREEK[w][0], tex: GREEK[w][1] })

// The space from the keypad, between two things in one formula. In 1 1/3 it
// only keeps the two numbers apart, so next to the fraction it's hidden.
const gap = (n?: Atom) => n?.t === 'ch' && n.c === ' '
const hidden = (list: Atom[], i: number) => {
  const [b, a] = [list[i - 1], list[i + 1]]
  return gap(list[i]) && a?.t === 'frac' && b?.t === 'ch' && b.k === 'num'
}

// Whether an atom can end an expression, so a word after it is prose.
const ended = (n?: Atom) => !!n && (n.t !== 'ch' ? n.t !== 'tx' && n.t !== 'math' : n.k === 'num' || n.k === 'var' || n.k === 'sym' || n.c === ')' || n.c === '%')

// Letters and digits make words, for moving and selecting by word.
const kind = (n: Atom) => ((n.t === 'tx' || n.t === 'ch') && /[\p{L}\p{M}\p{N}.'’]/u.test(n.c) ? 'word' : 'other')

// Whether a word they typed on a phone looks like a formula, for absorb: it
// has nothing but digits, letters and signs, and no run of letters that reads
// as a word. One letter alone counts (x); two need a sign or a digit (ab+c),
// since so and is are words. 2nd and 10am are words too.
function formula(s: string): boolean {
  if (!/^[a-zπ0-9+\-–—−*×÷·/=^()<>≤≥≠.,%√²³]+$/i.test(s)) return false
  if (/\d(st|nd|rd|th|am|pm)$/i.test(s) || /^[-–—]$/.test(s)) return false
  const longest = Math.max(0, ...(s.replace(/sqrt|sin|cos|tan|log|ln|pi/gi, '').match(/[a-z]+/gi) ?? []).map((w) => w.length))
  const signs = /[0-9+\-–—−*×÷·/=^<>≤≥≠%√²³]/.test(s)
  return signs ? longest < 3 : /^([(]?[a-zπ][),]?|pi)$/i.test(s)
}
// The bracketed group a string starts with, or nothing.
function group(s: string): string {
  if (s[0] !== '(') return ''
  let open = 0
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '(') open++
    else if (s[i] === ')' && --open === 0) return s.slice(0, i + 1)
  }
  return ''
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

export class MathDoc {
  doc: Atom[] = []
  spaced = false // the last thing typed was a space, in math or just out of it
  ran: Atom | null = null // the run of math a space last took us out of
  manual = false // a phone: only ∑ starts math, whatever they type
  cur: Pos = { list: this.doc, i: 0 }
  anchor: Pos | null = null // where a selection started; the caret is its other end

  // Where a list sits: the box that holds it, and that box's list and index.
  owner(target: Atom[], list = this.doc): { node: Atom; list: Atom[]; j: number } | null {
    for (let j = 0; j < list.length; j++) {
      for (const c of kids(list[j])) {
        if (c === target) return { node: list[j], list, j }
        const o = this.owner(target, c)
        if (o) return o
      }
    }
    return null
  }
  get inMath() {
    return this.cur.list !== this.doc
  }
  // In a fraction, a power or a root.
  private get inBox() {
    return this.inMath && this.owner(this.cur.list)?.node.t !== 'math'
  }
  get empty() {
    return !this.doc.length
  }

  private put(...nodes: Atom[]) {
    this.anchor = null
    this.cur.list.splice(this.cur.i, 0, ...nodes)
    this.cur.i += nodes.length
  }
  private enter(list: Atom[], end = false) {
    this.cur = { list, i: end ? list.length : 0 }
  }

  // What's selected, as a stretch of one list. When the two ends are in
  // different boxes, it's the stretch that holds both, with whole boxes.
  get sel(): { list: Atom[]; from: number; to: number } | null {
    if (!this.anchor) return null
    const a = this.chain(this.anchor)
    const b = this.chain(this.cur)
    let k = 0
    while (a[k + 1] && b[k + 1] && a[k + 1].list === b[k + 1].list) k++
    const end = (c: Pos[]) => c[k].i + (k < c.length - 1 ? 1 : 0)
    const from = Math.min(a[k].i, b[k].i)
    const to = Math.max(end(a), end(b))
    return from < to ? { list: a[k].list, from, to } : null
  }
  // The way down to a place, from the message to the box it's in.
  private chain(p: Pos): Pos[] {
    const c = [p]
    for (let o = this.owner(p.list); o; o = this.owner(o.list)) c.unshift({ list: o.list, i: o.j })
    return c
  }
  select(from: Pos, to: Pos) {
    this.anchor = { ...from }
    this.cur = { ...to }
  }
  selectAll() {
    this.select({ list: this.doc, i: 0 }, { list: this.doc, i: this.doc.length })
  }
  // The word or number around the caret, for a double click.
  selectWord() {
    const { list, i } = this.cur
    if (!list.length) return
    let from = Math.min(i, list.length - 1)
    if (from === i && i > 0 && kind(list[i]) !== 'word' && kind(list[i - 1]) === 'word') from--
    let to = from + 1
    if (kind(list[from]) === 'word') {
      while (from > 0 && kind(list[from - 1]) === 'word') from--
      while (to < list.length && kind(list[to]) === 'word') to++
    }
    this.select({ list, i: from }, { list, i: to })
  }
  // Move the caret, by a step, a word or to the end of the line; with
  // extend, the selection grows from where the caret was.
  move(dir: -1 | 1, by: 'step' | 'word' | 'line' | 'all', extend: boolean) {
    this.spaced = false
    if (!extend && by === 'step') return dir < 0 ? this.left() : this.right()
    const from = this.anchor ?? { ...this.cur }
    if (by === 'step' || by === 'word') this.skip(dir, by === 'word')
    else {
      let { i } = this.chain(this.cur)[0]
      if (this.inMath && dir > 0) i++
      const more = () => (dir < 0 ? i > 0 : i < this.doc.length)
      const stop = () => {
        const n = this.doc[dir < 0 ? i - 1 : i]
        return by === 'line' && n.t === 'tx' && n.c === '\n'
      }
      while (more() && !stop()) i += dir
      this.cur = { list: this.doc, i }
    }
    this.anchor = extend ? from : null
  }
  // Past what's next to the caret, a whole box or word at a time, or out of
  // the box when there's nothing left in it.
  private skip(dir: -1 | 1, word: boolean) {
    const { list } = this.cur
    const next = () => list[dir < 0 ? this.cur.i - 1 : this.cur.i]
    const n = next()
    if (!n) {
      const o = this.owner(list)
      if (o) this.cur = { list: o.list, i: dir < 0 ? o.j : o.j + 1 }
      return
    }
    this.cur = { list, i: this.cur.i + dir }
    if (word && kind(n) === 'word') while (next() && kind(next()) === 'word') this.cur.i += dir
  }
  // Take out what's selected. True if there was something.
  remove(): boolean {
    const r = this.sel
    this.anchor = null
    if (!r) return false
    r.list.splice(r.from, r.to - r.from)
    this.cur = { list: r.list, i: r.from }
    return true
  }
  // Drop the selection and leave the caret at one end of it.
  private collapse(dir: -1 | 1): boolean {
    const r = this.sel
    this.anchor = null
    if (r) this.cur = { list: r.list, i: dir < 0 ? r.from : r.to }
    return !!r
  }
  // What's selected, as the text the message would hold.
  copy(): string {
    const r = this.sel
    if (!r) return ''
    const part = r.list.slice(r.from, r.to)
    return r.list === this.doc ? written(part) : `\\(${latex(part)}\\)`
  }
  // Text with \( \) in it, put in at the caret as math.
  paste(text: string) {
    this.remove()
    const nodes = MathDoc.parse(text).doc
    if (!this.inMath) this.put(...nodes)
    else this.put(...nodes.flatMap((n) => (n.t === 'math' ? n.body : n.t === 'tx' && n.c.trim() ? [ch(n.c)] : [])))
  }

  right() {
    if (this.collapse(1)) return
    const { list, i } = this.cur
    if (i < list.length) {
      const k = kids(list[i])
      if (k.length) this.enter(k[0])
      else this.cur.i++
    } else this.out(list)
  }
  // Step out of a box to the right: from the top of a fraction to its
  // bottom, from anything else to just after the box.
  private out(list: Atom[]) {
    const o = this.owner(list)
    if (!o) return
    const k = kids(o.node)
    const n = k.indexOf(list)
    if (n < k.length - 1) this.enter(k[n + 1])
    else this.cur = { list: o.list, i: o.j + 1 }
  }
  left() {
    if (this.collapse(-1)) return
    const { list, i } = this.cur
    if (i > 0) {
      const k = kids(list[i - 1])
      if (k.length) this.enter(k[k.length - 1], true)
      else this.cur.i--
      return
    }
    const o = this.owner(list)
    if (!o) return
    const k = kids(o.node)
    const n = k.indexOf(list)
    if (n > 0) this.enter(k[n - 1], true)
    else this.cur = { list: o.list, i: o.j }
  }
  back(): void {
    this.spaced = false
    if (this.remove()) return
    const { list, i } = this.cur
    if (i > 0) {
      const p = list[i - 1]
      const k = kids(p)
      if (hidden(list, i - 1)) {
        list.splice(--this.cur.i, 1)
        return this.back()
      }
      // Backspace after a box goes into it; an empty box just goes.
      // A run of math has no edge to see, so there it deletes as well.
      if (k.some((l) => l.length)) {
        this.enter(k[k.length - 1], true)
        if (p.t === 'math') this.back()
      }
      else {
        list.splice(i - 1, 1)
        this.cur.i--
        // The number that started math is gone, so we're back in text.
        const o = list.length ? null : this.owner(list)
        if (o?.node.t === 'math' && o.node.auto) this.toggle()
      }
      return
    }
    const o = this.owner(list)
    if (!o) return
    const k = kids(o.node)
    const n = k.indexOf(list)
    // At the start of an empty bottom, the fraction goes and its top stays:
    // 1/ and a backspace is 1 again.
    if (n > 0 && !list.length) {
      const top = k.slice(0, n).flat()
      o.list.splice(o.j, 1, ...top)
      this.cur = { list: o.list, i: o.j + top.length }
      return
    }
    if (n > 0) return this.enter(k[n - 1], true)
    if (o.node.t === 'math') {
      if (!list.length) o.list.splice(o.j, 1)
      this.cur = { list: o.list, i: o.j }
      return
    }
    // At the start of a box: take the box away and keep what was in it.
    o.list.splice(o.j, 1, ...k.flat())
    this.cur = { list: o.list, i: o.j }
  }

  // The fraction takes what was just typed as its top: a number, a letter
  // (with its power), a box, or a group in brackets, whose brackets go.
  fraction() {
    if (!this.inMath && !this.rejoin()) this.toggle()
    const r = this.sel
    if (r) {
      const f: Atom = { t: 'frac', num: this.lift(r), den: [] }
      this.put(f)
      return this.enter(f.den)
    }
    const { list, i } = this.cur
    let j = i
    let num: Atom[] = []
    const at = (x: number) => list[x] as Atom & { c?: string; k?: string }
    if (i > 0 && at(i - 1).c === ')') {
      let d = 0
      for (let s = i - 1; s >= 0; s--) {
        if (at(s).c === ')') d++
        else if (at(s).c === '(' && --d === 0) {
          num = list.slice(s + 1, i - 1)
          j = s
          break
        }
      }
    } else {
      while (j > 0 && list[j - 1].t === 'sup') j--
      const b = j > 0 ? at(j - 1) : null
      if (b?.k === 'num') while (j > 0 && at(j - 1).k === 'num') j--
      else if (b && (b.k === 'var' || b.k === 'sym' || b.t === 'frac' || b.t === 'sqrt')) j--
      else j = i
      num = list.slice(j, i)
    }
    list.splice(j, i - j)
    const f: Atom = { t: 'frac', num, den: [] }
    this.cur = { list, i: j }
    this.put(f)
    this.enter(num.length ? f.den : f.num)
  }
  // A root goes around what's selected; a power goes after it.
  box(t: 'sup' | 'sqrt') {
    if (!this.inMath && !this.rejoin()) this.toggle()
    const r = t === 'sqrt' ? this.sel : null
    const b: Atom = { t, body: r ? this.lift(r) : [] }
    this.collapse(1)
    this.put(b)
    this.enter(b.body, true)
  }
  private lift(r: { list: Atom[]; from: number; to: number }): Atom[] {
    const part = r.list.slice(r.from, r.to)
    this.remove()
    return part
  }
  symbol(w: string) {
    if (!this.inMath && !this.rejoin()) this.toggle()
    this.remove()
    this.put(sym(w))
  }

  // sqrt, pi, sin: the letters just typed become the symbol.
  private word() {
    const { list, i } = this.cur
    let s = ''
    for (let j = i - 1; j >= 0; j--) {
      const a = list[j]
      if (a.t !== 'ch' || a.k !== 'var') break
      s = a.c + s
    }
    const w = WORDS.find((w) => s.endsWith(w))
    if (!w) return
    list.splice(i - w.length, w.length)
    this.cur.i -= w.length
    if (w === 'sqrt') this.box('sqrt')
    else if (GREEK[w]) this.put(sym(w))
    else this.put({ t: 'ch', k: 'fn', c: w })
  }

  type(c: string): void {
    if (!this.inMath) {
      if (this.takes(c)) {
        this.rejoin()
        return this.type(c)
      }
      this.spaced = false
      this.remove()
      if (/[0-9]/.test(c) && this.starts()) return this.start(c)
      return this.put({ t: 'tx', c })
    }
    if (c === '\n') return
    if (c !== '/' && c !== '^') this.remove()
    if (c === ' ') {
      // A space steps out of a fraction or a power, and after a finished
      // expression out of math (leave). After an operator or in an open
      // bracket it's nothing, and a second one in a row steps out of math
      // altogether, leaving a space in the text.
      if (this.inBox && !this.cur.list.length) return // 1 / 2
      const top = this.owner(this.cur.list)?.node.t === 'math'
      if (top && this.spaced) {
        this.toggle()
        this.put({ t: 'tx', c: ' ' })
        this.spaced = false
        return
      }
      if (!top) this.out(this.cur.list)
      this.leave()
      this.spaced = true
      return
    }
    if (this.spaced && this.parts(c)) {
      this.spaced = false
      return this.type(c)
    }
    // A word after a space, when what came before the space finished an
    // expression (a number, a letter, a bracket, a fraction), is text
    // again: "2 omelets", "\frac{2}{3} each". After an operator it's still
    // math: "x + y".
    if (this.spaced && /\p{L}/u.test(c) && this.owner(this.cur.list)?.node.t === 'math' && ended(this.cur.list[this.cur.i - 1])) {
      this.toggle()
      this.put({ t: 'tx', c: ' ' }, { t: 'tx', c })
      this.spaced = false
      return
    }
    this.spaced = false
    if (c === '/') return this.fraction()
    if (!/[\p{L}0-9.(√]/u.test(c)) this.ungap()
    if (c === '^') return this.box('sup')
    const p = this.cur.list[this.cur.i - 1]
    if (c === '=' && p?.t === 'ch' && '<>!'.includes(p.c)) {
      p.c = ({ '<': '≤', '>': '≥', '!': '≠' } as Record<string, string>)[p.c]
      return
    }
    this.put(ch(TYPED[c] ?? c))
    if (/\p{L}/u.test(c)) this.word()
  }

  // Whether a digit typed here starts math: not inside a word (B12), and not
  // right after a run of math, which they may have just switched off.
  private starts(): boolean {
    if (this.manual) return false
    const b = this.before
    return !b || (b.t === 'tx' && !/[\p{L}\p{M}0-9]/u.test(b.c))
  }
  // A minus in front of the number comes along: -5.
  private start(c: string) {
    const [a, b] = [this.doc[this.cur.i - 2], this.before]
    const minus = b?.t === 'tx' && b.c === '-' && (!a || (a.t === 'tx' && /\s/.test(a.c)))
    if (minus) this.doc.splice(--this.cur.i, 1)
    const m: Atom = { t: 'math', body: [], auto: true }
    this.put(m)
    this.enter(m.body)
    if (minus) this.put(ch('−'))
    this.put(ch(c))
  }
  // A space at the end of a finished expression (a number, a letter, a
  // fraction) ends the run, and it's a space in the text, there at once.
  // The phone's keyboard then finds in the field what it typed: one that
  // turns two spaces into a full stop does it here as in any other text.
  // When a digit started the run, the punctuation after it is text too.
  private leave() {
    const { list, i } = this.cur
    const node = this.owner(list)?.node
    if (node?.t !== 'math' || i < list.length) return
    const chars = list.map((n) => (n.t === 'ch' ? n.c : ''))
    if (chars.filter((x) => x === '(').length > chars.filter((x) => x === ')').length) return
    let n = list.length
    if (node.auto) while (n > 1 && ',.;:?!'.includes(chars[n - 1] || ' ')) n--
    if (!ended(list[n - 1])) return
    const after = list.splice(n)
    this.toggle()
    this.ran = node
    this.put(...after.map((a): Atom => ({ t: 'tx', c: (a as { c: string }).c })), { t: 'tx', c: ' ' })
  }
  // Right after the run a space ended, with or without that space.
  private get beside(): Atom | null {
    if (this.inMath || !this.ran || this.sel) return null
    const b = this.before
    const run = b?.t === 'tx' && b.c === ' ' ? this.doc[this.cur.i - 2] : b
    return this.ran === run ? this.ran : null
  }
  // Whether what they type there belongs to the math they left: an operator
  // (10 + 3) or, once they've deleted the space, a digit.
  takes(c: string): boolean {
    if (this.manual) return false
    const run = this.beside
    return !!run && (/[0-9]/.test(c) ? this.before === run : '+-−*×÷·/=<>≤≥≠^%'.includes(c))
  }
  // Back into that run, at its end.
  private rejoin(): boolean {
    const run = this.beside
    if (run?.t !== 'math') return false
    if (this.before !== run) this.doc.splice(--this.cur.i, 1)
    this.spaced = false
    this.enter(run.body, true)
    return true
  }
  // In an open bracket, a number after a number (2 1/2 isn't 21/2) ends the
  // run: the space is text, and c comes next.
  private parts(c: string): boolean {
    const { list, i } = this.cur
    if (this.owner(list)?.node.t !== 'math' || i < list.length) return false
    const last = list[i - 1]
    if (!last || !/[0-9]/.test(c) || !(last.t === 'frac' || last.t === 'sup' || (last.t === 'ch' && last.k === 'num'))) return false
    this.toggle()
    this.put({ t: 'tx', c: ' ' })
    return true
  }

  // On a computer, / in text starts math, as ∑ does: after a number the
  // number becomes the top of a fraction (3/4), after a space or nothing an
  // empty run starts. After a letter it stays a slash (and/or), and so does
  // one followed by a space (unslash). Returns whether it took the slash.
  slash(): boolean {
    if (this.inMath || this.sel) return false
    if (this.takes('/')) {
      this.fraction()
      return true
    }
    const b = this.before
    if (b && b.t === 'tx' && /\p{L}/u.test(b.c)) return false
    let j = this.cur.i
    while (j > 0 && this.doc[j - 1].t === 'tx' && /[0-9.]/.test((this.doc[j - 1] as { c: string }).c)) j--
    const digits = this.doc.slice(j, this.cur.i).map((a) => (a as { c: string }).c).join('')
    this.doc.splice(j, digits.length)
    this.cur = { list: this.doc, i: j }
    this.toggle()
    for (const c of digits) this.put(ch(c))
    if (digits) this.fraction()
    this.slashed = { at: j, digits }
    return true
  }
  // The run of math the slash started becomes text again: the number, the
  // slash, and the space they typed after it.
  unslash() {
    const s = this.slashed
    this.slashed = null
    if (!s) return
    this.doc.splice(s.at, 1, ...[...`${s.digits}/ `].map((c): Atom => ({ t: 'tx', c })))
    this.cur = { list: this.doc, i: s.at + s.digits.length + 2 }
    this.anchor = null
  }
  slashed: { at: number; digits: string } | null = null

  // ∑: start a run of math at the caret, or step out of the one we're in.
  toggle() {
    this.collapse(1)
    this.ran = null
    if (!this.inMath) {
      const m: Atom = { t: 'math', body: [] }
      this.put(m)
      this.enter(m.body)
      return
    }
    let o = this.owner(this.cur.list)!
    while (o.list !== this.doc) o = this.owner(o.list)!
    const body = (o.node as { body: Atom[] }).body
    const space = gap(body[body.length - 1]) // it's a space in the text now
    if (space) body.pop()
    if (!body.length) {
      this.doc.splice(o.j, 1)
      this.cur = { list: this.doc, i: o.j }
    } else this.cur = { list: this.doc, i: o.j + 1 }
    if (space) this.put({ t: 'tx', c: ' ' })
  }

  // The keypad's space, which never leaves math: out of a power, a root or a
  // fraction (from its top to its bottom first), and after a number or a
  // letter a gap, so the next number starts afresh (1 1/3). After an
  // operator, or with nothing written yet, it does nothing.
  space() {
    if (!this.inMath && this.before?.t !== 'math') return
    this.intoMath()
    const { list, i } = this.cur
    if (this.inBox) {
      if (list.length) this.out(list)
    } else if (ended(this.before) && !gap(list[i])) this.put(ch(' '))
  }
  // x, a space and a plus: the space was on the way to the plus.
  private ungap() {
    if (gap(this.before)) this.cur.list.splice(--this.cur.i, 1)
  }

  // For the keypad (components/Keypad.svelte), whose keys are always math:
  // into the run beside the caret, or a new one.
  intoMath() {
    this.collapse(1)
    this.spaced = false
    if (this.inMath) return
    const [b, a] = [this.before, this.after]
    if (b?.t === 'math') this.enter(b.body, true)
    else if (a?.t === 'math') this.enter(a.body)
    else this.toggle()
  }
  // ∑ on a phone, before intoMath: when the word at the caret looks like a
  // formula (7, x+, 3/4), it becomes one. Right after a run of math it joins
  // that run. A phone starts a sentence with a capital, so X there is x,
  // unless the lesson has a capital of its own (keep).
  absorb(keep: string[] = []) {
    if (this.inMath || this.sel) return
    const word = (n?: Atom) => n?.t === 'tx' && !/\s/.test(n.c)
    let [from, to] = [this.cur.i, this.cur.i]
    while (word(this.doc[from - 1])) from--
    while (word(this.doc[to])) to++
    let s = this.doc.slice(from, to).map((n) => (n as { c: string }).c).join('')
    if (!formula(s)) return
    const before = this.doc.slice(0, from).map((n) => (n.t === 'tx' ? n.c : '\ufffc')).join('')
    if (/(^|[.!?]\s+|\n\s*)$/.test(before) && /^[A-Z]/.test(s) && !keep.includes(s[0])) s = s[0].toLowerCase() + s.slice(1)
    this.doc.splice(from, to - from)
    this.cur = { list: this.doc, i: from }
    this.ran = null
    if (this.before?.t === 'math') this.enter(this.before.body, true)
    else this.toggle()
    this.feed(s)
  }
  // A formula written on one line. What / and ^ and √ take ends where it
  // would on paper: x^2+1 is x squared, plus 1. With nothing after them the
  // caret waits in the empty place.
  private feed(s: string) {
    s = s.replace(/[–—]/g, '-').replace(/²/g, '^2').replace(/³/g, '^3')
    while (s) {
      const m = s.match(/^(\/|\^|√|sqrt)/i)
      if (!m) {
        this.type(s[0])
        s = s.slice(1)
        continue
      }
      s = s.slice(m[0].length)
      if (m[0] === '/') {
        // The whole term goes on top: 2x/3 is 2x over 3.
        const { list, i } = this.cur
        let j = i
        while (j > 0 && ended(list[j - 1]) && (list[j - 1] as { c?: string }).c !== ')') j--
        if (i - j > 1) this.select({ list, i: j }, { list, i })
        this.fraction()
      }
      else this.box(m[0] === '^' ? 'sup' : 'sqrt')
      const inside = this.cur.list
      const part = s.match(/^-?(\d+(\.\d+)?|[a-zπ])/i)?.[0] ?? group(s)
      if (!part) continue
      s = s.slice(part.length)
      this.feed(part[0] === '(' ? part.slice(1, -1) : part)
      this.out(inside)
    }
  }
  // Out of a run they opened and left empty.
  tidy() {
    if (this.inMath && !this.cur.list.length && !this.inBox) this.toggle()
  }
  // A letter from the keypad is that letter: l and then n isn't ln.
  letter(c: string) {
    this.remove()
    this.put(ch(c))
  }
  // Squares what's before the caret and stays after it.
  square() {
    this.collapse(1)
    this.ungap()
    if (this.before?.t !== 'sup') this.put({ t: 'sup', body: [ch('2')] })
  }
  // A power, or back into the one just written: x with two powers in a row
  // means nothing.
  power() {
    this.collapse(1)
    this.ungap()
    const b = this.before
    if (b?.t === 'sup') this.enter(b.body, true)
    else this.box('sup')
  }

  // The text as a plain field holds it, one character per atom of the
  // message, with each run of math as one \ufffc. While they type text,
  // the box mirrors it into a real field so the phone's autocorrect and
  // suggestions see their words (MathBox.svelte).
  mirror(): string {
    return this.doc.map((n) => (n.t === 'tx' ? n.c : '\ufffc')).join('')
  }
  // Characters from..to of the mirror become text (a run of math inside
  // them goes too).
  replace(from: number, to: number, text: string) {
    this.spaced = false
    this.doc.splice(from, to - from, ...[...text.replace(/\ufffc/g, '')].map((c): Atom => ({ t: 'tx', c })))
    this.cur = { list: this.doc, i: from + text.length }
    this.anchor = null
  }
  moveTo(i: number) {
    this.spaced = false
    this.anchor = null
    this.cur = { list: this.doc, i: Math.max(0, Math.min(i, this.doc.length)) }
  }
  get before(): Atom | undefined {
    return this.cur.list[this.cur.i - 1]
  }
  get after(): Atom | undefined {
    return this.cur.list[this.cur.i]
  }

  clear() {
    this.doc = []
    this.anchor = null
    this.cur = { list: this.doc, i: 0 }
  }

  // Drawing, as HTML. Every atom knows its list and index, so a tap can put
  // the caret next to it (place()).
  #ids = new Map<Atom[], number>()
  #sel: MathDoc['sel'] = null
  draw(caret: string): string {
    this.#ids = new Map()
    this.#sel = this.sel
    if (this.#sel) caret = ''
    return this.list(this.doc, caret)
  }
  private at(l: Atom[], i: number) {
    let n = this.#ids.get(l)
    if (n === undefined) this.#ids.set(l, (n = this.#ids.size))
    const r = this.#sel
    return `data-l="${n}" data-i="${i}"${r?.list === l && i >= r.from && i < r.to ? ' data-sel' : ''}`
  }
  private list(list: Atom[], caret: string): string {
    const here = (i: number) => (this.cur.list === list && this.cur.i === i ? caret : '')
    if (!list.length && list !== this.doc) return `<span class="ph" ${this.at(list, 0)}>${here(0)}</span>`
    return list.map((n, i) => here(i) + this.atom(n, list, i, caret)).join('') + here(list.length)
  }
  private atom(n: Atom, l: Atom[], i: number, caret: string): string {
    const a = this.at(l, i)
    switch (n.t) {
      case 'tx':
        return `<span ${a}>${esc(n.c)}</span>`
      case 'ch':
        if (gap(n)) return hidden(l, i) ? '' : `<span class="gap" ${a}></span>\u200b`
        if (n.k === 'var' || n.k === 'sym') return `<i ${a}>${esc(n.c)}</i>`
        if (n.k === 'fn') return `<span class="fn" ${a}>${n.c}</span>`
        if (SPACED.includes(n.c)) return `<span class="op" ${a}>${esc(n.c)}</span>\u200b`
        return `<span ${a}>${esc(n.c)}</span>${n.c === ',' ? '\u200b' : ''}`
      case 'frac':
        return `<span class="frac" ${a}><span class="num">${this.list(n.num, caret)}</span><span class="den">${this.list(n.den, caret)}</span></span>`
      case 'sup':
        return `<sup ${a}>${this.list(n.body, caret)}</sup>`
      case 'sqrt':
        return `<span class="sqrt" ${a}><span class="rad">√</span><span class="und">${this.list(n.body, caret)}</span></span>`
      case 'math':
        return `<span class="mrun" ${a}>${this.list(n.body, caret)}</span>`
    }
  }
  // Put the caret by the atom a tap landed on: before it, or after if the
  // tap was on its right half.
  place(l: number, i: number, after: boolean) {
    const list = [...this.#ids.keys()][l]
    if (!list) return
    this.spaced = false
    this.cur = { list, i: Math.min(list.length, i + (after ? 1 : 0)) }
  }
  end() {
    this.cur = { list: this.doc, i: this.doc.length }
  }

  // What the tutor reads: text, with each run of math in \( \).
  toString(): string {
    return written(this.doc)
  }

  // And back: a saved draft, or a message that didn't send.
  static parse(text: string): MathDoc {
    const d = new MathDoc()
    let last = 0
    for (const m of text.matchAll(/\\\(([\s\S]*?)\\\)/g)) {
      for (const c of text.slice(last, m.index)) d.doc.push({ t: 'tx', c })
      d.doc.push({ t: 'math', body: new Reader(m[1]).list() })
      last = m.index! + m[0].length
    }
    for (const c of text.slice(last)) d.doc.push({ t: 'tx', c })
    d.end()
    return d
  }
}

const written = (list: Atom[]) => list.map((n) => (n.t === 'tx' ? n.c : n.t === 'math' && latex(n.body) ? `\\(${latex(n.body)}\\)` : '')).join('')

function latex(list: Atom[]): string {
  let s = ''
  for (const [i, n] of list.entries()) {
    let p = ''
    if (gap(n)) p = i && i < list.length - 1 && !hidden(list, i) ? '\\ ' : ''
    else if (n.t === 'ch') p = n.k === 'fn' ? `\\${n.c}` : (n.tex ?? TEX[n.c] ?? n.c)
    else if (n.t === 'frac') p = `\\frac{${latex(n.num)}}{${latex(n.den)}}`
    else if (n.t === 'sup') p = `^{${latex(n.body)}}`
    else if (n.t === 'sqrt') p = `\\sqrt{${latex(n.body)}}`
    // A command like \times needs a space before a letter that follows it.
    if (/\\[a-zA-Z]+$/.test(s) && /^[a-zA-Z]/.test(p)) s += ' '
    s += p
  }
  return s
}

// Reads back the LaTeX the box writes (and a little more, so a hand-typed
// \frac12 or x^2 comes back too). Anything it doesn't know stays as its
// characters.
class Reader {
  i = 0
  s: string
  constructor(s: string) {
    this.s = s
  }
  list(stop = ''): Atom[] {
    const out: Atom[] = []
    while (this.i < this.s.length && this.s[this.i] !== stop) {
      const c = this.s[this.i]
      if (c === ' ') this.i++
      else if (c === '\\') out.push(...this.command())
      else if (c === '^') {
        this.i++
        out.push({ t: 'sup', body: this.arg() })
      } else if (c === '{') {
        this.i++
        out.push(...this.list('}'))
        this.i++
      } else {
        this.i++
        out.push(ch(c === '-' ? '−' : c))
      }
    }
    return out
  }
  private arg(): Atom[] {
    while (this.s[this.i] === ' ') this.i++
    if (this.s[this.i] === '{') {
      this.i++
      const l = this.list('}')
      this.i++
      return l
    }
    if (this.s[this.i] === '\\') return this.command()
    const c = this.s[this.i++]
    return c ? [ch(c)] : []
  }
  private command(): Atom[] {
    const m = this.s.slice(this.i).match(/^\\([a-zA-Z]+|.)/)!
    this.i += m[0].length
    const w = m[1]
    if (w === 'frac') return [{ t: 'frac', num: this.arg(), den: this.arg() }]
    if (w === 'sqrt') return [{ t: 'sqrt', body: this.arg() }]
    if (GREEK[w]) return [sym(w)]
    if (FNS.includes(w)) return [{ t: 'ch', k: 'fn', c: w }]
    if (FROM_TEX[w]) return [ch(FROM_TEX[w])]
    if (w === 'left' || w === 'right') return []
    return [...w].map(ch)
  }
}
