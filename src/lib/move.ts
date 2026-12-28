// Moving words around ({{move: task | sentence}}, Move.svelte). Each word is a
// piece they can move; words in [brackets] move as one. A comma is a piece of
// its own, since where it goes is often the question. The mark at the end stays
// where it is.
export interface Moving {
  pieces: string[]
  end: string
}

// Words a sentence often starts with, written small anywhere else. The tutor is
// asked to write the first word small unless it's a name, and this is for when
// it forgets.
const SMALL = new Set(
  'the a an my your his her its our their this that these those some no every each one two he she it we they you there here when while if because although though since until after before in on at under over by from to with and but or so then yesterday today tomorrow every'.split(' ')
)

export function moving(text: string): Moving {
  const m = text.trim().match(/^(.*?)([.?!…]*["'”’]?)$/s)!
  const pieces: string[] = []
  for (const t of m[1].matchAll(/\[([^\]]+)\](,?)|([^\s[\]]+)/g)) {
    const raw = (t[1] ?? t[3]).trim()
    const comma = t[2] || raw.endsWith(',')
    const said = raw.replace(/,$/, '').trim()
    if (said) pieces.push(said)
    if (comma) pieces.push(',')
  }
  if (pieces.length) {
    const first = pieces[0].split(/\s/)[0]
    if (SMALL.has(first.toLowerCase())) pieces[0] = first.toLowerCase() + pieces[0].slice(first.length)
  }
  return { pieces, end: m[2] }
}

export const capital = (s: string) => s.replace(/\p{L}/u, (c) => c.toUpperCase())

export const sentenceOf = (pieces: string[], end: string) => capital(pieces.join(' ').replace(/ ,/g, ',')) + end

// Puts the piece at `from` into the gap before `gap` (gaps are counted before
// it's taken out).
export function put(pieces: string[], from: number, gap: number): string[] {
  const out = pieces.filter((_, i) => i !== from)
  out.splice(gap > from ? gap - 1 : gap, 0, pieces[from])
  return out
}
