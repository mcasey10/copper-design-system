# Copper Design System

## Purpose
Copper is a design system for investment account screens, built with Foundry (the dev dependency
`@mcasey10/foundry`, installed from its repository at a tag). It has two light color themes, modes of one
Color collection: **Patina** (the default, first mode, `data-theme="patina"`) and **Reference**
(`data-theme="reference"`, measured from a working prototype). A theme changes colors only.

`tokens/tokens.json` is the **source of truth**. Generated output (`dist/`) is never edited by hand.

## Hard rules
- **Fictional data only.** No real company, product, fund or people's names, tickers, logos or branding in any
  file. The investor portal Reference is modeled on is never named, and neither is its own brand font. Inter, the
  open-source font both themes use, is named where type is described. Use obviously fictional names.
- **The term lists live outside the repository.** `check:terms` and `check:paths` read them by argument or
  environment variable (`checks.terms` in foundry.config.json). Never copy a list into the repository, and never
  print a term from one; report only file, line and list line, as the checks do.
- **Tokens are the source.** Change `tokens/tokens.json` (and the config) and regenerate; never patch output.
  Every Color value is an alias to a primitive. Every Density value is an alias to a Size or Spacing step,
  never a raw number: add a step instead. Every published token needs a description in its group's
  `$descriptions`.
- **Never rely on color alone** for meaning (status, gain/loss, toward/away): pair it with an icon, a sign or a
  text label. Gain and loss hues stay distinct from the action color (`accent/default`); danger is the loss
  crimson; `text/on-solid` is the text on every solid fill except two: warning badges take `text/on-warning`,
  and chart segments take `chart/label`. The scrim and the two shadow colors are the only
  translucent colors.
- **Plan before building.** Propose token, theme and component changes for approval before writing them.
- **Names.** Every token name must be valid as a Figma variable name: lowercase words, digits and hyphens,
  separated by `/` (no `.`, `{` or `}`). CSS names carry the `cu` prefix (`--cu-color-text-primary`,
  `.cu-text-body`); Figma names take none.

## Checks
Run after any token or config change; each must exit 0:
`npm run check:config`, `npm run tokens:css`, `npm run tokens:dtcg`, `npm run contrast` (every pair in both
themes), `npm run check:tokens`, `npm run check:plugin`, and on the maintainer's computer `npm run check:terms`
and `npm run check:paths`. After a change to the plugin, `content/figma.ts` or the config's `figma` or `roles`:
`npm run typecheck` and `npm run build` in `plugin/`.
Add a contrast rule whenever a new text or icon color goes on a new background.

