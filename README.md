# Mundo

A tutor you chat with, at mundo.finereli.com. It teaches by the Thinking
Method: the tutor hands over one piece at a time and asks the learner to
work out what they haven't been told. It started as a language tutor
(European Portuguese, Macedonian and Russian: build sentences you haven't seen,
from the very beginning), the experiment in `docs/ideas.md`, built in
December 2026 after the Portuguese course app (since retired) felt like it wasn't making
Eli think. Since then it also teaches subjects that aren't languages,
anything a learner can work out by thinking and that we can lay out as a
graph of concepts: English spelling, English grammar, English fluency for people who grew up
with another language, math, first math for a parent and a child together,
and reading and writing Hebrew so far.

Svelte 5 PWA on the pwa kit (shell, login, settings, updates in
`shared/`, copied from Slow Reader with their `pwa-kit` headers), and a
Worker for `/api/*`. Open source under MIT (`LICENSE`). This repo used
to hold the course apps Mundo replaced, as `finereli/languages`; they
were retired in December 2026, and their data is archived in the private
R2 bucket `course-archive`.

## Why it should work

People forget. Ebbinghaus measured it in the 1880s, and every spaced
repetition system since (SuperMemo, the FSRS scheduler in Anki) models it
the same way: each concept has a stability, about how long until you're
likely to lose it, and each recall just before that point multiplies the
stability by two or three, while a lapse knocks it back. So a concept needs
five or six well-timed reviews to hold for months, and reviews, not new
material, fill most of a learner's time. In a session of T minutes, with
a minutes to learn a new concept, k reviews per concept and b minutes per
review, the number of new concepts a session can carry is about

    n = T / (a + k·b)

With flashcards b is fixed, since every review is a card of its own: at
20 minutes a session, 4 minutes to learn a concept and six reviews of 45
seconds, that's about two new concepts a day. Aiming to remember more of
them costs more: at 95% you review all the time, at 70%
you relearn what you forgot, and the cost per concept kept is lowest
somewhere around 85%.

When the concepts form a graph, a review doesn't need a card of its own.
Using a concept uses what it rests on: a sentence in the Portuguese past
tense also uses the verb, the dropped pronoun and the article, and
solving \(3x + 2 = 11\) also uses inverse operations and arithmetic. If
the tutor builds the day's new material out of the concepts that are due,
most reviews happen inside it, b falls toward zero, and n grows toward
T / a. The more connected a concept is, the more of its reviews come for
free, so the gain grows with the size and density of what a learner
knows: a third language reviews the concepts of the first two, and physics
reviews algebra. Since given enough subjects nearly everything connects
to something, the gain should keep growing.

The idea isn't new in itself. Language Transfer's Thinking Method builds
every sentence from what came before. In knowledge space theory (Doignon
and Falmagne, 1985), the basis of ALEKS, a subject is a graph of what
rests on what, and Math Academy credits a topic's prerequisites when a
learner practises the topic, which they call fractional implicit
repetition. What kept it rare is the graph: someone had to understand a
subject well enough to lay out its concepts and how they depend on each
other, and doing that by hand takes years for school math alone, and
lifetimes for everything. A language model has those relations for most
of what people know, well enough to draft a brief and a graph for a new
subject in an afternoon, and a tutor that writes the material as it
goes can weave in whatever is due. Mundo is a bet that the two together
make learning by thinking much faster than memorizing, for anything that
can be laid out as a graph of concepts.

Nobody has measured it yet, and two things could break it. A review
inside new material still has to make the learner retrieve the concept: building a
sentence that needs it counts, reading it in the tutor's sentence
doesn't. And the graphs a model drafts have mistakes nobody has
reviewed. The tutor logs what each learner does with each concept (the
record below) and every message is kept, so we can check both: whether concepts reviewed only inside new material last
as long as concepts practised on their own, and how many new concepts a
session carries before they stop settling. In December 2026 they stopped
settling at ten in a day: a learner built ten grammar concepts for the first
time on one day, and three days later most of their mistakes were on
those ten.

## How it works

- The prompt is `worker/prompt.ts`, written the way you'd brief a human
  tutor you trust with initiative inside a framework: intent first (WHAT
  WE'RE AFTER: they build what they've never heard, from parts not
  phrases; they leave each sitting capable and wanting to come back,
  ending on a high; a person teaching a person, with praise in proportion),
  then defaults and examples clearly offered as examples, and few strict
  rules. Strong models judge well but follow prompts to the letter: "past
  twenty minutes" kept the tutor from suggesting a stop at a perfect
  moment 19 minutes in, and "hand over the tool" let it hand over *tenho
  fome* whole. When a reply feels off, sharpen the intent or add an
  example before adding a rule. Feedback tends to arrive one incident at
  a time, and a patch per incident turns the prompt into a checklist: in
  December 2026 the subject prompt had grown to fourteen commands, two of
  them citing a single lesson, and its reminder after every message was
  three restrictions. A review folded them into the principle each one
  served ("make every question easy to take in", "their questions come
  first", "mark the turns"), said outright that it's a conversation, not a
  quiz, and made the reminder an intent. Do that review again whenever
  patches pile up. The languages are taught through reading and writing
  (December 2026): the standard spelling and grammar, and the standard
  pronunciation, the careful speech of a newsreader that the voices
  speak, so a learner can read any word aloud and be understood. Fast,
  casual speech is a different course (a voice tutor, on the roadmap).
  A squeezed street form is still the written word (сейчас, said as
  written, not щас, the way English writes *going to* for *gonna*), and
  gets a line only if it comes up. The language briefs had come from
  courses built for listening, and the Russian one taught щас; sound now
  serves reading, explained when it surprises them, not drilled. When a learner asks for something, the tutor bends the
  plan to it but doesn't drop it, and explains the method and asks for a
  little patience when the fundamentals have to come first: Eli doesn't
  want it agreeing its way out of the plan. Learners who know some already
  get a few sentences that need several pieces at once, rather than
  lesson one. A missing accent gets a word in passing (Eli doesn't want
  sloppy spelling to set in); other typos are let go. After a mistake
  the tutor asks for the whole sentence again, since saying it whole puts
  the fix among the other pieces and uses each once more, and it says so
  until it has told them once: a learner found retyping a sentence that
  was nearly right annoying when nobody said why (December 2026).
  Eli wants it loose enough for the model to teach in its own way, and
  adjusts it as he goes. Change a reason before adding a rule. The
  method itself carries its reason (December 2026): what a learner works
  out is theirs, it sticks and they can rebuild it, so it holds only
  while they have what they need to work it out; when they're lost, ask
  how the system works, or the answer is history, the tutor explains
  plainly and then gives them something to do with it. Before, the
  prompt said "the heart of the method is one move, repeated" and the
  line after every message said "let them find what you could have told
  them", and a spelling tutor kept asking a lost learner questions with
  any brief; in a replay with the reason, it explained. The
  learner's own notes for each course (Settings > Courses > the course,
  table `course_notes`, migration 0008) go at the end and override it.
  Buttons under the notes copy them from another course: a learner had
  asked two tutors to explain each rule when it comes up, and had to ask
  the third out loud (December 2026). Eli didn't want a second layer of
  notes that apply everywhere.
- Doubts (December 2026): with this method nothing feels like studying, so a
  learner can't tell that it's working. Eli was building longer sentences
  every day and still found it hard to believe that anything was going in.
  What settled it was his own sentence from the second day next to that
  evening's. So the prompt (`DOUBTS`) tells the tutor to answer that doubt
  with the learner's own work, to say that a slip is part of learning, and to
  treat a real gap (they can do it in a lesson but not at the café) as
  something to work on, not to reassure away. It's only for when they bring
  it up: a tutor that keeps telling you how well you're doing sounds like an
  app.
