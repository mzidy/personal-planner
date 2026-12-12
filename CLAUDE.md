# The Serene Executive — working notes

## Git workflow (required)

Never commit to `main`. Every change, however small, goes:

1. `git checkout -b <type>/<short-description>` off an up-to-date `main`
2. Commit on that branch
3. `git push -u origin <branch>`
4. `gh pr create` — open a pull request, do not merge locally
5. Merge through the pull request (`gh pr merge --squash --delete-branch`)

Branch prefixes: `feature/`, `fix/`, `chore/`, `docs/`.

Open the PR even when the work is finished and verified; the PR is the record
of what changed and why, and `main` should only ever move through one.

## Running it

```bash
npm run dev          # http://localhost:4000
npm run typecheck    # vue-tsc, must be clean before a PR
npm run test         # vitest unit tests
```

Do not set `ESBUILD_BINARY_PATH` — a Homebrew esbuild will mismatch Vite's
bundled one and the dev server dies with "service was stopped: write EPIPE".

Keep the project out of iCloud-synced folders. An evicted ("dataless") file
makes the dev server hang at 0% CPU inside a blocking `pread()`.

## Database

One code path, two targets, chosen by environment:

- **No `TURSO_DATABASE_URL`** → local file `.data/planner.db` via the native
  `@libsql/client`, with migrations applied at boot.
- **`TURSO_DATABASE_URL` + `TURSO_AUTH_TOKEN`** → hosted Turso via
  `@libsql/client/web` and `drizzle-orm/libsql/web`.

Three things that are easy to get wrong:

- A file-backed database **cannot** work on a serverless host. The filesystem is
  read-only and per-instance, so writes are lost rather than refused.
- Import `drizzle-orm/libsql/web` for remote. The node driver imports
  `@libsql/client`, and that static import alone pulls in native bindings that
  break the deployed function with `Cannot find module '@libsql/linux-x64-gnu'`.
- Migrations **cannot** run on Vercel. Drizzle's migrator reads `drizzle/` from
  disk and that folder is not in the serverless bundle. Apply them from a
  developer machine instead.

```bash
npm run db:generate   # create a migration after changing schema.ts
npm run db:deploy     # apply migrations to Turso (needs both TURSO_ vars)
npm run db:copy-user  # copy one user's rows from local SQLite to Turso
```

## Deployment

Vercel project `personal-planner` in team `mzi1`, live at
<https://personal-planner-sandy.vercel.app>.

```bash
NITRO_PRESET=vercel npx nuxt build
vercel deploy --prebuilt --prod --scope mzi1 --yes
```

`/api/health` reports which database is actually in use — it does not run a
query, so a 200 there is not evidence that the database works. Check
`/api/auth/bootstrap` for that.

## Conventions

- Components in `app/components/ui` are registered **without** a path prefix
  (`<PanelCard>`, `<StatusPill>`); everything else keeps Nuxt's default prefix
  (`AppPageHero`, `FinanceSectionView`). This is set in `nuxt.config.ts` and is
  not optional — without it those components silently render as inert custom
  elements with no styling at all.
- The theme flattens `teal` to a single token, so `text-teal-600` and the rest
  of the numeric Tailwind scale do not exist. Use `text-teal`.
- A page that needs sub-pages lives at `pages/<name>/index.vue`. Never keep both
  `pages/x.vue` and `pages/x/`; the former becomes a parent layout and every
  child renders the parent unless it includes `<NuxtPage />`.
- Pure logic worth trusting (indicators, financial maths) goes in `shared/utils`
  with unit tests, not inline in a component.
- `useFetch` data is a shallow ref. Replace `data.value` with a new object;
  mutating a nested field saves nothing visible.
- Registration is open (`singleUserMode` is off), so the database holds other
  people's accounts. Every read and write of a user's row filters by
  `userId`; an update or delete by id alone is only allowed right after a
  lookup that did. A route without `requireAppUser` must never touch data
  that belongs to anyone.

## Claude features

The assistant, the learning notebook and Claudemy need `NUXT_ANTHROPIC_API_KEY`
(in `.env` locally, and in Vercel for production); without it they answer 503.

Claudemy (AI Learning → Claudemy) cannot run as one long job: a Vercel function
gets 300 s (`nitro.vercel.functions.maxDuration`). `server/utils/claudemy-pipeline.ts`
does one bounded step per request and saves the result; the course page calls
the step endpoint in a loop. Keep any new step well under that limit. Citations
are checked in code (`shared/utils/claudemy-check.ts`) against the pages that
were actually fetched, never against what the model says it read.

## Smart Home (Roborock app and Xiaomi Home)

A vacuum can live in either app, and both paths carry the same miio commands
(`server/utils/smart-home-vacuum.ts` picks the path per device):

- **Roborock app:** login by emailed code (`server/utils/roborock-api.ts`),
  then one MQTT connection per request (`server/utils/roborock-mqtt.ts`),
  because a serverless function cannot keep one open. The wire format lives in
  `server/utils/roborock-protocol.ts`.
