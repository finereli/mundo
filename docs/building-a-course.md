# Building a course

What we've learned about building courses for Mundo, as of December 2026,
from seven of them and about two weeks of lessons with three learners. Most
of it came from lessons that went wrong. Add to it when a lesson teaches us
something new, and change what turns out to be false.

`course-writing-principles.md` and `concept-graph-design.md` are older.
They're about courses people wrote out lesson by lesson, before there was a
tutor to talk to. The principles about teaching in small steps still hold.

## Writing a curriculum and teaching are different jobs

A tutor has a few seconds to answer. It teaches what comes up, and teaches
it well, but it won't stop to ask what's missing from the course. We can
spend a day on that question. So we do the thinking that takes time (what
rests on what, which concepts are missing, what to leave out) and give the
tutor the result as a map. It decides everything that depends on the
learner: what to do next, how fast, with which words.

We've got this wrong in both directions. The first Portuguese brief was a
lesson plan of five thousand words, and the tutor hurried a learner through
it. Later the app worked out what was due and what was shaky, and the tutor
followed those conclusions while the learner in front of it was lost. Now
we give it the map and the record of what happened, and it judges.

## Start from who the learner is

The first question is what they can already do, because it decides which
kind of course this is.

- Someone new to a language has nothing to work with yet. We give them a
  small piece and they build with it (`worker/languages.ts`).
- Someone who speaks English and wants to understand its grammar already
  knows the answers by ear. We show them a case, they notice the pattern,
  and then we name it (`worker/subjects.ts`).

A course can be in between. Someone who speaks a language and can't read it
knows every word by ear and none by eye: that's the Hebrew course
(`subjects/he-read/`), which runs as a subject, since their ear has the
answers. Write down what they have and what they lack before anything else.

The same subject can need two courses. English spelling and grammar were
made for people who grew up with English, and ask them to go by ear. A
learner with another first language got lost there: the ear was what they
came to improve. English fluency (`subjects/en-fluent/`) settles its answers
by meaning, by what's on the page and by two recordings side by side.

The one who writes in the chat isn't always the one who learns. In Math
kids (`subjects/math-kids/`) a parent writes and a small child learns, so the
tutor has its own prompt (`pairPrompt`), and the record is about the child.

You don't need to test a learner before you build. We started the Hebrew
course with a list of questions about one learner, and dropped it: the map
starts from the beginning, the tutor finds out where someone is, and someone
who knows the letters gets through them in minutes.

Then ask what they want it for. The learners in the English courses came to
understand how the language works, not to fix their spelling, so "How it
all works" is the first choice they see.

## The brief: only what we think and the tutor wouldn't

A brief says what the course is for, its angle, and what's in and out, each
with its reason. For every line, ask whether the tutor would do it anyway,
and if so cut it. Leave out:

- Facts about the subject. The model knows them better than we'd write them.
- How to teach. That's in the prompt, once. A line about method in a brief
  turns into a rule: one brief said to let learners find the answer, and
  the tutor kept asking questions of a learner who had said they were lost.
- Anything about a particular learner. The tutor finds that out by talking
  with them, and the repo is public.

The English briefs run from 300 to 450 words, math 1,200 and Russian 2,000.
We cut the Portuguese and Macedonian ones from 5,000 and 2,900 to about 600,
too recently to say how that went.

## The map: examples, and the concepts behind them

Examples come first, then the concept, then new examples. A concept means little
to someone who hasn't used a case of it yet, and without the concept, cases
are only more words to memorize.

We learned this from a learner of Portuguese who used *falo*, *falas* and
*gosto* correctly for days, and then said they had no grasp of how verbs
change. They had enough examples. Nobody had told them that a verb has a
name, *falar*, and that you swap its ending to say who. It wasn't the
tutor's slip: the map had every ending on it and no concept that joined them.

When we went back over the other five maps we found the same gap in each
one. Russian had three cases and nothing about what a case is. Math had
subtraction, reciprocals and square roots, and never said that every
operation has one that undoes it. A model drafting a map lists what
textbooks list, and textbooks leave this out too, or put it in an
introduction nobody remembers.

So after a draft, go through it with these questions:

- Which three or four concepts are really examples of one concept? Is that concept
  on the map, resting on them? This is the check that finds the most.
- What does an expert find too obvious to mention?
- Does every concept rest only on concepts that come before it? Check the examples
  too: a draft of the Hebrew map used words with letters it hadn't taught yet.
- Is each one a single step? If its name needs an "and", it may be two.
- Which examples would teach the wrong rule? If every verb they meet ends
  in *-ar*, they'll think every verb does. Give them contrast.
- What can't anyone work out (history, politeness, exceptions)? Mark it, so
  the tutor just tells them.