- Briefs are stance only (December 2026). A course's brief
  (`subjects/<code>/brief.md`) holds what the course is for, its angle
  and what's in and out, each with its reason: the opinions a strong
  model wouldn't hold on its own. The test for every line is whether
  Sonnet would do it anyway; if so, it goes. So no subject knowledge
  (Sonnet knows phonics and Latin roots better than we wrote them up),
  nothing about particular learners (that's for the conversation to find
  out, and later for memory), and no method: how to teach is said once,
  in the prompt, and a method line in a brief turns its default into a
  rule. The spelling brief had three such lines ("we show them a few
  words they know, and they find it", "let them find the exception"),
  and in December 2026 its tutor kept asking a learner questions after
  they said they were lost, until they asked it to stop. A replay of
  that session with the old brief, a stance-only one and none found the
  brief changed little (the stance one answered "which comes first?"
  where the others set another puzzle), so the briefs were cut: spelling
  from 990 words to 330, grammar from 745 to 430, math lightly, since
  it was already mostly stance and working. The Portuguese and Macedonian
  briefs followed (from 5,000 and 2,900 words to about 600 each): they
  were the old apps' lesson plans, lesson by lesson with word lists, and
  they pushed the tutor to cover ground. What rests on what is in the
  graph, and the plans are in the repo's history. The Portuguese brief also
  says where the course leads: a ten-minute conversation, half a page the
  learner writes, and a short story they read. Its map got 21 more concepts for
  that (`Telling a story`, and more under `Everyday life`), since Eli's pace
  left three weeks after the old map ended. Short conversations start early,
  because building a sentence the tutor asked for isn't the same as deciding
  what to say. To test a prompt or
  brief change, replay a real conversation: cut it at the turns that went wrong, build
  the tutor's request with each version (`subjectPrompt`, `reminder`),
  and read the replies side by side (`scripts/replay/`).
- Courses: everything Mundo teaches is a course (`worker/courses.ts`),
  either a language (`worker/languages.ts`) or a subject
  (`worker/subjects.ts`). Each has its own conversation, map and record,
  keyed by its code in the `lang` column everywhere. A learner can keep
  several in the menu at once (`users.active`, migration 0007); each is a
  drawer entry that opens `#/c/<code>`, with when they last wrote in it
  underneath (3 hours ago, yesterday; the kit Drawer's `note`), since
  learners keep several going at once and pick the one that has waited.
  A green check (`done`) marks a course finished today, by Done for
  today or the tutor's `{{end}}` (`studiedToday` in `src/lib/ago.ts`). Ten minutes of messages
  counted too at first, but a session marked done was the plainer sign. Settings > Courses lists the
  ones they're taking, each with its own page (open it, notes for its
  tutor, in the menu or not, start over). Starting over lives there on
  purpose: it's rare, close to a debugging tool.
  A course is either in the menu, because they're taking it, or in the
  Catalog (`Catalog.svelte`), a page with every other course and a line
  about each (`blurb`). One they've tried before is a catalog entry like
  the rest, listed first, with when they were last there and how far they
  got: the concepts they've used at least once, of all on their map
  (`progress` in `worker/record.ts`). A Hidden section in the menu was
  tried for an hour and dropped: Eli wants only what he's working on in
  the menu, and hidden was a third state to look after (December 2026).
  They take a course out from the menu itself (a long press, a right-click
  or the dots, in the kit's Drawer) or with the switch on its page. Only the learner adds a course to the menu: an address (`#/c/<code>`)
  never does, since Back from Settings used to put a course right back after
  a learner took it out (December 2026). `users.lang` is the one open last. A switch shows at once:
  the app keeps each conversation it has loaded and shows it while it
  refreshes, or the loading dots, and every chat request names its course
  (`?c=`), so it never waits for the switch to be saved. Every switch lands
  on the latest message. A course can have a short name for the title bar
  (Portuguese).
- Subjects: a learner who already half knows the answers (a native speaker
  learning grammar) needs a different tutor. The
  prompt is `subjectPrompt` in `worker/prompt.ts`: the same intent, but the
  move is to put a case in front of them that they can settle with what
  they know (their ear, their eye), ask them to notice, predict or explain,
  and give the concept its name only after they've found it. Each subject has
  a brief and a staged graph in `subjects/<code>/` (`brief.md`,
  `graph.json`): the stages with a teaching note on each concept, rendered
  into the prompt as the map.
  A subject can have a voice (English spelling has a Canadian one,
  en-CA-LiamNeural, on the same Azure key): native speakers often can't
  hear stress or a weakened vowel in their own heads, so the tutor plays
  the word, in a little context when the stress depends on its job ([[a
  record]], [[to record]]). Subjects have no word list, typing or book.
  The first lessons (December 2026) were hard and tiring:
  the tutor climbed to a harder concept after every right answer, because the
  prompt said "make it harder as it lands". Now it lets each concept settle
  with a few easy uses before the next, and suggests stopping after ten or
  fifteen minutes. Sonnet also wrote "the loud beat" (copying the tool's
  own wording) and gave letters things to do ("the e sits between"), so
  both prompts have a short HOW YOU WRITE, from the writing skill: people
  act, and a name once learned stays the name. `{{mark: ec[o]nomy}}`
  highlights letters in a word, mid-sentence.
  Don't show the answer: the language tutors' reminder always said so, and
  the subjects' didn't. In a young learner's second spelling lesson (December 2026) the
  tutor asked which letter goes in *preparation* while highlighting it,
  prep[a]ration, and its play buttons showed each word whole, so most of
  their answers were a letter read off the screen. Now the subject reminder
  says it too, `{{mark: hum[_]n}}` draws a highlighted underscore where a letter goes,
  and `[[?human]]` plays a word without showing it: the button says *the
  word*, or the tutor's own label (`[[?cabin | the place]]`), since a
  bare speaker looked lost. Several in a row are numbered on one line,
  `[[?cabin | 1]] [[?paper | 2]]`, drawn as boxed buttons 1) 2): labels
  like *first word* stacked down the screen read oddly. Marked letters are just green (blue is for
  controls), and a marked word is still a word: "the *w* in co[w]", since
  the tutor once wrote "the co[w] is part of the vowel", copying our own
  example. A split they didn't use stays as faded tiles.
  Why learn it: our first learners came to understand the system under what they
  already do (the grammar stage of a classical education), not to fix a
  spelling problem, so "How it all works" is the first choice in both
  English courses (renamed from words and sentences to spelling and
  grammar, the classical names; the codes `en-words` and `en-sentences`
  stay, since every table is keyed by them) and the tutor treats a particular problem as a way in.
  The briefs say why it pays off, for when a learner asks (one did: they
  learn words from reading).
