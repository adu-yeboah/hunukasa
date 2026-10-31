/* Audio playback — web. Plays public-domain FSI unit recordings from
   /audio/fsi/ (fetched by scripts/fetch-audio.mjs, see NOTICE.md).
   One player at a time; notifies listeners when playback starts/stops
   so UI (mascot moods, buttons) can react. */

export type AudioTrack = { id: string; url: string; source: string };

let current: HTMLAudioElement | null = null;
const listeners = new Set<(playingId: string | null) => void>();
let playingId: string | null = null;

function setPlaying(id: string | null) {
  playingId = id;
  listeners.forEach((l) => l(id));
}

export function onPlayingChange(l: (id: string | null) => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function getPlayingId() {
  return playingId;
}

export function playUrl(url: string, id: string) {
  stop();
  current = new Audio(url);
  current.onended = () => setPlaying(null);
  current.onerror = () => setPlaying(null);
  current.play().catch(() => setPlaying(null));
  setPlaying(id);
}

export function stop() {
  if (current) {
    current.pause();
    current.currentTime = 0;
    current = null;
  }
  setPlaying(null);
}

/* play the full unit recording for a course unit id ("twi-1-0") */
export async function playUnit(unitId: string) {
  try {
    const res = await fetch("/audio/fsi/manifest.json");
    const manifest = (await res.json()) as Record<string, AudioTrack[]>;
    const tracks = manifest[unitId];
    if (!tracks || tracks.length === 0) {
      console.warn("no audio for", unitId);
      return false;
    }
    playUrl(tracks[0].url, tracks[0].id);
    return true;
  } catch {
    return false;
  }
}
