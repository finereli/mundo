// The briefs as the worker imports them, so the replay can find each one in
// its subject's map and swap it.
import enWords from '../../subjects/en-words/brief.md'
import heRead from '../../subjects/he-read/brief.md'
import enSentences from '../../subjects/en-sentences/brief.md'
import enFluent from '../../subjects/en-fluent/brief.md'
import math from '../../subjects/math/brief.md'
import mathKids from '../../subjects/math-kids/brief.md'
export default { 'en-words': enWords, 'en-sentences': enSentences, 'en-fluent': enFluent, 'he-read': heRead, math, 'math-kids': mathKids } as Record<string, string>
