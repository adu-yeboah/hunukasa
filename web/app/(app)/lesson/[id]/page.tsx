"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";

import { MascotStar } from "@/components/MascotStar";
import { C } from "@/lib/constant";
import { playUnit, getPlayingId } from "@/lib/audio";
import {
  buildReviewExercises,
  getCheckpointExercises,
  getLessonExercises,
  UNIT_EXTRAS,
  type Exercise,
} from "@/lib/lesson";
import { completeLesson, useProgress } from "@/lib/progress";
import {
  checkAnswer,
  createSession,
  currentExercise,
  next,
  sessionAccuracy,
  sessionPassed,
  sessionXp,
  type SessionState,
} from "@/lib/session-engine";

/* Lesson: the full engine set. Select and culture share the option grid;
   build assembles a phrase from tiles; match pairs Twi with English.
   Checkpoint mode (id ends in -cp) drops hearts and needs 4/5 to pass.
   Review mode (id starts with review-) quizzes every learned word. */

function Heart({ filled }: { filled: boolean }) {
  return (
    <svg width={18} height={18} viewBox="0 0 24 24">
      <path
        d="M12 21C7 16.5 3 13.2 3 9a4.6 4.6 0 018-3.1A4.6 4.6 0 0119 9c0 4.2-4 7.5-7 12z"
        fill={filled ? C.gold : "none"}
        stroke={C.gold}
        strokeWidth={2}
      />
    </svg>
  );
}

/* Build: tile tray + answer row */
function BuildView({
  ex,
  state,
  setState,
}: {
  ex: Extract<Exercise, { kind: "build" }>;
  state: SessionState;
  setState: (s: SessionState) => void;
}) {
  const pickedTokens = state.picked ? state.picked.split(" ") : [];
  const available = ex.tiles.filter((t) => !pickedTokens.includes(t) || pickedTokens.indexOf(t) !== pickedTokens.lastIndexOf(t) ? pickedTokens.filter(x => x === t).length < ex.tiles.filter(x => x === t).length : true);
  // simpler: count usage
  const remaining = [...ex.tiles];
  pickedTokens.forEach((t) => {
    const i = remaining.indexOf(t);
    if (i > -1) remaining.splice(i, 1);
  });

  return (
    <div className="mt-6">
      <div
        className="min-h-16 rounded-2xl border-2 border-dashed p-3"
        style={{ borderColor: "#b8a888", background: "rgba(255,255,255,0.5)" }}
      >
        {pickedTokens.length === 0 ? (
          <p className="text-sm font-semibold text-charcoal/40">Tap the words in order…</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {pickedTokens.map((t, i) => (
              <span
                key={i}
                className="rounded-xl border-2 border-charcoal bg-indigo px-3 py-1.5 text-sm font-extrabold text-cream"
              >
                {t}
              </span>
            ))}
          </div>
        )}
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {remaining.map((t, i) => (
          <button
            key={i}
            onClick={() =>
              !state.checked && setState({ ...state, picked: [...pickedTokens, t].join(" ") })
            }
            className="key-3d rounded-xl border-2 border-charcoal bg-white px-4 py-2.5 text-sm font-extrabold text-charcoal"
          >
            {t}
          </button>
        ))}
      </div>
    </div>
  );
}

