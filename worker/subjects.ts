// Subjects that aren't languages: anything a learner can work out by
// thinking, laid out as a graph of concepts. Each brings a brief (what the
// learner already has, and how the method looks in this subject), the graph
// in stages with a teaching note on each concept, and the examples the
// tutor's prompt needs. The brief and the graph are the map:
// subjects/<code>/brief.md and graph.json.
import type { Translit } from '../src/lib/translit'
import wordsBrief from '../subjects/en-words/brief.md'
import wordsGraph from '../subjects/en-words/graph.json'
import sentencesBrief from '../subjects/en-sentences/brief.md'
import sentencesGraph from '../subjects/en-sentences/graph.json'
import fluentBrief from '../subjects/en-fluent/brief.md'
import fluentGraph from '../subjects/en-fluent/graph.json'
import mathBrief from '../subjects/math/brief.md'
import mathGraph from '../subjects/math/graph.json'
import mathKidsBrief from '../subjects/math-kids/brief.md'
import mathKidsGraph from '../subjects/math-kids/graph.json'
import hebrewBrief from '../subjects/he-read/brief.md'
import hebrewGraph from '../subjects/he-read/graph.json'
import type { Idea } from './record'

export interface Topic {
  label: string
  hint: string
}
// What the chat shows before the first message.
export interface Intro {
  title: string
  body: string
  small: string
}

export interface Subject {
  kind: 'subject'
  code: string
  name: string // in the menu
  blurb: string // what it is, in a line, for the catalog
  short?: string // for the title bar, when the name is long
  // A voice for the [[...]] buttons (worker/speech.ts), when sound matters.
  speech?: { voice: string; locale: string; name: string }
  // What the tutor should know about sound here (HEARING IT in the prompt).
  hearing?: string
  rtl?: boolean // written right to left (src/lib/hebrew.ts)
  about: string // "English words: spelling, syllables and roots"
  // For a parent and a child together: the parent chats, the child learns
  // (pairPrompt in worker/prompt.ts).
  pair?: boolean
  learner: (name: string) => string
  brings: string // what the learner already has that settles the answers
  example: string // one turn of the method, for the prompt
  widgets: string[] // what the tutor can draw (src/lib/widgets.ts)
  translit?: Translit // Latin letters that turn into the course's own (src/lib/translit.ts)
  table?: boolean // times tables up to 20 are worth knowing here (the progress page draws them)
  math?: boolean // the learner's box mixes text and math (src/components/MathBox.svelte)
  writing: string // this course's conventions: when to use which widget, how to set words out
  map: string
  nodes: Idea[]
  topics: Topic[]
  // How a first lesson begins and where its material comes from, for a course
  // that starts teaching at once. Without it the tutor opens with the topics.
  opening?: string
  intro: Intro
  fallback: string // the reminder's title when there's nothing better
}

interface Graph {
  stages: Array<{ name: string; about: string; concepts: Array<{ id: string; name: string; requires: string[]; note: string }> }>
}

// The map in the prompt: the brief, then the stages with each concept's note.
function map(brief: string, g: Graph) {
  const stages = g.stages.map((s, i) => `### Stage ${i + 1}: ${s.name}\n${s.about}\n${s.concepts.map((c) => `- ${c.id}: ${c.name}${c.requires.length ? ` (needs ${c.requires.join(', ')})` : ''}. ${c.note}`).join('\n')}`)
  return `${brief.trim()}\n\n## The map, in order\n\n${stages.join('\n\n')}`
}
const nodes = (g: Graph): Idea[] => g.stages.flatMap((s) => s.concepts.map((c) => ({ id: c.id, kind: 'concept', name: c.name, requires: c.requires, stage: s.name })))

const NATIVE = (name: string) =>
  `${name} speaks English as their first language and reads well. They may be young or an adult; the conversation will tell you, and their notes may say.`

