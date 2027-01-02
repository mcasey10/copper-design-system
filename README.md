# Copper

A design system for investment account screens, in two color themes.

Copper is a design system built with Foundry, in two densities, default and compact, and two light themes.
In each density the two themes share the same type, spacing and size scales, and differ only in color. Reference is modeled on a public investor portal's
visual language, as measured from a working prototype, with a few colors adjusted where they fell short
of WCAG contrast. Patina, the default, is Copper's own theme: Claude proposed its palette, and I accepted it unchanged. Every text and background pair the color roles
define is checked for contrast in both themes.

## Status

Version 0.1.0 is Copper's first release. It holds the design tokens: primitives, the semantic colors in both themes,
spacing, sizes, the Default and Compact densities, text styles and the contrast rules. It has
39 components: Controls (6), Input (2), Data (20), Feedback (2), Overlay (2) and Navigation (7).
They are coded in Angular (`angular/`), with their Storybook, packed as the copper-angular package (its README is
[angular/package-readme.md](angular/package-readme.md)), and built in Figma by Copper's plugin from the same
definitions; Storybook and the Figma file's component pages (one per category) list each one. `npm run check:readme` keeps the counts above
in step with `definitions/components.ts`. In Figma, a component's documentation link shows in Dev Mode, not in
Design mode's properties panel.
[docs/themes.md](docs/themes.md) describes each theme. The files for AI tools are in `ai/`, generated from the
same definitions by `npm run export:ai`, and `copper`, the MCP server built from them, is in `mcp/`
([mcp/README.md](mcp/README.md)). The website (Start here, Install, the token reference, Storybook, How Copper is built, Set up for AI tools, Watch it build, the Live example, and four components up close) is built
by `npm run site` from `content/site/` and `definitions/setup.ts`, and published at
https://mcasey10.github.io/copper-design-system/.

Vantage, an example product whose screens an AI tool built from Copper, runs on the website's Live example page, and in
Storybook under Examples › Vantage: the whole app, and each screen and dialog in a story of its own. It is in
`angular/src/examples/vantage/`, on the product's own tax engine (`engine/` there): the
AI's draft in one commit, as delivered, then what its review changed, a commit each. The request the AI was given is
[beside it](angular/src/examples/vantage/request.md), its sample data is in `data/`, and the rest of the kit is described
in [demo/README.md](demo/README.md). The website's Watch it build page replays the session that built the draft, from its
record, `docs/demo/session.json`, and lists what the review changed and whose each finding was.

## Run the checks

This is the full check set, in the order CI runs it, except that CI runs `check:a11y` in four parts beside
the rest, then checks that together they ran every story once. Every check must pass.

You need Node 24.22.2, the version CI uses (the root checks alone also run on Node 22.18 or later), and git: `npm ci`
fetches Foundry from its public repository on GitHub with git, over HTTPS, with no sign-in.

```bash
npm ci
npm run check:config       # foundry.config.json is valid
npm run typecheck          # the content modules (content/) against Foundry's formats
npm run tokens:css         # writes dist/tokens.css
npm run tokens:dtcg        # writes dist/tokens.dtcg.json
npm run contrast           # every contrast pair, in both themes
npm run check:tokens       # every published token has a description; the versions agree
npm run check:sample-data  # the sample figures add up, and come only from definitions/sample.ts
npm run check:vantage-data # data/vantage-2026-04.json, the example's data, matches definitions/sample.ts
npm run test:engine        # the tests of the example's tax engine
npm run check:readme       # this README's component counts match definitions/components.ts
npm run check:plugin       # the plugin's manifest agrees with foundry.config.json
npm run check:urls         # every address is written once, in definitions/addresses.ts
npm run check:ai           # ai/, the files for AI tools, match the sources
npm run check:demo-session # docs/demo/session.json, the replay's record, names nothing on the computer it ran on
npm run mcp:build          # writes mcp/dist/server.js, the MCP server
npm run mcp:typecheck      # the server against Copper's profile and files
npm run mcp:test           # the server's tests, then Copper's fixture
```

The Figma plugin:

```bash
cd plugin
npm ci
npm run typecheck          # tsc: the plugin's source
npm run build              # writes dist/code.js, the plugin Figma runs
```

An application that uses copper-angular needs only what Angular 22 itself needs: Node 22.22.3 or later, or 24.15 or
later. Building and checking the Angular components here needs Node 24.22.2, the version CI uses, and Chrome for the
last three checks, installed in its usual place or named by the `CHROME_PATH` environment variable:

```bash
cd angular
npm ci
npm run typecheck           # ngc, strict templates: the components and their stories
npm run check:parity        # each component declares what its definition and contract give it
npm run check:css           # tokens only, in CSS, inline styles and templates
npm run build-storybook     # writes storybook-static/
npm run check:a11y          # axe on every story, in both themes and both densities
npm run check:interactions  # every play function
npm run check:docs          # every component has its Docs page
```

The hover styles, the narrow pages, the example and the Angular package, from the repository's root once `angular/` is installed
(`check:narrow` needs the built Storybook, and Chrome):

```bash
npm run check:hover        # every hover style only where a pointer can hover, so none stays after a tap
npm run check:narrow       # the stories tagged narrow on pages a phone's size: no sideways scrolling, axe, touch targets
npm run check:examples     # an example uses only copper-angular, Angular and its own files
npm run package            # writes angular/package/copper-angular-<version>.tgz
```

The website, from the repository's root once `angular/` is installed (it takes Inter from there and builds Storybook
into the site), with Chrome for `check:site` and `check:live-example`:

```bash
npm run check:excerpts     # each excerpt How Copper is built and the Fund row's page quote still matches its file once
npm run site               # writes site/: the pages, the token reference, Storybook, ai/ and llms.txt
npm run check:site         # every page in both themes, as loaded and without JavaScript, at phone width, and its links
npm run check:live-example # a sale in progress and the density stay when the Live example's page switches its theme
npm run check:counts       # How Copper is built's figure counts the same components as this README
```

`npm run site:serve` serves the built site on your computer, to look at it.

Until a version's release date is set, its heading in `CHANGELOG.md` holds `RELEASE-DATE`, and so do `ai/`,
`site/llms.txt` and `mcp/dist/server.js`, which copy it. `npm run check:release-date` fails while any of them does:
before a release, the date goes in last and it must pass. CI runs it on a release tag, and on a run started by hand
with its `release_date` option, which checks the release commit before its tag is pushed.

CI also checks that the Foundry npm installed is the commit the lockfile names, and that the checks leave the
committed files unchanged.

The website is published by `.github/workflows/pages.yml`, which builds it in CI, never on a person's computer, runs
`check:paths` on it, its Storybook too, and publishes it to GitHub Pages only from a release tag. On pull requests and
pushes to main it builds and scans the site, and publishes nothing. `check:terms` and `check:paths` run on the maintainer's computer only: they read lists kept outside
the repository.

In CSS, Patina is on `:root`. To choose a theme, set `data-theme="patina"` or `data-theme="reference"`
on the root element. Every token's CSS name starts with `--cu-`, and every text style's class with
`.cu-text-`.

## License

Code, including the token file, is under the [MIT License](LICENSE). Documentation and design content
are under [CC BY 4.0](LICENSE-docs.md). All data in Copper is fictional.
