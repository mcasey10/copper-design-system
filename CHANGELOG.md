# Changelog

Every release of Copper. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and versions follow [Semantic Versioning](https://semver.org/).

## [0.1.0] - Unreleased

### Added

- The token file, `tokens/tokens.json`: primitives; the Color collection with two light themes as its
  modes, Patina (the default) and Reference; the Spacing collection (spacing and radius); the Size
  collection (sizes, strokes and shadow offsets); 17 text styles in Inter; and the contrast rules,
  checked in both themes.
- `foundry.config.json`, the npm scripts and the CI workflow that build the token CSS and run the
  token checks with Foundry.
- `docs/themes.md`: the Reference theme.
- The plugin (`plugin/`), which builds the library's variables, text styles and three pages (Cover, Read me and
  Foundations) from the token file with Foundry's page builders; the pages' words are in `content/figma.ts`.
- `npm run tokens:dtcg`, which writes `dist/tokens.dtcg.json` (the tokens in the DTCG format), and
  `npm run check:plugin`.
- Patina's own colors: 32 new primitives (the stone, slate, verdigris, petrol and copper ramps, and new steps
  in amber, green, crimson and alpha) and Patina's value for every color role; `docs/themes.md` describes it.
- Four color roles for buttons under the pointer and while pressed: `accent/hover`, `accent/pressed`,
  `surface/hover` and `surface/pressed`, with four new primitives (`verdigris/750`, `verdigris/800`,
  `neutral/850` and `neutral/900`) and their contrast pairs. Reference's hover and pressed colors were chosen
  in C3, not measured.
- The Density collection, with two modes: Default, on `:root`, and Compact, under the class
  `cu-density-compact`. Its seven tokens set the heights, side paddings and gaps of buttons and input fields,
  each an alias to a Size or Spacing step. Three new sizes: `size/32` and `size/40` for the compact heights, and
  `size/200` for a page-level input field's width.
- `definitions/`: Button's and Text field's variant properties and component properties
  (`components.ts`), what each takes and reports in code (`contract.ts`), and their documentation
  (`docs.ts`).
