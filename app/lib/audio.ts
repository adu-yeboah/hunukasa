import { createAudioPlayer, setAudioModeAsync } from "expo-audio";

/* Audio playback — mobile. Plays the public-domain FSI unit recordings
   bundled in assets/audio (see NOTICE.md). One player at a time. */

let configured = false;

async function ensureAudioMode() {
  if (configured) return;
  await setAudioModeAsync({ playsInSilentMode: true });
  configured = true;
}

/* unit id -> bundled FSI recording (Stage 1 tapes) */
const UNIT_TAPES: Record<string, number> = {
  "twi-1-0": require("../assets/audio/unit-02.mp3"),
  "twi-1-1": require("../assets/audio/unit-20.mp3"),
  "twi-1-2": require("../assets/audio/unit-02.mp3"),
  "twi-1-3": require("../assets/audio/unit-20.mp3"),
};

export function playUnitTape(unitId: string) {
  const source = UNIT_TAPES[unitId];
  if (!source) return false;
  void ensureAudioMode().then(() => {
    const player = createAudioPlayer(source);
    player.play();
  });
  return true;
}
