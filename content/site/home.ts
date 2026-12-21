// Copper's Start here (index.html), in the form of Sterling's: what Copper is, in the README's words, and its status
// from the changelog, with a link to the live example; then who Copper is for and where each should go (the audience matrix below, drawn by Foundry's
// audienceTable), and setup. An article page (@mcasey10/foundry/format/article.ts) of one section, What Copper is, with
// the two panels placed after it; a page module (@mcasey10/foundry/site/types.ts), listed in pages.ts. The two builds'
// figure is on How Copper is built only.

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  AI_PAGE_URL, BUILT_URL, COPPER_SITE_URL, DEMO_PAGE_URL, EXAMPLE_PAGE_URL, FIGMA_LIBRARY_URL, FOUNDRY_SITE_URL, FUND_ROW_URL, INSTALL_URL, LLMS_TXT_URL,
  REPOSITORY_URL, STORYBOOK_URL, TOKENS_URL,
} from "../../definitions/addresses";
import type { ArticlePage } from "@mcasey10/foundry/format/article";
import type { Audience, Place } from "@mcasey10/foundry/format/audiences";
import { esc, renderPage } from "@mcasey10/foundry/site/shell.mjs";
import { articleCss, articleHtml } from "@mcasey10/foundry/site/render/article";
import { AUDIENCE_CSS, audienceKey, audienceTable, type Matrix } from "@mcasey10/foundry/site/render/audiences";
import { cssRules } from "@mcasey10/foundry/site/render/css";
import { local } from "@mcasey10/foundry/site/render/text";
import type { PageModule, SiteContext } from "@mcasey10/foundry/site/types";

/** The version's line, from the changelog: released with its date, or not yet (its heading holds the release placeholder). */
function status(ctx: SiteContext): string {
  const changelog = readFileSync(resolve(ctx.root, "CHANGELOG.md"), "utf8");
  const heading = new RegExp(`^## \\[${ctx.version.replace(/\./g, "\\.")}\\] - (.+)$`, "m").exec(changelog);
  if (!heading) throw new Error(`home: CHANGELOG.md has no heading for ${ctx.version}`);
  const placeholder = ctx.config.release?.placeholder ?? "RELEASE-DATE";
  return heading[1].trim() === placeholder
    ? `Version ${ctx.version} isn't released yet. Until it is, nothing is published: the package, the MCP server and the ` +
        "Figma library are built from the repository."
    : `Version ${ctx.version}, released ${heading[1].trim()}.`;
}

/** How a reader gets something: the label beside each place, explained in the key under the table (Sterling's labels). */
type How = "Browser" | "Duplicate" | "Read by URL" | "Install" | "Download and register once" | "Clone";

/** What each "how" means, in a line: the key under the table, in this order. */
const HOW: Record<How, string> = {
  Browser: "Open it in a web browser.",
  Duplicate: "Open the Community page and choose Open in Figma. You need a Figma account.",
  "Read by URL": "Give your AI tool the address.",
  Install: "Install the package into an Angular application: see Install copper-angular.",
  "Download and register once": "Download one file and register it with your AI tool: see Set up the MCP server.",
  Clone: "Clone the repository: its README says how to build each part.",
};

/** The hows that need nothing set up first; the rest need some setup, once. */
const NO_SETUP: readonly How[] = ["Browser", "Duplicate", "Read by URL"];

/** A place with a single link. */
const place = (label: string, url: string, note: string, how: How, or?: boolean): Place<How> => ({
  links: [{ label, url }],
  note,
  how,
  ...(or ? { or } : {}),
});

const components = (note: string) => place("Components", STORYBOOK_URL, note, "Browser");
const tokens = (note: string) => place("Tokens", TOKENS_URL, note, "Browser");

/** Who Copper is for, and where each should go: one row per reader, in the order of Sterling's rows (the evaluator
 * first), each id the anchor the reader's section had. The four components up close are one link, to the first
 * (the Fund row): the Up close menu lists all four. */