/* Match: two columns, tap Twi then English; correct pairs lock green */
function MatchView({
  ex,
  state,
  setState,
}: {
  ex: Extract<Exercise, { kind: "match" }>;
  state: SessionState;
  setState: (s: SessionState) => void;
}) {
  const [selTwi, setSelTwi] = useState<string | null>(null);
  const [matched, setMatched] = useState<string[]>([]);
  const [wrong, setWrong] = useState<string | null>(null);

  const twis = useMemo(() => [...ex.pairs.map((p) => p.term)].sort(), [ex]);
  const glosses = useMemo(() => [...ex.pairs.map((p) => p.gloss)].sort(), [ex]);

  const tryMatch = (gloss: string) => {
    if (!selTwi) return;
    const pair = ex.pairs.find((p) => p.term === selTwi);
    if (pair && pair.gloss === gloss) {
      const nextMatched = [...matched, selTwi];
      setMatched(nextMatched);
      setSelTwi(null);
      if (nextMatched.length === ex.pairs.length) {
        setTimeout(() => setState({ ...state, picked: "__matched__" }), 400);
      }
    } else {
      setWrong(gloss);
      setSelTwi(null);
      setTimeout(() => setWrong(null), 600);
    }
  };

  const isMatched = (term: string) => matched.includes(term);

  return (
    <div className="mt-6 grid grid-cols-2 gap-3">
      <div className="flex flex-col gap-2.5">
        <p className="text-[10px] font-black uppercase tracking-widest text-charcoal/50">Twi</p>
        {twis.map((t) => (
          <button
            key={t}
            onClick={() => !isMatched(t) && setSelTwi(t)}
            className="rounded-2xl border-2 px-4 py-4 text-base font-extrabold transition-colors"
            style={{
              background: isMatched(t) ? "#e9f4e4" : selTwi === t ? C.indigo : "#fff",
              borderColor: isMatched(t) ? "#3e7d32" : C.charcoal,
              color: isMatched(t) ? "#2e5e24" : selTwi === t ? "#fff" : C.charcoal,
              opacity: isMatched(t) ? 0.6 : 1,
            }}
          >
            {t}
          </button>
        ))}
      </div>
      <div className="flex flex-col gap-2.5">
        <p className="text-[10px] font-black uppercase tracking-widest text-charcoal/50">English</p>
        {glosses.map((g) => (
          <button
            key={g}
            onClick={() => !isMatched(g) && tryMatch(g)}
            className="rounded-2xl border-2 px-4 py-4 text-base font-extrabold transition-colors"
            style={{
              background: isMatched(g) ? "#e9f4e4" : "#fff",
              borderColor: C.charcoal,
              color: C.charcoal,
              opacity: isMatched(g) ? 0.6 : 1,
            }}
          >
            {g}
          </button>
        ))}
      </div>
      {wrong && <p className="text-sm font-bold text-terracotta">Not a pair. Try again.</p>}
    </div>
  );
}

