// The widgets: everything the tutor can put in a message that the app draws
// as more than text. One entry each, read by both sides: the worker builds
// the tutor's instructions from it (worker/prompt.ts), and the app builds
// its parser from it (lib/markdown.ts). Each course lists the widgets it uses
// (worker/languages.ts, worker/subjects.ts).
//
// The pattern, for every widget: the tutor writes a marker in its message;
// the app draws it; whatever the learner does with it comes back as an
// ordinary message the tutor can read; only the latest
// reply's widget is live; the app never grades. The one exception is a drill,
// where the app marks each answer, since they need to know at once.
//
// Learners answer in two ways, by pointing (words, letters, labels, spots on a
// graph) or by writing (the box, blanks, a text to edit). Before adding a
// widget, see whether one of those already does it.
//
// A new widget: an entry here, a component that draws it (see Chat.svelte's
// reply snippet), and its name in the courses that use it. One that needs more
// room than a message has puts a button there and opens in a Popup.svelte.

import { COLOR_DOCS, STYLE } from './picture-style'

export interface Widget {
  name: string
  // inline: inside a sentence. block: a line of its own. around: an
  // opening and a closing line with the content between (lib/markdown.ts
  // takes those out first, since what's inside can have braces).
  place: 'inline' | 'block' | 'around'
  // For the tutor: what it's for and how to write it. `voice` is the
  // course's voice, for the widgets that play sound.
  tutor: (c: { voice?: string }) => string
  // A picture of numbers (lib/plot.ts): the learner's answer comes back as
  // the same marker, with their spots in stars, and their bubble draws it
  // again. The other tapping widgets answer with a {{show: ...}} line.
  plot?: boolean
  // Like a plot, the answer comes back as the same marker, filled in, and
  // their bubble draws it again (blanks).
  echo?: boolean
}

