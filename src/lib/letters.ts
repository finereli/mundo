// The three letters on the math keypad (components/Keypad.svelte): x, y and
// a, unless the tutor's problem uses others (n, t). A letter the problem
// doesn't use gives up its key, and the others stay where they were, so
// x is always under the same finger while it's in use.
const USUAL = ['x', 'y', 'a']
const BACK = 6 // how many of the tutor's messages we look through

export function used(text: string): string[] {
  const count = new Map<string, number>()
  for (const m of text.matchAll(/\\\(([\s\S]*?)\\\)|\\\[([\s\S]*?)\\\]/g)) {
    const math = (m[1] ?? m[2])
      .replace(/\\(text|textbf|textit|mathrm|operatorname|begin|end)\*?\s*\{[^}]*\}/g, ' ')
      .replace(/\\[a-zA-Z]+/g, ' ')
    for (const c of math.match(/[a-zA-Z]/g) ?? []) count.set(c, (count.get(c) ?? 0) + 1)
  }
  // The ones they'll type most, when there are more than fit.
  return [...count].sort((a, b) => b[1] - a[1]).map(([c]) => c).slice(0, USUAL.length)
}

export function letters(messages: Array<{ role: string; content: string }>): string[] {
  const theirs = messages.filter((m) => m.role === 'assistant').slice(-BACK).reverse()
  const now = theirs.map((m) => used(m.content)).find((l) => l.length) ?? []
  const keys = [...USUAL]
  for (const c of now) {
    if (keys.includes(c)) continue
    for (let i = keys.length - 1; i >= 0; i--) {
      if (now.includes(keys[i])) continue
      keys[i] = c
      break
    }
  }
  return keys
}