What counts as a concept differs from course to course: a way to split a word
in spelling, a kind of problem in math. The map shows it by example, so we
don't define it anywhere.

### Notes

A note on a concept gives the examples to start from, how to get to the concept,
and a case they haven't met to try it on:

> They'll have falo, falas, gosto, quero and queres as separate words. Put
> two side by side with their names, falar and querer, and ask what stays
> the same and what changes. Then give them a name they haven't met, jogar,
> and ask how they'd say I play and you play.

Write one only where the tutor wouldn't think of it. The map is in every
prompt, so each note costs a little on every message.

Offer the note as an example. The tutor should use its own when that suits
the learner better.

Run the writing skill (`.claude/skills/writing/SKILL.md`) over notes, names
and briefs before the tutor sees them. It writes the way it's written to:
when our widget's instructions said "the loud beat", the tutor said it to
learners. The habit to look for hardest is giving actions to things that
can't act ("the accent says so", "the verb jumps over the subject"). Say
what we do or what they hear.

## Pace

- Two or three new concepts in a session. A learner who built ten grammar
  concepts in one day got most of them wrong three days later.
- After a right answer, give a few easy uses before anything harder. When
  the tutor went up a step after every right answer, lessons were tiring.
- Working out rules tires people sooner than using them. Ten to fifteen
  minutes is a good session for a subject, twenty for a language.
- When they ask how something works, or say they're lost, explain. They've
  had enough examples.
- Being right isn't the same as understanding. That's why the record keeps
  *explained* and *used* apart.

## Start with something to do

Don't open with questions about the learner, and don't send them to find
material. The first English fluency lesson did both, and it took four minutes to
get going. Every topic on the list should be one the tutor can start on by
itself: "Reading for yourself", not "Something that's hard to read".

## Name the goal, not a skill

English fluency was about reading aloud, then about staying with a passage, and
both came out narrow. Ask what the learner could do or be if the skill were
there, and keep going until the answer is something they'd want for itself. The
tutor aims at whatever we name: when the prompt was about discovering
concepts, it collected concepts.

A tutor also copies what we write. Notes worded as exercises ("have them turn it
around") came back as those exercises, one after another, with our sentences in
them. When the learner already half knows the subject, say in the note what
there is to notice and leave the exercise to the tutor. And look at the shape of
their answers when you read a lesson: if they're nearly all taps, it's a quiz.

## Don't show the answer

Look at every question the way the learner will see it on a phone. Our
tutor once asked which letter goes in *preparation* with the letter
highlighted, and played words from buttons with the word written on them.
Decide early how a question in this course can hide its answer.

Typing on a phone is slow too. If the answer is a letter, a word in a
sentence or a point on a line, let them tap it. Each new kind of content
probably needs a widget or two (`src/lib/widgets.ts`).

## Testing

1. Free checks first: `npm run check`, concepts that rest on later concepts, the
   size of the prompt.
2. Replay real turns, above all the ones that went wrong, with the old and
   the new version, and read the replies side by side (`scripts/replay/`).
   A new course has none, so write a few learner messages: a good answer, a
   wrong one, "I'm lost", and "why is it like that?".
3. Teach a real learner, and read the whole lesson afterwards.

Replays cost real money, on somebody's OpenRouter key. The first turn of a
course costs about 20 cents and each one after it a cent or two, so replay
several turns of one course together, and say what it will cost first.

A learner's feeling about a lesson is the best evidence we have. We
rebuilt the map and the record after someone said a lesson had left them
drained, on a day when the numbers said all was well. Look for the cause before
adding a rule for that one incident.

## What to set up

- `subjects/<code>/` or `languages/<code>/`: the brief and the map.
- An entry in `worker/subjects.ts` or `worker/languages.ts`: who the
  learner is, one turn of the method as an example, the voice, the topics,
  the widgets, and what the app shows before the first message.
- Typing, if they need another alphabet (`src/lib/translit.ts`), and `rtl`
  if it's written from right to left (`src/lib/hebrew.ts`).
- The voice: check that it reads single words the way you mean, and sentences
  too if a note sends the learner to listen for something. The American one
  doesn't pause where a note said it did. The Hebrew one
  guesses the vowels of a bare word, so the tutor writes nikud for it.
- `docs/app-guide.md`, for whatever is new for the learner to see.
- `CLAUDE.md` and `README.md`: the decisions and their reasons.

## What we don't know yet

- Whether concepts reviewed only inside new material last as long as concepts
  practised on their own.
- Whether the notes help. We replayed three turns of one Portuguese lesson
  with them, and they looked right.
- Whether the tutor will change a learner's map when it should.
- How much of this a better model would make unnecessary.
- How good the maps are. Opus wrote most of them, and only the learners
  have checked them, by using them.