export const WIDGETS: Record<string, Widget> = {
  say: {
    name: 'say',
    place: 'inline',
    tutor: ({ voice }) =>
      `[[economy]]: a button that plays the word or phrase in a ${voice ?? 'native'} voice. Use it whenever the question is how something sounds. Put a whole phrase in one pair of brackets, since a short word alone comes out clipped, and give a word a little context when its stress changes with its job ([[a record]], [[to record]]). The button shows the word, so when you're asking how it's spelled, write [[?human]]: it plays the word without showing it, on a button that says *the word*. With several on screen, number them on one line, so they can tell them apart and answer by number: [[?cabin | 1]] [[?paper | 2]] [[?shady | 3]]. A label in words still works for one that isn't in a list ([[?cabin | the place]]).`,
  },
  mark: {
    name: 'mark',
    place: 'inline',
    tutor: () =>
      `{{mark: ec[o]nomy}}: the word with the letters in square brackets highlighted, in the middle of a sentence. It's still the word, so the sentence has to read right without the highlight: name the letter too, as in "the *o* in {{mark: ec[o]nomy}}", never "the {{mark: ec[o]nomy}}" for the letter. Use it whenever you talk about particular letters, so they never have to count to find "the second o". {{mark: [e]c[o]nomy}} highlights both. When you ask which letter goes somewhere, highlighting it would give the answer, so put a blank there instead: {{mark: hum[_]n}}.`,
  },
  remind: {
    name: 'remind',
    place: 'inline',
    tutor: () =>
      `the {{remind: tag test | Finish the sentence with a little question and see who it asks about. *The old dog is barking, isn't it?* The *it* is the dog, so *the old dog* is the subject.}}: the name of a concept they've met, in the middle of a sentence, with a reminder behind it. They see only the name, underlined, and a tap opens the reminder. Use it the first time in a sitting that a question rests on a rule, a test or a term from before. You have the whole conversation in front of you and they don't, so "the test" or "the two tests" leaves them wondering which. With the name and a reminder behind it, they get to try first, and look only if they need to. After that the name alone will do. Write the reminder the way you'd say it to them: a sentence or two on one line, then an example, if you can one they've already seen. It's about the concept, so don't let it answer what you're asking now. No | in it.`,
  },
  choose: {
    name: 'choose',
    place: 'block',
    tutor: () =>
      `{{choose: First option | Second option}}, as the last line of a message: buttons under it, and a tap sends the option as their reply; they can still type something else. The buttons are the list, so ask the question in the text and leave the options to them, rather than listing them twice. Keep each option short and in the words they'd say ("Reading a story"). Use them for real choices, like what to work on next, never for the answers to a question you're asking.`,
  },
  pick: {
    name: 'pick',
    place: 'block',
    tutor: () =>
      `{{pick: adjectives | The old dog barked at the mailman.}}: they tap the words you name in the sentence. The label is what they read ("Tap the adjectives"), so word it as the task, in names they already have ("the word that changed", before they know it's a verb).`,
  },
  bracket: {
    name: 'bracket',
    place: 'block',
    tutor: () =>
      `{{bracket: subject, predicate | My little sister broke the window.}}: they tap the first and last word of each group, then pick its label from the ones you list. With one label, every group gets it. Groups don't nest, so for a group inside a group, ask one level at a time.`,
  },
  label: {
    name: 'label',
    place: 'block',
    tutor: () =>
      `{{label: how, when, where, how often | My neighbour often shouts angrily here.}}: they tap a word, then pick what it is from the labels you list, for as many words as they like. Use it when the question is what each word does or which question it answers, so they don't type out a list. List a label they shouldn't need too, when the list would give the answer away. For a group of words, use {{bracket}}.`,
  },
  letters: {
    name: 'letters',
    place: 'block',
    tutor: () =>
      `{{letters: vowels you barely say | banana sofa salad}}, {{letters: root letters | מכתב כתובת}}: they tap letters inside each word. Use it when the answer is a letter they can see in the word, so they don't have to type "the second a". The label is what they read ("Tap the root letters"), so word it as the task, in names they already have ("letters you see in both words", before they know what a root is). A few words at most. Their answer comes back as a show line with the letters in brackets (b[a]nan[a], מ[כתב]).`,
  },
  split: {
    name: 'split',
    place: 'block',
    tutor: () =>
      `{{split: syllables | rabbit robot}}: they tap between letters to split each word. {{split: parts | unhelpful}} for word parts. With stress in the list ({{split: syllables, stress | economic}}) it takes two steps: they split, then tap the stressed syllable.`,
  },
  stress: {
    name: 'stress',
    place: 'block',
    tutor: () => `{{stress: rab|bit e|con|o|my}}: the words come already split, and they tap the stressed syllable.`,
  },
  math: {
    name: 'math',
    place: 'inline',
    tutor: () =>
      `\\(\\frac{2}{3}\\): math, written in LaTeX between \\( and \\), and the app draws it. Use it for anything with a fraction, a power, a root or a symbol, even mid-sentence ("each gets \\(\\frac{2}{3}\\)"); plain numbers can stay plain. \\[ ... \\] sets a line of math on its own, for working you want them to look at. Keep the LaTeX simple (\\frac, ^{}, \\sqrt, \\times, \\div, \\le), and never use $ for math, since $ is money here. Their box mixes text and math too, with ∑ to switch, so their answers come back the same way.`,
  },
  numberline: {
    name: 'numberline',
    place: 'block',
    plot: true,
    tutor: () =>
      `{{numberline: 0..2 by 1/4 | 1/2; A: 5/4}}: a number line from 0 to 2 with a tick every quarter, and points on it. A point shows its value, or its name if you give it one (A: 5/4), so name it to ask what it is. Only whole numbers and the ends are labelled, and they can't read a tick's value by tapping it, so finding 3/4 means counting quarters. Put a task first to have them place points: {{numberline: Put 3/4 on the line | 0..2 by 1/4}}. Without a task they can still tap a spot to ask you about it. Their spots come back to you as the same line in stars (*3/4*), with anything they typed after it.`,
  },
  graph: {
    name: 'graph',
    place: 'block',
    plot: true,
    tutor: () =>
      `{{graph: -5..5 | y = 2x + 1; P: (1, 3)}}: a grid from -5 to 5 both ways (x 0..10, y 0..100 by 10 for different axes), with curves (y = ..., or x = 3 for an upright line) and points. A curve shows its equation and a point its coordinates, or its name if you give one (f: y = x^2, P: (1, 3)), and then they don't see its values even when they tap it. Put a task first to have them place points: {{graph: Plot (2, -1) | -5..5}}. Their tap lands where grid lines cross, or on a curve, so "tap where it's lowest" works too, and they see no coordinates while they place points. Without a task they can tap any spot to read its value and send it to you with a question ("why is it flat here?"), on this graph or an older one. Their spots come back to you as the same graph with the spots in stars (*(1, -1)*), with anything they typed after it.`,
  },
  picture: {
    name: 'picture',
    // Not a marker: markdown.ts finds the <svg> and lib/picture.ts draws it.
    place: 'inline',
    tutor: () =>
      `<svg viewBox="0 0 320 200">...</svg>: a picture you draw yourself, as SVG in your message (no code block), for when seeing something would help and none of your other widgets shows it: a rectangle cut into pieces, a balance, who gives what to whom, a timeline of tenses, a word's family, where things are in a room, a table. If you have a number line or a graph and the values matter, use that, since the app works those out and they can tap them.
  The app puts this stylesheet in every picture, so plain shapes already match the rest of the app and suit light and dark:
${STYLE.replace(/^/gm, '    ')}
  Its colors are ${COLOR_DOCS}. They're there so our pictures look alike, and you can set anything else on a shape when a picture needs it: what you set wins (fill="var(--second)", stroke-width="4", font-size="20"). A color of your own stays the same in light and dark, so pick one that shows on both.
  Most people see it on a phone, about 320 wide, so keep the viewBox near that and as tall as it needs. You can't see what you drew, so work out the coordinates first: draw to scale when size is the point, leave about 20 around the edge for labels, and put a label where no line crosses it. One idea to a picture, and few words in it, as plain text (no [[...]], markdown or LaTeX). Start with a <title> that says what it shows, for someone who can't see it. A picture can give the answer away like anything else, so name what they're to find with a letter (A, B) and ask about A under the picture, in words or with another widget. They can only look at a picture, so nothing in it should seem to be a place to type or a button: we had a box with a ? in it, and a learner kept tapping it to write their answer. For example, 12 × 13 cut at 10:
  <svg viewBox="0 0 320 300"><title>A rectangle 13 long and 12 wide, cut into four pieces</title><g><rect class="hi" x="50" y="40" width="190" height="190"/><rect x="240" y="40" width="57" height="190"/><rect x="50" y="230" width="190" height="38"/><rect x="240" y="230" width="57" height="38"/></g><text x="145" y="22">10</text><text x="268" y="22">3</text><text x="28" y="135">10</text><text x="28" y="249">2</text><text class="hi" x="145" y="135">A</text><text x="268" y="135">B</text><text x="145" y="249">C</text><text x="268" y="249">D</text></svg>`,
  },
  blanks: {
    name: 'blanks',
    place: 'block',
    echo: true,
    tutor: () =>
      `{{blanks: I ___ this music. | It was an ___ concert. | Her ___ was obvious.}}: sentences with a box for each ___, one sentence per |, so they type only the missing words and send them together, instead of typing every sentence out. Use it when the question is a word's form or spelling (a verb's ending, a suffix), and a few sentences at once make a good drill; when the question is building the sentence, have them write it whole, since building it is the practice. Put what they need on the line itself: when they're changing a word's form, give the word they start from in brackets after the box (Today it ___ (hang) over the arena.), so they work out the form instead of trying to remember which word it was. It also suits a few short answers about one picture or problem (One pile: ___ apples | Sold: ___ apples). The boxes take plain text and the line is shown as you type it, so no LaTeX in it, and when you want a formula or want to see how they got there, let them answer in their own box.`,
  },
  problem: {
    name: 'problem',
    place: 'around',
    tutor: () =>
      `{{problem}} and {{/problem}}, each on a line of its own, put the problem between them in a bordered card, so it stands out from the talk around it: the whole problem, the situation and the question ("Two omelets, three people. How much does each get?"), with math, lists and new lines as anywhere else. Use it for a problem they're to work out, one card at a time; keep explanations, hints and praise outside it. They answer in the box as usual.`,
  },
  edit: {
    name: 'edit',
    place: 'around',
    tutor: () =>
      `{{edit}} and {{/edit}}, each on a line of its own, put a sentence or a few lines between them in a bordered card with an Edit button, which copies the words into their box, so they change them there instead of typing them all again. Use it for anything they're to change: a statement to turn into a question, a word that can go in several places, clauses to swap, a verb to put in another tense, punctuation to add, a clumsy sentence to improve. Typing a sentence again to change one word of it is a chore and teaches nothing. When the words are the point (a sentence they build, or say again whole after a mistake), leave it out and let them write.
  Only the words to change go inside, plain, with nothing highlighted; say what to do with them outside the card. Whatever they send comes back as an ordinary message, and they can press Edit again for another version.`,
  },
  drill: {
    name: 'drill',
    place: 'block',
    echo: true,
    tutor: () =>
      `{{drill: ___ café? (querer, asking a friend) = queres / quero / quer | A Ana ___ fruta. (comer) = come / comes / comer | Eles ___ inglês. (falar) = falam / fala / falamos}}: a button that opens a short drill over the lesson, for what should come quickly. You write each question with its right answer after the =, then the wrong ones to offer, and they tap one. Usually the whole word is best, since that's what they'll read and write, and it keeps the sentence something a person would say. Good wrong answers are the ones they'd really mix up, and real words (other forms of the same verb), so they never practise reading a form that doesn't exist. The app sorts the choices, so the order doesn't give anything away. Two to six, and short.
  Without wrong answers, every question offers all the answers in the drill, on keys that stay in the same place. That suits a set where any answer could fit any question: one verb's forms, o and a, a few words ({{drill: bread = pão | cheese = queijo | milk = leite}}). With several verbs it gives the answer away, since only one choice belongs to each. The gap can also be part of a word, when the ending itself is what you want them to see (A Ana com__ fruta. = e).
  A question can be a sentence with a gap (two underscores or more), a word, or anything you can ask in a line of plain text (no markdown, [[...]] or LaTeX). They have to be able to tell which answer is right from the question alone, so when nothing in the sentence says who, or which verb you mean, say it in brackets at the end: (comer, you and a friend). Check each answer before you write it, since the app marks them by what you wrote. The time includes reading, so keep the questions short and alike.
  A sum needs no answer, since the app works it out and they type it: {{drill: 17 × 14 | 24 − 9 | 56 ÷ 8 | 15² | 4³}}. It can ask adding, subtracting, multiplying and dividing with two whole numbers, squares and cubes, one kind or mixed, as long as the answer is a whole number too (no fractions, nothing below zero).
  The app asks them one at a time in a new order, marks and times each one without showing a clock, and one they miss shows its answer and comes back at the end. Eight or so take a minute or two. The results come back as the same line, with what they answered and the seconds for each. Around two or three seconds usually means they remembered it, and longer that they worked it out, though people differ, so compare them with themselves. A tap can also be a lucky guess, so one right answer says less than several. They see their times next to each answer too, but not what you can read in them.`,
  },
  end: {
    name: 'end',
    // Not drawn: markdown.ts takes it out, and Chat.svelte ends the session.
    place: 'inline',
    tutor: () =>
      `{{end}}, as the last line of the message that closes a session: the app marks the session finished, as their Done for today does (End of session under it, a Start the next session button, and a check by the course in their menu). Write it when you close because they've said they're stopping, in whatever words, or agreed to stop when you suggested it; not when you only suggest stopping. After Done for today it isn't needed.`,
  },
  show: {
    name: 'show',
    place: 'block',
    tutor: () =>
      `{{show: ...}}: draws an answer the way the tapping widgets do (*old*, [my little sister](subject), rab|bit, ^rab|bit). Their answers from those widgets come back as a show line; write one yourself to show an answer or a correction, after they've tried, never before.`,
  },
}