export default function LessonPage() {
  const params = useParams<{ id: string }>();
  const id = decodeURIComponent(params.id ?? "");
  const isCheckpoint = id.endsWith("-cp");
  const isReview = id.startsWith("review-");
  const unitId = id.split("-").slice(0, 3).join("-");
  const lIdx = Number(id.split("-")[3] ?? 0);
  const router = useRouter();
  const { completed } = useProgress();
  const extras = UNIT_EXTRAS[unitId];
  const [mounted, setMounted] = useState(false);
  const playingId = getPlayingId();

  const exercises = useMemo(() => {
    if (!mounted) return [];
    if (isCheckpoint) return getCheckpointExercises(id.replace("-cp", ""));
    if (isReview) return buildReviewExercises(completed);
    const base = getLessonExercises(unitId, lIdx);
    return lIdx === 3 && extras?.culture ? [...base, ...extras.culture] : base;
    // completed intentionally excluded for review so the quiz is stable mid-play
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, extras, mounted, completed]);

  const [state, setState] = useState<SessionState>(() => createSession(exercises, isCheckpoint));

  useEffect(() => {
    setMounted(true);
  }, []);
  useEffect(() => {
    if (mounted) setState(createSession(exercises, isCheckpoint));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exercises]);

  const ex = currentExercise(state);
  const progress = Math.min(100, Math.round((state.idx / Math.max(state.queue.length, 1)) * 100));
  const correct = state.picked === ex?.answer;

  const finish = (s: SessionState) => {
    const xp = sessionXp(s);
    if (!isReview) completeLesson(id, xp);
    router.push(
      `/complete?xp=${xp}&acc=${sessionAccuracy(s)}&pass=${sessionPassed(s) ? 1 : 0}&cp=${isCheckpoint ? 1 : 0}`
    );
  };

  const onContinue = () => {
    const s2 = next(state);
    if (!isCheckpoint && s2.hearts === 0) {
      router.push(`/complete?xp=${sessionXp(state)}&acc=${sessionAccuracy(state)}&pass=0`);
      return;
    }
    setState(s2);
    if (s2.finished) finish(s2);
  };

  const btnColor = state.checked
    ? correct
      ? "#3e7d32"
      : C.terracotta
    : state.picked
    ? C.terracotta
    : "#c9bda3";

  return (
    <div className="flex min-h-screen flex-col px-4 pb-8 pt-5">
      {/* top bar */}
      <div className="flex items-center gap-4">
        <button onClick={() => router.push("/learn")} aria-label="Exit lesson">
          <span className="text-2xl font-black text-terracotta">✕</span>
        </button>
        <div className="h-4 flex-1 overflow-hidden rounded-full border-2 border-charcoal bg-[#e6dcc6]">
          <div
            className="h-full rounded-full bg-indigo transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
        {!isCheckpoint && (
          <div className="flex items-center gap-1">
            {Array.from({ length: 5 }, (_, i) => (
              <Heart key={i} filled={i < state.hearts} />
            ))}
          </div>
        )}
        {isCheckpoint && (
          <span className="text-xs font-black uppercase tracking-widest" style={{ color: C.indigo }}>
            Checkpoint
          </span>
        )}
      </div>

      {extras && (
        <p className="mt-2 text-[10px] font-bold uppercase tracking-widest text-charcoal/40">
          Source: {extras.source}
        </p>
      )}

      {/* dialogue intro: lesson 1 of a unit opens with the FSI dialogue */}
      {extras?.dialogue && !isCheckpoint && !isReview && lIdx === 0 && (
        <div className="mt-5 rounded-2xl border-2 border-charcoal bg-white p-4">
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-black uppercase tracking-widest" style={{ color: C.gold }}>
              The dialogue · hear it, read it
            </p>
            <button
              onClick={() => playUnit(unitId)}
              className="rounded-full border-2 border-charcoal bg-gold px-3 py-1 text-[10px] font-black uppercase tracking-widest text-charcoal"
            >
              {playingId ? "Playing..." : "Play"}
            </button>
          </div>
          <ul className="mt-2 space-y-1.5">
            {extras.dialogue.map((line, i) => (
              <li key={i} className="text-sm font-semibold leading-relaxed text-charcoal">
                <span className="font-black">{line.twi}</span>{" "}
                <span className="text-charcoal/55">: {line.en}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {ex ? (
        <>
          <h2 className="mt-8 text-xl font-black leading-snug text-charcoal md:text-2xl">
            {ex.kind === "culture" && (
              <span
                className="mb-2 rounded-full px-3 py-1 text-[10px] font-black uppercase tracking-widest"
                style={{ background: C.gold, color: C.charcoal, display: "inline-block" }}
              >
                Culture
              </span>
            )}
            {ex.prompt}
          </h2>

          {/* exercise body by kind */}
          {ex.kind === "select" || ex.kind === "culture" ? (
            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {ex.options.map((opt) => {
                const isPicked = state.picked === opt;
                const revealOk = state.checked && opt === ex.answer;
                const revealBad = state.checked && isPicked && !correct;
                return (
                  <button
                    key={opt}
                    onClick={() => !state.checked && setState({ ...state, picked: opt })}
                    className="rounded-2xl border-2 px-4 py-6 text-base font-extrabold transition-colors"
                    style={{
                      background: revealOk ? "#e9f4e4" : revealBad ? "#f8e3dd" : isPicked ? C.indigo : "#fff",
                      borderColor: revealOk ? "#3e7d32" : revealBad ? C.terracotta : C.charcoal,
                      color: isPicked && !state.checked ? "#fff" : C.charcoal,
                    }}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          ) : null}

          {ex.kind === "build" && (
            <BuildView ex={ex} state={state} setState={setState} />
          )}

          {ex.kind === "match" && (
            <MatchView ex={ex} state={state} setState={setState} />
          )}
        </>
      ) : (
        <p className="mt-8 text-sm font-bold text-charcoal/60">
          This lesson is being authored. New units land with the community.
        </p>
      )}

      {/* feedback + action */}
      <div className="mt-auto pt-10">
        {state.checked && ex && (
          <div
            className="mb-4 flex items-center gap-3 rounded-2xl border-2 px-4 py-3 font-extrabold"
            style={{
              background: correct ? "#e9f4e4" : "#f8e3dd",
              borderColor: correct ? "#3e7d32" : C.terracotta,
              color: correct ? "#2e5e24" : C.terracotta,
            }}
          >
            {correct ? <span className="text-lg">✓</span> : <MascotStar mood="sad" size={44} />}
            <span>{ex.explain}</span>
          </div>
        )}
        <button
          onClick={() => (state.checked ? onContinue() : setState(checkAnswer(state)))}
          disabled={!state.checked && !state.picked}
          className="key-3d w-full rounded-2xl px-6 py-4 text-center text-sm font-black uppercase tracking-[0.18em]"
          style={{
            background: btnColor,
            color: state.picked || state.checked ? "#fff" : C.charcoal,
            opacity: !state.checked && !state.picked ? 0.7 : 1,
          }}
        >
          {state.checked ? "Continue" : "Check"}
        </button>
      </div>
    </div>
  );
}