- **Xiaomi Home:** login by scanning a QR code in the app, no password
  (`server/utils/xiaomi-cloud.ts`); commands go through Xiaomi's cloud relay,
  `/home/rpc/{did}`, RC4-encrypted and signed
  (`server/utils/xiaomi-cloud-protocol.ts`). Only Roborock-made vacuums
  (`roborock.vacuum.*`, `rockrobo.vacuum.*`) are controlled; other models in
  Xiaomi Home use MIoT and are listed as unsupported.

The map is the vacuum's own RRMap file (Xiaomi: `get_map_v1` names it,
`/home/getmapfileurl` signs a download), parsed in `server/utils/roborock-map.ts`
and drawn on a canvas by the page. The parser is tested against real S5/S6 maps
in `tests/fixtures/roborock-maps/` with python-roborock's expected values. Over
Roborock's MQTT the map arrives as a separate encrypted frame, not wired up yet.

Both protocol modules are checked byte for byte in tests against vectors
computed independently from the reference implementations (python-roborock,
Xiaomi-cloud-tokens-extractor); change them only with a new vector.

The Roborock session and device keys are sealed with a key derived from
`NUXT_SESSION_PASSWORD` (`server/utils/secret-box.ts`). Rotating that password
logs the account out here, and it has to be connected again. Only "1.0"
(V1) devices are supported; A01/B01/L01 devices are listed but not controlled.

## Themes (audience designs)

The look follows the profile under Personal stats: girls under 18 get Y2K
Chrome, boys under 18 Skate Teal, women 18+ Lavender Glass, men 18+ Graphite
Pro (dark); no gender, "other" or "prefer not to say" keep the original
Executive. The palette button in every header (the "switch") overrides it
per browser via the `serene-theme` cookie. Rules live in
`shared/utils/themes.ts`; the designs themselves are in `ui-predlogi/`.

- The default layout sets `data-theme` on `<html>`; `main.css` retunes the
  colour and font tokens per theme, so ordinary pages need no theme code.
  Graphite is dark: `bg-ink` (white text on ink) is turned into the accent
  there, so keep using the tokens rather than raw colours.
- Each theme has its own shell (`components/shell/*`) and home page
  (`components/home/*`, data from `useHome()`). Teen themes rename the menu
  (Homework, Pocket money…) in `useNavigation`.

## Alexa

`/api/alexa` is the endpoint of the "Serene planner" custom skill (setup in
`docs/alexa/README.md`). It has no session: every request must pass
`verifyAlexaRequest` (Amazon's certificate URL, chain, signature over the raw
body, 150 s timestamp) and carry the skill ID in `NUXT_ALEXA_SKILL_ID`, and it
acts for the user its Alexa account was linked to with a one-time code. Do
not loosen any of those checks, even to test: they are all that stands
between the endpoint and anyone who can send a POST. Commands go through the
Voice control library and `runVoiceAction`, so they only ever add; the
vacuum intents (`alexa-vacuum.ts`) are the Smart Home page's fixed commands.

## Personal Game Plan

Guides made from posts saved on X, under `/game-plan`. The content is
`shared/utils/game-plans.ts`; the database (`game_plan_steps`) only holds
progress, under `<plan slug>.<step key>`. Add a plan by adding an entry there;
do not rename a slug or key, or the progress saved for it is orphaned. Write
guides in our own words, credit the post, and say in `realityCheck` what it
oversells.

## Language

The app is in Slovenian: pages, menus, server messages, demo data and what the
AI features write. Address the user informally (tikanje) and avoid words that
assume a gender, or write both forms ("shranil/-a"). In practice:
- Counts go through `plural(count, '1', '2', '3–4', '5+')`, decimals through
  `decimal()`, dates and prices through `sl-SI`; date-fns `format` needs
  `{ locale: sl }` (`shared/utils/slovene.ts`).
- Values stored in the database stay English (`critical`, `meeting`); show them
  with `enumLabel()`.
- Errors for the user go in `createError({ message })`, never `statusMessage`:
  an HTTP status line is ASCII, so it drops č, š and ž. Pages read them with
  `requestErrorMessage()`.
- English on purpose: Alexa (it has no Slovenian; `readRoborockStatus(…, 'en')`),
  the Claudemy pipeline and the lessons it writes, and the English voice phrases.

## Mac app (desktop/)

`npm run desktop:build` makes `desktop/dist/Serene-*.dmg`: Electron running
the Nuxt server built for Node, on a SQLite file in
`~/Library/Application Support/Serene` (details in `desktop/README.md`). Two
things only matter there and must keep working:
- `SERENE_DESKTOP=1` makes Nitro trace the local `@libsql/client`, its native
  binary and `drizzle-orm/libsql`, which are loaded with `createRequire`.
- The app sets `SERENE_SERVER_ENTRY`, and `server/database/client.ts` resolves
  those modules from it: inside the bundle `import.meta.url` is `/_entry.js`.
