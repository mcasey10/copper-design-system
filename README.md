# Copper

A design system for investment account screens, in two color themes.

Copper is a design system built with Foundry. Its two light themes share one type scale, one spacing
scale and one set of sizes, and differ only in color. Reference is modeled on a public investor portal's
visual language, as measured from a working prototype, with a few colors adjusted where they fell short
of WCAG contrast. Patina, the default, is Copper's own theme, designed with Claude under my direction. Every text and background pair the color roles
define is checked for contrast in both themes.

## Status

In progress. Today Copper holds its design tokens: primitives, the semantic colors in both themes,
spacing, sizes, text styles and the contrast rules. A Figma library and components come next.
[docs/themes.md](docs/themes.md) describes each theme.

## Run the checks

You need Node 20.20.2 (any 20.19 or later works) and read access to Foundry's repository.

```bash
npm ci
npm run check:config      # foundry.config.json is valid
npm run tokens:css        # writes dist/tokens.css
npm run contrast          # every contrast pair, in both themes
npm run check:tokens      # every published token has a description; the versions agree
```

`check:terms` and `check:paths` run on the maintainer's computer only: they read lists kept outside
the repository.

In CSS, Patina is on `:root`. To choose a theme, set `data-theme="patina"` or `data-theme="reference"`
on the root element. Every token's CSS name starts with `--cu-`, and every text style's class with
`.cu-text-`.

## License

Code, including the token file, is under the [MIT License](LICENSE). Documentation and design content
are under [CC BY 4.0](LICENSE-docs.md). All data in Copper is fictional.