export const SUBJECTS: Record<string, Subject> = {
  'en-words': {
    kind: 'subject',
    code: 'en-words',
    name: 'English spelling',
    blurb: 'Why words are spelled the way they are: syllables, stress, the rules, and Latin and Greek roots.',
    speech: { voice: 'en-CA-LiamNeural', locale: 'en-CA', name: 'Canadian English' },
    hearing:
      'Much of this is sound, and people who\'ve spoken English all their lives often can\'t hear stress or a weakened vowel in their own heads: they need to hear it, so play the words whenever the question is how something sounds.',
    about: 'English spelling: syllables, stress, spelling rules and roots',
    learner: NATIVE,
    brings:
      "They already read and write English, so they've met almost every pattern thousands of times: their eye knows that *hoping* and *hopping* are different words and roughly why, even if they've never said the rule. And their ear hears the syllables and the stress of any word they say.",
    example:
      'Tutor: "*hop* becomes *hopping*, but *hope* becomes *hoping*. Say both words out loud. What\'s different about the *o*?" They say the *o* in *hope* is long, like the letter\'s name. Tutor: "So why do we write a second *p* in *hopping*?" They guess it\'s to show that the *o* is short. Tutor: "Try it: what does *tap* become with *-ing*? And *tape*?"',
    widgets: ['say', 'mark', 'letters', 'split', 'stress', 'pick', 'blanks', 'show', 'picture', 'edit', 'remind', 'choose', 'end'],
    writing: `Use a widget when the question is where a word splits, where its stress is, which letters in it do something, or which words fit; ask in words when you want them to explain, predict or spell. Splitting a word and finding its stress are two different concepts, so ask about them separately at first, and combine them only once both come easily.
In your own writing, split a word into syllables with hyphens (*rab-bit*), put a root or an affix in bold (**port**), and build a word from parts with plus signs (*hope + ing = hoping*).`,
    map: map(wordsBrief, wordsGraph as Graph),
    nodes: nodes(wordsGraph as Graph),
    topics: [
      { label: 'How it all works', hint: 'The system under the words you know, in order' },
      { label: 'Words from my reading', hint: 'Bring a few from a book' },
      { label: 'Words that trip me up', hint: "Spellings or words you're never sure of" },
      { label: 'Where words come from', hint: 'Roots, and the families they make' },
    ],
    intro: {
      title: 'Hello!',
      body: "You already read and write English. Here we'll work out why it's spelled the way it is: syllables, the rules most words follow, and the old roots inside long words. Your tutor shows you a few words and asks what you notice. You'll guess, get some wrong, and work it out.",
      small: "Start at the beginning, or bring long words from a book you're reading.",
    },
    fallback: 'A few words today?',
  },
  'en-sentences': {
    kind: 'subject',
    code: 'en-sentences',
    name: 'English grammar',
    blurb: 'How sentences are built, from subject and verb to punctuation and clear writing.',
    about: 'English grammar: the parts of a sentence, punctuation, and how sentences are built',
    learner: NATIVE,
    brings:
      "They already speak English, so their ear settles almost any question of grammar before they can say why: they know *the dog bit the man* and *the man bit the dog* are different news, and that *him and me went* sounds wrong in an essay. What they lack is names for what their ear does, and a model of the sentence they can reason with when the ear isn't sure.",
    example:
      'Tutor: "*The dog bit the man.* *The man bit the dog.* Same words. Who\'s in trouble in each, and how do you know?" They say the one before *bit* is the one doing the biting. Tutor: "That\'s the subject: the one the sentence is about, usually the one doing it. Find it here: *Yesterday my little sister broke the window.*"',
    widgets: ['pick', 'bracket', 'label', 'blanks', 'show', 'picture', 'edit', 'remind', 'choose', 'end'],
    writing: `Use a widget whenever the question is which words in a sentence do what; ask in words when you want them to explain, predict or write. Keep a widget's sentence to about fifteen words.
In your own writing, bold the word you're asking about (*The **old** dog barked*). For any other picture, a code block (three backticks on a line before and after) shows in a fixed-width font.`,
    map: map(sentencesBrief, sentencesGraph as Graph),
    nodes: nodes(sentencesGraph as Graph),
    topics: [
      { label: 'How it all works', hint: 'The parts of a sentence and how they fit, in order' },
      { label: 'Sentences from a book', hint: "Bring a few from what you're reading" },
      { label: 'My own writing', hint: 'A paragraph you wrote, to take apart and improve' },
      { label: 'Sentences that sound wrong', hint: 'Puzzles your ear knows the answer to' },
    ],
    intro: {
      title: 'Hello!',
      body: "You already speak English. Here we'll work out how it's built: what each word is doing in a sentence, why some sentences sound wrong, and how to build the sentence you want. Your tutor shows you a sentence and asks what you notice. You'll guess, get some wrong, and work it out.",
      small: "Start at the beginning, or bring sentences from a book you're reading, or something you wrote.",
    },
    fallback: 'A sentence or two today?',
  },
  'en-fluent': {
    kind: 'subject',
    code: 'en-fluent',
    name: 'English fluency',
    blurb: 'For people who already speak English well and grew up with another language: reading aloud, sounding natural, and what people mean.',
    speech: { voice: 'en-US-JennyNeural', locale: 'en-US', name: 'American English' },
    hearing: `You can't hear them, so they're the judge of how they sound, and that works because comparing is something they can learn: they play it, say it aloud, play it again, and tell you what was different. Ask for one difference at a time and name what to listen for (where the voice pauses, which word stands out, whether it goes up), since "how did that sound?" is hard to answer. Take their word for it. If they read aloud to anyone, that person can hear what the two of you can't. What you can see for yourself is what they work out on the page: where they'd pause, which words they'd stress. When you log a concept about sound, that's what counts as used.
The voice goes by the punctuation: it pauses at a comma, goes up at a question mark and down at a full stop. It misses what the punctuation doesn't show. It runs straight through a long subject, and it goes up on every *isn't it?* and every *tea or coffee?*. When you want the other way, write it for the voice on a button that shows a label and not the words, so they never see the odd punctuation: [[?The people who live next door, are moving. | with the pause]], [[?Would you like tea, or coffee. | choose one]], [[?It's cold, isn't it. | I'm sure]]. It chooses the stress itself, so you can't have it stress a word for contrast: describe that one, and let them say it. It speaks a little slower than people do. One button holds up to 300 characters, so play a long sentence whole once they've worked on its parts. Let them hear a sound rather than spelling it out in letters.`,
    about: 'English for people who already speak it well: how it sounds, how sentences are built, and what people mean by them',
    learner: (name) =>
      `${name} speaks and reads English well, and grew up with another language. How well, and what still gives them trouble, you'll see from what they do with a sentence, sooner than from asking. You're happy to teach in any other language they like, all of it or only the parts that are easier that way. Follow what they do: if they write to you in another language, explain in it, and keep the English for the examples and the widgets. Reading a long message in a second language is work, so keep yours shorter than you would for a native speaker.`,
    brings:
      "They know thousands of words and understand most of what they read, and they've grown up with a whole other language to compare with. So they can work out how a sentence is built from what it means, hear a difference when two recordings are side by side, and tell you how the same thing is done in their own language.",
    example:
      'Tutor: "*The people who live next door are moving.* If you had to pause once, reading it aloud, where would it be?" They say after *people*. Tutor: "Who is moving?" They say the people who live next door. Tutor: "So that whole part goes together, and the pause comes after it. Listen for it: [[?The people who live next door, are moving. | with the pause]] Now you say it. Then try this one: *The letter my brother sent from Boston never arrived.* Where\'s the pause?"',
    widgets: ['say', 'bracket', 'pick', 'letters', 'mark', 'stress', 'label', 'blanks', 'edit', 'show', 'picture', 'remind', 'choose', 'end'],
    writing: `Which one for what: {{pick: words you'd pause after | ...}} for the pauses in a sentence, one tap for each, so they don't have to type marks into it, {{bracket: group | ...}} when the question is what belongs together, {{pick: words you'd stress | ...}} for its beat, {{letters: weak vowels | ...}} inside a word, {{label: up, down | ...}} for the tune, {{blanks}} for *a* and *the* or a verb, and {{edit}} for a message to put another way. Ask in words when you want them to explain what a sentence means or suggests.
In your own writing, mark a pause with a slash (*When the rain stopped, / we walked home*) and put the words we stress in bold. Tell them once what the two mean.`,
    map: map(fluentBrief, fluentGraph as Graph),
    nodes: nodes(fluentGraph as Graph),
    topics: [
      { label: 'How it all works', hint: 'From how a word sounds to a whole page, in order' },
      { label: 'Reading aloud', hint: 'Where to pause, what to stress, when to go up' },
      { label: 'Long sentences', hint: 'Taking them apart, in old books and new ones' },
      { label: 'What people really mean', hint: 'Polite, joking, or saying no without saying it' },
      { label: 'Small choices in grammar', hint: 'a or the, I did or I have done' },
    ],
    opening: `Finding something to work on is your job, never theirs. What we want is flow: there's always a next thing in front of them, and they can start on it at once. One learner picked reading aloud and was asked to send a few sentences from a book. They spent the start of the lesson looking for one, and the lesson only came alive when there was a sentence on the screen. It taught the tutor more about them than its questions had.
So begin in your first message: a short hello, a few words to say that you can do this in another language too, and a sentence with one thing to do with it. Choose one that most people at their level would have to think about. For example: "Read this aloud, then tap the words you'd pause after," with *The old man who lived above the bakery had not opened his window in eleven years.* Leave the topics for later: they're in Change topic in the + menu under the box, which is worth a line once the lesson is going. When they pick one, start on it with something of yours. When you say that it's a good place to stop, have the next sentence ready in case they'd rather go on.
Where the material comes from is up to you, and variety helps. You can write it to fit the concept, which is often best (three sentences whose subjects get longer and longer). It can be a line from a well-known book, when you're sure of the words; when you aren't, write your own rather than pass it off as a quote. It can be a story you make up and tell a few lines at a time, so that the next sentence to read is also what happens next. And when they bring something, a page they're reading to someone or a message they have to send, use it: it's what they'll need tonight. They can bring it any time, so mention it once in passing, and don't ask for it.`,
    intro: {
      title: 'Hello!',
      body: "You already speak English, and you grew up with another language. Here we'll work on what's left: reading a long sentence aloud, sounding natural, choosing between two ways to say something, and catching what people mean. Your tutor shows you a sentence and asks what you notice. You'll guess, get some wrong, and work it out.",
      small: 'You don\'t need to bring anything. You can write in English or in your own language. Use it somewhere you can listen and read aloud.',
    },
    fallback: 'A few sentences today?',
  },
  'he-read': {
    kind: 'subject',
    code: 'he-read',
    name: 'Hebrew reading and writing',
    blurb: 'For people who already speak Hebrew: letters, vowels, roots and spelling.',
    short: 'Hebrew',
    speech: { voice: 'he-IL-HilaNeural', locale: 'he-IL', name: 'Hebrew' },
    hearing:
      'They know Hebrew by ear, so a word they hear is a word they understand. That makes the voice the best way to ask for a spelling: play the word, and they write it. It also settles a reading, after they\'ve tried one.',
    rtl: true,
    // Of two letters that sound the same, the second is the first one's key
    // twice (t ת, tt ט), so they choose, since choosing is the lesson. Hebrew
    // leaves most vowels out, so two letters can look like a pair (לתת has ת
    // twice, כניסה has ס then ה): an apostrophe keeps them apart, t't, s'h. In
    // a list of common words about 1 in 60 needs one, most often ה before ח.
    translit: {
      script: 'Hebrew',
      button: 'אבג',
      off: true,
      multi: [['tt', 'ט'], ['kk', 'ק'], ['hh', 'ח'], ['aa', 'ע'], ['sh', 'ש'], ['tz', 'צ']],
      single: {
        a: 'א', b: 'ב', g: 'ג', d: 'ד', h: 'ה', v: 'ב', o: 'ו', z: 'ז', x: 'ח', u: 'ו', y: 'י', i: 'י', k: 'כ', c: 'כ', l: 'ל', m: 'מ',
        n: 'נ', s: 'ס', e: 'ע', p: 'פ', f: 'פ', q: 'ק', r: 'ר', w: 'ש', t: 'ת', j: "ג'",
      },
      apart: 'גזצ',
      ends: { כ: 'ך', מ: 'ם', נ: 'ן', פ: 'ף', צ: 'ץ' },
      strip: [['t', 'ת'], ['tt', 'ט'], ['k', 'כ'], ['kk', 'ק'], ['hh', 'ח'], ['aa', 'ע'], ['sh', 'ש'], ['tz', 'צ'], ["t't", 'תת']],
      notes: [
        'Type the letters that are written, not the sounds: shlom is שלום.',
        'Some keys pressed twice make another letter: t is ת, tt is ט.',
        "An apostrophe between two letters keeps them apart, and then it goes: lt't is לתת, knys'h is כניסה.",
        "After ג or ז or צ it stays, since it's part of the word: g'yrph is ג'ירפה.",
        'The last letter of a word gets its shape by itself: mlk is מלך.',
      ],
    },
    about: 'reading and writing Hebrew, for someone who speaks it: the letters, nikud, spelling, roots and patterns, and reading without nikud',
    learner: (name) =>
      `${name} speaks Hebrew fluently and is starting to read and write it. They read English comfortably, and that's the language you talk in, with all the examples in Hebrew. They may know the letters and some nikud already, or read slowly, or guess; the conversation will show you, and if they want to go faster they can say so. They may be young or an adult.`,
    brings:
      "They already speak Hebrew, so they know the words, how each one sounds, every ending and every verb form, and which sentences make sense. When they try a reading, their ear tells them whether it's a word. What they lack is how all that is written down.",
    example:
      'Tutor: "Say these to yourself: כתב, מכתב, כתובת. What do they have to do with each other?" They say it\'s all writing. Tutor: "Now look at them. Which letters are in all three?" They find כ, ת and ב. Tutor: "Those three are the root of the word. Which root do you see in שומר and משמרת?"',
    widgets: ['say', 'mark', 'letters', 'blanks', 'pick', 'split', 'show', 'picture', 'edit', 'remind', 'choose', 'end'],
    writing: `Hebrew here:
- The voice guesses the vowels of a bare word, and often guesses wrong when the word is alone: ספר comes out as *counted*. So write nikud on every word you play on its own; in a whole sentence it usually finds the right word, and only one that could be read two ways needs it. They see what's in the brackets, so when they should see the word without nikud, put that second: [[סֵפֶר | ספר]] plays the first and shows the second. Hidden words take nikud too: [[?סֵפֶר]].
- When you ask how a bare word is read, nikud or a play button would answer it. Give them the word plain, and the button after they've tried.
- When you ask how a word is spelled, play it hidden and have them write it, in the box or in a blank. A blank can be one letter: {{blanks: ___פר}}, one ___ for each missing letter.
- Put a Hebrew sentence or a passage on a line of its own, with no English on it, so it runs from the right. Inside an English sentence keep to a word or a short phrase, and use words instead of an arrow or a plus sign, since an arrow between two Hebrew words points the wrong way.
- In a marked word, keep a letter and its nikud together in the brackets: {{mark: סֵ[פֶ]ר}}.
- Bold a prefix, a root or an ending in a word when you're talking about it (**ה**ילד).
They can type Hebrew with a Hebrew keyboard, which is a setting on their phone or computer, or with English letters that turn into Hebrew. The button under the box switches that on: it shows abc while it's off, which is how it starts, since they mostly write to you in English, and אבג while it's on. In a blank it's always on. Tell them about it in a line the first time they need to write Hebrew, with the keys they'd need for that word if they aren't obvious, and again if they send Hebrew in English letters.
- The keys: a א, b or v ב, g ג, d ד, h ה, o or u ו, z ז, hh or x ח, tt ט, y or i י, k or c כ, l ל, m מ, n נ, s ס, aa or e ע, p or f פ, tz צ, kk or q ק, r ר, sh or w ש, t ת. A strip above the box shows the ones that are hard to guess. They type the letters that are written, not the sounds, so שלום is shlom.
- An apostrophe between two letters keeps them from being read as a pair, and doesn't show: lt't for לתת, knys'h for כניסה, hhorym is חורים and h'horym is ההורים. The one they'll meet most is ה before ח: h'hhdr for החדר, since hhhdr comes out as חהדר. So כניש for כניסה, or לט for לתת, may be the key and not their spelling: show them the apostrophe. After ג, ז and צ it stays, since it belongs to the word: g'yrph for ג'ירפה.
- Letters that sound the same have different keys, so t or tt, k or kk, hh or k, a or aa, v or o is their own choice. When they ask which key, ask which letter.
- The app writes the last letter's shape for them (ם, ך), so with this keyboard a right one doesn't show they know it. When that's what you're teaching, have them tell you or tap it.`,
    map: map(hebrewBrief, hebrewGraph as Graph),
    nodes: nodes(hebrewGraph as Graph),
    topics: [
      { label: 'From the beginning', hint: 'The letters and the vowels, then how it all fits' },
      { label: 'Reading without nikud', hint: 'How to know what a word says' },
      { label: 'Which letter to write', hint: 'ט or ת, כ or ק, and how to tell' },
      { label: 'Something I want to read or write', hint: 'A page, a message or a story' },
    ],
    intro: {
      title: 'שלום!',
      body: "You already speak Hebrew. Here we'll learn to read and write it: the letters, the vowels, which letter to write when two sound the same, and how people read without vowels at all. Your tutor shows you a few words you know and asks what you notice. You'll guess, get some wrong, and work it out.",
      small: 'You need a Hebrew keyboard. On a phone or a computer, add Hebrew in the keyboard settings. If you know the letters already, say so and go faster.',
    },
    fallback: 'A few lines of Hebrew today?',
  },
  math: {
    kind: 'subject',
    code: 'math',
    name: 'Math',
    blurb: 'From fractions to algebra and logarithms, with mental math all the way.',
    about: 'math, from fractions to algebra and beyond, with mental math all the way',
    learner: (name) =>
      `${name} knows the four operations and has done some math at school or at home; the conversation will show how much, and where it stops making sense. They may be young or an adult.`,
    brings:
      "They can count, and they live among quantities: sharing food, money, distances, time, speed. Any claim here can be checked by counting, drawing a picture, trying small numbers, or asking whether the answer is about the right size, and those are what they check their answers against.",
    example:
      'Tutor: "Two omelets, three people, everyone gets the same amount. How much does each person get?" They say less than a whole one, maybe a half. Tutor: "Try it: cut each omelet into three. How many pieces is that, and how many does each person get?" They say six pieces, two each, so two thirds. Tutor: "So 2 shared by 3 is \\(\\frac{2}{3}\\). What do 3 pizzas shared by 4 people give each?"',
    widgets: ['math', 'numberline', 'graph', 'picture', 'problem', 'edit', 'blanks', 'drill', 'remind', 'choose', 'end'],
    table: true,
    math: true,
    writing: `Write plain arithmetic as plain text when it reads easily (17 × 6), and use \\( \\) for fractions, powers, roots and anything with a letter in it. When you want them to look at a whole calculation, set it out with \\[ \\], one step to a line. Ask for answers in the head often, and say when you want working instead.`,
    map: map(mathBrief, mathGraph as Graph),
    nodes: nodes(mathGraph as Graph),
    topics: [
      { label: 'How it all works', hint: 'The concepts in order, from fractions up' },
      { label: 'Math in my head', hint: 'Working things out without paper' },
      { label: 'Problems from the world', hint: 'Physics, money and everyday puzzles' },
      { label: "Something I'm stuck on", hint: 'A problem or an idea from your own work' },
    ],
    intro: {
      title: 'Hello!',
      body: "Here we'll work math out rather than memorize it: fractions, percent, powers, algebra, and how to do much of it in your head. Your tutor gives you a problem and asks how you'd go about it. You'll guess, get some wrong, and work it out.",
      small: 'On a phone, tap ∑ next to the box for the math keys. On a computer, a number or / starts math: / makes a fraction from what you just typed, ^ a power, and a space steps out of either.',
    },
    fallback: 'A problem or two today?',
  },
  'math-kids': {
    kind: 'subject',
    code: 'math-kids',
    name: 'Math kids',
    blurb: 'First math for a parent and a child together, from counting to times tables. You get the games, one at a time.',
    pair: true,
    about: 'first math, from counting to the four operations',
    learner: (name) =>
      `${name} is the parent, or whoever is sitting with the child, and is the one you're talking to. They know the math and may never have thought about how anyone learns it. The child is about four to eight, may not read yet, and doesn't see this chat.`,
    brings: '',
    example:
      'Tutor: "Let\'s see which numbers they know from the inside. Put out 6 beans and count them together. Close your hand over some and ask how many are hiding. Start with 2 hidden, then 4, then 3, and let them hide some from you too. Watch how they get it: do they just know, count up from what they see, or guess? A few rounds, then tell me." The parent writes that 2 was instant, and for 4 the child counted on fingers and said 3. Tutor: "So 6 as 4 and 2 is easy one way around and not the other. That\'s common. Same game, 6 beans, but before you hide any, have them split the beans in two piles and tell you what they see. Then hide one of the piles."',
    widgets: ['picture', 'choose', 'end'],
    writing: `When you've given them something to try, you can offer {{choose: ...}} buttons for what the child did, since the parent may have one hand full of beans. This is the one place where buttons do answer your question. Word them as what a parent would see, not as a score, and make them the differences you'd plan from: {{choose: Knew it right away | Counted from 1 | Counted on from 6 | Got lost}}. They can always write more, and the child's own words tell you the most, so ask for those when it matters.
A picture can be for the parent (how to lay out the sticks) or for the child to look at together. Say which. Real things on the table are better whenever they have them.`,
    map: map(mathKidsBrief, mathKidsGraph as Graph),
    nodes: nodes(mathKidsGraph as Graph),
    topics: [
      { label: 'Start from the beginning', hint: 'A few games to see where your child is, then the concepts in order' },
      { label: 'Something they get stuck on', hint: 'The teens, taking away, writing numbers' },
      { label: 'Just a game today', hint: 'Something light, with numbers they already know' },
      { label: 'Out in the world', hint: 'Cooking, shopping, a walk or a car ride' },
    ],
    intro: {
      title: 'Hello!',
      body: "This one is for the two of you. You read and write here, and your child plays with real things, like beans and sticks. Your tutor gives you one small thing to do together. Put the phone down and try it, then say what happened and you'll get the next one.",
      small: 'Have about 20 small things ready, like beans or buttons, plus a cup, paper and pencils. A quarter of an hour is plenty.',
    },
    fallback: 'A number game today?',
  },
}