- Widgets: everything the tutor can put in a message that the app draws as
  more than text has one entry in `src/lib/widgets.ts`, read by both sides:
  its marker and its instructions for the tutor. The worker builds the
  prompt's WIDGETS section (and the languages' BUTTONS FOR CHOICES) from
  it, and the app builds its parser from it. Each course lists the
  widgets it uses (`widgets` in `worker/languages.ts`,
  `worker/subjects.ts`); a subject's `writing` keeps only its own
  conventions. The pattern for every widget: the tutor writes a marker,
  the app draws it, whatever the learner does comes back as an ordinary
  message, only the latest reply's widget is live, and the app never
  grades (except in a drill). An answered widget goes from the tutor's
  message, since the learner's bubble draws it again with the answer in it:
  a learner called what stayed behind the husk of the widget (December
  2026). One they didn't use stays, because they often typed about it
  instead (`answers` in `src/lib/markdown.ts`). Taps go with a message
  sent from the box too: the tutor often asks for both ("Tap the adverbs,
  then tell me..."), and the box's arrow used to drop the taps. Graphs and number lines
  always stay, since they're there to read and tap later. A new widget is an entry there, a component, and its name in the
  courses that use it: this is how Mundo fits new kinds of content (a
  number line for math, a keyboard for music). The app's own messages
  (Done for today, a {{choose}} tap) match however they're punctuated
  (`same`): the tutor's own Done for today button once sent it without
  the full stop, and the session didn't end. A widget written in the
  voice's square brackets (`[[choose: a | b]]`) is read as the widget
  (`braced`): in a learner's first spelling lesson (December 2026) the
  choices came out as a word to hear, the tutor copied its own slip, and
  the lesson ended at a word they couldn't split.
- The app guide (`docs/app-guide.md`): what the learner sees and can do,
  written for the tutor, which reads it with the `app_guide` tool when
  they ask about the app (`worker/guide.ts`, the pwa kit's `guide` item,
  promoted from here; `worker/model.ts` runs tool calls mid-stream).
  Before it, the tutor told Eli to use the "... menu" after the button
  had become +, because the prompt still described the old one. A reply that used it is saved with a `<used tool="app_guide"/>`
  line the app hides, so next turn the tutor knows it read the guide and
  doesn't recheck. Keep the guide current: whenever you change what the
  learner sees, change the guide in the same commit.
- Sentences to tap (`src/lib/sentence.ts`, `src/components/Sentence.svelte`).
  Typing "old is an adjective" on a phone gets in the way of the thinking,
  so the tutor can write a tool on a line of its own and the app draws it
  as words to tap: `{{pick: adjectives | The old dog barked.}}` (tap the
  words), `{{bracket: subject, predicate | My sister broke it.}}` (tap the
  first and last word of a group, then pick its label), `{{split:
  syllables | rabbit robot}}` (tap the bar between two letters; the
  letters do nothing, so a tap that misses changes nothing; tapping the
  last letter of a syllable was tried and felt wrong to Eli), and `{{stress: rab|bit e|con|o|my}}` (words already
  split, tap the stressed syllable). Splitting and stress are two concepts,
  so the tutor asks about them separately at first; once both come easily,
  `{{split: syllables, stress | economic}}` asks for both in two steps. Only the latest reply's tool is live. Send posts the
  answer as a `{{show: ...}}` line (`*old*` picked, `[My sister](subject)`
  a group, `rab|bit` a split, `^` before the stressed syllable), plus anything typed
  in the box; the learner's bubble draws it again, and the tutor writes
  `{{show: ...}}` itself to show a correction. The app never grades: the
  tutor reads the answer like anything typed. In tests the tutor used them
  unprompted (*rabbit* against *robot* to split) and handled a wrong pick
  well (one word off, one missing, a test to run, the sentence again).
  Brackets don't nest yet.
  `{{label: how, when, where | He often shouts here.}}` has them tap a word
  and pick what it is.
  `{{blanks: I ___ this music. | It was an ___ concert.}}` (`Blanks.svelte`)
  puts a box in each gap, so a learner types only the missing words: in a
  spelling lesson (December 2026) the tutor wrote gaps as underscores and
  a learner had to type three sentences on a phone to give three words.
  It answers with the same marker and their words in stars, like the
  graphs, and the boxes have autocorrect off, since in a spelling lesson
  it would answer for them. The languages have it too, for drilling forms
  (a verb's endings), with Latin letters turned into Cyrillic for
  Macedonian, and the tutor judges when a sentence should be built whole
  instead, since building it is most of the practice there.
  Other pictures go in ``` blocks, which the app sets in a fixed-width font,
  and a run of three underscores is a blank (*the ___ dog*), not italics.
  English spelling (`en-words`, 46 concepts: syllables, stress, spelling
  patterns, the rules for endings, word parts, Latin and Greek roots,
  borrowed words) and English grammar (`en-sentences`, 67 concepts: from subject and verb to clauses,
  punctuation and writing) were written by Opus for a home-schooled learner's language arts
  (The Core's grammar stage), and the learners correct them by using
  them: nobody reviewed them first.
- English fluency (`en-fluent`, 122 concepts in eleven areas,
  `subjects/en-fluent/`, December 2026): for people who are fluent and grew up
  with another language, so that they can be as much themselves in English as
  they are at home. A learner like that took the spelling course and kept getting
  lost, because it asks the ear to settle questions (is the *a* in *cabin*
  the one in *cape*?) and theirs couldn't. The grammar course assumes the same
  ear. (They do have one: a learner rewrote a short message three times because
  they heard that it was off. It just isn't sure, so it can't be the last word.)
  It took four tries to find the goal. We thought of English built from its
  parts, like Portuguese, then of reading aloud, then of staying with a passage,
  and Eli found each one too narrow: they were skills, and the goal is above
  them. One question runs under all of it: why this way and not another, and
  what does it do to the person who hears it?
  It has its own prompt (`talk`, `talkPrompt` in `worker/prompt.ts`). On the
  subjects' prompt, a lesson felt to Eli like a tutor judged on how much it
  covers: four concepts in six minutes, eight of his ten answers only taps or
  edits, and exercises taken nearly word for word from our notes on the map. For
  someone fluent a conversation is the practice, so the tutor talks with them
  about something, and English comes up in it. We took out what pushed it on and
  didn't add an order to go slowly. Eli wants it on a long leash: the prompt says
  what we're after and what we've learned, and the tutor finds out what the goal
  means for this learner. The map is there for breadth, with no stages and no
  exercises in its notes, only what there is to notice.
  The tutor brings the material. The first lesson asked for sentences from a
  book, and the learner spent the start of it looking for one. We thought about
  letting it search Project Gutenberg and left that out: it can write a line or
  quote one it's sure of. It starts in English and offers any other language, and
  it isn't told anything about a particular learner: Eli knew what the first one
  needed and left it out, so they could say it in their own words.
  There's no recording. The learner listens, says it and judges, and a
  person who hears them read can tell them the rest: Eli wants Mundo for the
  fundamentals, not for fine adjustments of pronunciation. The voice is
  American (en-US-JennyNeural, chosen because it pauses at commas). We
  measured it before writing the notes: it goes up for a question and down
  at a full stop, but it runs through a long subject without a pause and
  goes up on every *tea or coffee?* and *isn't it?*. So the tutor writes the
  punctuation it wants on a button that hides the words
  (`[[?Would you like tea, or coffee. | choose one]]`). Opus wrote the map,
  and nobody has reviewed it.
- Hebrew reading and writing (`he-read`, 62 concepts in eight stages,
  `subjects/he-read/`, December 2026): for someone who speaks Hebrew
  fluently and is starting to read and write it. It's a subject, not a
  language: they know every word by ear, so their ear settles a reading,
  and the voice asks for a spelling without showing it. The map starts at
  the letters and nikud, since going over them again does no harm and
  someone who knows them can say so and go faster (Eli dropped a plan to
  test the learner first: finding out where they are is the tutor's job).
  It leads to roots and patterns, which speakers use without knowing it, and
  which let people read without vowels; then to choosing between letters
  that sound the same, often from the word's family (we hear כתב turn
  into לכתוב, so it's כ and not ק); then to proper Hebrew
  where many people's speech has drifted (אני אכתוב, not *ani yikhtov*;
  שלושה ילדים), which the tutor calls mistakes, kindly: Eli wants the
  course to teach correct Hebrew, however common the slip. The tutor talks in
  English, because explanations in Hebrew would be in the script they're
  learning. Handwriting is out, since a chat can't see it, and the brief
  says that speed comes from reading a little every day. Opus wrote the
  map, and nobody has reviewed it.
  The voice (he-IL-HilaNeural) guesses the vowels of a bare word: ספר alone
  comes out as סָפַר, and ספר after קרא as סֵפֶר (compared by the distance
  between recordings, not by ear). So the tutor writes nikud in the
  brackets, and `[[סֵפֶר | ספר]]` plays the first and shows the second.
  Right to left is in `src/lib/hebrew.ts`: a line with Hebrew and no Latin
  letters runs from the right, and so do its widgets (`dir="auto"` goes by
  the first letter, so in this course it's only in the box, since an English
  sentence here can start with a Hebrew word. Every other course uses it for
  each line that mixes the two, and in the box, so a learner and a tutor can
  write in Hebrew anywhere). Hebrew inside a line has a
  class but no `dir`, since a word with one bold letter is two runs, and
  the browser would put them in the wrong order. A letter and its nikud
  count as one letter in every widget. `{{letters: root letters | מכתב}}`
  has them tap letters inside a word; English spelling has it too, since
  its tutor kept asking which vowel is the schwa and a learner had to type
  "second and third a" (December 2026). The box has autocorrect off for
  this course, since it would spell for them. They type with their device's
  own Hebrew keyboard, or with Latin letters that turn into Hebrew
  (`translit` in `worker/subjects.ts`, the same code as Russian's).
  Letters that sound the same have different keys, since choosing between
  them is what the course teaches: the second is the first one's key twice
  (t ת, tt ט; k כ, kk ק; h ה, hh ח; a א, aa ע), Eli's idea, after a
  version with a key for each letter (w for ש, u for ט) felt jarring. sh
  is ש and tz is צ. Hebrew leaves most vowels out, so two letters can look
  like a pair (ס and ה meet in כניסה), and an apostrophe keeps them apart:
  s'h, t't. It goes once it has done that, except after ג, ז and צ, where
  it's part of the word (`apart` in the spec). o and u are ו, also where it sounds like v (ורד is ord), and v
  is ב, so those two are a choice as well. We counted the collisions
  in a list of common words: about 1 word in 60 needs an apostrophe,
  most often for ה before ח (h'hhdr, החדר), while kh for ח would have broken צריכה, and ch for ח with c for צ would
  have broken רוצה. A strip above the box shows the keys that are hard to
  guess (`strip` in the spec). The five letters with another shape at
  the end of a word get it by themselves, but only when typed this way: a
  learner's own keyboard has a key for each, and what they type there
  stays. It starts switched off in the box, since learners mostly write
  to this tutor in English, and it's always on in a blank.
- Math (`math`, 69 concepts in ten stages, `subjects/math/`): from
  fractions to algebra, functions and logarithms, for learners who know
  the four operations. Earlier math comes alongside learning to read, and
  a chat with the child doesn't suit it, so that's Math kids (below), with a parent. Geometry and trigonometry rest on other concepts
  and will be a course of their own. The brief's choices, from Eli: every
  rule is derived from a situation (two omelets for three people before
  \(\frac{2}{3}\), "how many halves fit in 3?" before dividing
  fractions); mental math runs through every stage instead of the long
  paper methods (splitting, rounding and fixing, estimating first, later
  squares and a few logarithms, as in Feynman's book); nothing is skipped,
  since a learner who knows something gets through it in a few answers;
  and most concepts arrive inside a problem about money, cooking or physics,
  with the bit of physics or economics a problem needs explained on the
  spot. For times tables past ten, the tutor teaches ways to work them out
  (`teen-products`, `teen-squares`, `square-neighbours`, which algebra
  picks up again in `expand-binomials`), and then recall is practised in
  short drills (below). Math is written in LaTeX between
  `\(` and `\)` (inline) or `\[` and `\]` (on its own line), never `$`,
  which is money; the `math` widget tells the tutor, and KaTeX draws it in
  both sides' bubbles (`lib/markdown.ts`, loaded only for a course with
  `math: true`). The learner's box for such a course is `MathBox.svelte`
  over `lib/mathedit.ts`, written from scratch: a ∑ button switches math
  on and off at the cursor, so text and math mix in one box; / makes the
  number, letter or bracketed group just typed the top of a fraction, ^
  starts a power, a space or → steps out, and sqrt, pi, sin and a few Greek names become symbols.
  On a computer a digit typed in text starts math, so 3/4 just works, except inside a
  word (B12) or right after a run they switched off; a minus before it
  comes along (-5), and deleting the digit goes back to text. ∑ starts
  anything else. / does too, since reaching for ∑ with the
  mouse breaks the typing: after a space or nothing it starts math, after a letter it stays a slash (and/or), and / then a
  space puts back a plain slash (`slash` in `mathedit.ts`). Hovering over
  ∑ says so, on a computer only. A space after a finished
  expression (a number, a letter, a bracket, a fraction) is a space in the
  text, there at once, and an operator typed after it goes on with the
  math, so both "I have 10 more" and "10 + 3" work (`leave` and `takes` in
  `mathedit.ts`). After an operator or in an open bracket a space does
  nothing, and a second one steps out of math. The space used to wait for
  the next word before it showed. The hidden field didn't have it either,
  so when a phone's keyboard turned two spaces into a full stop, it deleted
  a space that wasn't there, and "10" became "1." (December 2026). The fix
  was to keep in the field what they typed, rather than to know each
  keyboard's habits. Numbers that start math were tried once
  and dropped, since they covered only some cases, and came back when Eli
  missed them (December 2026). In a run a digit started, a comma or
  a full stop before the space is text too.
  Two hidden fields take the keyboard (a phone only opens one for a real
  field). In text, one holds the message's text, each run of math as one
  character, so autocorrect and suggestions work and whatever they change
  comes back into the message; in math, the other has autocorrect off and
  every change in it becomes typing or backspaces. The first version had
  no autocorrect at all, and Eli found text hard to write without it.
  Android opens a new field's keyboard on its letters, so moving between
  the two sent someone typing numbers back to them. On a phone the focus
  now stays where it is until they type a letter, so for a while either
  field can be in either mode (`sync` in `MathBox.svelte`). On a computer
  there are no buttons but ∑: a row of keys used to show over the box while
  math was on, and Eli had it taken out once phones got a keypad (below). On a computer the box moves and selects
  like any other: in text the hidden field does it, with the computer's own
  keys, and ours follows its selection (so the field mustn't wrap: at 2px
  wide, Home went back one letter); in math we do it (`move`, `sel` in
  `mathedit.ts`). Copying takes math along as `\(` `\)`. A draft or a message that failed to send
  comes back into the box from its LaTeX. A MathLive panel over the
  keyboard was tried first, and Eli found it clunky: he wanted the math in
  the box itself, and one line, not several.
- Math kids (`math-kids`, 38 concepts in six stages, `subjects/math-kids/`,
  December 2026): first math, from counting to the four operations, where
  Math starts. It's for a parent and a child together, which is a new kind
  of course (`pair` in `worker/subjects.ts`, `pairPrompt` in
  `worker/prompt.ts`). The child can't read yet, and Eli didn't want a
  small child alone with an app: studying is when a child has a parent's
  whole attention, and that's worth more to them than the math. So the
  tutor talks to the parent and gives one thing to do at a time, enough for
  a few minutes with the phone down, and the parent says what the child
  did. What the other tutors hide (the answer) is in the open here. What
  the tutor has to protect instead is the parent's attention, so the
  reminder after each message is about being read at a glance. The
  parent often has their hands full, so `{{choose}}` buttons may answer the
  tutor's question here, worded as what a parent would see (*Counted from
  1*, *Just knew*), which also tells them what to look for. The record is
  the child's: explaining a concept to the parent doesn't count as explained.
  The summaries and the reminder know that the one who writes isn't the one
  who learns. The map puts what numbers are made of before sums, and
  bundles of ten before the names of the teens, since a child can count to
  a hundred as a song and not know that 14 is a ten and four. One
  conversation is one child, so a family with two would need more. Opus wrote the map, and nobody has
  reviewed it.
- The math keypad (`Keypad.svelte`, December 2026): a phone puts letters,
  digits and symbols on different screens, and Eli found writing
  (x − a)(x + a) = x² + ax − ax − a² there terrible. The row of keys over the
  box had no x, no + and no digits. So on a phone ∑ now opens a keypad in the
  place of the keyboard, and that formula takes one
  tap a character. 1 2 3 are on top, as on a phone and in the drill. The
  square key steps back out, since most powers are squares. The letters are
  x, y and a, and one the tutor's problem uses takes the key of one it doesn't
  (`lib/letters.ts`). On a phone only ∑ starts math (`manual` in
  `mathedit.ts`). At first a digit did too, as on a computer, but without the
  keypad, and Eli ran into being in math with no way to write it. ∑ takes in
  what they typed instead: when the last word looks like a formula (7, x, x+,
  3/4), it becomes one (`absorb`). A word like *so* or *2nd* stays, and the
  capital a phone puts on the first letter of a sentence goes, so X is x. A tap on a
  formula in the box opens the keypad too, since they're about to change it. The keypad needs the phone's keyboard
  gone while the box keeps the focus, so a third hidden field, with
  `inputmode="none"`, takes it. A phone resizes the page when its keyboard
  comes or goes, and `lib/keyboard.svelte.ts` waits for that to swap the two in
  the same frame. The keypad is as tall as their keyboard was, so the chat
  hardly moves. Back on Android puts it away, through `CloseWatcher`. ↵ ends the
  formula and starts another line, since people work a problem out one line under
  another. It wasn't there at first, and the phone's keyboard didn't have return
  either while they were in math: the hidden field for math was a one-line input,
  where Android puts a key for the next field, so all three are textareas now.
  ↵ took the place of an arrow that stepped out of a fraction, since Eli never
  used it: a tap in the box after the fraction does that. π went too, and a key
  for any power became a long press on the square, which made room for < and >.
  We looked at Desmos's phone keypad again, which has < > ≤ ≥ and more next to
  the digits and a second page of letters, ten keys across. Eli found that too
  narrow (December 2026). ⌫ and ↵ are in the bottom right corner, where the
  phone's keyboard has them, since he kept reaching for them there. abc used to
  bring the phone's keyboard back and stay in math, which felt odd without the
  math keys, so now it goes back to words, like ∑. A letter that isn't on the
  keypad is typed there, and ∑ takes it into the formula before it.
  A space key took the comma's place next to abc (January 2027), and holding the
  period gives a comma, which learners had typed in a formula twice. Eli couldn't
  write 1 1/3: a/b put the 1 on top. We thought of a long press on a/b for a
  fraction beside the number, and he didn't want both. The space is a key you can
  see, it's how you'd write it, and it's also the way out of a fraction, a power or
  a root. On the keypad it never leaves math, as a space typed on a computer does
  (`space` in `mathedit.ts`).
- Words to change: `{{edit}}` and `{{/edit}}` put a sentence in the same card
  as a math problem (below), with an Edit button that copies it into the box.
  Two learners had typed whole sentences again, ten times between them, just
  to move a word: a question, two clauses the other way around, *loudly* in
  every place it can go (December 2026). The first answer was a widget for
  moving words, with a comma button of its own. It was gone the next day: it couldn't
  turn *The dog barked* into *Did the dog bark?*, and Eli saw a bottomless pit
  of widgets, each for one exercise. Learners answer by pointing (words,
  letters, labels, spots on a graph) or by writing (the box, blanks, a sentence
  to edit), and moving words is writing with most of the words already there.
  So before a new widget, see whether pointing or writing already does it, and
  whether the need came up in several lessons. The tutor can't build one on the
  fly either: a picture is only looked at, but anything they touch has to be
  designed and tried. On a computer > at the start of a line copies the
  latest card, as > quotes in markdown; while typing math it's a >. Every
  course has it. A sentence they build, or say again after a mistake, stays
  typed.
- Reminders: `{{remind: tag test | ...}}` in the middle of a sentence shows
  the name of a concept, and a tap opens a small card next to it with the tutor's
  reminder. In grammar the tutor kept saying "your tag test" and "try your two
  tests", days after they came up, and Eli couldn't tell which ones it meant
  (December 2026). Explaining the concept again in the message would do the
  remembering for them; this way they try first and look only if they need to.
  The tutor writes the reminder there and then, so it can use an example the
  learner has seen, and we don't keep definitions. "Your rule" came from our
  own prompt, which says that what they work out is theirs, so HOW YOU WRITE
  now says to call a concept by its name. Every course has it but Math kids.
- A problem in a card: `{{problem}}` and `{{/problem}}`, each on a line
  of its own, put the whole problem between them (the situation and the
  question) in a bordered card, so it stands out from the explanation and
  praise around it, which is where a question used to get lost. It's two
  lines rather than one marker because a problem's math has braces the
  one-line markers can't hold (`place: 'around'` in the registry). There's
  nothing to tap: they answer in the box as usual. While the reply
  streams, the card fills as it comes. A contributor wrote it (PR #6), and
  it's on for math.
- The drill (`src/lib/drill.ts`, `Drill.svelte`, December 2026): recall
  needs practice against the clock, and a reply from a model takes too long
  to time anything by. Eli's design keeps it in the lesson: the tutor
  brings it up when it fits, writes `{{drill: 17 × 14 | 13 × 18}}`, the app
  draws a button, and the results go back into the chat with the seconds
  for each, so the tutor sees them like any answer and goes on from there.
  It's the one place where the app grades, since they need to know at once,
  and it works out the answers itself, since a model can get one wrong.
  Each question is timed up to its last digit, which also sends it. The
  learner sees no clock. A question during which they left the app isn't
  timed. A miss shows the answer and comes back once at the end. It
  began with products and now asks adding, subtracting, dividing, squares
  and cubes too: a learner who knew the rules of algebra was slow at
  24 − 9 (December 2026). Answers are whole numbers, zero or more, since
  the keys are digits and the last one sends the answer.
  Any other question comes with its answer, and they tap it among a few:
  `{{drill: ___ café? (querer, asking a friend) = queres / quero / quer}}`.
  It began with a learner of Portuguese who understood how the verbs work
  and still had to go through the forms to find one (December 2026).
  Eli wanted a general tool, a question and the choices, and the tutor to
  decide what to use it for: verb forms now, genders or words later.
  The tutor writes the wrong answers after the right one, other forms of the
  same verb. Without them every question offers the answers of the whole
  drill, on keys that don't move, which suits one verb's forms or a few
  words; with several verbs it would give the answer away. The gap is
  usually a whole word: the first version had them tap endings
  (`com__ = e`), and its examples led the tutor to ask nothing else, but
  Eli wanted to see the word. We sort the choices, so the right one isn't always
  first. The app marks a tap by the answer the tutor wrote, so a mistake
  there marks a right answer wrong: sums are the only answers we can work out. An
  answer they type would be a truer test of recall, but learners type a lot
  in the lessons already, and a tap leaves the time to measure the learner
  and not their typing. Typed answers can come later if they're missed.
  Portuguese and Math have the drill so far (`widgets`).
- The facts (`worker/facts.ts`, migration 0010): what a learner knows by
  heart and how well it has held. Single facts are too many and too small
  for the map (Eli), so they have a list of their own, run like the
  record: the code counts and the tutor judges. The app writes down every
  drill answer with its time, but only the first try, since a miss that
  comes back at the end has just shown its answer. The tutor adds what it
  sees in lessons (`log_facts`), so a fact that slips there goes back
  into drills. 14 × 17 and 17 × 14 are one fact, and 24 ÷ 8 is a different
  one from 3 × 8, since a learner can know one and not the other. A question
  they tapped is kept whole, with its answer, and the tutor sees for itself
  that the same form keeps slipping in different sentences. There's no end
  of sentences, so it reads the latest hundred. The prompt's KNOWING FACTS BY HEART
  is written as intent, with reasons: it asks the tutor to explain drills
  the first time, and when a learner pushes back, to say lightly why
  they're worth it, offer less, and leave it if they'd still rather not.
  In the first two learners' drills (December 2026), one loved it. The
  other got all eight right, but two took six and eleven seconds when the
  rest took one and a half, and the tutor cheered the score and moved on;
  ten minutes later the learner had to say that it was hard. So the
  prompt asks the tutor to read the times as effort, and, while drills are
  new, to ask how it felt before anything else.
- Popups (`Popup.svelte`): a widget that needs more room than a message has
  puts a button in the message and opens over the lesson, filling the
  screen on a phone. What's inside has to fit without scrolling, on a
  small phone and on its side too, unless it's only there to read, like
  the table of keys. The drill was the first.
- Pictures of numbers for math (`src/lib/plot.ts`, `NumberLine.svelte`,
  `Graph.svelte`): `{{numberline: 0..2 by 1/4 | 1/2; A: 5/4}}` draws a
  number line with a tick every quarter and its points, and `{{graph:
  -5..5 | y = 2x + 1; P: (1, 3)}}` a grid with curves and points (`x
  0..10, y 0..100 by 10` for different axes, `x = 3` for an upright
  line). A point shows its value and a curve its equation, unless the
  tutor gives it a name to ask what it is. The number line labels only
  whole numbers and its ends, so a learner finds 3/4 by counting
  quarters. Fractions are exact (`Q`), so 0..2 by 1/4 lands on 3/4 and
  not 0.7500001, and they're drawn stacked. Graphs are read by hover and
  tap, since a phone has no hover: on a computer, pointing at a spot
  shows its value (a point, a spot on a curve, or where grid lines
  cross); on a phone, a tap shows it, and a finger sliding sideways runs
  along the curve (`touch-action: pan-y`, so the chat still scrolls). A
  tap also drops the spot into the box as a chip
  (`lib/picked.svelte.ts`), on any graph in the conversation: a bare
  send is an answer, and anything typed with it is a question ("why is
  it flat here?"). The app never has to know which, and a small screen
  needs no extra buttons. The message is the marker without its task,
  the learner's spots in stars, then their words (`{{graph: -2..4 | y =
  x^2 - 2x; *(1, -1)*}}` and "why is it flat here?"), and their bubble
  draws it again. A task in front (`Plot (2, -1)`) makes the latest one
  a place to put points, and then the points they place show no
  coordinates, since reading them off is the task; when the tutor names
  a point or a curve (A, f), its value stays hidden, and a number line
  shows a tick's value only where it's labelled. Spots on a curve snap
  to a grid line when they're close, and round to a tenth of a step
  otherwise. A pinned graph, kept on screen as the conversation moves
  on, may come later: a graph lasts longer than other widgets. Curves
  are plain expressions (2x + 1, x^2 - 3, (x+1)(x-2), 1/x, sqrt(x), 2^x,
  3sin(x)), which a small parser turns into functions; the app never
  runs the tutor's text as code. Both are in the widget registry (`plot:
  true`, which tells the app's parser to draw the learner's answer again) and the math course's `widgets`. A contributor wrote the
  pictures (PR #1); the hover, the tap and the chips came after, in
  December 2026.
- Tables: the app draws an ordinary markdown table (`table` in
  `src/lib/markdown.ts`). It isn't a widget with a marker, because the tutors
  already write tables that way without being told, and a spelling lesson
  showed one as rows of bars and dashes (December 2026). Rows stay on one
  line, and a wide table scrolls sideways on its own, fading at the edge
  where there's more: squeezed into a phone, its cells were hard to compare. The language tutors are still asked not to list forms
  in tables, since that's many new things at once.
- Pictures the tutor draws itself (`src/lib/picture.ts`, December 2026):
  in a math lesson the tutor wanted to show 17 × 14 as a floor cut into
  four pieces, and could draw only number lines and graphs. It typed a
  table, which the app didn't draw then, and bent a graph into a rectangle.
  Eli turned down a widget for rectangles, since we can't predict what a
  tutor will need to draw, so it writes plain `<svg>` in its message. The
  default style is in `picture-style.ts`: classes for what you're talking
  about, what you compare it with, and guides, and colors for light and
  dark. The app puts it in every picture, and the tutor's instructions
  include the same text, so it knows what each class does. The style is a
  default: anything the tutor sets on a shape wins. In SVG a stylesheet
  beats an attribute like `fill="red"`, so the app moves those attributes
  into `style`. Each picture is drawn as an image, where the browser runs
  no scripts and loads nothing from outside. An image can't see the page's
  colors, so there are two, one for each theme. The number line and the
  graph stay for when the values matter: the app works those out, and a
  learner can tap them. A picture is only for looking at: a learner tapped
  an empty box with a ? in it to type an answer (December 2026), and
  rather than put boxes in pictures, which would turn a drawing into a
  small app, the tutor doesn't draw anything that looks like a control. It
  asks under the picture, in the box or with blanks, which Math has for
  this. Every course has pictures: Math had
  them first, and Eli was curious what the other tutors would do with
  them.
- Languages: `worker/languages.ts` has everything that differs between
  them: the map, the learner line, the examples in the tutor's prompt,
  the voice, and Latin to Cyrillic typing. Each language's own material is
  in `languages/<code>/`: its brief (`brief.md`, stance only) and its
  graph (`concepts.ts`), which together are the map in the prompt. The
  brief is imported as text (wrangler `rules`), and editing either one
  changes the tutor at the next deploy. The graphs for Portuguese and
  Macedonian came from the course apps that Mundo replaced (December
  2026); Russian was written for Mundo. The notes comparing them with
  other languages (`cross-language.ts`) are there too, but the tutor
  doesn't get them: it knows the languages, and finds out in the
  conversation which ones the learner knows. Bulgarian isn't in yet: it
  has a graph but no brief. `docs/course-writing-principles.md` and
  `docs/concept-graph-design.md` came from the same apps' kit: how those
  courses were written, and how their graphs were designed.
- Macedonian is typed in Latin letters that turn into Cyrillic as you go
  (`src/lib/translit.ts`, ported from the course kit's `check.ts`, with
  the course's spec: gj for ѓ, kj for ќ, dzh for џ). In a chat the learner
  writes English too, so the абв button under the box turns it off, per
  language, on that device. It changes only what they type from then on
  (`Typed`): it used to run over the whole box, so switching it back on
  turned the English already there into Cyrillic. On a computer / at the
  start of a word switches it, the way it starts math in Math, and / then
  a space is a plain slash. Each course keeps its own unsent message
  (`mundo.draft.<code>` in localStorage). The tutor tells them about the button the
  first time they type Macedonian, and reads Latin letters as the Cyrillic
  they stand for.
- Russian (`ru`, December 2026) is the first language written for Mundo
  rather than carried over from a course app, and the first one Eli can
  judge as a native speaker, for two English speakers starting from
  nothing. Its brief is stance only, like the subjects': Russian as people
  speak it today (Привет, Можно кофе?, in the standard words, said as
  written: сейчас, not щас), and the sound of each word, since stress is
  unwritten and moves and changes the vowels (the tutor marks it,
  молоко́, until a word is known, and the voice hears the word without
  the mark, in `worker/speech.ts`), the letters explained one or two at a
  time as they turn up in words (name, sound, key) and practised by typing,
  sentences from the first session (no am or is, no articles, questions
  by voice alone), gender before the cases, the cases one ending at a
  time from sentences the learner wants, the past early since it's one
  ending for every verb, then aspect, then motion. The tutor asks the
  learner's gender the first time a form needs it (я был, я была), and
  doesn't guess from a name.  Russian typing
  is phonetic, the way English speakers spell Russian: zh, kh, c for ц,
  ch, sh, shch, ya, yu, yo, ' for ь and '' for ъ. Some of it depends on
  the letter before (a pattern's context in `src/lib/translit.ts`): y is
  ы after a consonant (my) and й after a vowel (moy), ye after a
  consonant is ые (novye) and elsewhere е (yest'), and an e that starts a
  word is э (eto), so yest' and eto both come out right. ts is т and с,
  since тс is common (нравится is nravitsya), so ц is c. A run of letters
  now waits while it could still grow into a longer pattern before trying
  any pattern, which also fixed Macedonian dzh, which used to come out as
  ѕ and х when typed a letter at a time. A ? next to the
  button opens a table of every letter and its keys (`Keys.svelte`), made
  from the spec itself, with the rules a table can't show under it (`notes`
  in the spec). Settings shows the same one.
  After Eli's first lesson (December 2026) two things changed. The brief
  had said the letters come along by themselves, and the tutor gave him я
  with only "type ya", so now no letter a learner couldn't guess goes by
  without a line. And the tutor told him a question's voice rises, which
  he couldn't hear: Azure's Svetlana lifts only a little at the end. We
  tried drawing a stronger rise with a pitch contour and dropped it, since
  the plain voice sounded fine to him, so the tutor now describes what's
  in the clip and says it's subtle.
- The topic lives in the conversation, not in Settings: at the start the
  tutor asks what the learner wants to talk about (the café, the grocery
  store, reading signs, or a story) and offers it again whenever they ask,
  or when it notices they might be ready for something new. The +
  menu at the bottom left, under the input box, has Change topic, so a
  new learner can see that switching is possible, and Done for today
  (Sessions below). Change topic opens a popup with the topics
  (or something else, typed) that sends "Let's switch topic: Reading
  signs.".
- `{{choose: a | b}}` as the last line of a reply shows buttons under it
  (only on the latest reply); a tap sends the option as the learner's
  message.
- Reading together: `books/contos.json` is Contos para a Infância (Guerra
  Junqueiro, 1877, Project Gutenberg 16429), 43 stories in passages of a
  few sentences. The tutor writes `{{read story-id}}`, `{{read story-id
  5}}` or `{{next}}`, and the worker swaps the marker for a `<passage>`
  block as the reply streams (`worker/books.ts`), so the text is never
  misquoted, and moves the learner's bookmark (table `reading`). The app
  shows the block as a card (`src/components/Passage.svelte`): tap a
  sentence to hear it, open the English (written by Haiku the first
  time anyone asks for a passage, then kept in `translations` for
  everyone). After the
  learner's message the tutor gets `<reading>` with the passage `{{next}}`
  would show.
- The book's spelling is modernized (`scripts/book/`): fixed rules, then
  respellings checked against the hunspell pt_PT dictionary, then a hand
  map, `words.tsv`, for what the dictionary gets wrong, including old
  words that are also modern words (*ultimo*, a verb, for *último*). The
  words and grammar stay 1877, and the prompt tells the tutor to say so
  when an old form comes up. Only public-domain texts: an old Portuguese
  original, or a translation whose translator died more than 70 years
  ago.
- One conversation per learner and language, compressed the way Slow
  Reader's companion timeline is (`worker/timeline.ts`): recent messages
  whole (about 100,000 characters, roughly a week), older stretches
  summarized by Haiku in tiers of five. The summaries tell the story of
  the conversation, tangents and questions included, not a ledger of what
  was learned: Eli learns by asking why, and the tutor should be able to
  say "remember when you asked...". The record of what the learner knows
  is below, since every roll-up wears a ledger down.
  Every new summary moves the start of the whole messages, so they're all
  written to the prompt cache again (about $0.11 at full size). The cache
  lasts an hour, so the 15-minute cron compresses a conversation once it
  has been quiet that long (`compressIdle`), when the next message would
  rewrite everything anyway. After a reply Mundo compresses only past
  160,000 characters, for a session that never pauses. Each summary is a
  block of its own in the request, so the older ones still come from the
  cache when one is added. Every reply logs a `usage` line to Workers
  Logs: `in`, how much of it was `cached` and `written`, `out` and `cost`.
- A message sent twice: a learner's phone lost the connection after *Done for
  today*, and the same message was posted again half a minute later, too
  quickly after another tap to be the learner's own, so they got two goodbyes
  (December 2026). Now the app sends the number of the last message it had
  (`after`), and when the server already has the same words since then, from
  the last ten minutes, it answers 409 and the app fetches the reply that was
  saved. The same answer given twice in a row still goes through.
- The map and the record (`worker/record.ts`, migration 0009). The tutor
  gets the whole graph of its course, with what each concept rests on, and
  the whole record of the learner: what they've met, when, and how it
  went. It runs both with tools: `log_ideas` writes an entry
  (a concept, whether they met it, had it explained, used it or missed it,
  and a note), `change_map` changes this learner's copy of the map
  (`map_changes`, kept on top of the course's graph, so improving the
  graph still reaches everyone), and `idea_history` reads everything
  logged for one concept. The code counts, since models count badly ("used 14
  times on 3 days, never explained, last yesterday"), and stops there: it
  doesn't say what's due, what's shaky or what comes next.
  Until December 2026 it did all that behind the scenes. A judge read
  every message, a model of memory worked out how well they held each
  concept, and the tutor got the conclusions. In one Portuguese lesson those
  said *-ar* verbs were going well (14 right, 2 wrong), on the day the
  learner told the tutor they had no grasp of how verbs change. They'd
  used *falo* and *falas* for days, and nobody had shown them *falar* or
  said there was a system. The judge could only see right and wrong. The
  tutor knows what it has explained, so it keeps the record, and that's
  why "explained" and "used" are separate. The graph had the same hole:
  no concept in it said that a verb has a name and an ending, and it put the
  infinitive after the *-ar* forms (`verb-families` fixed both, in
  Portuguese and Russian).
  Examples first, then the concept, then new examples (Eli, December 2026).
  We put both on a map, the examples and the concepts behind them, and link
  them. That lesson was missing the concept, not the
  order: the learner had plenty of examples and nobody said what they had
  in common. So a node that sums up others rests on them
  (`verb-families`), and some concepts have a note: the examples to meet
  first, then the concept, then a case they haven't seen. The subjects had
  such notes from the start; the languages' are the `note` in
  `concepts.ts`, only where the tutor wouldn't think of it, since the map
  is in every prompt. Reading the maps this way turned up the same hole
  in every course: the Russian map had three cases and
  nothing about what a case is (`case-endings`), and the math one never
  said that every operation has one that undoes it (`undoing`). What we've
  learned about building courses is in `docs/building-a-course.md`: read
  it before you start one or change a map, and add to it. When a learner asks how
  something works, they've had enough examples, and what can't be worked
  out (why *você* can sound cold) is just told.
  Why keep a graph, if the tutor runs it: writing a curriculum and
  teaching are different jobs. We can spend hours on a graph and test it,
  and the tutor has seconds per reply, so the graph is where we steer.
  What counts as a concept differs from course to course, and the
  graph shows it by example, so the prompt doesn't define it. Words
  aren't on the map: the tutor knows them and picks them from the topic.
  The record costs little to read: everything up to yesterday goes in the
  cached part of the prompt, and only today's entries go after the
  learner's message. The tutor logs after its reply, so nobody waits, and
  a reply that fails logs nothing (`Notebook`). Every morning
  `checkRecords` emails Eli if a conversation with fifteen messages or
  more left nothing in the record. `GET /api/record` returns it as the
  tutor reads it. The entries before 26 December 2026 came from Sonnet
  reading the old conversations a day at a time
  (`scripts/replay/record.mts`); Haiku's were thin, and missed the verbs.
  The judge's old `evidence` rows are still in the database.
- What a course is made of is a concept, in the app, in what the tutors read and
  in the docs (Eli, December 2026). It used to be called an idea, and the code
  and the database still do (`idea`, `log_ideas`).
- The progress page (`Progress.svelte`, `/progress`, December 2026): Eli
  finished a math lesson wanting to see how far he'd got, a check mark or a
  picture, and asking the tutor got him a paragraph. The bars at the top right
  open it: a circle for every concept on the learner's map, by stage, full once
  they've used it on two days or more and half full after one (`stages` in
  `worker/record.ts`). It counts what the tutor logged and judges nothing,
  like the record. An empty circle can also be something they know that
  hasn't come up. A concept the tutor logged under an id
  of its own isn't on it, unless it's on the map (`change_map`). The
  percentage at the top is how much of the circles is filled in. In the
  languages a sound (`sound` on the concept) counts on the days it came up, not
  only when it's used: the tutor sees what they type, so it seldom logs a sound
  as used, and Portuguese, with 21 of them on its map, could hardly have reached
  100%. The
  languages' stages are named at the end of their `concepts.ts`. Two days of
  use isn't retention, as Eli pointed out, so there's a second, smaller
  percentage for what has lasted: a circle turns green once they've used the
  concept correctly a month or more after the first time, and stops being green
  if they miss it after that (`kept` in `worker/record.ts`). The big number is
  roughly short-term memory and the small one long-term, and the ? next to them
  says so first and explains the counting after (`Measure.svelte`). A month is a
  convention, near the 21 days after which Anki calls a card mature. We measure
  from the first use, not a gap without any, because the common concepts come up
  nearly every day. The small number stays at zero for the first month, which is
  a bit discouraging but honest. Neither number reaches the tutor: it goes by the
  record itself, and judges what's slipping. Under it Math
  has the times tables up to 20 (`table` in `worker/facts.ts`), each square
  colored by how quickly the answer came the last time.
- Sessions: a pause of 30 minutes draws a dated separator, and the tutor
  gets `<session minutes=...>` after the latest message. For that count a
  session lasts until it's closed (Done for today or `{{end}}`) or until
  a pause of four hours, and a pause of fifteen minutes or more inside it
  is a break: it doesn't count toward the minutes, and the line lists it
  (`breaks="35 min, 105 min"`), so the tutor picks the thread back up
  rather than starting fresh. A learner came back to Portuguese twice in
  an afternoon (December 2026), and each return used to start the count
  again, so the nudge to stop never came. Done for today
  (the + menu) sends "Done for today."; the tutor closes in two or three
  lines, what they worked out and what comes next, and the app draws End
  of session under it. They often just say they're stopping, or agree
  when the tutor suggests it, without tapping Done (a math session ended
  on "This was fun" in December 2026, and never counted as finished), so
  the tutor closes those itself, with `{{end}}` as the last line (the
  `end` widget, which draws nothing). After that, or after any pause of 30 minutes, a
  Start the next session button sits above the box and sends "Let's start
  the next session.", which the tutor opens with a warm-up. Both texts are
  DONE and NEXT in `worker/prompt.ts` and `src/components/Chat.svelte`. Somewhere past
  twenty minutes, at a natural stopping point, it says once, lightly, that
  this would be a good place to stop for today. The lessons are fun enough
  that people binge, and more sticks when practice is spread
  out. It never makes a farewell speech: an earlier version said goodbye
  so firmly that coming back the same day felt like knocking again after
  leaving someone's house. A one-time "half an hour in" note in the app was
  tried and dropped: the tutor's nudge is enough.
- The daily reminder: a push notification at the learner's time
  (Settings > Daily reminder, default 18:30 in their time zone, taken from the
  app's requests), only on days they haven't written to the tutor yet, in
  any course. One a day however many courses they keep: it's about the
  course in their menu they wrote in last, and a tap opens that course, also when the app
  is already open (the service worker tells the page where to go). A
  cron every 15 minutes (`worker/reminders.ts` sendDue) has Haiku pick a
  word or phrase from the recent conversation, a notch easier than the
  newest or hardest thing, so it's recognized at a glance. The line is
  English with the Portuguese dropped in, until the conversation shows
  the learner reading whole sentences: a full Portuguese sentence on a
  lock screen looked scary to Eli even when he knew every word. The banner and
  Settings share this device's push state (`src/lib/reminder.svelte.ts`),
  read again whenever the app comes to the front. Push follows
  the pwa kit's push/ (`shared/lib/push.ts`, `shared/ui/PushBanner.svelte`,
  `public/push-sw.js`, `worker/web-push.ts`), with a user column in
  `push_subs`. Secrets `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`,
  `VAPID_SUBJECT`: never regenerate them, or every subscription stops.
- The asks, one at a time, after the learner's third message: the kit's
  InstallBanner in a phone's browser, then PushBanner for the reminder.
  A computer gets only the reminder, in the tab, since web apps live in a
  tab there. Closing either never brings it back in that browser, and a
  toast says where to find it (the browser's menu, Settings): on a
  computer the install card kept coming back every session (December
  2026).
- The word list (the second icon at the top right, in the languages): every `[[...]]` the tutor wrote,
  in the order it first came up, by day, with English that Haiku writes in
  batches from the message each came from (`worker/words.ts`, table
  `words`, filled after each reply and when the list opens).
- The tutor meets the learner's mood (a little excitement when they're
  excited, warmth when they struggle). Eli wants this as the smallest
  nudge: too much reads as fake.
- `[[words]]` in a reply become buttons (`src/lib/markdown.ts`). A tap
  fetches `/api/say` (`worker/speech.ts`), which calls Azure directly with
  each course's voice (pt-PT-RaquelNeural, mk-MK-MarijaNeural,
  ru-RU-SvetlanaNeural) and the
  course apps' settings (a little slower, 300 ms of silence first so a
  phone doesn't clip the start). One key, `AZURE_SPEECH_KEY`, works for
  every voice in its region (eastus). It used to go through the Portuguese
  app's `SpeechApi` over a service binding, but the Macedonian app predates
  SpeechApi and old courses aren't redeployed for Mundo, so now no course
  app has to be running.
  The voices learned from whole sentences, and some words come out wrong on
  their own: the Portuguese one drops the s of *sumo* and the start of
  *hoje* and *queijo* (December 2026). So in Portuguese and English we ask
  Azure for a phrase that ends with the word, *A palavra é... sumo.*, and
  cut the phrase off at the gap the dots leave (`lastWord` in
  `worker/speech.ts`). Azure's own pause (`<break>`, or its silence
  settings) makes the voice start afresh and drop the s again. If there's
  no gap to find, the word plays alone as before. Azure's speech
  recognition understood the Macedonian, Russian and Hebrew words we tried
  alone, so those stay as they were.
- Models run on each learner's own OpenRouter key (connect or paste in
  Settings), like Slow Reader. The tutor is Sonnet: the prompt is written
  for it, and the model choice in Settings was dropped. It's Sonnet 5.6 at
  its default effort, medium (5.5's default was high). Haiku does the
  cheap background work (summaries, the word list, reminders).
- `POST /api/prompt` returns the request the tutor would get, without
  sending it.
- A blank screen on a learner's phone is invisible from here, so the
  kit's boot guard (shell `index.html`, a plain script ahead of the
  bundle) sends every error to `/api/client-log`, the kit's remote-log
  sink, as `[boot]` lines in Workers Logs (`client-log`), and if the app
  hasn't drawn anything after ten seconds it shows a link to the kit's
  reset page. Written here in December 2026, after the installed app went
  blank for Eli after a deploy, and promoted to the kit.
- `GET /api/translate?story=&n=` returns the English for a passage.

## Roadmap

- Courses as data, so one can be added or changed without a deploy. The
  catalog should hold a hundred one day. For now they stay in the source,
  since most course changes come with code (a new widget, a typing spec),
  and a deploy takes a minute. Move them once new courses stop needing
  code, or once someone who can't deploy wants to write one. Search and
  grouping in the catalog come with the numbers.
- More subjects, the ones that can be worked out from a few principles:
  physics (mechanics first: predict, get it wrong, fix the model),
  chemistry (from an element's place in the periodic table you can predict
  how it behaves), physical geography (from latitude, winds, rain shadows
  and rivers you can work out most of a map), the fundamentals of history (causes, with dates and names hanging
  off them), music theory (the major scale from its step pattern, then
  keys and chords), botany by plant families, and logic and rhetoric. Facts
  that have to be remembered (capitals, anatomy) don't fit the method.
- Math as a hub for the subjects that use it. Physics and economics
  (personal finance, macro) give a reason to learn math, and a learner can
  meet a physics problem that needs math they don't have yet. It works the
  other way too: the best problem for a math concept may need physics or
  economics they haven't met. Each course keeps its own graph, with
  links between graphs in both directions (speed in physics requires
  rate in math; a math concept taught through a rocket can point to the
  physics it borrows), and with one tutor and one memory across courses
  (below), a detour into another course's concept becomes natural. Whether
  they stay separate courses at all is open. For now the math tutor
  explains the bit of physics or economics a problem needs.
- Geometry and trigonometry, as a course of their own.
- Drills in the other courses, once Portuguese has shown how tapping
  works: Macedonian and Russian forms, vocabulary, Hebrew letters on sight.
  Adding `drill` to a course's `widgets` is most of it. Typed answers too,
  if tapping turns out too easy.
- Math: a photo of working on paper, read by the tutor; the fraction bar as
  a widget, if fractions need a picture to tap; jumps on the number line
  (3 + 4 as two hops) and lines a learner draws on the graph; the tutor
  choosing which keys the keypad shows for a problem; more than one page of
  keys on the keypad, without narrower keys; roots other than the square root,
  as a long press on √.
- The tutor acting in the app, not only describing it: starting the next
  session, changing a setting, adding a course, as tools like
  `app_guide`, each confirmed by the learner.
- More sentence tools: brackets inside brackets for clauses, and sentence
  diagrams drawn from the brackets.
- Threads: several conversations for one learner and language, each on
  its own topic (the café in one, a story in another), for variety. They
  share the learner's level and memory, so a word learned in one thread
  can come back in another; each keeps its own history and summaries.
- More books, and a page to read a whole story with the bookmark marked.
- Taking a photo of a sign and asking about it.
- Speaking practice. Listening to the phrases gives Eli the feel of the
  sound, but saying them alone isn't speaking to someone. Two levels: a
  scripted one, where the tutor asks for a sentence, the learner records it,
  and Azure's pronunciation assessment (the same key as the voices) scores
  each word and sound against the sentence they meant; and an unscripted
  one, a conversation with a model that hears audio itself, not a
  transcript, and can say which sound was off. Azure also scores pauses and
  intonation, but only for American English (checked December 2026).
- What the tutor makes of the record. Read it against the conversations
  after a few weeks of lessons: does the tutor log what matters, does it
  change the maps, and do the changes it makes for one learner belong in
  the course's graph? As models get better they may need less of the
  graph (the bitter lesson). Keep the record either way: it tells us
  whether the method works.
- One tutor, one memory, through Pyramid. Today each course is its own
  conversation and its tutor knows nothing of the others: in December
  2026 the Portuguese tutor didn't know Eli was learning Macedonian when he
  linked *sou* to Macedonian *турист сум*, Hebrew נסעתי and English "Am
  not!", the best moment of that week, and it answered in a line. The
  direction (Eli, December 2026): the tutors become one tutor across
  courses, with one memory of the learner, kept in Pyramid. That also
  settles memory past compression: summaries in tiers keep the
  conversation's story, and Pyramid recalls any detail on demand (goals,
  old tangents, what they found in another course), so Mundo doesn't need
  a recall system of its own, and nobody puts things into the prompt by
  hand. Nothing is compressed yet (Eli's conversation is about 27,000 of
  the 100,000 characters kept whole).
- A layer of concepts above the languages (the polyglot graph). Each course
  names its grammar in its own ids, so Portuguese and Macedonian share
  only two (pronoun-drop, pronoun-subject) though they share dozens of
  concepts: the verb says who, gender, clitics, "the" as a word or an ending.
  Opus writes a language-neutral layer of concepts from the briefs, each
  course's concepts point up to it, and a concept they've used in one
  language becomes a hint in another ("they built pronoun drop in
  Macedonian: does it ring a bell?"). It's the likely reason each new
  language comes easier, which Eli keeps noticing: the concepts are paid for
  once, and a new language is mostly new forms on slots he already has.
  The cost is on the forms: close languages leak into each other (Eli
  wrote Bulgarian *съм* as *сьм*), so the hints should contrast as often
  as they connect.
- Bulgarian, once it has a brief (sections 1 and 2 are the tutor's map).
  The Bulgarian course would be the source, as Macedonian's is.

## Commands

- `npm run deploy` - check, build and deploy (needs `CLOUDFLARE_API_TOKEN`)
- `npm run deploy:beta` - the same for mundo-beta.finereli.com, a copy to try
  things on a phone before they go live (`env.beta` in `wrangler.jsonc`). It
  has its own database, `mundo-beta-db`, so nothing done there reaches a real
  lesson, and no cron, so nobody gets a reminder from it. The only secret it
  has is `ALLOWED_EMAILS`, so the voices and notifications don't work there. A
  trigger in its database opens Math for whoever signs in
  (`scripts/beta.sql`). `npm run db:migrate:beta` runs the migrations on it.
- `npm run db:migrate` - D1 migrations on mundo-db (remote)
- Local: `npm run build`, `node test/fake-login.mjs`, `.dev.vars` with
  `LOGIN_ISSUER=http://localhost:8790` and `ALLOWED_EMAILS=eli@test.dev`,
  `npx wrangler dev`. Add `AZURE_SPEECH_KEY` to `.dev.vars` for the
  voices.
- `node scripts/icons.mjs` (with `NODE_PATH=$(npm root -g)`) renders the
  icons from `public/icon.svg`, and the notification badge.
- `bash scripts/icons.sh <name>...` (pwa kit icons/) writes the Material
  Symbols the kit banners use to `src/lib/icons.ts`; move it to
  `shared/lib/icons.ts`, where `shared/ui/Icon.svelte` looks.
- Local cron: `npx wrangler dev --test-scheduled`, then
  `curl "localhost:8787/cdn-cgi/handler/scheduled?cron=*/15+*+*+*+*"`.

## Setup

Worker `mundo`, D1 `mundo-db`. Secret `ALLOWED_EMAILS` (comma-separated)
lists who may sign in. `AZURE_SPEECH_KEY` is the voices (Azure Speech, eastus).

## Rules

- Ask before deploying or running a remote migration.
- No paid features: Stripe and a paywall were removed from the course
  apps on purpose.
- The repo is public: no learners' names or personal details in code,
  docs or commit messages. Say "a learner".

## Wording

`README.md` is a copy of this file: change both, or copy one over the
other.

Run the writing skill (`.claude/skills/writing/SKILL.md`) over the
prompt, any app copy you change, and docs like this one, before you
commit. Use a single spaced hyphen, never an em-dash or a double hyphen,
in everything, code comments included.
