// Copper's patterns: how its components go together on a screen. Plain data, drawn on the Figma library's Patterns
// page by the plugin (plugin/src/pages/patterns.ts builds each composition from the library's own components; Foundry's
// Patterns scaffold draws the words and the numbered notes). Each step's label sits above its region of the composition,
// and its note beside it, by number. The format (the type) is Foundry's (@mcasey10/foundry/format/guidelines.ts),
// imported for its type only. The words are as approved in review.

import type { PatternDoc } from "@mcasey10/foundry/format/guidelines";

/** The patterns, in the page's order. */
export const PATTERNS: PatternDoc[] = [
  {
    name: "Fund list",
    summary: "An account's funds as a table: one Fund table header over a Fund row per fund, each in the mode the sale puts it in.",
    use: "the user reviews or builds a sale fund by fund",
    dont: "the list only reports holdings (use a plain table), or the funds are an order's (use the Order review table)",
    steps: [
      ["Header", "One Fund table header, above the first row; its bottom line is the first row's top edge."],
      ["Automated", "A fund in the system's sale: every figure read-only, its method sentence in the details row."],
      ["Active", "A fund the user is selling: the amount, Sell all shares, the method with Edit, and Cancel."],
      ["Inactive", "A fund outside the sale: its position and a Sell button."],
    ],
  },
  {
    name: "Order review table",
    summary: "An order's funds before it's placed: the column headings, a row per fund sold, and the total.",
    use: "the user checks an order before placing it, or reads it back once placed (without the est. tax column)",
    dont: "the user is still choosing funds and amounts (use the Fund list), or the funds are a scenario's (the Scenario card has its own rows)",
    steps: [
      ["Headings", "One header row: Fund, Method, Amount, Gain/loss and Est. tax."],
      ["Funds", "One row per fund sold; each gain or loss carries its sign and term as well as its color."],
      ["Total", "Last, the total sold, on its muted surface."],
    ],
  },
  {
    name: "App shell",
    summary: "The top of every screen: the App header, the Section tabs under it, then the screen's Page title.",
    use: "laying out a new screen of the application",
    dont: "a dialog or a panel inside a page (they have their own titles), or switching panels within one page (Section tabs go to sections)",
    steps: [
      ["App header", "Once, at the top: the mark and name, the global features, and the top row of navigation."],
      ["Section tabs", "The sections of the area the screen is in, one selected; each goes to its section."],
      ["Page title", "The screen's one heading, with the mode toggle where the user chooses how the sale is made."],
    ],
  },
];
