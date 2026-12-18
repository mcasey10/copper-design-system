# Vantage

This folder is a small Angular app. You are building the product's screens in it with the Copper design system, as a
team outside Copper would: from what Copper publishes, and nothing else.

## What you have

- **The `copper-angular` package**, already listed in `package.json`: Copper's Angular components, their types, the
  token CSS and the font. Its `README.md` (`node_modules/copper-angular/README.md`) says how to add its stylesheets.
- **The `copper` MCP server**: ask it every design-system question. Which components exist, when to use each, their
  inputs and outputs, the tokens, the guidelines and the patterns all come from it.
- **`src/engine/`**: the product's own tax engine. It chooses what to sell and works out every gain, tax and change in
  the portfolio's mix. Call it and show its results.
- **`data/vantage-2026-04.json`**: the sample portfolio the engine reads (`src/engine/portfolio.ts` turns it into the
  engine's input). All of it is fictional.
- **`design/*.png`**: pictures of the screens as an earlier version had them, for their content, order and layout. They
  are not in Copper's look: the look comes from Copper. Where a picture and the request differ, the request wins.
- **`request.md`**: the request you are given, to look back at. Check your work against it, part by part, before you
  finish.

## Rules for this session

- **Work only in this folder.** Don't read or search files anywhere else on this machine.
- **Use the `copper` MCP server for all design-system questions.** Don't guess at a component, an input or a token:
  look it up. Don't use any Figma tools.
- **Don't use the web.** No web search and no fetching pages. Opening this app in a local headless browser, to look at
  your own screens, is fine.
- **Don't change the engine, and never compute a tax figure yourself.** Every gain, tax, rate and percentage on a screen
  comes from a file in `src/engine/`.
- **Don't install other UI libraries or add dependencies.** Where Copper doesn't cover something, build the minimum you
  need from Copper's tokens and tell me what was missing.
- **Style only with Copper's tokens and text classes.** No raw colors, sizes or font values in your CSS.
- **Never select, style or rely on a component's own class names.** Only the components, the tokens (`--cu-…`) and the
  text classes (`.cu-text-…`) are public.
- **The app sets the theme and the density**, with `data-theme` on the root element and the density class on an
  ancestor; never on or in a component.
- **Lay the screens out for a desktop window 1440 wide.**
- **Keep the data fictional.** Use the data file as it is; don't invent funds, accounts or company names.

## When you finish

End with a short list:

1. The Copper components you used.
2. The MCP tools you found most useful.
3. Gaps in Copper: anything the screens needed that Copper didn't have.
4. Guesses you made.

## Commands

- `npm start` serves the app.
- `npm run build` type-checks and builds it. It must pass before you finish.
