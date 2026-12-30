// Hebrew inside an app that runs left to right. This is the he-read course's
// rule; elsewhere a line that mixes Hebrew and English is dir="auto" (way in
// lib/markdown.ts).
// The browser already puts Hebrew letters in order inside an English sentence;
// what it can't know is which way a whole line runs, so we tell it: right to
// left when the line has Hebrew and no Latin letters. dir="auto" goes by the
// first letter instead, and would turn "\u05e1\u05e4\u05e8 means book" around.

const HEBREW = /[\u0590-\u05ff\ufb1d-\ufb4f]/
// Vowel points and the dots of \u05e9 and \u05d1, which sit on the letter before them.
const POINT = '[\\u0591-\\u05bd\\u05bf\\u05c1\\u05c2\\u05c4\\u05c5\\u05c7]'

export const hasHebrew = (s: string) => HEBREW.test(s)
export const rtl = (s: string) => HEBREW.test(s) && !/[a-z]/i.test(s)
// For an attribute: undefined leaves it out.
export const dirOf = (s: string) => (rtl(s) ? ('rtl' as const) : undefined)

// A word's letters, each with its points, so a tap or a cut never parts them.
export const letters = (w: string): string[] => w.match(/\P{M}\p{M}*|\p{M}+/gu) ?? []

// [\u05e4]\u05b6 or \u05e4[\u05b6]: a point outside the bracket its letter is in would be drawn
// alone, so the bracket takes in both.
export const wholeLetters = (s: string) =>
  s
    .replace(new RegExp(`\\](${POINT}+)`, 'g'), '$1]')
    .replace(new RegExp(`([\\u05d0-\\u05ea]${POINT}*)\\[(${POINT}+)`, 'g'), '[$1$2')

// Hebrew runs in finished HTML get a class, for upright, slightly larger
// letters (nikud is hard to read at the size of English). No dir on them: a
// word whose root is bold is several runs, and each alone would be laid out
// left to right.
const RUN = /[\u0590-\u05ff\ufb1d-\ufb4f]+(?:[ '"\u05f3\u05f4-]+[\u0590-\u05ff\ufb1d-\ufb4f]+)*/g
export const dress = (html: string) =>
  HEBREW.test(html) ? html.replace(/<[^>]*>|[^<]+/g, (t) => (t[0] === '<' ? t : t.replace(RUN, '<span class="he" lang="he">$&</span>'))) : html
