// The languages Mundo teaches. Each brings its map (a brief that's stance
// only, and the graph of concepts), a line about the learner, the examples the
// tutor is given, and its voice.
import portugueseBrief from '../languages/pt/brief.md'
import macedonianBrief from '../languages/mk/brief.md'
import russianBrief from '../languages/ru/brief.md'
import { concepts as ptConcepts, stages as ptStages } from '../languages/pt/concepts'
import { concepts as mkConcepts, stages as mkStages } from '../languages/mk/concepts'
import { concepts as ruConcepts, stages as ruStages } from '../languages/ru/concepts'
import { type Idea, mapLines } from './record'
import type { Intro, Topic } from './subjects'
import type { Translit } from '../src/lib/translit'

export interface Language {
  kind: 'language'
  code: string
  name: string
  blurb: string // what it is, in a line, for the catalog
  short?: string // for the title bar, when the name is long
  voice: string // how the prompt names the voice
  // The Azure voice the course app uses (worker/speech.ts).
  speech: { voice: string; locale: string }
  learner: (name: string) => string
  map: string
  nodes: Idea[] // the course's graph
  // The prompt's examples, in this language.
  hear: string // a phrase in [[...]]
  sound: string // why sound matters here
  spelling: string // when spelling matters, in the middle of a sentence
  placement: string // a first message that shows they aren't starting from zero
  signs: string // the signs topic, with a few signs
  book: boolean // the 1877 book (worker/books.ts) is in this language
  fallback: string // the reminder's title when there's nothing better
  translit?: Translit // Latin letters typed into Cyrillic as you go
  typing?: string // what the tutor tells them about typing it, early on
  topics: Topic[] // for Change topic (worker/prompt.ts lists the same ones)
  widgets: string[] // what the tutor can draw besides [[...]] (src/lib/widgets.ts)
  intro: Intro
}

// The map in the prompt: the brief (its sections 1 and 2), then the concepts in
// the graph with what each rests on. Words are left off: the tutor knows
// them, and picks them from the topic.
function map(brief: string, nodes: Idea[]) {
  return `${brief.slice(brief.indexOf('## 1.')).trim()}\n\n## The concepts, and what each rests on\n\n${mapLines(nodes)}`
}

// Each concept with the stage it's in, for the progress page, and whether it's a
// sound: the tutor only sees what they type, so it can rarely say they used one.
const SOUND = /^(sound|stress)-|^final-devoicing$|^cyrillic-reading$/
function staged(nodes: Idea[], stages: Array<[name: string, from: string]>): Idea[] {
  const starts = new Map(stages.map(([name, from]) => [from, name]))
  let stage = stages[0][0]
  return nodes.map((n) => ({ ...n, sound: SOUND.test(n.id), stage: (stage = starts.get(n.id) ?? stage) }))
}

