import { useState } from "react";
import { Pressable, Text, View } from "react-native";

import { C, FONT } from "@/lib/theme";
import type { Exercise } from "@/lib/lesson";

/* Build exercise: tile tray + answer row. Tap tiles in order. */
export function BuildExercise({
  ex,
  picked,
  onPick,
  disabled,
}: {
  ex: Extract<Exercise, { kind: "build" }>;
  picked: string | null;
  onPick: (picked: string) => void;
  disabled: boolean;
}) {
  const pickedTokens = picked ? picked.split(" ") : [];
  const remaining = [...ex.tiles];
  pickedTokens.forEach((t) => {
    const i = remaining.indexOf(t);
    if (i > -1) remaining.splice(i, 1);
  });

  return (
    <View>
      <View
        className="min-h-16 rounded-2xl border-2 p-3"
        style={{ borderColor: "#b8a888" }}
      >
        {pickedTokens.length === 0 ? (
          <Text className="text-sm font-semibold text-charcoal/40">
            Tap the words in order…
          </Text>
        ) : (
          <View className="flex-row flex-wrap gap-2">
            {pickedTokens.map((t, i) => (
              <View
                key={i}
                className="rounded-xl border-2 border-charcoal bg-indigo px-3 py-1.5"
              >
                <Text className="text-sm font-extrabold text-cream">{t}</Text>
              </View>
            ))}
          </View>
        )}
      </View>
      <View className="mt-4 flex-row flex-wrap gap-2">
        {remaining.map((t, i) => (
          <Pressable
            key={i}
            onPress={() => !disabled && onPick([...pickedTokens, t].join(" "))}
            disabled={disabled}
            accessibilityRole="button"
            accessibilityLabel={"Tile: " + t}
            className="rounded-xl border-2 border-charcoal bg-white px-4 py-2.5"
            style={({ pressed }) => ({ transform: [{ scale: pressed ? 0.95 : 1 }] })}
          >
            <Text className="text-sm font-extrabold text-charcoal">{t}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

/* Match exercise: two columns (Twi terms, English glosses). Tap one from
   each side; a correct pair locks green, a wrong one flashes. */
export function MatchExercise({
  ex,
  matched,
  onAllMatched,
  disabled,
}: {
  ex: Extract<Exercise, { kind: "match" }>;
  matched: string[];
  onAllMatched: () => void;
  disabled: boolean;
}) {
  const [selTwi, setSelTwi] = useState<string | null>(null);

  const twis = [...ex.pairs.map((p) => p.term)].sort();
  const glosses = [...ex.pairs.map((p) => p.gloss)].sort();

  const tryMatch = (gloss: string) => {
    if (!selTwi || disabled) return;
    const pair = ex.pairs.find((p) => p.term === selTwi);
    if (pair && pair.gloss === gloss) {
      const nextMatched = [...matched, selTwi];
      matched.length = 0;
      nextMatched.forEach((m) => matched.push(m));
      setSelTwi(null);
      if (nextMatched.length === ex.pairs.length) onAllMatched();
    } else {
      setWrong(gloss);
      setSelTwi(null);
    }
  };

  const [wrong, setWrong] = useState<string | null>(null);

  const cellStyle = (t: string) => ({
    backgroundColor: matched.includes(t) ? "#e9f4e4" : "#fff",
    opacity: matched.includes(t) ? 0.6 : 1,
  });

  return (
    <View>
      <View className="flex-row gap-3">
        <View className="flex-1 gap-2.5">
          {twis.map((t) => (
            <Pressable
              key={t}
              onPress={() => !disabled && !selTwi && setSelTwi(t)}
              disabled={disabled || matched.includes(t)}
              accessibilityRole="button"
              accessibilityLabel={t}
              className="rounded-2xl border-2 border-charcoal bg-white px-4 py-4"
              style={cellStyle(t)}
            >
              <Text className="text-base font-extrabold text-charcoal">{t}</Text>
            </Pressable>
          ))}
        </View>
        <View className="flex-1 gap-2.5">
          {glosses.map((g) => (
            <Pressable
              key={g}
              onPress={() => tryMatch(g)}
              disabled={disabled || matched.includes(g)}
              accessibilityRole="button"
              accessibilityLabel={g}
              className="rounded-2xl border-2 border-charcoal bg-white px-4 py-4"
              style={cellStyle(g)}
            >
              <Text className="text-base font-extrabold text-charcoal">{g}</Text>
            </Pressable>
          ))}
        </View>
      </View>
      {wrong && (
        <Text className="mt-2 text-sm font-bold" style={{ color: C.terracotta }}>
          Not a pair. Try again.
        </Text>
      )}
    </View>
  );
}