## Figma (`plugin/`)
The plugin builds each component from its definition (`plugin/src/components/`, on Foundry's `ensureComponentSet`):
every fill, stroke, padding, gap and radius bound to a variable, heights, side paddings and a field's gaps bound to the
Density variables, and layer names kept stable ("Label", "Field", "Helper", "Box", "Check", "Icon"), since sets and layers are
updated in place by name. A composite (Lot detail row, Lot details table, Details row, Fund row) nests instances of the components built
before it,
exposes the ones a designer sets, and references properties only from its own layers or a nested instance whole, by
layer path (`plugin/src/layers.ts`). A glyph (a checkbox's check mark, a badge's warning sign or clock, a trigger's
chevron) is path data in `definitions/glyphs.ts`, which both builds draw: the plugin
into a 16px frame whose shape is filled with a color variable, Angular as an inline SVG. Descriptions and usage come from
`definitions/docs.ts`. Every sample figure (stories, previews, registry examples) comes from `definitions/sample.ts`,
computed from its lots as of `SAMPLE_AS_OF`; never write a sample date, day count or amount elsewhere
(`npm run check:sample-data` fails). Copper's own library checks are in `plugin/src/checks.ts`; a
build's notification must end "library checks: pass".

## Angular (`angular/`)
Copper's components in Angular 22: standalone components with signal inputs (`input()`, `model()`,
`output()`), OnPush, emulated encapsulation, one folder per component (`button/button.ts`, `.html`, `.css`,
`.stories.ts`), and Storybook 11 for Angular. A component whose contract names a `host` is that native element
(`tbody[cu-fund-row]`, `tr[cu-details-row]`, `table[cu-lot-details-table]`), and its stories render it inside a table. Node 24.22.2 in `angular/`. Each component follows its
definition and contract under Foundry's Angular mapping: variant inputs typed `VariantValue<"Name", "Axis">`, no
`state` input (hover, pressed and focus are CSS; disabled is `disabled` with `booleanAttribute`), events as
`output()` under their own names, an input with its `<x>Change` event as one `model()`. CSS uses token custom
properties and text classes only; heights, side paddings and gaps come from the Density tokens. Storybook loads Inter
3.19 (`inter-ui`, pinned) from `src/fonts.css`, the version Figma renders, so widths match the library. Start a component
with `npx foundry angular:stub "<Figma name>"`, then add it to `src/coded.ts` and `src/index.ts`. A story shows a
density with the class on an element in its template, never with its own `density` global (the density loop sets
that). Run in `angular/`, each must exit 0: `npm run typecheck`, `check:parity`, `check:css`, `build-storybook`,
then `check:a11y` (both themes × both densities), `check:interactions` and `check:docs`. CI runs `check:a11y` in parallel
parts (`scripts/a11y-parts.mjs`), dealt out from the built Storybook, so a new story needs nothing there.
Then, at the root, `npm run check:narrow`: the stories tagged `narrow`, on pages the size of a phone. A component whose
documentation says "lg is the touch size" needs an `lg` control on a story with `tags: ["narrow"]`, or the check fails.
After a tap, nothing stays behind. Every `:hover` rule goes inside `@media (hover: hover) and (pointer: fine) { … }`,
written exactly so (`npm run check:hover`, at the root): a phone keeps `:hover` on what was tapped last. A component that
moves focus from a script does it with `moveFocus` (`src/focus/move-focus.ts`), never `.focus()`: the ring then shows only
to someone using a keyboard, and a field being typed in keeps its highlight. A test of either taps with `tap` and reads
the ring with `expectFocus` (`src/stories/after-a-tap.ts`).
In a play function, wait (`waitFor`) for the focus to return after a pop-up closes, and for a kebab menu's first item to
have it before acting on the menu: the menu focuses it a frame after it opens.

## Vantage, the example product (`angular/src/examples/vantage/`)
An AI tool built Vantage's screens from what Copper publishes, in a kit outside this repository (`demo/README.md`);
its name and things are the product's, never Copper's. `app/` and `styles.css` are that tool's code, committed as
delivered (one import path changed for the move); every later change is a commit of its own, "Vantage, after review: …",
saying what the review found. `request.md` is the request that tool was given, word for word: never edit it.
Storybook › Examples › Vantage has three files of stories, which share `angular/src/stories/vantage.ts` (it mounts the app,
through `mount.ts` beside it, the toolbar's Theme and Density setting the app's own two choices). `vantage.stories.ts` (App) is the whole app, which the
website's Live example frames by its story id (`npm run check:live-example`, on the built site, uses that app, so a change
to Entry, Demo settings or Manual can need a change there), then the review's tests, a story with a play function for each change in
behavior. `screens.stories.ts` and `dialogs.stories.ts` hold every screen, dialog and state, for `check:a11y`: each opens
directly on it (`opensOn`: steps on the app's own store before it is first drawn, never a wait) and names what must be on it.
Give a new screen, dialog or state a story there, its name written in the story itself: Storybook reads names and tags
from the source. `engine/` is the product's own tax engine, brought in from an
earlier project under fictional names: never change a calculation unless the maintainer decides it, then with a test that
fails without the change, and keep its tests' numbers (`npm run test:engine`; `angular/test/vantage-engine/`, outside
`src/` because the kit takes the engine folder whole). `data/vantage-2026-04.json`
and its copy in `angular/src/examples/vantage/data/`, which the screens import, are written from `definitions/sample.ts`
(`npm run export:vantage-data`; `check:vantage-data` fails if either is out of date): never edit them. `npm run check:examples`: an example imports only `copper-angular`, Angular and its own files, and never
uses a component's own class names. The website's Watch it build (`content/site/demo.ts`) replays `docs/demo/session.json`,
which `npm run demo:extract -- <transcript.jsonl> --banned <file>` writes from the session's transcript and
`npm run check:demo-session` checks: never edit it, and never commit a transcript. A review commit that changes Vantage for a
finding gets a row in that page's `CHANGES`. The design pictures are private and never in this repository; `demo/kit.local.json`
(gitignored) names their folder.