export const LANGUAGES: Record<string, Language> = {
  pt: {
    kind: 'language',
    code: 'pt',
    name: 'European Portuguese',
    blurb: 'Build your own sentences from the first lesson, in the Portuguese of Portugal, and read old stories together.',
    short: 'Portuguese',
    voice: 'Portuguese (Portugal)',
    speech: { voice: 'pt-PT-RaquelNeural', locale: 'pt-PT' },
    learner: (name) =>
      `${name} speaks English and is living near Coimbra, in central Portugal, for a few months with their family. They want to follow what people say, get by in shops and cafés, talk to the neighbours, and read. Teach the Portuguese of Portugal, never Brazil's: Brazilian forms creep in easily (você in direct address, estou falando, ônibus, celular), so check yourself.`,
    map: map(portugueseBrief, ptConcepts as unknown as Idea[]),
    nodes: staged(ptConcepts as unknown as Idea[], ptStages),
    hear: '[[boa tarde]]',
    sound: 'European Portuguese spelling and sound part ways more than in most languages: unstressed vowels shrink even in careful speech, so a learner who can read a word may not recognize it said.',
    spelling: 'point out a missing accent in passing, in a few words (*terrível*, with the accent on the *í*): the accent is part of the word, and sloppy spelling sets in early if nobody minds it. Some accents make a different word (*e* and, *é* is), and those are worth a moment more. Other typos, let go, so the attention stays on the language',
    placement: 'Meu nome é Ana',
    signs:
      'Reading signs, on the road and around town, so they understand what they pass while driving or walking: SAÍDA, PORTAGEM, OBRAS, DESVIO, PROIBIDO ESTACIONAR, PUXE and EMPURRE, FECHADO PARA ALMOÇO. Signs are short and real, so a beginner can read one early, and each one they can read is a small win out in the street. Show a sign as a quote line: > PROIBIDO ESTACIONAR',
    book: true,
    fallback: 'A little Portuguese today?',
    widgets: ['picture', 'remind', 'choose', 'edit', 'blanks', 'drill', 'end'],
    topics: [
      { label: 'At the café', hint: 'Ordering, paying, a word with the staff' },
      { label: 'At the grocery store', hint: 'Finding things, asking, paying' },
      { label: 'Reading signs', hint: 'On the road and around town' },
      { label: 'Reading a story', hint: 'Contos para a Infância, together' },
    ],
    intro: {
      title: 'Olá!',
      body: "We'll start from the very beginning, with how Portuguese sounds, and build from there. If you already know some, just say so.",
      small: "Your tutor will ask what you'd like to talk about: the café, the grocery store, the signs you pass, or a story to read together.",
    },
  },
  mk: {
    kind: 'language',
    code: 'mk',
    name: 'Macedonian',
    blurb: 'Build your own sentences from the first lesson, and learn to read and write them in Cyrillic.',
    voice: 'Macedonian',
    speech: { voice: 'mk-MK-MarijaNeural', locale: 'mk-MK' },
    learner: (name) =>
      `${name} speaks English and is learning Macedonian, to read it, follow it and talk to people in it. Teach the standard language of North Macedonia, in Cyrillic. Bulgarian and Serbian forms creep in easily (съм for сум, я for ја, the Bulgarian article), so check yourself.`,
    map: map(macedonianBrief, mkConcepts as unknown as Idea[]),
    nodes: staged(mkConcepts as unknown as Idea[], mkStages),
    hear: '[[добар ден]]',
    sound:
      'Macedonian is spelled the way it sounds, one letter to one sound, so once they can read the letters, reading and hearing help each other. What needs the ear is the stress (on the third syllable from the end in native words, wherever the word grows) and the soft ќ and ѓ, which English lacks.',
    spelling:
      'mention the spelling only when it changes the word (*не* and *нѐ* are different words); otherwise let it go, so the attention stays on the language. If they type in Latin letters, read it as the Cyrillic it stands for, and show them the Cyrillic',
    placement: 'Здраво, се викам Ана',
    signs:
      'Reading signs and shop fronts, which is the best practice there is for the alphabet: ИЗЛЕЗ, ВЛЕЗ, ОТВОРЕНО, ЗАТВОРЕНО, АПТЕКА, ПЕКАРА, ЦЕНТАР. Signs are short and real, so a beginner can read one early, and each one they work out letter by letter is a small win. Show a sign as a quote line: > ОТВОРЕНО',
    book: false,
    fallback: 'A little Macedonian today?',
    widgets: ['picture', 'remind', 'choose', 'edit', 'blanks', 'end'],
    topics: [
      { label: 'At the café', hint: 'Ordering, paying, a word with the staff' },
      { label: 'At the grocery store', hint: 'Finding things, asking, paying' },
      { label: 'Reading signs', hint: 'Shop fronts and street signs' },
    ],
    intro: {
      title: 'Здраво!',
      body: "We'll start from the very beginning, with the letters and how Macedonian sounds, and build from there. If you already know some, just say so.",
      small: "Your tutor will ask what you'd like to talk about: the café, the grocery store, or the signs and shop fronts, which are the best practice there is for the letters.",
    },
    typing:
      "They can type Macedonian with Latin letters, which turn into Cyrillic as they type (gj for ѓ, kj for ќ, dzh for џ, zh for ж, ch for ч, sh for ш). The button under the box, marked абв, turns that off so they can write English, and back on (it shows abc while it's off). Tell them about it the first time they need to type Macedonian, in a line, and again if their English comes out in Cyrillic.",
    translit: {
      script: 'Cyrillic',
      button: 'абв',
      multi: [
        ['dzh', 'џ'],
        ['gj', 'ѓ'],
        ['kj', 'ќ'],
        ['lj', 'љ'],
        ['nj', 'њ'],
        ['dz', 'ѕ'],
        ['zh', 'ж'],
        ['ch', 'ч'],
        ['sh', 'ш'],
      ],
      notes: ["A letter that could start a pair waits for the next one: z stays as it is until the app knows it isn't zh."],
      single: { a: 'а', b: 'б', v: 'в', g: 'г', d: 'д', e: 'е', z: 'з', i: 'и', j: 'ј', y: 'ј', k: 'к', l: 'л', m: 'м', n: 'н', o: 'о', p: 'п', r: 'р', s: 'с', t: 'т', u: 'у', f: 'ф', h: 'х', x: 'х', c: 'ц', w: 'в', q: 'ќ' },
    },
  },
  ru: {
    kind: 'language',
    code: 'ru',
    name: 'Russian',
    blurb: 'Start from nothing: build your own sentences from the first lesson, and learn the letters as they come up.',
    voice: 'Russian',
    speech: { voice: 'ru-RU-SvetlanaNeural', locale: 'ru-RU' },
    learner: (name) =>
      `${name} speaks English and is learning Russian from nothing, to talk with people, follow what they say and read. Teach the Russian people speak in Russia today, in Cyrillic: what a Russian would say to a friend or in a shop, not the stiff phrases of old textbooks. A native speaker reads these conversations, so write only sentences a Russian would actually say. Russian makes speakers choose a gender for themselves (я был, я была; я рад, я рада): the first time it matters, ask which they want, and don't guess from their name.`,
    map: map(russianBrief, ruConcepts as unknown as Idea[]),
    nodes: staged(ruConcepts as unknown as Idea[], ruStages),
    hear: '[[привет]]',
    sound:
      'Russian stress is never written, it moves as a word changes (рука, руку), and it changes how the vowels sound: an unstressed о sounds like а (молоко). So a word they have only read is a word they cannot read aloud yet: mark the stress until they know it.',
    spelling:
      "point out a spelling slip that writes the sound instead of the letter (малако for молоко, пажалуйста): it's the unstressed о they heard, and a line on why is worth it. Write ё yourself, but let it go when they write е for it, as Russians do; let other typos go too, so the attention stays on the language. If they type in Latin letters, read it as the Cyrillic it stands for, and show them the Cyrillic",
    placement: 'Привет, меня зовут Аня',
    signs:
      'Reading signs and shop fronts, which is the best practice there is for the letters: ВХОД, ВЫХОД, ОТКРЫТО, ЗАКРЫТО, АПТЕКА, МЕТРО, КАССА, ПРОДУКТЫ, ОСТОРОЖНО. Signs are short and real, so a beginner can read one early, and each one they work out letter by letter is a small win. Show a sign as a quote line: > ВЫХОД',
    book: false,
    fallback: 'A little Russian today?',
    widgets: ['picture', 'remind', 'choose', 'edit', 'blanks', 'end'],
    topics: [
      { label: 'At the café', hint: 'Ordering, paying, a word with the staff' },
      { label: 'At the grocery store', hint: 'Finding things, asking, paying' },
      { label: 'Reading signs', hint: 'Shop fronts and street signs' },
    ],
    intro: {
      title: 'Привет!',
      body: "We'll start from the very beginning, building sentences from the first minutes, and the letters and the sounds will come with them. If you already know some, just say so.",
      small: "Your tutor will ask what you'd like to talk about: the café, the grocery store, or the signs and shop fronts, which are the best practice there is for the letters.",
    },
    typing:
      "They can type Russian with Latin letters, which turn into Cyrillic as they type, mostly the way English speakers spell Russian: zh for ж, kh or h for х, c for ц, ch for ч, sh for ш, shch for щ, ya, yu, yo for я, ю, ё, y for ы after a consonant (my, ty) and for й after a vowel (moy), yy for ый (novyy), ' for ь (mat'), '' for ъ, ye for е at the start of a word or after a vowel (yest'), and e at the start of a word for э (eto). The button under the box, marked абв, turns that off so they can write English, and back on (it shows abc while it's off). Tell them about it the first time they need to type Russian, in a line, and again if their English comes out in Cyrillic.",
    translit: {
      script: 'Cyrillic',
      button: 'абв',
      multi: [
        ['shch', 'щ'],
        ["''", 'ъ'],
        ['’’', 'ъ'],
        ['zh', 'ж'],
        ['kh', 'х'],
        ['ch', 'ч'],
        ['sh', 'ш'],
        ['yo', 'ё'],
        ['yu', 'ю'],
        ['ya', 'я'],
        ['ye', 'ые', 'consonant'],
        ['ye', 'е'],
        ['yy', 'ый', 'consonant'],
        ['y', 'ы', 'consonant'],
        ['y', 'й'],
        ['e', 'э', 'start'],
        ["'", 'ь', 'letter'],
        ['’', 'ь', 'letter'],
      ],
      notes: [
        'y is ы after a consonant (my, мы) and й after a vowel (moy, мой).',
        "At the start of a word, e is э (eto, это) and ye is е (yest', есть).",
        "' is the soft sign, ь (mat', мать), and '' is the hard sign, ъ.",
        'After a consonant, yy is ый and ye is ые: novyy is новый, novye is новые.',
        "A letter that could start a pair waits for the next one: s stays as it is until the app knows it isn't sh.",
      ],
      single: { a: 'а', b: 'б', v: 'в', g: 'г', d: 'д', e: 'е', z: 'з', i: 'и', j: 'й', k: 'к', l: 'л', m: 'м', n: 'н', o: 'о', p: 'п', r: 'р', s: 'с', t: 'т', u: 'у', f: 'ф', h: 'х', x: 'кс', c: 'ц', w: 'в' },
    },
  },
}
export const DEFAULT_LANG = 'pt'
