/* Fetches the public-domain FSI Twi audio into web/public/audio/fsi/.
   The files are large, so they stay out of git: run this once after clone,
   and again whenever you want a fresh copy. Source links are Live Lingua
   mirrors of the U.S. government tapes (see NOTICE.md). */

import { mkdirSync, writeFileSync, existsSync, statSync } from "node:fs";

const BASE = "https://www.livelingua.com/fsi/Twi/Basic/";
const OUT = "public/audio/fsi";

// unitId -> the tape(s) that cover it. Stage 0 and 1 for now.
const FILES = [
  { unit: "twi-0-0", file: "FSI - Twi Basic Course - Unit 01 Tape 1.mp3" },
  { unit: "twi-0-0", file: "FSI - Twi Basic Course - Unit 01 Tape 2.mp3" },
  { unit: "twi-0-0", file: "FSI - Twi Basic Course - Unit 01 Tape 3.mp3" },
  { unit: "twi-0-0", file: "FSI - Twi Basic Course - Unit 01 Tape 4.mp3" },
  { unit: "twi-1-0", file: "FSI - Twi Basic Course - Unit 02.mp3" },
  { unit: "twi-1-1", file: "FSI - Twi Basic Course - Unit 20.mp3" },
  { unit: "twi-1-2", file: "FSI - Twi Basic Course - Unit 02.mp3" },
  { unit: "twi-1-3", file: "FSI - Twi Basic Course - Unit 20.mp3" },
];

const slug = (f) =>
  f.replace("FSI - Twi Basic Course - ", "").replace(/ /g, "-").toLowerCase();

mkdirSync(OUT, { recursive: true });

const done = new Set();
for (const { unit, file } of FILES) {
  const outName = slug(file);
  if (done.has(outName)) continue;
  done.add(outName);
  const dest = `${OUT}/${outName}`;
  if (existsSync(dest)) {
    console.log("have:", outName);
    continue;
  }
  const url = BASE + encodeURIComponent(file).replaceAll("%20", "%20");
  process.stdout.write("fetch " + outName + " ... ");
  const res = await fetch(url.replace(BASE, BASE));
  if (!res.ok) {
    console.log("FAILED (" + res.status + ")");
    continue;
  }
  const buf = Buffer.from(await res.arrayBuffer());
  writeFileSync(dest, buf);
  console.log((buf.length / 1024 / 1024).toFixed(1) + " MB");
}

// manifest: unit -> playable files, consumed by lib/audio
const manifest = {};
for (const { unit, file } of FILES) {
  const outName = slug(file);
  if (!existsSync(`${OUT}/${outName}`)) continue;
  (manifest[unit] = manifest[unit] || []).push({
    id: outName.replace(".mp3", ""),
    url: `/audio/fsi/${outName}`,
    bytes: statSync(`${OUT}/${outName}`).size,
    source: "FSI Twi Basic Course (public domain) via Live Lingua",
  });
}
writeFileSync("public/audio/fsi/manifest.json", JSON.stringify(manifest, null, 2));
console.log("manifest written:", Object.keys(manifest).join(", "));
