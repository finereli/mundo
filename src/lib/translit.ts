// Latin letters typed into Cyrillic or Hebrew as you go, for courses with a
// translit spec (worker/languages.ts, worker/subjects.ts). Ported from the course kit's
// kit/src/app/check.ts: a run of Latin letters converts as soon as it
// can't grow into a longer pattern (g might become gj, so it waits), and
// everything converts on send.
//
// A pattern can depend on the letter before it, for Russian, where y is ы
// after a consonant (my, ty) and й after a vowel (moy), and an e at the
// start of a word is э (eto):
// - start: nothing, or something that isn't a letter, comes before it
// - vowel: not after a consonant (the start of a word, a vowel, ь or ъ)
// - consonant: after a consonant
// - letter: after any letter (an apostrophe is ь only inside a word)
export type Context = 'start' | 'vowel' | 'consonant' | 'letter'

export interface Translit {
  multi: Array<[string, string] | [string, string, Context]> // longest first
  single: Record<string, string>
  notes: string[] // the rules the table of keys can't show (Keys.svelte)
  script: string // what they become: Cyrillic
  button: string // on the button under the box: абв
  off?: boolean // starts switched off in the box, for a course where they mostly write English
  strip?: Array<[string, string]> // keys that are hard to guess, shown above the box: key, letter
  // An apostrophe between two letters only keeps them from being read as a
  // pair (t't), and goes. After these letters it stays, as part of the word.
  apart?: string
  ends?: Record<string, string> // letters with another shape at the end of a word (מ, ם)
}

const LETTER = /\p{L}/u
const CONSONANT = /[бвгджзклмнпрстфхцчшщѓќљњџѕј]/i

function fits(ctx: Context | undefined, prev: string) {
  if (!ctx) return true
  const letter = LETTER.test(prev)
  if (ctx === 'start') return !letter
  if (ctx === 'letter') return letter
  const consonant = CONSONANT.test(prev)
  return ctx === 'consonant' ? consonant : !consonant
}

