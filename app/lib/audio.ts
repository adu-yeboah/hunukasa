import { createAudioPlayer, setAudioModeAsync } from "expo-audio";

/* Audio playback — mobile. Plays the public-domain FSI unit recordings
   (see NOTICE.md) from the remote manifest. Bundling the clips into app
   assets for full offline playback comes with the audio curation pass. */

let configured = false;

async function ensureAudioMode() {
  if (configured) return;
  await setAudioModeAsync({ playsInSilentMode: true });
  configured = true;
}

export function playUrl(url: string) {
  void ensureAudioMode().then(() => {
    const player = createAudioPlayer({ uri: url });
    player.play();
  });
}

/* play the full unit recording for a course unit id ("twi-1-0") */
export async function playUnit(unitId: string) {
  try {
    const res = await fetch("https://hunukasa.app/audio/fsi/manifest.json");
    const manifest = (await res.json()) as Record<string, { url: string }[]>;
    const tracks = manifest[unitId];
    if (!tracks || tracks.length === 0) return false;
    playUrl(tracks[0].url);
    return true;
  } catch {
    return false;
  }
}