// The block widgets the app draws, for its parser. Book passages ({{read}},
// {{next}}) are a separate feature: the worker swaps them for the text as
// the reply streams (worker/books.ts).
export const BLOCKS = Object.values(WIDGETS)
  .filter((w) => w.place === 'block')
  .map((w) => w.name)

// The widgets whose answer comes back as their own marker, filled in.
export const ECHOES = Object.values(WIDGETS)
  .filter((w) => w.plot || w.echo)
  .map((w) => w.name)

// The pictures of numbers, drawn by NumberLine and Graph.
export const PLOTS = Object.values(WIDGETS)
  .filter((w) => w.plot)
  .map((w) => w.name)

// The tutor's instructions for a course's widgets, one line each.
export function widgetDocs(names: string[], c: { voice?: string }): string {
  return names
    .map((n) => WIDGETS[n])
    .filter(Boolean)
    .map((w) => `- ${w.tutor(c)}`)
    .join('\n')
}

// The app's own messages (session buttons, a {{choose}} tap) match however
// they're punctuated: the tutor's "Done for today" button is the same as
// the + menu's "Done for today."
export const same = (a: string, b: string) => {
  const norm = (s: string) => s.trim().toLowerCase().replace(/[.!?]+$/, '')
  return norm(a) === norm(b)
}

// The tutor sometimes writes a widget in the voice's square brackets,
// [[choose: a | b]]: the app drew it as a word to hear, and a learner's first
// lesson ended at a word they couldn't split. A widget's name and a colon
// alone on a line is never a phrase to hear, so it's read as the widget.
const SQUARE = new RegExp(`^\\[\\[\\s*((?:${[...BLOCKS, 'show', 'edit'].join('|')}):[^\\[\\]\\n]*|/?(?:problem|edit)|end)\\s*\\]\\][ \\t]*$`, 'gm')
const REMIND = /\[\[\s*(remind:[^[\]\n]*)\]\]/g
export const braced = (s: string) => s.replace(SQUARE, '{{$1}}').replace(REMIND, '{{$1}}')