const AUDIENCES: Audience<How>[] = [
  {
    id: "how-its-made",
    role: "Evaluator",
    why: "You want to know how it's made, and to see four components up close, each running live beside the notes on why it is the way it is.",
    places: [
      place("The live example", EXAMPLE_PAGE_URL, "Vantage, a working example built with Copper: a tool for selling from a fictional investment account.", "Browser"),
      place("Watch it build", DEMO_PAGE_URL, "How an AI tool built Vantage's screens, step by step, and what the review of its draft changed.", "Browser"),
      place("How Copper is built", BUILT_URL, "The build that makes Copper, a product team building a screen with it, and one component followed through its files.", "Browser"),
      place("Foundry's site", FOUNDRY_SITE_URL, "The method Copper is built with, and how a team keeps a design system with it. Not published yet.", "Browser"),
      place("The repository", REPOSITORY_URL, "Every source file, the checks, and the changelog.", "Clone"),
      place(
        "Four components, up close",
        FUND_ROW_URL,
        "Each running live beside its notes. This opens the first, the Fund row; the Up close menu lists all four.",
        "Browser",
      ),
    ],
  },
  {
    id: "design",
    role: "Product designer",
    why: "You design screens.",
    places: [
      components("Every component running in the browser, with its Docs page: what it is for, when to use it and when not, and every variant, in both themes."),
      tokens("Every color in both themes, every space, size and text style, and the contrast of every text and background pair."),
      place("The Figma library", FIGMA_LIBRARY_URL, "Built in Figma by Copper's plugin, from the same definitions.", "Duplicate"),
    ],
  },
  {
    id: "engineer",
    role: "Angular developer",
    why: "You build screens in Angular.",
    places: [
      place("Install copper-angular", INSTALL_URL, "The package in your Angular application: install it, add its two stylesheets, use a component.", "Install"),
      components("Each component's inputs, outputs and stories, with the toolbar's theme and density."),
      tokens("The custom property behind every token, and the class for every text style: the only styling that's public."),
    ],
  },
  {
    id: "ai",
    role: "AI-assisted developer",
    why: "You use an AI coding tool.",
    places: [
      place("Copper and AI tools", AI_PAGE_URL, "Set up the copper MCP server for your project, try a first prompt, and see the files AI tools read.", "Download and register once"),
      place("llms.txt", LLMS_TXT_URL, "The plain-text entry point, for a tool that reads by URL.", "Read by URL", true),
      place("Watch it build", DEMO_PAGE_URL, "The session that built Vantage: the request, every call to the copper MCP server with its answer, and the draft.", "Browser"),
      place("The live example", EXAMPLE_PAGE_URL, "Vantage, whose screens an AI tool built with the copper-angular package and the copper MCP server.", "Browser"),
    ],
  },
];

const MATRIX: Matrix = { audiences: AUDIENCES, how: HOW, noSetup: NO_SETUP };

function article(ctx: SiteContext): ArticlePage {
  return {
    title: "Copper",
    lead:
      "A design system for investment account screens, in two color themes: design tokens, a Figma library, the same " +
      "components in Angular, and files and an MCP server for AI tools, from one set of definitions.",
    sections: [
      {
        id: "what-copper-is",
        heading: "What Copper is",
        blocks: [
          {
            kind: "paragraph",
            text:
              "Copper is a design system built with Foundry, in two densities, default and compact, and two light " +
              "themes. In each density the two themes share the same type, spacing and size scales, and differ only " +
              "in color. Reference is modeled on a public investor " +
              "portal's visual language, as measured from a working prototype, with a few colors adjusted where they " +
              "fell short of WCAG contrast. Patina, the default, is Copper's own theme: Claude proposed its palette, " +
              "and I accepted it unchanged. Every text and background pair the color roles define is checked for " +
              "contrast in both themes.",
          },
          { kind: "paragraph", text: status(ctx) },
          {
            kind: "links",
            links: [{ label: "Try the live example", url: EXAMPLE_PAGE_URL, note: "Vantage, a working example built with Copper. Its data is fictional." }],
          },
        ],
      },
    ],
  };
}

