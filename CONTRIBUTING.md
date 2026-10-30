# Contributing to Hunukasa

Thanks for wanting to help. There are three ways to contribute, ordered by how
many people can do each one. You do not need to write code.

## Lane A: review phrases (native speakers, no code, ~30 minutes)

The most valuable help. You read Twi phrases and tell us what sounds wrong.

1. Open the app (or the live demo), play any lesson, and note every phrase that
   a native speaker would never say: wrong word, wrong tone, unnatural phrasing,
   wrong register.
2. Fix it directly: the course lives in `web/lib/twi-course.ts`. Each unit has a
   `words` list (`term`, `gloss`) and dialogues. Edit the phrase, keep the FSI
   citation line on the unit.
3. Open a pull request with one unit per PR, title it "Review: <unit name>".
   In the description, list what you changed and why.

If you would rather not edit files: open an issue with the title
"Unit review: <unit name>" and list the corrections. We will apply them.

What we check before merging: a second native-speaker pass, and that the FSI
source citation stays intact.

## Lane B: author a unit (content writers)

Each unit follows a fixed recipe, adapted from the public-domain FSI Twi Basic
Course. To author the next unit:

1. Claim a unit: check `web/lib/twi-course.ts` for units marked
   `authored: false`, each with its FSI page reference.
2. Get the FSI unit content from the public-domain student text (see NOTICE.md
   for the link) and adapt it: dialogue, 6 to 10 vocabulary items with glosses,
   one grammar pattern in plain words.
3. Fill the unit's `words` list and set `authored: true`.
4. PR, one unit per PR. A native-speaker reviewer is assigned automatically
   before merge.

## Lane C: code

1. Fork, clone, install:
   - `cd web && npm install && npm run dev` (prototype and web app)
   - `cd app && npm install && npx expo start` (mobile)
2. `npx tsc --noEmit` must pass in both `web` and `app` before any PR.
3. Good first issues are labeled `good first issue` on the repository.

## House rules

- Code is MIT-licensed; course content is CC BY-SA 4.0 (see LICENSE and
  NOTICE.md). By contributing you agree your work is published under those
  licenses and credited to you.
- No emoji in the codebase. Use the SVG icon components.
- Every course item keeps its source citation. Provenance is the product's
  trust.
- Be kind. This is a community project for keeping a language alive.
