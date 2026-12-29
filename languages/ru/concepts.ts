// The concept graph for the Russian course, in the shape of the other
// languages' graphs (languages/mk/concepts.ts): grammar, function words and
// content words are all nodes. A word's forms are keyed by the grammar
// concept that makes each form available ("base" is the dictionary form),
// which is how the judge finds the cells in what a learner types
// (worker/forms.ts). The stages follow section 2 of the brief. Haiku adds
// words as learners meet them; grammar is added by hand.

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
  words?: string[];
}

export interface FunctionWordConcept extends BaseConcept {
  kind: "function-word";
  words: string[];
}

export interface WordConcept extends BaseConcept {
  kind: "word";
  pos: "noun" | "verb" | "adj" | "adv" | "other";
  gender?: "м" | "ж" | "ср";
  forms: Record<string, string[]>;
}

export type Concept = GrammarConcept | FunctionWordConcept | WordConcept;

export const concepts: Concept[] = [
  // === Stage 1: first sentences, and the letters with them ===
  // Sounds and letters can't be seen in what they type, so the tracker
  // leaves them out (untracked in worker/languages.ts).
  { id: "cyrillic-reading", kind: "pattern", name: "Reading Cyrillic, with the voice", requires: [], frequency: 5, complexity: 2 },
  { id: "cyrillic-typing", kind: "pattern", name: "Typing Latin letters that turn into Cyrillic", requires: [], frequency: 5, complexity: 1 },
  { id: "sound-stress", kind: "pattern", name: "Stress isn't written, and it can move when the word changes (рука, руку)", requires: [], frequency: 5, complexity: 3, note: "Play рука́ and ру́ку, then вода́ and во́ду, and ask what changed besides the ending." },
  { id: "sound-akanye", kind: "pattern", name: "Unstressed о sounds like а (молоко)", requires: ["sound-stress"], frequency: 5, complexity: 2, note: "Play молоко, хорошо and вода, and ask what they hear for each о. We say a full о only where the stress is. sound-ikanye is the same idea with е and я." },
  { id: "sound-ikanye", kind: "pattern", name: "Unstressed е and я come out close to и (сестра, язык)", requires: ["sound-akanye"], frequency: 4, complexity: 2 },
  { id: "sound-soft", kind: "pattern", name: "Soft consonants and ь (мат, мать)", requires: [], frequency: 4, complexity: 3, note: "Play мат and мать, брат and брать, before explaining anything." },
  { id: "sound-ы", kind: "pattern", name: "The vowel ы (мы, ты, вы)", requires: [], frequency: 4, complexity: 2 },
  { id: "sound-devoicing", kind: "pattern", name: "We don't voice a consonant at the end of a word (хлеб said хлеп)", requires: [], frequency: 3, complexity: 1 },
  { id: "sound-question", kind: "pattern", name: "Yes/no questions in the same words, asked by the voice and the question mark (Это такси?)", requires: [], frequency: 5, complexity: 1 },
  { id: "cognate-international", kind: "pattern", name: "Words they nearly know (такси, метро, студент, проблема)", requires: [], frequency: 4, complexity: 1 },

  { id: "no-be-present", kind: "grammar", name: "No am/is/are in the present (Я студент)", requires: [], frequency: 5, complexity: 1, note: "After two or three (Я студент, это метро, кафе там), ask what's missing." },
  { id: "pronoun-subject", kind: "function-word", name: "Subject pronouns (я, ты, он, она, оно, мы, вы, они)", words: ["я", "ты", "он", "она", "оно", "мы", "вы", "они"], requires: [], frequency: 5, complexity: 1 },
  { id: "это-this", kind: "function-word", name: "это - this is, it's (Это метро)", words: ["это"], requires: ["no-be-present"], frequency: 5, complexity: 1 },
  { id: "не-negation", kind: "function-word", name: "не - not, before what it denies", words: ["не"], requires: ["no-be-present"], frequency: 5, complexity: 1 },
  { id: "и-and", kind: "function-word", name: "и - and", words: ["и"], requires: [], frequency: 5, complexity: 1 },
  { id: "а-contrast", kind: "function-word", name: "а - and, whereas; and what about (А ты?)", words: ["а"], requires: ["и-and"], frequency: 5, complexity: 2 },
  { id: "но-but", kind: "function-word", name: "но - but", words: ["но"], requires: ["и-and"], frequency: 4, complexity: 1 },
  { id: "или-or", kind: "function-word", name: "или - or", words: ["или"], requires: ["и-and"], frequency: 4, complexity: 1 },
  { id: "что-what", kind: "function-word", name: "что - what (said што)", words: ["что"], requires: ["это-this"], frequency: 5, complexity: 1 },
  { id: "кто-who", kind: "function-word", name: "кто - who", words: ["кто"], requires: ["это-this"], frequency: 4, complexity: 1 },
  { id: "где-where", kind: "function-word", name: "где - where", words: ["где"], requires: ["no-be-present"], frequency: 5, complexity: 1 },
  { id: "как-how", kind: "function-word", name: "как - how (Как дела?)", words: ["как"], requires: [], frequency: 5, complexity: 1 },

  // === Stage 2: gender ===
  { id: "noun-gender", kind: "grammar", name: "Gender from the ending: consonant (он), а/я (она), о/е (оно)", requires: ["pronoun-subject"], frequency: 5, complexity: 2, note: "дом is he, вода is she, метро is it. We can usually tell from the last letter, so let them try a word they haven't met." },
  { id: "possessive-gender", kind: "function-word", name: "мой, моя, моё (and твой, наш, ваш): which one depends on what's owned", words: ["мой", "моя", "моё", "мои", "твой", "твоя", "твоё", "твои", "наш", "наша", "наше", "наши", "ваш", "ваша", "ваше", "ваши"], requires: ["noun-gender"], frequency: 5, complexity: 2, note: "Compare мой дом and моя мама, and ask how we choose. We go by what's owned, not by the owner." },
  { id: "adj-agreement", kind: "grammar", name: "Adjectives agree: новый, новая, новое, новые", requires: ["noun-gender"], frequency: 5, complexity: 2, note: "They choose between мой and моя, so ask them to predict what happens to новый. It's the same idea with more words." },

  // === Stage 3: verbs in the present ===
  { id: "verb-families", kind: "grammar", name: "A verb's name ends in -ть (знать, говорить), and you change the ending to say who", requires: ["pronoun-subject"], frequency: 5, complexity: 2, note: "They'll have знаю, хочу and говорю as separate words. Show them the names знать and говорить next to forms they use, and ask what stays the same and what changes. Then give them a name they haven't met, играть, and ask how they'd say I play and you play. From here on, give a new verb by its name." },
  { id: "verb-1st-conj", kind: "grammar", name: "The знать family: знаю, знаешь, знает, знаем, знаете, знают", requires: ["verb-families"], frequency: 5, complexity: 3, note: "Practise one ending on several verbs (знаю, играю, работаю), then the next, each time in a sentence they'd say." },
  { id: "verb-2nd-conj", kind: "grammar", name: "The говорить family: говорю, говоришь, говорит... говорят", requires: ["verb-1st-conj"], frequency: 5, complexity: 3, note: "Put говоришь next to знаешь: here we write и where the first family has е. From one form they can work out most of the others." },
  { id: "verb-irregular", kind: "grammar", name: "Verbs of their own: хочу, хочешь, хотим; ем, ешь, едим", requires: ["verb-1st-conj"], frequency: 5, complexity: 3 },
  { id: "verb-infinitive", kind: "grammar", name: "An infinitive after хочу, могу, люблю (хочу спать)", requires: ["verb-irregular"], frequency: 5, complexity: 2, note: "They already know the verb's name, so after хочу спать and хочу есть, ask what happened to the English *to*." },
  { id: "ты-вы", kind: "grammar", name: "ты for friends, вы for strangers and more than one", requires: ["verb-1st-conj"], frequency: 5, complexity: 2 },
  { id: "меня-зовут", kind: "grammar", name: "Меня зовут... (me they-call), built from its parts", requires: ["verb-1st-conj"], frequency: 4, complexity: 2, note: "They learn it whole in the first session. Once they know the ending -ут, take it apart: *they call me*." },

  // === Stage 4: the first cases ===
  { id: "acc-case", kind: "grammar", name: "Accusative, what you act on: вода → воду (things that end in a consonant or о don't change)", requires: ["noun-gender", "verb-infinitive"], frequency: 5, complexity: 3, note: "хочу воду, люблю Москву. It's an early example of case-endings." },
  { id: "можно-request", kind: "function-word", name: "Можно...? - may I, can I have (Можно кофе?)", words: ["можно"], requires: ["acc-case"], frequency: 5, complexity: 1 },
  { id: "prep-location", kind: "grammar", name: "Where: в / на + -е (в Москве, на работе)", requires: ["noun-gender", "где-where"], frequency: 5, complexity: 3, words: ["в", "на"], note: "в Москве, на работе. This is their second changed ending, so go on to case-endings soon after." },
  { id: "case-endings", kind: "grammar", name: "We change a noun's ending to show its job in the sentence, and each set of endings is called a case", requires: ["acc-case", "prep-location"], frequency: 5, complexity: 3, note: "They've met хочу воду and в Москве as two small changes. Put one noun side by side (Москва, люблю Москву, в Москве) and ask why the ending changes. In English we do this with *he* and *him*. After this, introduce each new ending by its job." },
  { id: "instr-с", kind: "grammar", name: "With: с + -ом / -ой (кофе с молоком, со мной)", requires: ["case-endings"], frequency: 4, complexity: 3, words: ["с", "со", "мной", "тобой", "ним", "ней", "нами", "вами", "ними"], note: "кофе с молоком, чай с лимоном, then с мамой. It's their first new ending after case-endings, so ask what its job is." },

  // === Stage 5: having, not having, liking, needing ===
  { id: "у-меня-есть", kind: "grammar", name: "у меня (есть) - I have (at me there is)", requires: ["no-be-present"], frequency: 5, complexity: 2, words: ["у", "есть"], note: "у меня есть брат is word for word *at me there is a brother*. Then try у тебя, and let them build the question." },
  { id: "pronoun-genitive", kind: "function-word", name: "меня, тебя, его, её, нас, вас, их (after у, нет)", words: ["меня", "тебя", "его", "её", "нас", "вас", "их", "него", "неё", "них"], requires: ["у-меня-есть"], frequency: 5, complexity: 2 },
  { id: "genitive", kind: "grammar", name: "Genitive: none of, of (нет воды, чашка кофе, у мамы)", requires: ["у-меня-есть", "case-endings"], frequency: 5, complexity: 3, note: "We use one ending in нет воды, чашка чая and у мамы. Let them use two of these before you tell them that a case can have several jobs." },
  { id: "нет-genitive", kind: "function-word", name: "нет + genitive - there isn't any (у меня нет времени)", words: ["нет"], requires: ["genitive"], frequency: 5, complexity: 2 },
  { id: "dative-pronoun", kind: "function-word", name: "мне, тебе, ему, ей, нам, вам, им - to me, to you...", words: ["мне", "тебе", "ему", "ей", "нам", "вам", "им"], requires: ["у-меня-есть"], frequency: 5, complexity: 2 },
  { id: "мне-нравится", kind: "grammar", name: "Мне нравится - I like (it pleases me); нравятся for more than one", requires: ["dative-pronoun", "reflexive-ся"], frequency: 5, complexity: 3, note: "мне нравится город is word for word *to me pleases the city*. Then try it with more than one city, and ask why the verb changed." },
  { id: "мне-надо", kind: "grammar", name: "Мне надо / нужно / можно / нельзя + infinitive", requires: ["dative-pronoun", "verb-infinitive"], frequency: 5, complexity: 2, words: ["надо", "нужно", "нельзя"], note: "After two or three (мне нравится, мне надо, мне холодно), ask what they have in common: whoever feels or needs something is *to me*. Then give them скучно and let them say they're bored." },
  { id: "reflexive-ся", kind: "grammar", name: "Verbs with -ся (учусь, нравится, называется)", requires: ["verb-2nd-conj"], frequency: 4, complexity: 2, note: "учусь, нравится, называется. -ся once meant *oneself*, and in most verbs we now just learn it as part of the word." },

  // === Stage 6: the past, then aspect ===
  { id: "past-tense", kind: "grammar", name: "Past: -л, -ла, -ло, -ли, by gender, the same for every person", requires: ["verb-1st-conj"], frequency: 5, complexity: 2, note: "After я знал, ты знал and он знал, show them она знала. They'll expect a different ending for each person, so let them find out what we change it for." },
  { id: "past-быть", kind: "grammar", name: "был, была, было, были", requires: ["past-tense"], frequency: 5, complexity: 1 },
  { id: "aspect-past", kind: "grammar", name: "Aspect in the past: читал (the reading) vs прочитал (done)", requires: ["past-tense"], frequency: 5, complexity: 5, note: "Take one pair, читал and прочитал or делал and сделал, and let them use each in a sentence that needs it. Then ask what they add with the second one (they finished). In English we leave that to the rest of the sentence. Then try a pair they haven't met." },

  // === Stage 7: the future, and asking people to do things ===
  { id: "future-буду", kind: "grammar", name: "буду + infinitive - the future of doing (буду работать)", requires: ["past-быть", "verb-infinitive"], frequency: 4, complexity: 2 },
  { id: "future-perfective", kind: "grammar", name: "Perfective present = future, done (сделаю, куплю)", requires: ["aspect-past"], frequency: 5, complexity: 4, note: "сделаю looks like a present. Ask whether you can be in the middle of something and have finished it, and they can work out that it's the future." },
  { id: "imperative", kind: "grammar", name: "Asking someone to do something: скажи(те), читай(те)", requires: ["verb-2nd-conj"], frequency: 4, complexity: 3 },
  { id: "давай-lets", kind: "function-word", name: "давай(те) - let's (давай поговорим)", words: ["давай", "давайте"], requires: ["imperative"], frequency: 5, complexity: 2 },

  // === Stage 8: going places ===
  { id: "motion-идти-ехать", kind: "grammar", name: "Going on foot (иду) or by transport (еду)", requires: ["verb-1st-conj"], frequency: 5, complexity: 3, note: "In English we say *going* for both. Ask how they get to the shop, and how they get to work." },
  { id: "куда-direction", kind: "grammar", name: "Where to: куда, в/на + accusative (в Москву), домой", requires: ["motion-идти-ехать", "acc-case"], frequency: 5, complexity: 3, words: ["куда", "домой"], note: "Compare я в Москве and я еду в Москву: the same в, with two endings they know. Ask why the ending changed." },
  { id: "motion-ходить", kind: "grammar", name: "There and back, or as a habit: хожу, езжу", requires: ["motion-идти-ехать", "past-tense"], frequency: 4, complexity: 4, note: "Compare иду в школу and хожу в школу. In English we have a pair like it: *I'm going*, *I go*." },

  // === Stage 9: filling it out ===
  { id: "pronoun-accusative", kind: "function-word", name: "меня, тебя, его, её... as objects (Я тебя люблю)", words: ["меня", "тебя", "его", "её", "нас", "вас", "их"], requires: ["acc-case", "pronoun-genitive"], frequency: 5, complexity: 2 },
  { id: "acc-animate", kind: "grammar", name: "People and animals as objects: вижу брата", requires: ["acc-case", "genitive"], frequency: 4, complexity: 3, note: "Compare вижу дом and вижу брата. Then give them кот and стол, and ask how they chose." },
  { id: "dative-noun", kind: "grammar", name: "To or for someone: маме, другу", requires: ["dative-pronoun", "case-endings"], frequency: 4, complexity: 3 },
  { id: "prep-about", kind: "grammar", name: "About: о + prepositional (о маме, обо мне)", requires: ["prep-location"], frequency: 3, complexity: 2, words: ["о", "об", "обо"] },
  { id: "noun-plural", kind: "grammar", name: "Plurals: -ы / -и, -а (магазины, книги, города)", requires: ["noun-gender"], frequency: 5, complexity: 3 },
  { id: "numbers", kind: "grammar", name: "Numbers one to ten, and сколько", requires: ["noun-gender"], frequency: 5, complexity: 2, words: ["один", "одна", "одно", "два", "две", "три", "четыре", "пять", "шесть", "семь", "восемь", "девять", "десять", "сколько"] },
  { id: "gen-plural", kind: "grammar", name: "Counting: 1 + plain, 2-4 + genitive singular, 5+ genitive plural", requires: ["numbers", "genitive", "noun-plural"], frequency: 4, complexity: 5, note: "один час, два часа, пять часов: ask what changes, and after which numbers. Then talk about prices." },
  { id: "adj-cases", kind: "grammar", name: "Adjectives in the other cases (в новом доме, хорошую книгу)", requires: ["adj-agreement", "genitive", "prep-location"], frequency: 4, complexity: 4 },
  { id: "что-that", kind: "function-word", name: "что - that, joining clauses (Я думаю, что...)", words: ["что"], requires: ["что-what", "verb-1st-conj"], frequency: 5, complexity: 2 },
  { id: "потому-что", kind: "function-word", name: "почему / потому что - why / because", words: ["почему", "потому что"], requires: ["что-that"], frequency: 5, complexity: 2 },
  { id: "если-if", kind: "function-word", name: "если - if", words: ["если"], requires: ["что-that"], frequency: 4, complexity: 2 },
  { id: "который", kind: "grammar", name: "который - who, which (the one that), agreeing", requires: ["adj-cases"], frequency: 4, complexity: 4, words: ["который", "которая", "которое", "которые"] },
  { id: "когда-when", kind: "function-word", name: "когда - when", words: ["когда"], requires: ["past-tense"], frequency: 4, complexity: 1 },

  // === Words ===
  // Nouns: base is the plain form (nominative). Forms keyed by case.
  { id: "кофе", kind: "word", name: "кофе - coffee", pos: "noun", gender: "м", requires: [], frequency: 5, complexity: 1, forms: { base: ["кофе"] } },
  { id: "чай", kind: "word", name: "чай - tea", pos: "noun", gender: "м", requires: [], frequency: 5, complexity: 1, forms: { base: ["чай"], "prep-location": ["чае"], genitive: ["чая", "чаю"], "instr-с": ["чаем"], "dative-noun": ["чаю"], "noun-plural": ["чаи"] } },
  { id: "вода", kind: "word", name: "вода - water", pos: "noun", gender: "ж", requires: [], frequency: 5, complexity: 1, forms: { base: ["вода"], "acc-case": ["воду"], "prep-location": ["воде"], genitive: ["воды"], "instr-с": ["водой"] } },
  { id: "молоко", kind: "word", name: "молоко - milk", pos: "noun", gender: "ср", requires: [], frequency: 4, complexity: 1, forms: { base: ["молоко"], "prep-location": ["молоке"], genitive: ["молока"], "instr-с": ["молоком"] } },
  { id: "сахар", kind: "word", name: "сахар - sugar", pos: "noun", gender: "м", requires: [], frequency: 3, complexity: 1, forms: { base: ["сахар"], genitive: ["сахара"], "instr-с": ["сахаром"] } },
  { id: "лимон", kind: "word", name: "лимон - lemon", pos: "noun", gender: "м", requires: [], frequency: 3, complexity: 1, forms: { base: ["лимон"], genitive: ["лимона"], "instr-с": ["лимоном"], "noun-plural": ["лимоны"], "gen-plural": ["лимонов"] } },
  { id: "сок", kind: "word", name: "сок - juice", pos: "noun", gender: "м", requires: [], frequency: 3, complexity: 1, forms: { base: ["сок"], genitive: ["сока"], "instr-с": ["соком"] } },
  { id: "хлеб", kind: "word", name: "хлеб - bread", pos: "noun", gender: "м", requires: [], frequency: 4, complexity: 1, forms: { base: ["хлеб"], genitive: ["хлеба"], "instr-с": ["хлебом"] } },
  { id: "сыр", kind: "word", name: "сыр - cheese", pos: "noun", gender: "м", requires: [], frequency: 3, complexity: 1, forms: { base: ["сыр"], genitive: ["сыра"], "instr-с": ["сыром"] } },
  { id: "пиво", kind: "word", name: "пиво - beer", pos: "noun", gender: "ср", requires: [], frequency: 3, complexity: 1, forms: { base: ["пиво"], genitive: ["пива"] } },
  { id: "вино", kind: "word", name: "вино - wine", pos: "noun", gender: "ср", requires: [], frequency: 3, complexity: 1, forms: { base: ["вино"], genitive: ["вина"], "noun-plural": ["вина"] } },
  { id: "яблоко", kind: "word", name: "яблоко - apple", pos: "noun", gender: "ср", requires: [], frequency: 3, complexity: 1, forms: { base: ["яблоко"], genitive: ["яблока"], "noun-plural": ["яблоки"], "gen-plural": ["яблок"] } },
  { id: "счёт", kind: "word", name: "счёт - the bill", pos: "noun", gender: "м", requires: [], frequency: 3, complexity: 1, forms: { base: ["счёт"], genitive: ["счёта"] } },
  { id: "кафе", kind: "word", name: "кафе - café", pos: "noun", gender: "ср", requires: [], frequency: 4, complexity: 1, forms: { base: ["кафе"] } },
  { id: "метро", kind: "word", name: "метро - the metro", pos: "noun", gender: "ср", requires: [], frequency: 4, complexity: 1, forms: { base: ["метро"] } },
  { id: "такси", kind: "word", name: "такси - taxi", pos: "noun", gender: "ср", requires: [], frequency: 4, complexity: 1, forms: { base: ["такси"] } },
  { id: "ресторан", kind: "word", name: "ресторан - restaurant", pos: "noun", gender: "м", requires: [], frequency: 3, complexity: 1, forms: { base: ["ресторан"], "prep-location": ["ресторане"], genitive: ["ресторана"], "noun-plural": ["рестораны"], "gen-plural": ["ресторанов"] } },
  { id: "магазин", kind: "word", name: "магазин - shop", pos: "noun", gender: "м", requires: [], frequency: 5, complexity: 1, forms: { base: ["магазин"], "prep-location": ["магазине"], genitive: ["магазина"], "noun-plural": ["магазины"], "gen-plural": ["магазинов"] } },
  { id: "банк", kind: "word", name: "банк - bank", pos: "noun", gender: "м", requires: [], frequency: 3, complexity: 1, forms: { base: ["банк"], "prep-location": ["банке"], genitive: ["банка"], "noun-plural": ["банки"] } },
  { id: "дом", kind: "word", name: "дом - house, home", pos: "noun", gender: "м", requires: [], frequency: 5, complexity: 1, forms: { base: ["дом"], "prep-location": ["доме"], genitive: ["дома"], "instr-с": ["домом"], "noun-plural": ["дома"], "gen-plural": ["домов"] } },
  { id: "работа", kind: "word", name: "работа - work, job", pos: "noun", gender: "ж", requires: [], frequency: 5, complexity: 1, forms: { base: ["работа"], "acc-case": ["работу"], "prep-location": ["работе"], genitive: ["работы"], "instr-с": ["работой"] } },
  { id: "книга", kind: "word", name: "книга - book", pos: "noun", gender: "ж", requires: [], frequency: 4, complexity: 1, forms: { base: ["книга"], "acc-case": ["книгу"], "prep-location": ["книге"], genitive: ["книги"], "instr-с": ["книгой"], "noun-plural": ["книги"], "gen-plural": ["книг"] } },
  { id: "машина", kind: "word", name: "машина - car", pos: "noun", gender: "ж", requires: [], frequency: 4, complexity: 1, forms: { base: ["машина"], "acc-case": ["машину"], "prep-location": ["машине"], genitive: ["машины"], "instr-с": ["машиной"], "noun-plural": ["машины"], "gen-plural": ["машин"] } },
  { id: "телефон", kind: "word", name: "телефон - phone", pos: "noun", gender: "м", requires: [], frequency: 4, complexity: 1, forms: { base: ["телефон"], "prep-location": ["телефоне"], genitive: ["телефона"], "instr-с": ["телефоном"], "noun-plural": ["телефоны"] } },
  { id: "Москва", kind: "word", name: "Москва - Moscow", pos: "noun", gender: "ж", requires: [], frequency: 4, complexity: 1, forms: { base: ["москва"], "acc-case": ["москву"], "prep-location": ["москве"], genitive: ["москвы"] } },
  { id: "город", kind: "word", name: "город - city, town", pos: "noun", gender: "м", requires: [], frequency: 4, complexity: 1, forms: { base: ["город"], "prep-location": ["городе"], genitive: ["города"], "noun-plural": ["города"], "gen-plural": ["городов"] } },
  { id: "улица", kind: "word", name: "улица - street", pos: "noun", gender: "ж", requires: [], frequency: 4, complexity: 1, forms: { base: ["улица"], "acc-case": ["улицу"], "prep-location": ["улице"], genitive: ["улицы"], "noun-plural": ["улицы"], "gen-plural": ["улиц"] } },
  { id: "мама", kind: "word", name: "мама - mum", pos: "noun", gender: "ж", requires: [], frequency: 5, complexity: 1, forms: { base: ["мама"], "acc-case": ["маму"], "prep-about": ["маме"], genitive: ["мамы"], "instr-с": ["мамой"], "dative-noun": ["маме"] } },
  { id: "папа", kind: "word", name: "папа - dad", pos: "noun", gender: "м", requires: [], frequency: 5, complexity: 1, forms: { base: ["папа"], "acc-case": ["папу"], "prep-about": ["папе"], genitive: ["папы"], "instr-с": ["папой"], "dative-noun": ["папе"] } },
  { id: "брат", kind: "word", name: "брат - brother", pos: "noun", gender: "м", requires: [], frequency: 4, complexity: 1, forms: { base: ["брат"], "acc-animate": ["брата"], genitive: ["брата"], "instr-с": ["братом"], "dative-noun": ["брату"], "noun-plural": ["братья"], "gen-plural": ["братьев"] } },
  { id: "сестра", kind: "word", name: "сестра - sister", pos: "noun", gender: "ж", requires: [], frequency: 4, complexity: 1, forms: { base: ["сестра"], "acc-case": ["сестру"], genitive: ["сестры"], "instr-с": ["сестрой"], "dative-noun": ["сестре"], "noun-plural": ["сёстры"], "gen-plural": ["сестёр"] } },
  { id: "друг", kind: "word", name: "друг - friend", pos: "noun", gender: "м", requires: [], frequency: 5, complexity: 1, forms: { base: ["друг"], "acc-animate": ["друга"], genitive: ["друга"], "instr-с": ["другом"], "dative-noun": ["другу"], "noun-plural": ["друзья"], "gen-plural": ["друзей"] } },
  { id: "подруга", kind: "word", name: "подруга - friend (a woman)", pos: "noun", gender: "ж", requires: [], frequency: 4, complexity: 1, forms: { base: ["подруга"], "acc-case": ["подругу"], genitive: ["подруги"], "instr-с": ["подругой"], "dative-noun": ["подруге"], "noun-plural": ["подруги"] } },
  { id: "студент", kind: "word", name: "студент - student", pos: "noun", gender: "м", requires: [], frequency: 3, complexity: 1, forms: { base: ["студент", "студентка"], "acc-animate": ["студента"], "noun-plural": ["студенты"] } },
  { id: "турист", kind: "word", name: "турист - tourist", pos: "noun", gender: "м", requires: [], frequency: 3, complexity: 1, forms: { base: ["турист", "туристка"], "noun-plural": ["туристы"] } },
  { id: "человек", kind: "word", name: "человек - person", pos: "noun", gender: "м", requires: [], frequency: 5, complexity: 2, forms: { base: ["человек"], "acc-animate": ["человека"], "noun-plural": ["люди"], "gen-plural": ["людей", "человек"] } },
  { id: "время", kind: "word", name: "время - time", pos: "noun", gender: "ср", requires: [], frequency: 5, complexity: 2, forms: { base: ["время"], genitive: ["времени"] } },
  { id: "деньги", kind: "word", name: "деньги - money (always plural)", pos: "noun", requires: [], frequency: 4, complexity: 2, forms: { base: ["деньги"], genitive: ["денег"] } },
  { id: "вопрос", kind: "word", name: "вопрос - question", pos: "noun", gender: "м", requires: [], frequency: 4, complexity: 1, forms: { base: ["вопрос"], genitive: ["вопроса"], "noun-plural": ["вопросы"], "gen-plural": ["вопросов"] } },
  { id: "проблема", kind: "word", name: "проблема - problem", pos: "noun", gender: "ж", requires: [], frequency: 4, complexity: 1, forms: { base: ["проблема"], "acc-case": ["проблему"], genitive: ["проблемы"], "noun-plural": ["проблемы"], "gen-plural": ["проблем"] } },
  { id: "язык", kind: "word", name: "язык - language, tongue", pos: "noun", gender: "м", requires: [], frequency: 4, complexity: 1, forms: { base: ["язык"], "prep-location": ["языке"], genitive: ["языка"], "noun-plural": ["языки"] } },
  { id: "день", kind: "word", name: "день - day", pos: "noun", gender: "м", requires: [], frequency: 5, complexity: 2, forms: { base: ["день"], genitive: ["дня"], "noun-plural": ["дни"], "gen-plural": ["дней"] } },
  { id: "неделя", kind: "word", name: "неделя - week", pos: "noun", gender: "ж", requires: [], frequency: 4, complexity: 1, forms: { base: ["неделя"], "acc-case": ["неделю"], "prep-location": ["неделе"], genitive: ["недели"], "gen-plural": ["недель"] } },
  { id: "дела", kind: "word", name: "дела - things, affairs (Как дела?)", pos: "noun", requires: [], frequency: 5, complexity: 1, forms: { base: ["дела"] } },

  // Verbs: base is the infinitive.
  { id: "знать", kind: "word", name: "знать - know", pos: "verb", requires: [], frequency: 5, complexity: 1, forms: { base: ["знать"], "verb-1st-conj": ["знаю", "знаешь", "знает", "знаем", "знаете", "знают"], "past-tense": ["знал", "знала", "знали"] } },
  { id: "делать", kind: "word", name: "делать - do, make", pos: "verb", requires: [], frequency: 5, complexity: 1, forms: { base: ["делать"], "verb-1st-conj": ["делаю", "делаешь", "делает", "делаем", "делаете", "делают"], "past-tense": ["делал", "делала", "делали"], imperative: ["делай", "делайте"] } },
  { id: "сделать", kind: "word", name: "сделать - do, get done (perfective of делать)", pos: "verb", requires: [], frequency: 4, complexity: 2, forms: { base: ["сделать"], "future-perfective": ["сделаю", "сделаешь", "сделает", "сделаем", "сделаете", "сделают"], "past-tense": ["сделал", "сделала", "сделали"], imperative: ["сделай", "сделайте"] } },
  { id: "понимать", kind: "word", name: "понимать - understand", pos: "verb", requires: [], frequency: 5, complexity: 1, forms: { base: ["понимать"], "verb-1st-conj": ["понимаю", "понимаешь", "понимает", "понимаем", "понимаете", "понимают"], "past-tense": ["понимал", "понимала", "понимали"] } },
  { id: "читать", kind: "word", name: "читать - read", pos: "verb", requires: [], frequency: 4, complexity: 1, forms: { base: ["читать"], "verb-1st-conj": ["читаю", "читаешь", "читает", "читаем", "читаете", "читают"], "past-tense": ["читал", "читала", "читали"], imperative: ["читай", "читайте"] } },
  { id: "прочитать", kind: "word", name: "прочитать - read (to the end; perfective of читать)", pos: "verb", requires: [], frequency: 3, complexity: 2, forms: { base: ["прочитать"], "future-perfective": ["прочитаю", "прочитаешь", "прочитает", "прочитаем", "прочитаете", "прочитают"], "past-tense": ["прочитал", "прочитала", "прочитали"] } },
  { id: "работать", kind: "word", name: "работать - work", pos: "verb", requires: [], frequency: 5, complexity: 1, forms: { base: ["работать"], "verb-1st-conj": ["работаю", "работаешь", "работает", "работаем", "работаете", "работают"], "past-tense": ["работал", "работала", "работали"] } },
  { id: "думать", kind: "word", name: "думать - think", pos: "verb", requires: [], frequency: 5, complexity: 1, forms: { base: ["думать"], "verb-1st-conj": ["думаю", "думаешь", "думает", "думаем", "думаете", "думают"], "past-tense": ["думал", "думала", "думали"] } },
  { id: "слушать", kind: "word", name: "слушать - listen", pos: "verb", requires: [], frequency: 4, complexity: 1, forms: { base: ["слушать"], "verb-1st-conj": ["слушаю", "слушаешь", "слушает", "слушаем", "слушаете", "слушают"], imperative: ["слушай", "слушайте"] } },
  { id: "жить", kind: "word", name: "жить - live", pos: "verb", requires: [], frequency: 5, complexity: 2, forms: { base: ["жить"], "verb-1st-conj": ["живу", "живёшь", "живёт", "живём", "живёте", "живут"], "past-tense": ["жил", "жила", "жили"] } },
  { id: "звать", kind: "word", name: "звать - call (меня зовут: I'm called)", pos: "verb", requires: [], frequency: 4, complexity: 2, forms: { base: ["звать"], "меня-зовут": ["зовут"], "verb-1st-conj": ["зову", "зовёшь", "зовёт"], "past-tense": ["звали"] } },
  { id: "писать", kind: "word", name: "писать - write", pos: "verb", requires: [], frequency: 4, complexity: 2, forms: { base: ["писать"], "verb-1st-conj": ["пишу", "пишешь", "пишет", "пишем", "пишете", "пишут"], "past-tense": ["писал", "писала", "писали"], imperative: ["пиши", "пишите"] } },
  { id: "написать", kind: "word", name: "написать - write (done; perfective of писать)", pos: "verb", requires: [], frequency: 3, complexity: 2, forms: { base: ["написать"], "future-perfective": ["напишу", "напишешь", "напишет", "напишем", "напишете", "напишут"], "past-tense": ["написал", "написала", "написали"], imperative: ["напиши", "напишите"] } },
  { id: "мочь", kind: "word", name: "мочь - can, be able", pos: "verb", requires: [], frequency: 5, complexity: 2, forms: { base: ["мочь"], "verb-irregular": ["могу", "можешь", "может", "можем", "можете", "могут"], "past-tense": ["мог", "могла", "могли"] } },
  { id: "говорить", kind: "word", name: "говорить - speak, say", pos: "verb", requires: [], frequency: 5, complexity: 1, forms: { base: ["говорить"], "verb-2nd-conj": ["говорю", "говоришь", "говорит", "говорим", "говорите", "говорят"], "past-tense": ["говорил", "говорила", "говорили"], imperative: ["говори"] } },
  { id: "сказать", kind: "word", name: "сказать - say, tell (once; perfective of говорить)", pos: "verb", requires: [], frequency: 5, complexity: 2, forms: { base: ["сказать"], "future-perfective": ["скажу", "скажешь", "скажет", "скажем", "скажете", "скажут"], "past-tense": ["сказал", "сказала", "сказали"], imperative: ["скажи", "скажите"] } },
  { id: "любить", kind: "word", name: "любить - love, like", pos: "verb", requires: [], frequency: 5, complexity: 2, forms: { base: ["любить"], "verb-2nd-conj": ["люблю", "любишь", "любит", "любим", "любите", "любят"], "past-tense": ["любил", "любила", "любили"] } },
  { id: "смотреть", kind: "word", name: "смотреть - watch, look", pos: "verb", requires: [], frequency: 4, complexity: 1, forms: { base: ["смотреть"], "verb-2nd-conj": ["смотрю", "смотришь", "смотрит", "смотрим", "смотрят"], "past-tense": ["смотрел", "смотрела", "смотрели"], imperative: ["смотри"] } },
  { id: "видеть", kind: "word", name: "видеть - see", pos: "verb", requires: [], frequency: 5, complexity: 2, forms: { base: ["видеть"], "verb-2nd-conj": ["вижу", "видишь", "видит", "видим", "видите", "видят"], "past-tense": ["видел", "видела", "видели"] } },
  { id: "стоить", kind: "word", name: "стоить - cost (Сколько стоит?)", pos: "verb", requires: [], frequency: 4, complexity: 1, forms: { base: ["стоить"], "verb-2nd-conj": ["стоит", "стоят"], "past-tense": ["стоил", "стоила", "стоило", "стоили"] } },
  { id: "хотеть", kind: "word", name: "хотеть - want", pos: "verb", requires: [], frequency: 5, complexity: 2, forms: { base: ["хотеть"], "verb-irregular": ["хочу", "хочешь", "хочет", "хотим", "хотите", "хотят"], "past-tense": ["хотел", "хотела", "хотели"] } },
  { id: "есть", kind: "word", name: "есть - eat", pos: "verb", requires: [], frequency: 4, complexity: 2, forms: { base: ["есть"], "verb-irregular": ["ем", "ешь", "ест", "едим", "едите", "едят"], "past-tense": ["ел", "ела", "ели"] } },
  { id: "пить", kind: "word", name: "пить - drink", pos: "verb", requires: [], frequency: 4, complexity: 2, forms: { base: ["пить"], "verb-1st-conj": ["пью", "пьёшь", "пьёт", "пьём", "пьёте", "пьют"], "past-tense": ["пил", "пила", "пили"] } },
  { id: "покупать", kind: "word", name: "покупать - buy", pos: "verb", requires: [], frequency: 3, complexity: 1, forms: { base: ["покупать"], "verb-1st-conj": ["покупаю", "покупаешь", "покупает", "покупаем", "покупаете", "покупают"], "past-tense": ["покупал", "покупала", "покупали"] } },
  { id: "купить", kind: "word", name: "купить - buy (done; perfective of покупать)", pos: "verb", requires: [], frequency: 4, complexity: 2, forms: { base: ["купить"], "future-perfective": ["куплю", "купишь", "купит", "купим", "купите", "купят"], "past-tense": ["купил", "купила", "купили"], imperative: ["купи"] } },
  { id: "учиться", kind: "word", name: "учиться - study, learn", pos: "verb", requires: [], frequency: 4, complexity: 2, forms: { base: ["учиться"], "reflexive-ся": ["учусь", "учишься", "учится", "учимся", "учитесь", "учатся", "учился", "училась", "учились"] } },
  { id: "нравиться", kind: "word", name: "нравиться - please (мне нравится: I like)", pos: "verb", requires: [], frequency: 5, complexity: 2, forms: { base: ["нравиться"], "мне-нравится": ["нравится", "нравятся"], "past-tense": ["нравился", "нравилась", "нравилось", "нравились"] } },
  { id: "быть", kind: "word", name: "быть - be", pos: "verb", requires: [], frequency: 5, complexity: 2, forms: { base: ["быть"], "past-быть": ["был", "была", "было", "были"], "future-буду": ["буду", "будешь", "будет", "будем", "будете", "будут"] } },
  { id: "идти", kind: "word", name: "идти - go, walk (now, one way)", pos: "verb", requires: [], frequency: 5, complexity: 2, forms: { base: ["идти"], "motion-идти-ехать": ["иду", "идёшь", "идёт", "идём", "идёте", "идут"], "past-tense": ["шёл", "шла", "шли"], imperative: ["иди", "идите"] } },
  { id: "ехать", kind: "word", name: "ехать - go (by transport, now, one way)", pos: "verb", requires: [], frequency: 4, complexity: 2, forms: { base: ["ехать"], "motion-идти-ехать": ["еду", "едешь", "едет", "едем", "едете", "едут"], "past-tense": ["ехал", "ехала", "ехали"] } },
  { id: "ходить", kind: "word", name: "ходить - go, walk (there and back, or often)", pos: "verb", requires: [], frequency: 4, complexity: 3, forms: { base: ["ходить"], "motion-ходить": ["хожу", "ходишь", "ходит", "ходим", "ходите", "ходят"], "past-tense": ["ходил", "ходила", "ходили"] } },
  { id: "ездить", kind: "word", name: "ездить - go (by transport, there and back, or often)", pos: "verb", requires: [], frequency: 3, complexity: 3, forms: { base: ["ездить"], "motion-ходить": ["езжу", "ездишь", "ездит", "ездим", "ездите", "ездят"], "past-tense": ["ездил", "ездила", "ездили"] } },
  { id: "пойти", kind: "word", name: "пойти - set off, go (perfective; пойдём: let's go)", pos: "verb", requires: [], frequency: 4, complexity: 3, forms: { base: ["пойти"], "future-perfective": ["пойду", "пойдёшь", "пойдёт", "пойдём", "пойдёте", "пойдут"], "past-tense": ["пошёл", "пошла", "пошли"] } },

  // Adjectives: base is the masculine.
  { id: "новый", kind: "word", name: "новый - new", pos: "adj", requires: [], frequency: 4, complexity: 1, forms: { base: ["новый"], "adj-agreement": ["новая", "новое", "новые"], "adj-cases": ["нового", "новому", "новым", "новом", "новую", "новой", "новых"] } },
  { id: "хороший", kind: "word", name: "хороший - good", pos: "adj", requires: [], frequency: 5, complexity: 1, forms: { base: ["хороший"], "adj-agreement": ["хорошая", "хорошее", "хорошие"], "adj-cases": ["хорошего", "хорошему", "хорошим", "хорошем", "хорошую", "хорошей", "хороших"] } },
  { id: "большой", kind: "word", name: "большой - big", pos: "adj", requires: [], frequency: 4, complexity: 1, forms: { base: ["большой"], "adj-agreement": ["большая", "большое", "большие"], "adj-cases": ["большого", "большому", "большим", "большом", "большую", "больших"] } },
  { id: "маленький", kind: "word", name: "маленький - small", pos: "adj", requires: [], frequency: 4, complexity: 1, forms: { base: ["маленький"], "adj-agreement": ["маленькая", "маленькое", "маленькие"] } },
  { id: "русский", kind: "word", name: "русский - Russian", pos: "adj", requires: [], frequency: 5, complexity: 1, forms: { base: ["русский"], "adj-agreement": ["русская", "русское", "русские"], "adj-cases": ["русского", "русскому", "русским", "русском", "русскую", "русской", "русских"] } },
  { id: "английский", kind: "word", name: "английский - English", pos: "adj", requires: [], frequency: 4, complexity: 1, forms: { base: ["английский"], "adj-agreement": ["английская", "английское", "английские"] } },
  { id: "вкусный", kind: "word", name: "вкусный - tasty", pos: "adj", requires: [], frequency: 3, complexity: 1, forms: { base: ["вкусный"], "adj-agreement": ["вкусная", "вкусное", "вкусные"] } },
  { id: "холодный", kind: "word", name: "холодный - cold", pos: "adj", requires: [], frequency: 3, complexity: 1, forms: { base: ["холодный"], "adj-agreement": ["холодная", "холодное", "холодные"] } },
  { id: "горячий", kind: "word", name: "горячий - hot (to the touch)", pos: "adj", requires: [], frequency: 3, complexity: 1, forms: { base: ["горячий"], "adj-agreement": ["горячая", "горячее", "горячие"] } },
  { id: "рад", kind: "word", name: "рад - glad (рад, рада, рады)", pos: "adj", requires: [], frequency: 3, complexity: 1, forms: { base: ["рад"], "adj-agreement": ["рада", "рады"] } },

  // Everything else.
  { id: "привет", kind: "word", name: "привет - hi", pos: "other", requires: [], frequency: 5, complexity: 1, forms: { base: ["привет"] } },
  { id: "пока", kind: "word", name: "пока - bye", pos: "other", requires: [], frequency: 5, complexity: 1, forms: { base: ["пока"] } },
  { id: "здравствуйте", kind: "word", name: "здравствуйте - hello (to вы)", pos: "other", requires: [], frequency: 4, complexity: 2, forms: { base: ["здравствуйте", "здравствуй"] } },
  { id: "спасибо", kind: "word", name: "спасибо - thank you", pos: "other", requires: [], frequency: 5, complexity: 1, forms: { base: ["спасибо"] } },
  { id: "пожалуйста", kind: "word", name: "пожалуйста - please, you're welcome", pos: "other", requires: [], frequency: 5, complexity: 1, forms: { base: ["пожалуйста"] } },
  { id: "извините", kind: "word", name: "извините - excuse me, sorry", pos: "other", requires: [], frequency: 4, complexity: 1, forms: { base: ["извините", "извини"] } },
  { id: "да", kind: "word", name: "да - yes", pos: "other", requires: [], frequency: 5, complexity: 1, forms: { base: ["да"] } },
  { id: "конечно", kind: "word", name: "конечно - of course", pos: "adv", requires: [], frequency: 4, complexity: 1, forms: { base: ["конечно"] } },
  { id: "хорошо", kind: "word", name: "хорошо - well, fine, OK", pos: "adv", requires: [], frequency: 5, complexity: 1, forms: { base: ["хорошо"] } },
  { id: "плохо", kind: "word", name: "плохо - badly", pos: "adv", requires: [], frequency: 4, complexity: 1, forms: { base: ["плохо"] } },
  { id: "нормально", kind: "word", name: "нормально - fine, OK", pos: "adv", requires: [], frequency: 5, complexity: 1, forms: { base: ["нормально"] } },
  { id: "интересно", kind: "word", name: "интересно - interesting", pos: "adv", requires: [], frequency: 4, complexity: 1, forms: { base: ["интересно"] } },
  { id: "очень", kind: "word", name: "очень - very", pos: "adv", requires: [], frequency: 5, complexity: 1, forms: { base: ["очень"] } },
  { id: "тоже", kind: "word", name: "тоже - too, also", pos: "adv", requires: [], frequency: 5, complexity: 1, forms: { base: ["тоже"] } },
  { id: "здесь", kind: "word", name: "здесь - here", pos: "adv", requires: [], frequency: 5, complexity: 1, forms: { base: ["здесь", "тут"] } },
  { id: "там", kind: "word", name: "там - there", pos: "adv", requires: [], frequency: 5, complexity: 1, forms: { base: ["там"] } },
  { id: "сейчас", kind: "word", name: "сейчас - now (said щас)", pos: "adv", requires: [], frequency: 5, complexity: 1, forms: { base: ["сейчас"] } },
  { id: "сегодня", kind: "word", name: "сегодня - today (the г said в)", pos: "adv", requires: [], frequency: 5, complexity: 1, forms: { base: ["сегодня"] } },
  { id: "завтра", kind: "word", name: "завтра - tomorrow", pos: "adv", requires: [], frequency: 5, complexity: 1, forms: { base: ["завтра"] } },
  { id: "вчера", kind: "word", name: "вчера - yesterday", pos: "adv", requires: [], frequency: 5, complexity: 1, forms: { base: ["вчера"] } },
  { id: "уже", kind: "word", name: "уже - already", pos: "adv", requires: [], frequency: 5, complexity: 1, forms: { base: ["уже"] } },
  { id: "ещё", kind: "word", name: "ещё - still, more, another", pos: "adv", requires: [], frequency: 5, complexity: 1, forms: { base: ["ещё"] } },
  { id: "много", kind: "word", name: "много - a lot", pos: "adv", requires: [], frequency: 5, complexity: 1, forms: { base: ["много"] } },
  { id: "немного", kind: "word", name: "немного - a little", pos: "adv", requires: [], frequency: 4, complexity: 1, forms: { base: ["немного", "чуть-чуть"] } },
  { id: "дома", kind: "word", name: "дома - at home", pos: "adv", requires: [], frequency: 4, complexity: 1, forms: { base: ["дома"] } },
  { id: "всё", kind: "word", name: "всё - everything; that's all", pos: "other", requires: [], frequency: 5, complexity: 1, forms: { base: ["всё"] } },
  { id: "ну", kind: "word", name: "ну - well (a filler)", pos: "other", requires: [], frequency: 5, complexity: 1, forms: { base: ["ну"] } },
];

export const conceptsById = new Map(concepts.map((c) => [c.id, c]));

// The stages, for the progress page: a name for the learner, and the concept each
// one starts with.
export const stages: Array<[name: string, from: string]> = [
  ['First sentences, and the letters', 'cyrillic-reading'],
  ['Gender', 'noun-gender'],
  ['Verbs in the present', 'verb-families'],
  ['The first cases', 'acc-case'],
  ['Having, liking, needing', 'у-меня-есть'],
  ['The past', 'past-tense'],
  ['The future, and asking people to do things', 'future-буду'],
  ['Going places', 'motion-идти-ехать'],
  ['Filling it out', 'pronoun-accusative'],
];
