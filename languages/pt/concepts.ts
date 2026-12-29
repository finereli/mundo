// The Portuguese concept graph. Every learnable thing is a node: sound
// rules, grammar patterns, function words and content words alike. The
// lesson plan behind the ids is docs/portuguese-brief.md; read it before
// editing this file.
//
// Word concepts unlock their forms gradually: "base" forms are available
// from the word's lesson on, and every other key names the grammar concept
// that makes those forms available once it has been introduced
// (falar's falo, falas... wait for verb-ar-present).

export interface BaseConcept {
  id: string;
  name: string;
  requires: string[];
  frequency: number;
  complexity: number;
  // How they meet it: examples first, then the concept, then new cases. Only
  // where the tutor wouldn't think of it, since the map is in every prompt.
  note?: string;
}

export interface GrammarConcept extends BaseConcept {
  kind: "grammar" | "pattern";
}

export interface FunctionWordConcept extends BaseConcept {
  kind: "function-word";
  words: string[];
}

export interface WordConcept extends BaseConcept {
  kind: "word";
  pos: "noun" | "verb" | "adj" | "adv" | "other";
  gender?: "m" | "f";
  lesson: string;
  forms: Record<string, string[]>;
}

export type Concept = GrammarConcept | FunctionWordConcept | WordConcept;

