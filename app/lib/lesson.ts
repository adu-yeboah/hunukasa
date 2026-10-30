import { unitWords, type Vocab } from "./twi-course";

export const lessonId = (lang: string, sIdx: number, uIdx: number, lIdx: number) => lang + '-' + sIdx + '-' + uIdx + '-' + lIdx;

export function parseLessonId(id: string) {
  const parts = id.split("-");
  return { lang: parts[0], sIdx: Number(parts[1]), uIdx: Number(parts[2]), lIdx: Number(parts[3] ?? 0) };
}

/* Exercise generation from the verified unit vocabulary. Select-only today;
   the ladder engines (listen/build/culture/speak) hang off the same shapes. */

export type Exercise = {
  kind: "select" | "culture";
  prompt: string;
  answer: string;
  options: string[];
  explain: string;
};

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function parseTitle(title: string): [string, string] {
  const i = title.indexOf(" · ");
  return i === -1 ? [title, title] : [title.slice(0, i), title.slice(i + 3)];
}

function distractors(pool: Vocab[], exclude: string, side: "term" | "gloss", n: number) {
  return shuffle(pool.filter((w) => w[side] !== exclude))
    .slice(0, n)
    .map((w) => w[side]);
}

const fromVocab = (words: Vocab[], lIdx: number): Exercise[] => {
  const out: Exercise[] = [];
  words.forEach((w, i) => {
    const termToGloss = i % 2 === 0;
    out.push({
      kind: "select",
      prompt: termToGloss ? `How do you say “${w.gloss}”?` : `What does “${w.term}” mean?`,
      answer: termToGloss ? w.term : w.gloss,
      options: shuffle([
        termToGloss ? w.term : w.gloss,
        ...distractors(words, termToGloss ? w.term : w.gloss, termToGloss ? "term" : "gloss", 3),
      ]),
      explain: `“${w.term}” means ${w.gloss}.`,
    });
  });
  return out.slice(0, Math.max(5, Math.min(8, words.length + lIdx)));
};

export function getLessonExercises(unitId: string, lIdx: number): Exercise[] {
  void 0;
  const words = unitWords(unitId);
  if (words.length === 0) return [];
  // rotate the word list per lesson so each lesson leads with different words
  const rotated = [...words.slice(lIdx % words.length), ...words.slice(0, lIdx % words.length)];
  return fromVocab(rotated, lIdx);
}

/* checkpoint: one exercise per word across the whole unit (cap 6) */
export function getCheckpointExercises(unitId: string): Exercise[] {
  const words = unitWords(unitId);
  return fromVocab(words, 0).slice(0, 6);
}

/* review: mixed quiz from every learned word */
export function collectLearnedWords(completed: Record<string, true>): Vocab[] {
  return Object.keys(completed)
    .filter((id) => !id.endsWith("-cp"))
    .map((id) => {
      const parts = id.split("-");
      const unitId = `${parts[0]}-${parts[1]}-${parts[2]}`;
      const lIdx = Number(parts[3]);
      const rotated = unitWords(unitId);
      return rotated[(lIdx + Number(parts[2])) % Math.max(rotated.length, 1)];
    })
    .filter((w): w is Vocab => !!w);
}

export function buildReviewExercises(completed: Record<string, true>): Exercise[] {
  const pool = shuffle(collectLearnedWords(completed)).slice(0, 6);
  return pool.map((w, i) => {
    const term = w.term, gloss = w.gloss;
    const termToGloss = i % 2 === 0;
    return {
      kind: "select" as const,
      prompt: termToGloss ? `How do you say “${gloss}”?` : `What does “${term}” mean?`,
      answer: termToGloss ? term : gloss,
      options: shuffle([
        termToGloss ? term : gloss,
        ...distractors(pool, term, termToGloss ? "term" : "gloss", 3),
      ]),
      explain: `“${w.term}” means ${w.gloss}.`,
    };
  });
}


/* Per-unit culture exercises and dialogue intros, authored from the FSI
   notes (verbatim quotes). Source lines travel with each unit. */
export type DialogueLine = { twi: string; en: string };

export const UNIT_EXTRAS: Record<
  string,
  { source: string; dialogue?: DialogueLine[]; culture?: Exercise[] }
> = {
  "twi-1-0": {
    source: "FSI U2, pp. 14–15 · public domain",
    dialogue: [
      { twi: "Mã akyé", en: "Good morning. (I bid you dawning.)" },
      { twi: "Yaa nùà", en: "Yes, brother." },
      { twi: "Wò hó tẹ sétî?", en: "How are you?" },
      { twi: "Mɛ hó yɛ", en: "I'm fine." },
      { twi: "Na wò õṣɔ, wò hó tẹ sétî?", en: "And you, how are you?" },
      { twi: "Ofíe tẹ sɛ̀n?", en: "How is everything at home?" },
      { twi: "Ofíe dɛɛ bokɔɔ", en: "Everything is fine at home." },
    ],
    culture: [
      {
        kind: "culture",
        prompt: "It is dawn in Kumasi. You greet your auntie.",
        answer: "Mã akyé",
        options: ["Mã akyé", "Medaase", "Yaa nùà", "Ofíe dɛɛ bokɔɔ"],
        explain: "Mã akyé is the morning greeting; Yaa nùà is the reply, not the greeting.",
      },
      {
        kind: "culture",
        prompt: "Someone greets YOU first at dawn.",
        answer: "Yaa nùà",
        options: ["Yaa nùà", "Mã akyé", "Medaase", "Ofíe tẹ sɛ̀n?"],
        explain:
          "Yaa nùà acknowledges a greeting, used between people of similar age and status.",
      },
    ],
  },
  "twi-1-1": {
    source: "FSI U20, p. 192 · public domain",
    dialogue: [
      { twi: "Owùrà Mɛ́nsân, mɛdɛ mɛ nùà yi", en: "Mr. Mensah, I want to present my brother to you." },
      { twi: "Yɛfrɛ̀ wò sétî?", en: "What's your name?" },
      { twi: "Yɛfrɛ̀ mɛ Kwakú Bɔnsu", en: "My name is Kwaku Bonsu." },
      { twi: "Wòtẹ kùròm hà?", en: "Do you live in the city?" },
      { twi: "Dààbì, mɛ̀ntẹ hà. Mɛtẹ Kùmásɛ", en: "No, I don't live here. I live at Kumasi." },
    ],
  },
  "twi-1-2": {
    source: "FSI U2, pp. 16–23 · public domain",
    culture: [
      {
        kind: "culture",
        prompt: "Talking about YOUR child to a friend.",
        answer: "mɛ bà",
        options: ["mɛ bà", "wòn n̄ò bà", "yɛ bà", "nɛ bà"],
        explain: "Possessives change by vowel harmony: mɛ bà = my child.",
      },
    ],
  },
};


/* lang-first wrapper kept for the screens' call sites */
export function getLessonExercisesFor(lang: "twi", unitId: string, lIdx: number): Exercise[] {
  void lang;
  return getLessonExercises(unitId, lIdx);
}
