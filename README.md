# Hunukasa Twi

**A free, open-source Asante Twi course.** Hunukasa means "understand language":
our mission is helping the diaspora and friends of Ghana actually *speak* Twi.
Greetings, market, directions, respect, on a curriculum that's verifiably real,
not invented.

**The curriculum is adapted from the public-domain
[FSI Twi Basic Course](https://fsi-languages.yojik.eu/languages/FSI/Twi/Basic/FSI%20-%20Twi%20Basic%20Course%20-%20Student%20Text.pdf)
(US Foreign Service Institute, 1963, 20 units + 5 hrs of native audio) and the
Peace Corps "Twi For All" lessons.** Every unit in the app cites its source.
Free forever. Community-built. See the provenance statement in
`TWI_COURSE_CONTENT.md`.

## The plan

**[ACTION_PLAN.md](ACTION_PLAN.md) is the current plan.** Start there.
Community-first: build the verified Stage 0 and 1 slice, open the doors, invite
native-speaker reviewers and contributors.

| Doc | What it is |
|---|---|
| [ACTION_PLAN.md](ACTION_PLAN.md) | The current plan (phases, exit tests, what we dropped) |
| [TWI_PLAN.md](TWI_PLAN.md) | Why the FSI backbone; competitor landscape |
| [TWI_COURSE.md](TWI_COURSE.md) | The course handbook: stages, timing, lesson arcs, practice |
| [TWI_COURSE_CONTENT.md](TWI_COURSE_CONTENT.md) | The exact content spec (units, dialogues, exercises, citations) |
| [COURSE_DESIGN.md](COURSE_DESIGN.md) | Pedagogy: the exercise ladder and how practice works |
| [DESIGN.md](DESIGN.md) | Design system (palette, Nsoromma mascot, motion) |

## Repo layout

- `web/` Next.js prototype and design system (`/design`, `/mascot`)
- `app/` Expo (React Native) app; the playable core loop
- Assets are generated from source: `web/scripts/` (mascot GIFs, app icons, Figma kit)

## Run it

```bash
# web prototype
cd web && npm install && npm run dev        # http://localhost:3000

# mobile (Expo)
cd app && npm install && npx expo start
```

## Help build it

The course improves through native-speaker review. Three ways to contribute,
no code required for the first one:

1. **Review phrases** (30 minutes, no code): read a unit's Twi, flag what
   sounds wrong, send the corrections as a PR or an issue.
2. **Author a unit**: adapt the next FSI unit with our template.
3. **Code**: pick a good first issue.

See [CONTRIBUTING.md](CONTRIBUTING.md) for all three, and [NOTICE.md](NOTICE.md)
for the FSI and Peace Corps attributions. Found a phrase that sounds wrong?
That instinct is exactly what the project needs.

## License

Code: [MIT](LICENSE). Course content: [CC BY-SA 4.0](LICENSE). Attributions:
[NOTICE.md](NOTICE.md).