export const concepts: Concept[] = [
  // === Module 1: Hearing Portuguese ===
  // Module 1: one sound per concept, in the order the lessons teach them.
  { id: "sound-reduced-a", kind: "pattern", name: "A quiet a is short: the uh in about (casa)", requires: [], frequency: 5, complexity: 2 },
  { id: "stress-rule", kind: "pattern", name: "Stress: in a word ending in a plain a, e or o (+s), we stress the second-to-last syllable", requires: [], frequency: 5, complexity: 2, note: "Play casa, bolo and janela, and ask which syllable is loudest. Then try a word they haven't met." },
  { id: "stress-last", kind: "pattern", name: "Stress: with any other ending, we stress the last syllable", requires: ["stress-rule"], frequency: 5, complexity: 1, note: "Play falar, hotel and Portugal next to casa. Ask how the endings differ, then try nacional." },
  { id: "stress-accent", kind: "pattern", name: "Stress: where there's an accent mark, we stress that syllable", requires: ["stress-rule"], frequency: 5, complexity: 1, note: "With café, água and possível they'll guess wrong from the two rules they have, and then see what the accent is for. Then compare está and esta." },
  { id: "sound-closed-o", kind: "pattern", name: "A tight o: lips rounded and still, no glide; can sound close to oo (sopa)", requires: [], frequency: 5, complexity: 2 },
  { id: "sound-closed-e", kind: "pattern", name: "A tight e: held still, no glide into ee (mesa)", requires: [], frequency: 5, complexity: 2 },
  { id: "sound-reduced-o", kind: "pattern", name: "An unstressed o sounds like oo (bolo)", requires: ["stress-rule"], frequency: 5, complexity: 2 },
  { id: "sound-vanishing-e", kind: "pattern", name: "We barely say an unstressed e (sete, telefone)", requires: ["stress-rule"], frequency: 5, complexity: 2 },
  { id: "sound-quiet-vowels", kind: "pattern", name: "We shorten the vowels we don't stress (telefone, bonito)", requires: ["sound-reduced-a", "sound-reduced-o", "sound-vanishing-e"], frequency: 4, complexity: 2, note: "They've met the quiet a, o and e separately. Once two of them have been a surprise, tell them it's one concept, then let them guess how a new word sounds and play it." },
  { id: "sound-s-sh", kind: "pattern", name: "s sounds like sh at the end of a word and before most consonants", requires: [], frequency: 5, complexity: 2 },
  { id: "sound-s-z", kind: "pattern", name: "s between two vowels sounds like z", requires: [], frequency: 5, complexity: 1 },
  { id: "sound-tap-r", kind: "pattern", name: "One r between vowels is a quick tap", requires: [], frequency: 5, complexity: 1 },
  { id: "sound-throat-r", kind: "pattern", name: "r at the start of a word, and rr, are said in the throat", requires: ["sound-tap-r"], frequency: 5, complexity: 2 },
  { id: "sound-nasal", kind: "pattern", name: "Nasal vowels: ão, ã, and m/n closing a syllable", requires: [], frequency: 5, complexity: 2 },
  { id: "sound-ç", kind: "pattern", name: "ç sounds like s", requires: [], frequency: 4, complexity: 1 },
  { id: "cognate-ção", kind: "pattern", name: "-tion → -ção (always feminine)", requires: ["sound-nasal", "sound-ç"], frequency: 4, complexity: 1, note: "After informação and situação, let them build one from English." },
  { id: "sound-dark-l", kind: "pattern", name: "An l that ends a syllable is dark (Portugal)", requires: [], frequency: 5, complexity: 1 },
  { id: "sound-soft-d", kind: "pattern", name: "A d inside a word is soft, close to the th in this (obrigado)", requires: [], frequency: 5, complexity: 1 },
  { id: "obrigado-gender", kind: "pattern", name: "A man says obrigado, a woman obrigada", requires: [], frequency: 5, complexity: 1 },
  // Sounds taught later, with the first word that needs them (see the brief).
  { id: "plural-ções", kind: "pattern", name: "-ção → -ções in the plural", requires: ["cognate-ção", "sound-s-sh"], frequency: 3, complexity: 1 },
  { id: "cognate-dade", kind: "pattern", name: "-ty → -dade (always feminine)", requires: ["stress-rule", "sound-soft-d"], frequency: 4, complexity: 1, note: "They've seen how to turn -tion into -ção, so ask whether they could do the same with another ending. After this they may look for more on their own (-vel, -al, -ente)." },
  { id: "sound-nh", kind: "pattern", name: "nh sounds like the ny in canyon (vinho)", requires: [], frequency: 4, complexity: 1 },
  { id: "sound-ch", kind: "pattern", name: "ch sounds like sh (chá)", requires: [], frequency: 4, complexity: 1 },
  { id: "sound-zh", kind: "pattern", name: "j, g before e/i, and s before a voiced consonant sound like the s in measure (hoje, Lisboa)", requires: [], frequency: 4, complexity: 2 },
  { id: "sound-lh", kind: "pattern", name: "lh sounds close to the lli in million (trabalho)", requires: [], frequency: 4, complexity: 1 },

  // === Module 2: You already speak some Portuguese ===
  { id: "é-it-is", kind: "grammar", name: "é - it is (no word for 'it')", requires: [], frequency: 5, complexity: 1, note: "After two or three (é possível, é normal, é bom), ask where the English *it* went. They'll meet this again in fica aqui and está frio." },
  { id: "cognate-vel", kind: "pattern", name: "-ble → -vel (possível)", requires: ["é-it-is"], frequency: 3, complexity: 1 },
  { id: "cognate-al", kind: "pattern", name: "-al → -al (normal)", requires: ["é-it-is"], frequency: 3, complexity: 1 },
  { id: "cognate-ente", kind: "pattern", name: "-ent / -ant → -ente / -ante (importante)", requires: ["é-it-is"], frequency: 4, complexity: 1 },
  { id: "e-and", kind: "function-word", name: "e - and (said 'i'), not é (said 'eh')", words: ["e"], requires: ["é-it-is"], frequency: 5, complexity: 1 },
  { id: "ser-present", kind: "grammar", name: "ser - present (sou, és, é, somos, são)", requires: ["é-it-is"], frequency: 5, complexity: 3 },
  { id: "pronoun-subject", kind: "grammar", name: "Subject pronouns (eu, tu, ele, ela, nós, eles, elas)", requires: ["ser-present"], frequency: 5, complexity: 2 },
  { id: "pronoun-drop", kind: "grammar", name: "Dropping the pronoun (you can tell who from the verb)", requires: ["pronoun-subject"], frequency: 5, complexity: 2, note: "Once they have sou and és, ask what eu adds. We keep it for contrast: eu sou, ela não é." },
  { id: "de-from", kind: "function-word", name: "de - from, of", words: ["de"], requires: ["ser-present"], frequency: 5, complexity: 1 },
  { id: "adj-gender", kind: "grammar", name: "Adjectives agree: -o / -a (canadiano, canadiana)", requires: ["ser-present"], frequency: 5, complexity: 2, note: "Start with people: canadiano, canadiana. It's an early example of noun-gender." },
  { id: "plural-s", kind: "grammar", name: "Plurals with -s (and -es, -is, -ns after consonants)", requires: ["pronoun-subject"], frequency: 5, complexity: 1 },
  { id: "aqui-here", kind: "function-word", name: "aqui - here", words: ["aqui"], requires: [], frequency: 4, complexity: 1 },
  { id: "não-negation", kind: "function-word", name: "não - not, before the verb", words: ["não"], requires: ["é-it-is"], frequency: 5, complexity: 1 },
  { id: "question-intonation", kind: "pattern", name: "Yes/no questions: the same words with a rising voice", requires: ["ser-present"], frequency: 5, complexity: 1 },
  { id: "echo-answer", kind: "pattern", name: "Answering yes by repeating the verb (Falas? Falo.)", requires: ["question-intonation"], frequency: 4, complexity: 1, note: "Falas inglês? Falo. Queres café? Quero. After two, ask them something with a verb they've never answered with." },
  { id: "onde-where", kind: "function-word", name: "onde - where", words: ["onde"], requires: [], frequency: 5, complexity: 1 },
  { id: "ficar-location", kind: "grammar", name: "fica - where something is (Onde fica a estação?)", requires: ["onde-where"], frequency: 4, complexity: 1 },
  { id: "article-definite", kind: "grammar", name: "Definite article (o, a, os, as)", requires: ["plural-s"], frequency: 5, complexity: 2 },
  { id: "noun-gender", kind: "grammar", name: "Every noun is masculine or feminine, and we match the words around it to that (o café bom, a sopa boa)", requires: ["article-definite", "adj-gender"], frequency: 5, complexity: 2, note: "They've chosen between canadiano and canadiana, and met o café and a casa. Join the two: every noun has a gender, and we match the article, the adjective, um and meu to it. It's a fact about the word, not about the object. Then give them a new noun with its article, o pão, and ask: bom or boa?" },
  { id: "gender-endings", kind: "pattern", name: "Gender from endings: -o, -a, -ção, -dade, -ema", requires: ["noun-gender"], frequency: 5, complexity: 2, note: "After a casa, o bolo, a estação and a cidade, let them guess the gender of a word they haven't met. o problema and o dia are the exceptions worth knowing." },

  // === Module 3: Wanting and having ===
  { id: "queria-polite", kind: "function-word", name: "Queria... - I'd like (the polite request)", words: ["queria"], requires: [], frequency: 5, complexity: 1 },
  { id: "article-indefinite", kind: "grammar", name: "Indefinite article (um, uma, uns, umas)", requires: ["queria-polite"], frequency: 5, complexity: 1 },
  { id: "querer-present", kind: "grammar", name: "querer - present (quero, queres, quer, queremos, querem)", requires: ["pronoun-drop"], frequency: 5, complexity: 3, note: "They use quero and queres early, as separate words. You can come back to them at verb-families." },
  { id: "ter-present", kind: "grammar", name: "ter - present (tenho, tens, tem, temos, têm)", requires: ["pronoun-drop"], frequency: 5, complexity: 3 },
  { id: "há-existential", kind: "function-word", name: "há - there is / there are", words: ["há"], requires: ["ter-present"], frequency: 5, complexity: 1 },
  { id: "verb-families", kind: "grammar", name: "A verb's name ends in -ar, -er or -ir (falar, comer, abrir), and you swap that ending to say who", requires: ["pronoun-drop"], frequency: 5, complexity: 2, note: "They'll have falo, falas, gosto, quero and queres as separate words. Put two side by side with their names, falar and querer, and ask what stays the same and what changes. Then give them a name they haven't met, jogar, and ask how they'd say I play and you play. From here on, give a new verb by its name." },
  { id: "verb-ar-present", kind: "grammar", name: "-ar verbs, present (-o, -as, -a, -amos, -am)", requires: ["verb-families"], frequency: 5, complexity: 3, note: "Practise one ending on several verbs (falo, gosto, moro, trabalho), then the next ending on the same verbs, each time in a sentence they'd say." },
  { id: "infinitive-no-to", kind: "grammar", name: "No 'to': the -r infinitive stands alone (quero falar)", requires: ["querer-present", "verb-families"], frequency: 5, complexity: 2, note: "They already know the verb's name, so after quero falar and quero pagar, ask what happened to the English *to*." },
  { id: "mas-but", kind: "function-word", name: "mas - but", words: ["mas"], requires: [], frequency: 5, complexity: 1 },
  { id: "contraction-de", kind: "grammar", name: "de + o/a → do, da, dos, das", requires: ["article-definite", "de-from"], frequency: 5, complexity: 2, note: "Start with do Canadá and da praia. Then tell them it isn't only de: Portuguese speakers run several small words into the article after them. They'll need that for em and a." },
  { id: "gostar-de", kind: "pattern", name: "gostar de - we say de after gostar", requires: ["contraction-de", "verb-ar-present"], frequency: 4, complexity: 1 },

  // === Module 4: The verb engine ===
  { id: "verb-er-present", kind: "grammar", name: "-er verbs, present (-o, -es, -e, -emos, -em)", requires: ["verb-ar-present"], frequency: 5, complexity: 2, note: "They have falo, falas and fala. Give them the name comer and let them try: where they'd use a with falar, they mostly need e. Then beber." },
  { id: "ou-or", kind: "function-word", name: "ou - or", words: ["ou"], requires: [], frequency: 4, complexity: 1 },
  { id: "verb-ir-present", kind: "grammar", name: "-ir verbs, present (-o, -es, -e, -imos, -em)", requires: ["verb-er-present"], frequency: 4, complexity: 2, note: "abro, abres and abre have the same endings as -er verbs, and only abrimos is different. Tell them that's all there is." },
  { id: "contraction-em", kind: "grammar", name: "em + o/a → no, na, nos, nas", requires: ["article-definite"], frequency: 5, complexity: 2, note: "They know that de and o become do, so ask whether we do the same with em. They can't guess no, but once they have it they can work out na, nos and nas." },
  { id: "country-article", kind: "pattern", name: "Some countries take the article (o Canadá), most don't (Portugal)", requires: ["contraction-em"], frequency: 3, complexity: 1 },
  { id: "ir-present", kind: "grammar", name: "ir - present (vou, vais, vai, vamos, vão)", requires: ["pronoun-drop"], frequency: 5, complexity: 3 },
  { id: "contraction-a", kind: "grammar", name: "a + o/a → ao, à, aos, às", requires: ["ir-present", "article-definite"], frequency: 5, complexity: 2, note: "By now they can predict ao. à is a and a written as one letter, with an accent to mark it." },
  { id: "para-for", kind: "function-word", name: "para - for, to (a destination)", words: ["para"], requires: [], frequency: 5, complexity: 1 },
  { id: "fazer-present", kind: "grammar", name: "fazer - present (faço, fazes, faz, fazemos, fazem)", requires: ["verb-er-present"], frequency: 4, complexity: 2 },
  { id: "future-ir", kind: "grammar", name: "Future: ir + infinitive (vou comprar)", requires: ["ir-present", "infinitive-no-to"], frequency: 5, complexity: 2, note: "They know both parts of vou comprar and vais comer, so let them build one before you say it's the future." },
  { id: "estar-present", kind: "grammar", name: "estar - present (estou, estás, está, estamos, estão)", requires: ["pronoun-drop"], frequency: 5, complexity: 3 },
  { id: "ser-vs-estar", kind: "grammar", name: "ser for what something is, estar for where and how it is now", requires: ["ser-present", "estar-present"], frequency: 5, complexity: 3, note: "Let them use each one separately for a while. Then compare a sopa é boa and a sopa está boa, and ask what changed. Then give them a situation where they have to choose." },
  { id: "estar-a-progressive", kind: "grammar", name: "estar a + infinitive: happening right now (estou a falar)", requires: ["estar-present", "infinitive-no-to"], frequency: 5, complexity: 2, note: "Compare falo português and estou a falar português. They may ask about it early, when they notice *doesn't play* and *isn't playing*. If they haven't met estar yet, a short answer is enough for now." },

  // === Module 5: People ===
  { id: "clitic-enclisis", kind: "grammar", name: "Short pronouns after the verb, with a hyphen (chamo-me)", requires: ["verb-ar-present"], frequency: 5, complexity: 2, note: "They learn chamo-me whole in the first session. Once they know how verbs change, take it apart (chamo, me), then try chamas-te and ajudo-te." },
  { id: "como-how", kind: "function-word", name: "como - how", words: ["como"], requires: [], frequency: 5, complexity: 1 },
  { id: "address-forms", kind: "grammar", name: "Saying 'you': tu, the polite third person, o senhor / a senhora, vocês", requires: ["pronoun-drop"], frequency: 5, complexity: 3, note: "Have them ask two people the same thing: Falas inglês? to a friend, Fala inglês? to the pharmacist. Nobody could work out why você can sound cold, so tell them." },
  { id: "poder-present", kind: "grammar", name: "poder - present (posso, podes, pode, podemos, podem)", requires: ["infinitive-no-to"], frequency: 5, complexity: 2 },
  { id: "possessive-article", kind: "grammar", name: "Possessives with the article (o meu, a minha, o teu, a tua)", requires: ["article-definite", "noun-gender"], frequency: 5, complexity: 3, note: "A man and a woman both say a minha casa. In English we choose *his* or *her* by the owner; here we choose by what's owned." },
  { id: "com-with", kind: "function-word", name: "com - with", words: ["com"], requires: [], frequency: 5, complexity: 1 },
  { id: "possessive-dele", kind: "grammar", name: "dele, dela - his, her (after the noun)", requires: ["contraction-de", "possessive-article"], frequency: 4, complexity: 2, note: "They can build dele and dela from de and ele: o carro dele, o carro dela." },
  { id: "small-talk", kind: "pattern", name: "The small words of conversation: pois, então, olha", requires: [], frequency: 4, complexity: 1 },

  // === Module 6: Me, you, him, her ===
  { id: "ver-present", kind: "grammar", name: "ver - present (vejo, vês, vê, vemos, veem)", requires: ["verb-er-present"], frequency: 4, complexity: 2 },
  { id: "verb-odd-i-form", kind: "pattern", name: "Many odd verbs are odd mostly in the I form (faço, vejo, posso) and regular in the rest", requires: ["fazer-present", "poder-present", "ver-present"], frequency: 4, complexity: 2, note: "Put three verbs they've met as exceptions side by side. Then give them one they haven't met: for pedir, *I ask* is peço. How would they say *you ask*?" },
  { id: "object-pronoun-me-te", kind: "grammar", name: "me, te as objects, after the verb (ajuda-me)", requires: ["clitic-enclisis"], frequency: 5, complexity: 2 },
  { id: "object-pronoun-o-a", kind: "grammar", name: "o, a, os, as as objects (conheço-o)", requires: ["object-pronoun-me-te"], frequency: 4, complexity: 3, note: "Ask a question first, so they have a reason to use it: Conheces a Ana? Conheço-a." },
  { id: "clitic-proclisis", kind: "grammar", name: "When the pronoun goes in front: after não, question words, que, também, já", requires: ["object-pronoun-me-te", "não-negation"], frequency: 5, complexity: 3, note: "They'll have não me chamo Ana, como te chamas and já te ajudo. After two or three, ask how those sentences differ from chamo-me Ana. Then try a new one." },
  { id: "indirect-pronoun", kind: "grammar", name: "Indirect pronouns: me, te, lhe, nos, lhes (to me, to you)", requires: ["object-pronoun-o-a"], frequency: 4, complexity: 2 },
  { id: "dar-present", kind: "grammar", name: "dar - present (dou, dás, dá, damos, dão)", requires: ["verb-ar-present"], frequency: 4, complexity: 2 },

  // === Module 7: Time ===
  { id: "past-ar", kind: "grammar", name: "Past of -ar verbs (falei, falaste, falou, falámos, falaram)", requires: ["verb-ar-present"], frequency: 5, complexity: 3, note: "Start with what they did today: falei, comprei, paguei. Then use the same verbs with -aste. Tell them it's the system they know with a new set of endings, and give them a verb they've only met in the present." },
  { id: "já-already", kind: "function-word", name: "já - already, yet", words: ["já"], requires: ["past-ar"], frequency: 5, complexity: 1 },
  { id: "past-er-ir", kind: "grammar", name: "Past of -er and -ir verbs (comi, abri)", requires: ["past-ar", "verb-ir-present"], frequency: 5, complexity: 2, note: "They may guess that comer and abrir have their own set too. Start with comi and abri, where the ending is the same, then comeu and abriu, where one vowel is different." },
  { id: "past-irregular", kind: "grammar", name: "Irregular pasts: fui, estive, tive, fiz", requires: ["past-er-ir"], frequency: 5, complexity: 3, note: "Give these one at a time, as words; they have nothing to work out here. fui is both *I went* and *I was*, and they can tell which from the sentence." },
  { id: "imperfect", kind: "grammar", name: "Imperfect: how things were (-ava, -ia; era, tinha, estava)", requires: ["past-irregular"], frequency: 4, complexity: 3, note: "era, tinha, morava, falava. They've been saying queria since the first week, so once they have a few of these, let them find out what queria is." },
  { id: "imperfect-polite", kind: "pattern", name: "Queria, podia: the imperfect softens a request", requires: ["imperfect", "queria-polite"], frequency: 4, complexity: 1, note: "They already use queria and podia. Ask why a past tense sounds polite; it's like saying *I was wondering* in English." },
  { id: "past-choice", kind: "pattern", name: "Choosing between the two pasts", requires: ["imperfect"], frequency: 4, complexity: 3, note: "Quando cheguei, chovia: ask what was already going on, and what happened. Then try *I lived in Porto*, which they could say either way, and a story of their own." },
  { id: "é-que-question", kind: "pattern", name: "é que in spoken questions (Onde é que moras?)", requires: ["question-intonation"], frequency: 4, complexity: 1 },

  // === Module 8: Living here ===
  { id: "numbers-1-10", kind: "grammar", name: "Numbers 1-10 (um/uma, dois/duas)", requires: ["article-indefinite"], frequency: 5, complexity: 2 },
  { id: "quanto-how-much", kind: "function-word", name: "quanto - how much", words: ["quanto", "quanta", "quantos", "quantas"], requires: ["numbers-1-10"], frequency: 5, complexity: 1 },
  { id: "porque-porquê", kind: "function-word", name: "porque - because (and why, at the start); porquê - why", words: ["porque", "porquê"], requires: [], frequency: 4, complexity: 1 },
  { id: "que-that", kind: "function-word", name: "que - that (acho que...)", words: ["que"], requires: [], frequency: 5, complexity: 1 },
  { id: "saber-present", kind: "grammar", name: "saber - present (sei, sabes, sabe, sabemos, sabem)", requires: ["verb-er-present"], frequency: 4, complexity: 2 },
  { id: "weather-estar", kind: "pattern", name: "Weather with estar (está frio, está a chover)", requires: ["estar-a-progressive"], frequency: 4, complexity: 1 },
  { id: "numbers-past-10", kind: "grammar", name: "Numbers past ten (onze, vinte e dois, cem)", requires: ["numbers-1-10", "e-and"], frequency: 5, complexity: 2, note: "onze to quinze are words to learn. Then give them dezasseis and dezassete, and vinte e um and trinta e dois, and let them build the rest." },
  { id: "days-of-week", kind: "grammar", name: "Days of the week, counted from Sunday (segunda-feira, na terça)", requires: ["contraction-em"], frequency: 5, complexity: 2, note: "Tell them that segunda means second and terça comes from third, with Sunday as the first day. Then they can work out which day quinta is." },
  { id: "clock-time", kind: "grammar", name: "Clock times (são três horas, às três e meia)", requires: ["numbers-1-10", "ser-present", "contraction-a"], frequency: 5, complexity: 2 },
  { id: "ter-de", kind: "grammar", name: "ter de + infinitive: having to (tenho de ir)", requires: ["ter-present", "infinitive-no-to"], frequency: 5, complexity: 1 },
  { id: "precisar-de", kind: "grammar", name: "precisar de: needing something, or to do something (preciso de pão, preciso de ir)", requires: ["verb-ar-present", "contraction-de", "infinitive-no-to"], frequency: 4, complexity: 1, note: "They know gostar de. Put gosto de pão and preciso de pão side by side." },
  { id: "este-esse-aquele", kind: "grammar", name: "este, esse, aquele: this one by me, that one by you, that one over there", requires: ["noun-gender"], frequency: 5, complexity: 2 },
  { id: "isto-isso-aquilo", kind: "grammar", name: "isto, isso, aquilo: this and that, for something we don't name", requires: ["este-esse-aquele"], frequency: 5, complexity: 1, note: "They may have O que é isto? as a phrase from early on." },
  { id: "comparing", kind: "grammar", name: "Comparing: mais ... do que, menos ... do que (mais barato do que)", requires: ["adj-gender"], frequency: 5, complexity: 2 },
  { id: "comparing-odd", kind: "grammar", name: "melhor, pior, maior: the comparisons with a word of their own", requires: ["comparing"], frequency: 4, complexity: 1, note: "They'll probably say mais bom once. In English we don't say *more good* either." },
  { id: "double-negative", kind: "grammar", name: "nada, ninguém, nunca: não stays when they come after the verb (não vi nada)", requires: ["não-negation"], frequency: 5, complexity: 2, note: "English teachers forbid *I didn't see nothing*. Here it's the correct way to say it." },
  { id: "reflexive-routine", kind: "grammar", name: "Daily routine verbs with me, te, se (levanto-me, deito-me)", requires: ["clitic-enclisis"], frequency: 4, complexity: 2, note: "They've had chamo-me since the first days. Go from there to levanto-me." },
  { id: "asking-to-do", kind: "grammar", name: "Asking a friend to do something: the he or she form (espera, come, abre)", requires: ["verb-ir-present", "address-forms"], frequency: 5, complexity: 2, note: "olha and ajuda-me are examples they may already use. It's only for tu, and only to ask for something: to ask politely they can say pode esperar?, and não esperes is outside this course." },
  { id: "diminutive-inho", kind: "pattern", name: "-inho, -inha: small, or said with affection (cafezinho, obrigadinho)", requires: ["noun-gender"], frequency: 4, complexity: 1 },
  { id: "keeping-it-going", kind: "pattern", name: "Keeping a conversation going: asking back (E tu?), asking for a word (Como se diz...?), asking someone to repeat", requires: ["small-talk", "como-how"], frequency: 5, complexity: 1, note: "Give them these early in the first conversations, when they get stuck and need one." },

  // === Telling a story ===
  { id: "story-order", kind: "function-word", name: "Putting events in order: primeiro, depois, a seguir, no fim", words: ["primeiro", "depois", "a seguir", "no fim"], requires: ["past-ar"], frequency: 4, complexity: 1 },
  { id: "quando-when", kind: "function-word", name: "quando - when, joining two events (quando cheguei...)", words: ["quando"], requires: ["past-er-ir"], frequency: 5, complexity: 1, note: "Keep it to the past and to habits. About the future it takes a form that's outside this course (quando for), so give that as a phrase if they need it." },
  { id: "antes-depois-de", kind: "grammar", name: "antes de, depois de + infinitive (depois de comer)", requires: ["infinitive-no-to", "de-from"], frequency: 4, complexity: 1 },
  { id: "enquanto-while", kind: "function-word", name: "enquanto - while, with what was going on (enquanto chovia)", words: ["enquanto"], requires: ["imperfect", "quando-when"], frequency: 3, complexity: 2 },
  { id: "relative-que", kind: "grammar", name: "que - who, which, that (o homem que mora aqui)", requires: ["que-that"], frequency: 5, complexity: 2, note: "Give them two short sentences about the same person and ask for one: O homem mora aqui. O homem fala inglês. In English we can leave *that* out (*the book I read*); que always stays." },
  { id: "disse-que", kind: "grammar", name: "Telling what someone said or asked: disse que, perguntou se", requires: ["past-irregular", "que-that"], frequency: 4, complexity: 2 },
  { id: "past-before-past", kind: "grammar", name: "What had already happened: tinha + -ado, -ido (tinha comido)", requires: ["imperfect", "past-er-ir"], frequency: 3, complexity: 3, note: "It works like English *had eaten*, so they can build it from tinha and one example. It's only with tinha: tenho comido doesn't mean *I have eaten*." },

  // === Words, by the lesson that introduces them ===
  { id: "pão", kind: "word", name: "pão - bread", pos: "noun", gender: "m", lesson: "m1l6", requires: [], frequency: 4, complexity: 1, forms: {"base": ["pão"], "plural-s": ["pães"]} },
  { id: "obrigado", kind: "word", name: "obrigado - thank you (said by a man; obrigada by a woman)", pos: "other", lesson: "m1l7", requires: [], frequency: 4, complexity: 1, forms: {"base": ["obrigado", "obrigada"]} },
  { id: "casa", kind: "word", name: "casa - house, home", pos: "noun", gender: "f", lesson: "m1l1", requires: [], frequency: 4, complexity: 1, forms: {"base": ["casa"], "plural-s": ["casas"]} },
  { id: "mais", kind: "word", name: "mais - more", pos: "adv", lesson: "m1l4", requires: [], frequency: 4, complexity: 1, forms: {"base": ["mais"]} },
  // --- module 1 (sound samples; vinho and chá wait for m3l1) ---
  { id: "vinho", kind: "word", name: "vinho - wine", pos: "noun", gender: "m", lesson: "m3l1", requires: [], frequency: 4, complexity: 1, forms: {"base": ["vinho"], "plural-s": ["vinhos"]} },
  { id: "chá", kind: "word", name: "chá - tea", pos: "noun", gender: "m", lesson: "m3l1", requires: [], frequency: 4, complexity: 1, forms: {"base": ["chá"], "plural-s": ["chás"]} },
  { id: "carro", kind: "word", name: "carro - car", pos: "noun", gender: "m", lesson: "m1l5", requires: [], frequency: 4, complexity: 1, forms: {"base": ["carro"], "plural-s": ["carros"]} },
  { id: "rua", kind: "word", name: "rua - street", pos: "noun", gender: "f", lesson: "m1l5", requires: [], frequency: 4, complexity: 1, forms: {"base": ["rua"], "plural-s": ["ruas"]} },
  { id: "olá", kind: "word", name: "olá - hello", pos: "other", lesson: "m1l8", requires: [], frequency: 4, complexity: 1, forms: {"base": ["olá"]} },
  { id: "bom dia", kind: "word", name: "bom dia - good morning", pos: "other", lesson: "m1l8", requires: [], frequency: 4, complexity: 1, forms: {"base": ["bom dia", "dia"]} },
  { id: "boa tarde", kind: "word", name: "boa tarde - good afternoon", pos: "other", lesson: "m1l8", requires: [], frequency: 4, complexity: 1, forms: {"base": ["boa tarde", "tarde"]} },
  { id: "boa noite", kind: "word", name: "boa noite - good evening, good night", pos: "other", lesson: "m1l8", requires: [], frequency: 4, complexity: 1, forms: {"base": ["boa noite", "noite"]} },
  { id: "até logo", kind: "word", name: "até logo - see you later", pos: "other", lesson: "m1l8", requires: [], frequency: 4, complexity: 1, forms: {"base": ["até logo", "até", "logo"]} },
  // --- m2l1 ---
  { id: "ser", kind: "word", name: "ser - to be (what something is)", pos: "verb", lesson: "m2l1", requires: [], frequency: 4, complexity: 1, forms: {"base": ["ser"], "é-it-is": ["é"], "ser-present": ["sou", "és", "somos", "são"], "past-irregular": ["fui", "foste", "foi", "fomos", "foram"], "imperfect": ["era", "eras", "éramos", "eram"]} },
  // --- m2l2 ---
  { id: "canadiano", kind: "word", name: "canadiano - Canadian", pos: "adj", lesson: "m2l5", requires: [], frequency: 4, complexity: 1, forms: {"base": ["canadiano"], "adj-gender": ["canadiana"], "plural-s": ["canadianos", "canadianas"]} },
  { id: "português", kind: "word", name: "português - Portuguese", pos: "adj", lesson: "m2l5", requires: [], frequency: 4, complexity: 1, forms: {"base": ["português"], "adj-gender": ["portuguesa"], "plural-s": ["portugueses", "portuguesas"]} },
  // --- m2l4 ---
  { id: "sim", kind: "word", name: "sim - yes", pos: "other", lesson: "m2l9", requires: [], frequency: 4, complexity: 1, forms: {"base": ["sim"]} },
  // --- m2l5 ---
  { id: "longe", kind: "word", name: "longe - far", pos: "adv", lesson: "m2l10", requires: [], frequency: 4, complexity: 1, forms: {"base": ["longe"]} },
  { id: "perto", kind: "word", name: "perto - near", pos: "adv", lesson: "m2l10", requires: [], frequency: 4, complexity: 1, forms: {"base": ["perto"]} },
  { id: "ficar", kind: "word", name: "fica - is (where a place is)", pos: "verb", lesson: "m2l10", requires: [], frequency: 5, complexity: 1, forms: {"base": ["fica"]} },
  // --- m3l1 ---
  { id: "água", kind: "word", name: "água - water", pos: "noun", gender: "f", lesson: "m3l1", requires: [], frequency: 4, complexity: 1, forms: {"base": ["água"], "plural-s": ["águas"]} },
  { id: "conta", kind: "word", name: "conta - the bill; account", pos: "noun", gender: "f", lesson: "m3l1", requires: [], frequency: 4, complexity: 1, forms: {"base": ["conta"], "plural-s": ["contas"]} },
  { id: "se faz favor", kind: "word", name: "se faz favor - please (also: excuse me, to get attention)", pos: "other", lesson: "m3l1", requires: [], frequency: 4, complexity: 1, forms: {"base": ["se faz favor", "faz", "favor"]} },
  { id: "por favor", kind: "word", name: "por favor - please", pos: "other", lesson: "m3l1", requires: [], frequency: 4, complexity: 1, forms: {"base": ["por favor", "por"]} },
  // --- m3l2 ---
  { id: "querer", kind: "word", name: "querer - to want", pos: "verb", lesson: "m3l2", requires: [], frequency: 4, complexity: 1, forms: {"base": ["querer"], "querer-present": ["quero", "queres", "quer", "queremos", "querem"], "imperfect": ["queria", "querias", "queríamos", "queriam"]} },
  { id: "sopa", kind: "word", name: "sopa - soup", pos: "noun", gender: "f", lesson: "m3l2", requires: [], frequency: 4, complexity: 1, forms: {"base": ["sopa"], "plural-s": ["sopas"]} },
  { id: "bolo", kind: "word", name: "bolo - cake", pos: "noun", gender: "m", lesson: "m3l2", requires: [], frequency: 4, complexity: 1, forms: {"base": ["bolo"], "plural-s": ["bolos"]} },
  // --- m3l3 ---
  { id: "ter", kind: "word", name: "ter - to have", pos: "verb", lesson: "m3l3", requires: [], frequency: 4, complexity: 1, forms: {"base": ["ter"], "ter-present": ["tenho", "tens", "tem", "temos", "têm"], "past-irregular": ["tive", "tiveste", "teve", "tivemos", "tiveram"], "imperfect": ["tinha", "tinhas", "tínhamos", "tinham"]} },
  { id: "tempo", kind: "word", name: "tempo - time; weather", pos: "noun", gender: "m", lesson: "m3l3", requires: [], frequency: 4, complexity: 1, forms: {"base": ["tempo"], "plural-s": ["tempos"]} },
  { id: "fome", kind: "word", name: "fome - hunger (tenho fome: I'm hungry)", pos: "noun", gender: "f", lesson: "m3l3", requires: [], frequency: 4, complexity: 1, forms: {"base": ["fome"]} },
  { id: "sede", kind: "word", name: "sede - thirst (tenho sede: I'm thirsty)", pos: "noun", gender: "f", lesson: "m3l3", requires: [], frequency: 4, complexity: 1, forms: {"base": ["sede"]} },
  // --- m3l4 ---
  { id: "falar", kind: "word", name: "falar - to speak", pos: "verb", lesson: "m3l4", requires: [], frequency: 4, complexity: 1, forms: {"base": ["falar"], "verb-ar-present": ["falo", "falas", "fala", "falamos", "falam"], "past-ar": ["falei", "falaste", "falou", "falámos", "falaram"], "imperfect": ["falava", "falavas", "falávamos", "falavam"]} },
  { id: "inglês", kind: "word", name: "inglês - English", pos: "adj", lesson: "m3l4", requires: [], frequency: 4, complexity: 1, forms: {"base": ["inglês"], "adj-gender": ["inglesa"], "plural-s": ["ingleses", "inglesas"]} },
  { id: "pouco", kind: "word", name: "pouco - little (um pouco: a little)", pos: "adv", lesson: "m3l4", requires: [], frequency: 4, complexity: 1, forms: {"base": ["pouco", "pouca", "poucos", "poucas"]} },
  { id: "muito", kind: "word", name: "muito - very, a lot, much", pos: "adv", lesson: "m3l4", requires: [], frequency: 4, complexity: 1, forms: {"base": ["muito", "muita", "muitos", "muitas"]} },
  { id: "bem", kind: "word", name: "bem - well", pos: "adv", lesson: "m3l4", requires: [], frequency: 4, complexity: 1, forms: {"base": ["bem"]} },
  // --- m3l5 ---
  { id: "gostar", kind: "word", name: "gostar - to like (gostar de)", pos: "verb", lesson: "m3l5", requires: [], frequency: 4, complexity: 1, forms: {"base": ["gostar"], "verb-ar-present": ["gosto", "gostas", "gosta", "gostamos", "gostam"], "past-ar": ["gostei", "gostaste", "gostou", "gostámos", "gostaram"], "imperfect": ["gostava", "gostavas", "gostávamos", "gostavam"]} },
  { id: "pastel de nata", kind: "word", name: "pastel de nata - custard tart", pos: "noun", gender: "m", lesson: "m3l5", requires: [], frequency: 4, complexity: 1, forms: {"base": ["pastel de nata", "pastel", "nata"], "plural-s": ["pastéis de nata", "pastéis"]} },
  // --- m4l1 ---
  { id: "comer", kind: "word", name: "comer - to eat", pos: "verb", lesson: "m4l1", requires: [], frequency: 4, complexity: 1, forms: {"base": ["comer"], "verb-er-present": ["como", "comes", "come", "comemos", "comem"], "past-er-ir": ["comi", "comeste", "comeu", "comemos", "comeram"], "imperfect": ["comia", "comias", "comíamos", "comiam"]} },
  { id: "beber", kind: "word", name: "beber - to drink", pos: "verb", lesson: "m4l1", requires: [], frequency: 4, complexity: 1, forms: {"base": ["beber"], "verb-er-present": ["bebo", "bebes", "bebe", "bebemos", "bebem"], "past-er-ir": ["bebi", "bebeste", "bebeu", "bebemos", "beberam"], "imperfect": ["bebia", "bebias", "bebíamos", "bebiam"]} },
  { id: "perceber", kind: "word", name: "perceber - to understand", pos: "verb", lesson: "m4l1", requires: [], frequency: 4, complexity: 1, forms: {"base": ["perceber"], "verb-er-present": ["percebo", "percebes", "percebe", "percebemos", "percebem"], "past-er-ir": ["percebi", "percebeste", "percebeu", "percebemos", "perceberam"], "imperfect": ["percebia", "percebias", "percebíamos", "percebiam"]} },
  { id: "peixe", kind: "word", name: "peixe - fish", pos: "noun", gender: "m", lesson: "m4l1", requires: [], frequency: 4, complexity: 1, forms: {"base": ["peixe"], "plural-s": ["peixes"]} },
  // --- m4l2 ---
  { id: "abrir", kind: "word", name: "abrir - to open", pos: "verb", lesson: "m4l2", requires: [], frequency: 4, complexity: 1, forms: {"base": ["abrir"], "verb-ir-present": ["abro", "abres", "abre", "abrimos", "abrem"], "past-er-ir": ["abri", "abriste", "abriu", "abrimos", "abriram"], "imperfect": ["abria", "abrias", "abríamos", "abriam"]} },
  { id: "partir", kind: "word", name: "partir - to leave; to break", pos: "verb", lesson: "m4l2", requires: [], frequency: 4, complexity: 1, forms: {"base": ["partir"], "verb-ir-present": ["parto", "partes", "parte", "partimos", "partem"], "past-er-ir": ["parti", "partiste", "partiu", "partimos", "partiram"], "imperfect": ["partia", "partias", "partíamos", "partiam"]} },
  { id: "morar", kind: "word", name: "morar - to live (somewhere)", pos: "verb", lesson: "m4l2", requires: [], frequency: 4, complexity: 1, forms: {"base": ["morar"], "verb-ar-present": ["moro", "moras", "mora", "moramos", "moram"], "past-ar": ["morei", "moraste", "morou", "morámos", "moraram"], "imperfect": ["morava", "moravas", "morávamos", "moravam"]} },
  { id: "viver", kind: "word", name: "viver - to live", pos: "verb", lesson: "m4l2", requires: [], frequency: 4, complexity: 1, forms: {"base": ["viver"], "verb-er-present": ["vivo", "vives", "vive", "vivemos", "vivem"], "past-er-ir": ["vivi", "viveste", "viveu", "vivemos", "viveram"], "imperfect": ["vivia", "vivias", "vivíamos", "viviam"]} },
  { id: "aldeia", kind: "word", name: "aldeia - village", pos: "noun", gender: "f", lesson: "m4l2", requires: [], frequency: 4, complexity: 1, forms: {"base": ["aldeia"], "plural-s": ["aldeias"]} },
  { id: "loja", kind: "word", name: "loja - shop", pos: "noun", gender: "f", lesson: "m4l2", requires: [], frequency: 4, complexity: 1, forms: {"base": ["loja"], "plural-s": ["lojas"]} },
  // --- m4l3 ---
  { id: "ir", kind: "word", name: "ir - to go", pos: "verb", lesson: "m4l3", requires: [], frequency: 4, complexity: 1, forms: {"base": ["ir"], "ir-present": ["vou", "vais", "vai", "vamos", "vão"], "past-irregular": ["fui", "foste", "foi", "fomos", "foram"], "imperfect": ["ia", "ias", "íamos", "iam"]} },
  { id: "fazer", kind: "word", name: "fazer - to do, to make", pos: "verb", lesson: "m4l3", requires: [], frequency: 4, complexity: 1, forms: {"base": ["fazer"], "fazer-present": ["faço", "fazes", "faz", "fazemos", "fazem"], "past-irregular": ["fiz", "fizeste", "fez", "fizemos", "fizeram"], "imperfect": ["fazia", "fazias", "fazíamos", "faziam"]} },
  { id: "padaria", kind: "word", name: "padaria - bakery", pos: "noun", gender: "f", lesson: "m4l3", requires: [], frequency: 4, complexity: 1, forms: {"base": ["padaria"], "plural-s": ["padarias"]} },
  { id: "mercado", kind: "word", name: "mercado - market", pos: "noun", gender: "m", lesson: "m4l3", requires: [], frequency: 4, complexity: 1, forms: {"base": ["mercado"], "plural-s": ["mercados"]} },
  { id: "praia", kind: "word", name: "praia - beach", pos: "noun", gender: "f", lesson: "m4l3", requires: [], frequency: 4, complexity: 1, forms: {"base": ["praia"], "plural-s": ["praias"]} },
  { id: "hoje", kind: "word", name: "hoje - today", pos: "adv", lesson: "m4l3", requires: [], frequency: 4, complexity: 1, forms: {"base": ["hoje"]} },
  { id: "amanhã", kind: "word", name: "amanhã - tomorrow", pos: "adv", lesson: "m4l3", requires: [], frequency: 4, complexity: 1, forms: {"base": ["amanhã"]} },
  // --- m4l4 ---
  { id: "comprar", kind: "word", name: "comprar - to buy", pos: "verb", lesson: "m4l4", requires: [], frequency: 4, complexity: 1, forms: {"base": ["comprar"], "verb-ar-present": ["compro", "compras", "compra", "compramos", "compram"], "past-ar": ["comprei", "compraste", "comprou", "comprámos", "compraram"], "imperfect": ["comprava", "compravas", "comprávamos", "compravam"]} },
  { id: "visitar", kind: "word", name: "visitar - to visit", pos: "verb", lesson: "m4l4", requires: [], frequency: 4, complexity: 1, forms: {"base": ["visitar"], "verb-ar-present": ["visito", "visitas", "visita", "visitamos", "visitam"], "past-ar": ["visitei", "visitaste", "visitou", "visitámos", "visitaram"], "imperfect": ["visitava", "visitavas", "visitávamos", "visitavam"]} },
  { id: "trabalhar", kind: "word", name: "trabalhar - to work", pos: "verb", lesson: "m4l4", requires: [], frequency: 4, complexity: 1, forms: {"base": ["trabalhar"], "verb-ar-present": ["trabalho", "trabalhas", "trabalha", "trabalhamos", "trabalham"], "past-ar": ["trabalhei", "trabalhaste", "trabalhou", "trabalhámos", "trabalharam"], "imperfect": ["trabalhava", "trabalhavas", "trabalhávamos", "trabalhavam"]} },
  // --- m4l5 ---
  { id: "estar", kind: "word", name: "estar - to be (where, how, right now)", pos: "verb", lesson: "m4l5", requires: [], frequency: 4, complexity: 1, forms: {"base": ["estar"], "estar-present": ["estou", "estás", "está", "estamos", "estão"], "past-irregular": ["estive", "estiveste", "esteve", "estivemos", "estiveram"], "imperfect": ["estava", "estavas", "estávamos", "estavam"]} },
  { id: "cansado", kind: "word", name: "cansado - tired", pos: "adj", lesson: "m4l5", requires: [], frequency: 4, complexity: 1, forms: {"base": ["cansado"], "adj-gender": ["cansada"], "plural-s": ["cansados", "cansadas"]} },
  { id: "frio", kind: "word", name: "frio - cold", pos: "adj", lesson: "m4l5", requires: [], frequency: 4, complexity: 1, forms: {"base": ["frio"], "adj-gender": ["fria"], "plural-s": ["frios", "frias"]} },
  { id: "calor", kind: "word", name: "calor - heat (está calor: it's hot)", pos: "noun", gender: "m", lesson: "m4l5", requires: [], frequency: 4, complexity: 1, forms: {"base": ["calor"]} },
  { id: "bom", kind: "word", name: "bom - good", pos: "adj", lesson: "m4l5", requires: [], frequency: 4, complexity: 1, forms: {"base": ["bom"], "adj-gender": ["boa"], "plural-s": ["bons", "boas"]} },
  // --- m4l6 ---
  { id: "chover", kind: "word", name: "chover - to rain", pos: "verb", lesson: "m4l6", requires: [], frequency: 4, complexity: 1, forms: {"base": ["chover"], "verb-er-present": ["chove"], "past-er-ir": ["choveu"], "imperfect": ["chovia"]} },
  { id: "esperar", kind: "word", name: "esperar - to wait; to hope", pos: "verb", lesson: "m4l6", requires: [], frequency: 4, complexity: 1, forms: {"base": ["esperar"], "verb-ar-present": ["espero", "esperas", "espera", "esperamos", "esperam"], "past-ar": ["esperei", "esperaste", "esperou", "esperámos", "esperaram"], "imperfect": ["esperava", "esperavas", "esperávamos", "esperavam"]} },
  { id: "ler", kind: "word", name: "ler - to read", pos: "verb", lesson: "m4l6", requires: [], frequency: 4, complexity: 1, forms: {"base": ["ler"], "verb-er-present": ["leio", "lês", "lê", "lemos", "leem"], "past-er-ir": ["li", "leste", "leu", "lemos", "leram"], "imperfect": ["lia", "lias", "líamos", "liam"]} },
  // --- m5l1 ---
  { id: "chamar", kind: "word", name: "chamar - to call (chamar-se: to be called)", pos: "verb", lesson: "m5l1", requires: [], frequency: 4, complexity: 1, forms: {"base": ["chamar"], "verb-ar-present": ["chamo", "chamas", "chama", "chamamos", "chamam"], "past-ar": ["chamei", "chamaste", "chamou", "chamámos", "chamaram"], "imperfect": ["chamava", "chamavas", "chamávamos", "chamavam"]} },
  { id: "prazer", kind: "word", name: "prazer - pleasure (muito prazer: nice to meet you)", pos: "noun", gender: "m", lesson: "m5l1", requires: [], frequency: 4, complexity: 1, forms: {"base": ["prazer"]} },
  // --- m5l2 ---
  { id: "poder", kind: "word", name: "poder - can, to be able", pos: "verb", lesson: "m5l2", requires: [], frequency: 4, complexity: 1, forms: {"base": ["poder"], "poder-present": ["posso", "podes", "pode", "podemos", "podem"], "past-irregular": ["pude", "pudeste", "pôde", "pudemos", "puderam"], "imperfect": ["podia", "podias", "podíamos", "podiam"]} },
  { id: "repetir", kind: "word", name: "repetir - to repeat", pos: "verb", lesson: "m5l2", requires: [], frequency: 4, complexity: 1, forms: {"base": ["repetir"], "verb-ir-present": ["repito", "repetes", "repete", "repetimos", "repetem"], "past-er-ir": ["repeti", "repetiste", "repetiu", "repetimos", "repetiram"], "imperfect": ["repetia", "repetias", "repetíamos", "repetiam"]} },
  { id: "devagar", kind: "word", name: "devagar - slowly", pos: "adv", lesson: "m5l2", requires: [], frequency: 4, complexity: 1, forms: {"base": ["devagar"]} },
  { id: "senhor", kind: "word", name: "senhor - sir; o senhor: you (polite, to a man)", pos: "noun", gender: "m", lesson: "m5l2", requires: [], frequency: 4, complexity: 1, forms: {"base": ["senhor"], "plural-s": ["senhores"]} },
  { id: "senhora", kind: "word", name: "senhora - madam; a senhora: you (polite, to a woman)", pos: "noun", gender: "f", lesson: "m5l2", requires: [], frequency: 4, complexity: 1, forms: {"base": ["senhora"], "plural-s": ["senhoras"]} },
  // --- m5l3 ---
  { id: "marido", kind: "word", name: "marido - husband", pos: "noun", gender: "m", lesson: "m5l3", requires: [], frequency: 4, complexity: 1, forms: {"base": ["marido"], "plural-s": ["maridos"]} },
  { id: "mulher", kind: "word", name: "mulher - woman; wife", pos: "noun", gender: "f", lesson: "m5l3", requires: [], frequency: 4, complexity: 1, forms: {"base": ["mulher"], "plural-s": ["mulheres"]} },
  { id: "filho", kind: "word", name: "filho - son", pos: "noun", gender: "m", lesson: "m5l3", requires: [], frequency: 4, complexity: 1, forms: {"base": ["filho"], "plural-s": ["filhos"]} },
  { id: "filha", kind: "word", name: "filha - daughter", pos: "noun", gender: "f", lesson: "m5l3", requires: [], frequency: 4, complexity: 1, forms: {"base": ["filha"], "plural-s": ["filhas"]} },
  { id: "pai", kind: "word", name: "pai - father", pos: "noun", gender: "m", lesson: "m5l3", requires: [], frequency: 4, complexity: 1, forms: {"base": ["pai"], "plural-s": ["pais"]} },
  { id: "mãe", kind: "word", name: "mãe - mother", pos: "noun", gender: "f", lesson: "m5l3", requires: [], frequency: 4, complexity: 1, forms: {"base": ["mãe"], "plural-s": ["mães"]} },
  { id: "irmão", kind: "word", name: "irmão - brother", pos: "noun", gender: "m", lesson: "m5l3", requires: [], frequency: 4, complexity: 1, forms: {"base": ["irmão"], "plural-s": ["irmãos"]} },
  { id: "irmã", kind: "word", name: "irmã - sister", pos: "noun", gender: "f", lesson: "m5l3", requires: [], frequency: 4, complexity: 1, forms: {"base": ["irmã"], "plural-s": ["irmãs"]} },
  // --- m5l4 ---
  { id: "país", kind: "word", name: "país - country", pos: "noun", gender: "m", lesson: "m5l4", requires: [], frequency: 4, complexity: 1, forms: {"base": ["país"], "plural-s": ["países"]} },
  { id: "vizinho", kind: "word", name: "vizinho - neighbour", pos: "noun", gender: "m", lesson: "m5l4", requires: [], frequency: 4, complexity: 1, forms: {"base": ["vizinho", "vizinha"], "plural-s": ["vizinhos", "vizinhas"]} },
  { id: "infantário", kind: "word", name: "infantário - kindergarten", pos: "noun", gender: "m", lesson: "m5l4", requires: [], frequency: 4, complexity: 1, forms: {"base": ["infantário"], "plural-s": ["infantários"]} },
  // --- m5l5 ---
  { id: "pois", kind: "word", name: "pois - right, yes, well", pos: "other", lesson: "m5l5", requires: [], frequency: 4, complexity: 1, forms: {"base": ["pois"]} },
  { id: "então", kind: "word", name: "então - so, well then", pos: "other", lesson: "m5l5", requires: [], frequency: 4, complexity: 1, forms: {"base": ["então"]} },
  { id: "olha", kind: "word", name: "olha - look, listen (to get attention)", pos: "other", lesson: "m5l5", requires: [], frequency: 4, complexity: 1, forms: {"base": ["olha", "olhe"]} },
  { id: "tudo bem", kind: "word", name: "tudo bem - all good? / all good", pos: "other", lesson: "m5l5", requires: [], frequency: 4, complexity: 1, forms: {"base": ["tudo bem", "tudo"]} },
  { id: "com licença", kind: "word", name: "com licença - excuse me (coming through)", pos: "other", lesson: "m5l5", requires: [], frequency: 4, complexity: 1, forms: {"base": ["com licença", "licença"]} },
  { id: "desculpe", kind: "word", name: "desculpe - sorry, excuse me", pos: "other", lesson: "m5l5", requires: [], frequency: 4, complexity: 1, forms: {"base": ["desculpe", "desculpa"]} },
  // --- m6l1 ---
  { id: "ver", kind: "word", name: "ver - to see", pos: "verb", lesson: "m6l1", requires: [], frequency: 4, complexity: 1, forms: {"base": ["ver"], "ver-present": ["vejo", "vês", "vê", "vemos", "veem"], "past-irregular": ["vi", "viste", "viu", "vimos", "viram"], "imperfect": ["via", "vias", "víamos", "viam"]} },
  { id: "ajudar", kind: "word", name: "ajudar - to help", pos: "verb", lesson: "m6l1", requires: [], frequency: 4, complexity: 1, forms: {"base": ["ajudar"], "verb-ar-present": ["ajudo", "ajudas", "ajuda", "ajudamos", "ajudam"], "past-ar": ["ajudei", "ajudaste", "ajudou", "ajudámos", "ajudaram"], "imperfect": ["ajudava", "ajudavas", "ajudávamos", "ajudavam"]} },
  { id: "ligar", kind: "word", name: "ligar - to call (on the phone); to switch on", pos: "verb", lesson: "m6l1", requires: [], frequency: 4, complexity: 1, forms: {"base": ["ligar"], "verb-ar-present": ["ligo", "ligas", "liga", "ligamos", "ligam"], "past-ar": ["ligei", "ligaste", "ligou", "ligámos", "ligaram"], "imperfect": ["ligava", "ligavas", "ligávamos", "ligavam"]} },
  // --- m6l2 ---
  { id: "conhecer", kind: "word", name: "conhecer - to know (a person, a place)", pos: "verb", lesson: "m6l2", requires: [], frequency: 4, complexity: 1, forms: {"base": ["conhecer"], "verb-er-present": ["conheço", "conheces", "conhece", "conhecemos", "conhecem"], "past-er-ir": ["conheci", "conheceste", "conheceu", "conhecemos", "conheceram"], "imperfect": ["conhecia", "conhecias", "conhecíamos", "conheciam"]} },
  // --- m6l3 ---
  { id: "também", kind: "word", name: "também - also, too", pos: "adv", lesson: "m6l3", requires: [], frequency: 4, complexity: 1, forms: {"base": ["também"]} },
  { id: "sempre", kind: "word", name: "sempre - always", pos: "adv", lesson: "m6l3", requires: [], frequency: 4, complexity: 1, forms: {"base": ["sempre"]} },
  { id: "ainda", kind: "word", name: "ainda - still, yet", pos: "adv", lesson: "m6l3", requires: [], frequency: 4, complexity: 1, forms: {"base": ["ainda"]} },
  // --- m6l4 ---
  { id: "dar", kind: "word", name: "dar - to give", pos: "verb", lesson: "m6l4", requires: [], frequency: 4, complexity: 1, forms: {"base": ["dar"], "dar-present": ["dou", "dás", "dá", "damos", "dão"], "past-irregular": ["dei", "deste", "deu", "demos", "deram"], "imperfect": ["dava", "davas", "dávamos", "davam"]} },
  { id: "apetecer", kind: "word", name: "apetecer - to fancy (apetece-me: I fancy)", pos: "verb", lesson: "m6l4", requires: [], frequency: 4, complexity: 1, forms: {"base": ["apetecer"], "verb-er-present": ["apetece", "apetecem"], "imperfect": ["apetecia"]} },
  { id: "dizer", kind: "word", name: "dizer - to say, to tell", pos: "verb", lesson: "m6l4", requires: [], frequency: 4, complexity: 1, forms: {"base": ["dizer", "diga"], "verb-er-present": ["digo", "dizes", "diz", "dizemos", "dizem"], "past-irregular": ["disse", "disseste", "dissemos", "disseram"], "imperfect": ["dizia", "dizias", "dizíamos", "diziam"]} },
  // --- m7l1 ---
  { id: "ontem", kind: "word", name: "ontem - yesterday", pos: "adv", lesson: "m7l1", requires: [], frequency: 4, complexity: 1, forms: {"base": ["ontem"]} },
  { id: "semana", kind: "word", name: "semana - week", pos: "noun", gender: "f", lesson: "m7l1", requires: [], frequency: 4, complexity: 1, forms: {"base": ["semana"], "plural-s": ["semanas"]} },
  { id: "passado", kind: "word", name: "passado - last, past (a semana passada)", pos: "adj", lesson: "m7l1", requires: [], frequency: 4, complexity: 1, forms: {"base": ["passado"], "adj-gender": ["passada"], "plural-s": ["passados", "passadas"]} },
  // --- m7l3 ---
  { id: "antes", kind: "word", name: "antes - before", pos: "adv", lesson: "m7l3", requires: [], frequency: 4, complexity: 1, forms: {"base": ["antes"]} },
  { id: "quando", kind: "word", name: "quando - when", pos: "other", lesson: "m7l3", requires: [], frequency: 4, complexity: 1, forms: {"base": ["quando"]} },
  // --- m8l1 ---
  { id: "euro", kind: "word", name: "euro - euro", pos: "noun", gender: "m", lesson: "m8l1", requires: [], frequency: 4, complexity: 1, forms: {"base": ["euro"], "plural-s": ["euros"]} },
  { id: "cêntimo", kind: "word", name: "cêntimo - cent", pos: "noun", gender: "m", lesson: "m8l1", requires: [], frequency: 4, complexity: 1, forms: {"base": ["cêntimo"], "plural-s": ["cêntimos"]} },
  { id: "custar", kind: "word", name: "custar - to cost", pos: "verb", lesson: "m8l1", requires: [], frequency: 4, complexity: 1, forms: {"base": ["custar"], "verb-ar-present": ["custa", "custam"]} },
  // --- m8l2 ---
  { id: "bica", kind: "word", name: "bica - espresso", pos: "noun", gender: "f", lesson: "m8l2", requires: [], frequency: 4, complexity: 1, forms: {"base": ["bica"], "plural-s": ["bicas"]} },
  { id: "galão", kind: "word", name: "galão - milky coffee in a glass", pos: "noun", gender: "m", lesson: "m8l2", requires: [], frequency: 4, complexity: 1, forms: {"base": ["galão"], "plural-s": ["galões"]} },
  { id: "meia de leite", kind: "word", name: "meia de leite - white coffee in a cup", pos: "noun", gender: "f", lesson: "m8l2", requires: [], frequency: 4, complexity: 1, forms: {"base": ["meia de leite", "leite"]} },
  { id: "torrada", kind: "word", name: "torrada - toast", pos: "noun", gender: "f", lesson: "m8l2", requires: [], frequency: 4, complexity: 1, forms: {"base": ["torrada"], "plural-s": ["torradas"]} },
  // --- m8l3 ---
  { id: "esquerda", kind: "word", name: "esquerda - left (à esquerda)", pos: "noun", gender: "f", lesson: "m8l3", requires: [], frequency: 4, complexity: 1, forms: {"base": ["esquerda"]} },
  { id: "direita", kind: "word", name: "direita - right (à direita)", pos: "noun", gender: "f", lesson: "m8l3", requires: [], frequency: 4, complexity: 1, forms: {"base": ["direita"]} },
  { id: "em frente", kind: "word", name: "em frente - straight ahead", pos: "other", lesson: "m8l3", requires: [], frequency: 4, complexity: 1, forms: {"base": ["em frente", "frente"]} },
  { id: "autocarro", kind: "word", name: "autocarro - bus", pos: "noun", gender: "m", lesson: "m8l3", requires: [], frequency: 4, complexity: 1, forms: {"base": ["autocarro"], "plural-s": ["autocarros"]} },
  { id: "comboio", kind: "word", name: "comboio - train", pos: "noun", gender: "m", lesson: "m8l3", requires: [], frequency: 4, complexity: 1, forms: {"base": ["comboio"], "plural-s": ["comboios"]} },
  { id: "farmácia", kind: "word", name: "farmácia - pharmacy", pos: "noun", gender: "f", lesson: "m8l3", requires: [], frequency: 4, complexity: 1, forms: {"base": ["farmácia"], "plural-s": ["farmácias"]} },
  // --- m8l4 ---
  { id: "achar", kind: "word", name: "achar - to think (acho que: I think that)", pos: "verb", lesson: "m8l4", requires: [], frequency: 4, complexity: 1, forms: {"base": ["achar"], "verb-ar-present": ["acho", "achas", "acha", "achamos", "acham"], "past-ar": ["achei", "achaste", "achou", "achámos", "acharam"], "imperfect": ["achava", "achavas", "achávamos", "achavam"]} },
  { id: "saber", kind: "word", name: "saber - to know (a fact)", pos: "verb", lesson: "m8l4", requires: [], frequency: 4, complexity: 1, forms: {"base": ["saber"], "saber-present": ["sei", "sabes", "sabe", "sabemos", "sabem"], "imperfect": ["sabia", "sabias", "sabíamos", "sabiam"]} },
  // --- m8l5 ---
  { id: "sol", kind: "word", name: "sol - sun", pos: "noun", gender: "m", lesson: "m8l5", requires: [], frequency: 4, complexity: 1, forms: {"base": ["sol"], "plural-s": ["sóis"]} },
  { id: "chuva", kind: "word", name: "chuva - rain", pos: "noun", gender: "f", lesson: "m8l5", requires: [], frequency: 4, complexity: 1, forms: {"base": ["chuva"], "plural-s": ["chuvas"]} },
];

export const conceptsById = new Map(concepts.map((c) => [c.id, c]));

// The stages, for the progress page: a name for the learner, and the concept each
// one starts with.
export const stages: Array<[name: string, from: string]> = [
  ['How it sounds', 'sound-reduced-a'],
  ['You already speak some', 'é-it-is'],
  ['Wanting and having', 'queria-polite'],
  ['More verbs, and going places', 'verb-er-present'],
  ['Talking with people', 'clitic-enclisis'],
  ['Me, you, him, her', 'ver-present'],
  ['The past', 'past-ar'],
  ['Everyday life', 'numbers-1-10'],
  ['Telling a story', 'story-order'],
];