/** Who Copper is for (the table and its key), then setup: the panels that come after What Copper is. */
function panels(base: string): string {
  const link = (url: string, label: string) => `<a href="${esc(local(url, base))}">${esc(label)}</a>`;
  return `<section class="panel" aria-labelledby="start-title">
  <h2 id="start-title">Start with your role</h2>
  <p>Find the row that matches what you want to do with Copper, then follow its links.</p>
  ${audienceTable(MATRIX, base)}
  ${audienceKey(MATRIX)}
</section>

<section class="panel" aria-labelledby="set-up-title">
  <h2 id="set-up-title">Set up</h2>
  <ul class="setups">
    <li>${link(INSTALL_URL, "Install copper-angular")}: add the components to an Angular application</li>
    <li>${link(`${AI_PAGE_URL}#set-up`, "Set up the MCP server")}: connect Copper to your AI tool</li>
  </ul>
</section>
`;
}

/** The article, with the panels placed after its last section, inside the article. */
function startHere(page: ArticlePage, base: string): string {
  const html = articleHtml(page, { base });
  const end = `\n</article>`;
  if (html.split(end).length !== 2) throw new Error("home: the article's end isn't there exactly once");
  return html.replace(end, `\n${panels(base)}${end}`);
}

/** The panels sit inside the article: its list rules give way to the table's and Set up's own. A "setup needed"
 * label has a tinted fill, so its words are in the full text color. */
const PANEL_CSS = `
.article .places { margin: 0; padding: 0; }
.article .place { margin: 0; }
.article .setups { margin: 0; padding-left: 20px; display: grid; gap: 4px; }
.article .setups li { margin: 0; }
.how--setup { color: role(text); }
`;

/** The link-preview picture's file in the repository, and where the site copies it: beside Start here. */
const PREVIEW_FILE = "docs/images/preview.png";
const PREVIEW_PATH = "preview.png";

/**
 * Start here's link-preview picture, as link previews need it (absolute addresses), and what it shows: 1200 × 630,
 * composed like the Figma library's cover (its words, its callouts), drawn from the built site in Patina, with the site's
 * own Scenario card. It holds no version: link previews are cached, and the picture isn't made again at each release.
 */
const HOME_PREVIEW = {
  url: COPPER_SITE_URL,
  image: `${COPPER_SITE_URL}${PREVIEW_PATH}`,
  imageWidth: 1200,
  imageHeight: 630,
  imageAlt:
    "Copper, a design system for investment account screens, in two color themes: tokens, themes, components. Beside it " +
    "a Scenario card, the system recommendation for a sale from a taxable account, with three numbered callouts: 1, Fund " +
    "detail rows, symbol over name, figures aligned right; 2, Tax summary, signed line items, with the total in bold; 3, " +
    "Asset mix bar graphs, current, target and after-sale mixes. The accounts, funds and figures are fictional.",
};

function homePage(ctx: SiteContext): string {
  const base = "";
  const page = article(ctx);
  return renderPage({
    title: "Copper",
    description: "Copper, a design system for investment account screens, in two color themes, from one set of definitions.",
    base,
    current: "home",
    main: startHere(page, base),
    css: cssRules(articleCss(page), AUDIENCE_CSS.hidden, AUDIENCE_CSS.table, PANEL_CSS, AUDIENCE_CSS.narrow),
    version: ctx.version,
    repositoryUrl: REPOSITORY_URL,
    og: HOME_PREVIEW,
  });
}

const page: PageModule = { id: "home", out: "index.html", build: homePage, copies: () => [[PREVIEW_FILE, PREVIEW_PATH]] };
export default page;