export function translit(spec: Translit) {
  const pending = new Set<string>()
  for (const [pat] of spec.multi) for (let i = 1; i < pat.length; i++) pending.add(pat.slice(0, i))
  // The characters a run can hold: Latin letters, and whatever else the
  // spec turns into a letter (an apostrophe for ь).
  const extra = [...new Set([...spec.multi.map(([p]) => p), ...Object.keys(spec.single), spec.apart === undefined ? '' : "'’"].join(''))].filter((c) => !/[a-z]/i.test(c))
  const runs = new RegExp(`[a-zA-Z${extra.map((c) => c.replace(/[\\\]^-]/g, '\\$&')).join('')}]+`, 'g')
  const matchCase = (out: string, src: string) => (src === src.toUpperCase() && /[a-z]/i.test(src) ? out.charAt(0).toUpperCase() + out.slice(1) : out)
  function run(s: string, final: boolean, before: string) {
    let out = ''
    let i = 0
    while (i < s.length) {
      const low = s.slice(i).toLowerCase()
      // The end of what they've typed may still grow into a longer pattern.
      if (!final && pending.has(low)) {
        out += s.slice(i)
        break
      }
      const prev = out ? out[out.length - 1] : before
      if (spec.apart !== undefined && /^['’][a-z]/i.test(s.slice(i)) && LETTER.test(prev) && !spec.apart.includes(prev)) {
        i++
        continue
      }
      const multi = spec.multi.find(([p, , ctx]) => low.startsWith(p) && fits(ctx, prev))
      if (multi) {
        out += matchCase(multi[1], s[i])
        i += multi[0].length
        continue
      }
      const one = spec.single[s[i].toLowerCase()]
      out += one ? matchCase(one, s[i]) : s[i]
      i++
    }
    return out
  }
  return {
    // While typing: the run at the end may still be growing.
    live: (v: string) => v.replace(runs, (r, at: number) => run(r, at + r.length !== v.length, v[at - 1] ?? '')),
    final: (v: string) => v.replace(runs, (r, at: number) => run(r, true, v[at - 1] ?? '')),
    ends: spec.ends ? endings(spec.ends) : undefined,
  }
}

// Hebrew has five letters with another shape at the end of a word. A letter
// takes it once something that ends the word follows, or the message is sent,
// and goes back if they add to the word. A mark (״ or ׳) with a letter after it
// is inside the word (רמב״ם), and a letter alone isn't a word. `before` and
// `after` are what's around a blank.
function endings(shapes: Record<string, string>) {
  const base = Object.fromEntries(Object.entries(shapes).map(([b, e]) => [e, b]))
  return (text: string, kept: boolean[], final: boolean, before: string, after: string) => {
    const all = before + text + after
    return [...Array(text.length)]
      .map((_, i) => {
        const ch = base[text[i]] ?? text[i]
        if (kept[i] || !shapes[ch]) return text[i]
        const at = before.length + i
        let next = at + 1
        while (/[\p{M}"'״׳]/u.test(all[next] ?? '')) next++
        const more = next < all.length ? LETTER.test(all[next]) : !final
        // Nothing before it, or one letter and a mark (כ״כ).
        const alone = !/[\p{L}\p{M}]["'״׳]?$/u.test(all.slice(0, at)) || /(^|[^\p{L}\p{M}"'״׳])\p{L}["״]$/u.test(all.slice(0, at))
        return more || alone ? ch : shapes[ch]
      })
      .join('')
  }
}

// Every letter with the keys that make it, in the alphabet's order.
export function chart(spec: Translit): Array<[string, string[]]> {
  const by = new Map<string, string[]>()
  // A pair comes first: it's easier to remember than the other key (hh or x).
  const all = [...spec.multi.map(([k, l]) => [k, l]), ...Object.entries(spec.single)]
  for (const [k, l] of all) if ([...l].length === 1 && !k.includes('’')) by.set(l, [...(by.get(l) ?? []), k])
  return [...by].sort(([a], [b]) => a.localeCompare(b))
}

// A box where Latin letters turn into another script only while that's switched on.
// Letters typed while it was off are English and stay as they are, so one
// message can hold both ("why is это neuter?"). It remembers which is which
// by comparing the text before and after each edit.
export type Conv = {
  live: (v: string) => string
  final: (v: string) => string
  ends?: (text: string, kept: boolean[], final: boolean, before: string, after: string) => string
}
// Hebrew letters from their own keyboard are theirs, last letter included.
const OWN = /[\u05d0-\u05ea]/
export class Typed {
  text = ''
  #kept: boolean[] = [] // per character: typed while it was off

  // Text that didn't come from the keyboard (a saved draft, a message that
  // failed to send): its Latin letters are already as they should be.
  load(text: string) {
    this.text = text
    this.#kept = [...Array(text.length)].map((_, i) => /[a-z'’]/i.test(text[i]) || OWN.test(text[i]))
  }

  // The box after an edit, and where the caret goes. conv is null while off.
  edit(raw: string, conv: Conv | null, caret = raw.length): { text: string; caret: number } {
    const old = this.text
    const most = Math.min(old.length, raw.length)
    // What's after the caret didn't change, so the new letters end there.
    let end = 0
    while (end < Math.min(most, raw.length - caret) && old[old.length - 1 - end] === raw[raw.length - 1 - end]) end++
    let start = 0
    while (start < most - end && old[start] === raw[start]) start++
    const fresh = raw.length - end - start
    this.#kept = [...this.#kept.slice(0, start), ...[...Array(fresh)].map((_, i) => !conv || OWN.test(raw[start + i])), ...this.#kept.slice(old.length - end)]
    this.text = raw
    return conv ? this.#convert(conv, false, caret) : { text: raw, caret }
  }

  // before and after: the text on either side of a blank.
  final(conv: Conv, before = '', after = ''): string {
    return this.#convert(conv, true, 0, before, after).text
  }

  #convert(conv: Conv, final: boolean, caret: number, before = '', after = '') {
    const f = final ? conv.final : conv.live
    let text = ''
    let to = 0
    const kept: boolean[] = []
    for (let i = 0; i < this.text.length; ) {
      let j = i
      while (j < this.text.length && this.#kept[j] === this.#kept[i]) j++
      const from = this.text.slice(i, j)
      // Typing in the middle: the run at the caret may still be growing.
      const inside = caret > i && caret < j
      const head = !inside ? '' : this.#kept[i] ? from.slice(0, caret - i) : f(from.slice(0, caret - i))
      const out = this.#kept[i] ? from : inside ? head + f(from.slice(caret - i)) : f(from)
      if (caret >= j) to += out.length
      else to += head.length
      text += out
      for (let k = 0; k < out.length; k++) kept.push(this.#kept[i])
      i = j
    }
    if (conv.ends) text = conv.ends(text, kept, final, before, after)
    this.text = text
    this.#kept = kept
    return { text, caret: to }
  }
}
