// How Copper is built (how-its-built/index.html): an article page (@mcasey10/foundry/format/article.ts). Three diagrams
// in this order: 1, the concept, the two builds side by side: the build that makes Copper, and a product team building a
// screen with it (figures.ts; on this page only);
// 2, Build 1 in detail, followed by the counts that pair across the two sides, drawn when the site builds with Copper's
// counts (counts.ts); and 3, Build 2 in detail. Build 1 and Build 2 are Foundry's (site/build-diagrams.ts), drawn from
// foundry.config.json (site.buildDiagrams), with every name they show checked against the repository; Build 2's last
// box, the product screen, is a link to the live example. Then the Fund
// row's eight files as a numbered drawing whose boxes open their excerpts (figures.ts), and the Fund row in each of
// them, as excerpts read from the real files (excerpts.ts), which check:excerpts checks. Then links to the four
// components up close (deep-dives.ts). The method itself is Foundry's, on Foundry's site. The drawings mark their kinds
// of box by Copper's kinds (roles.kindN). The contents list is closed under one line. A page module
// (@mcasey10/foundry/site/types.ts), listed in pages.ts.

import { COMPONENTS } from "../../definitions/components";
import { AI_PAGE_URL, EXAMPLE_PAGE_URL, FOUNDRY_SITE_URL, FUND_ROW_URL, INSTALL_URL, REPOSITORY_URL, STERLING_SITE_URL, STORYBOOK_URL } from "../../definitions/addresses";
import { storybookDocsId } from "../../definitions/docs";
import type { ArticlePage } from "@mcasey10/foundry/format/article";
import { esc, renderPage } from "@mcasey10/foundry/site/shell.mjs";
import { ARTICLE_SCRIPT, articleCss, articleHtml } from "@mcasey10/foundry/site/render/article";
import { buildDiagrams } from "@mcasey10/foundry/site/build-diagrams";
import { cssRules } from "@mcasey10/foundry/site/render/css";
import { EXCERPT_CSS } from "@mcasey10/foundry/site/render/excerpt";
import type { PageModule, SiteContext } from "@mcasey10/foundry/site/types";
import { COUNT_COLUMNS, copperCounts, countPairs, type CopperCounts } from "./counts";
import { DEEP_DIVE_LINKS } from "./deep-dives";
import { CI_RUNS, FIGURE_SIZE_CSS, FUND_ROW_FILES, buildTwoLinked, figureKey, figureOutline, fundRowFilesFigure, sideBySideFigure } from "./figures";
import {
  FUND_ROW, aiExcerpt, angularExcerpt, contractExcerpt, cssExcerpt, definitionExcerpt, docsExcerpt, excerptProblems, pluginExcerpt,
  storiesExcerpt, type FileExcerpt,
} from "./excerpts";

/** An arrowhead every arrow in a drawing shares (its id is the drawing's own). */
const arrowhead = (id: string) =>
  `<defs><marker id="${id}" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="8" markerHeight="8" orient="auto"><path class="line" d="M1 1 L7 4 L1 7"/></marker></defs>`;

/** A count's box: the count in bold, then the file it is counted from, both in the ink color. */
function countBox(x: number, y: number, w: number, h: number, count: string, file: string, kind: "copper" | "people" | "command") {
  const outline = kind === "command" ? figureOutline("build", x, y, w, h, 6, "command") : figureOutline(kind, x, y, w, h);
  return (
    outline +
    `<text class="ink" x="${x + 14}" y="${y + 24}" font-size="14" font-weight="600">${esc(count)}</text>` +
    `<text class="ink" x="${x + 14}" y="${y + 44}" font-size="12">${esc(file)}</text>`
  );
}

/**
 * The counts that pair across the figure, as counts.ts's countPairs gives them (check:counts compares the same pairs):
 * each row what the specifications set, then where it appears, each counted from its own file.
 */
function countRows(c: CopperCounts) {
  return countPairs(c).map((p) => ({
    what: p.what,
    left: [p.left.shown, p.left.file] as [string, string],
    right: COUNT_COLUMNS.map((col) => {
      const cell = p.right.find((r) => r.column === col.title);
      return cell ? ([cell.shown, cell.file] as [string, string]) : null;
    }),
  }));
}

/**
 * The counts that pair across the two sides, lined up: on the left what Copper's specifications set, on the right where
 * it appears, each count read from its own file when the site builds (counts.ts). Boxes are marked as on Build 1: the
 * specifications in Copper's blue, what Design or Engineering writes in green, the files Foundry's own command writes
 * (npm run export:ai) in grey and dashed.
 */
function countsDrawing(c: CopperCounts): string {
  const id = "cu-counts-arrow";
  const L = { x: 0, w: 240 };
  const COL = (i: number) => ({ x: 278 + i * 216, w: 204 });
  const H = 58, GAP = 12, TOP = 52;
  const y = (i: number) => TOP + i * (H + GAP);
  const rows = countRows(c);
  const bottom = y(rows.length) - GAP;
  const parts = [
    `<text class="muted" x="0" y="16" font-size="12">Set by Copper's specifications</text>`,
    `<text class="muted" x="${COL(0).x}" y="16" font-size="12">Where it appears, each counted from its own file</text>`,
    ...COUNT_COLUMNS.map((col, i) => `<text class="ink" x="${COL(i).x}" y="38" font-size="13" font-weight="600">${esc(col.title)}</text>`),
  ];
  rows.forEach((r, i) => {
    const first = r.right.findIndex(Boolean);
    parts.push(`<path class="line" d="M${L.w} ${y(i) + H / 2} L${COL(first).x - 4} ${y(i) + H / 2}" marker-end="url(#${id})"/>`);
    parts.push(countBox(L.x, y(i), L.w, H, r.left[0], r.left[1], "copper"));
    r.right.forEach((cell, j) => { if (cell) parts.push(countBox(COL(j).x, y(i), COL(j).w, H, cell[0], cell[1], COUNT_COLUMNS[j].kind)); });
  });
  parts.push(
    figureKey(bottom + 30, [["copper", "Copper's specifications"], ["people", "Written by Design or Engineering"], ["build", "Written by Foundry's own command, npm run export:ai", "command"]]),
  );
  // One unit of room on every side, so the outlines at the edges aren't cut in half.
  return `<svg viewBox="-1 -1 922 ${bottom + 46}" xmlns="http://www.w3.org/2000/svg">${arrowhead(id)}${parts.join("")}</svg>`;
}

/** The counts drawing's text alternative: each row, in reading order. */
function countsAlt(c: CopperCounts): string {
  const rows = countRows(c).map((r) => {
    const right = r.right.map((cell, j) => (cell ? `${COUNT_COLUMNS[j].title.toLowerCase()}, ${cell[0]} in ${cell[1]}` : "")).filter(Boolean);
    return `${r.left[0]} in ${r.left[1]}; on the right, ${right.join("; ")}`;
  });
  return (
    "The counts that pair across the two sides, counted from the files each time the site is built, one row each. On the " +
    "left, outlined in blue, what Copper's specifications set; on the right, where it appears, under three headings: the " +
    "Figma drawing code and the Angular components, outlined in green, and the files for AI tools, outlined in grey and " +
    `dashed. ${rows.map((r) => `${r[0].toUpperCase()}${r.slice(1)}.`).join(" ")} A key: blue, Copper's specifications; green, ` +
    "written by Design or Engineering; grey and dashed, written by Foundry's own command, npm run export:ai."
  );
}

/** The counts that don't pair across the figure, as a short list under it. */
function atAGlance(c: CopperCounts): string[] {
  return [
    `${c.components} components in ${c.categories.length} categories, with ${c.properties} properties; ${c.contracts} of them have a contract for what they take and report in code.`,
    `${c.docs} documentation entries, ${c.sections} guideline sections and ${c.patterns} patterns.`,
    `${c.tokens.primitives} primitive colors; ${c.tokens.spacing} spacing, ${c.tokens.size} size and ${c.tokens.density} density tokens, in ${c.densityModes.length} density modes.`,
    `${c.contrastPairsPerTheme} text and background pairs, each checked for contrast in each theme.`,
  ];
}

/**
 * An excerpt block, as the article format takes it, with the id its box in the Fund row's drawing opens (the file's
 * place in FUND_ROW_FILES, numbered from 1).
 */
const ex = (e: FileExcerpt, file: number) => ({ kind: "excerpt" as const, source: e.source, label: e.label, text: e.text, id: FUND_ROW_FILES[file - 1].excerpt });

function article(ctx: SiteContext): ArticlePage {
  const c = copperCounts(ctx.root);
  const drawn = buildDiagrams(ctx);
  const fundRow = COMPONENTS[FUND_ROW];
  const modes = Object.values(fundRow.variants)[0].length;
  const root = ctx.root;
  return {
    title: "How Copper is built",
    lead:
      "Copper's Figma library and its Angular components work from one set of definitions, and checks fail if either " +
      "drifts from them. This page shows Copper's part: the build that makes Copper, a product team building a screen " +
      "with it, and one component followed through its files. The method itself, and how a team keeps a design system " +
      "with it, is on Foundry's site.",
    contents: "On this page",
    collapseContents: true,
    sections: [
      {
        id: "builds",
        heading: "Two builds",
        blocks: [
          {
            kind: "paragraph",
            text:
              "Build 1 makes Copper: the Figma library, the copper-angular package, and the files for AI tools with " +
              "the copper MCP server each follow Copper's specifications and are checked against them. Build 2 is a " +
              "product team building a screen with Copper: an AI coding tool takes what the user brings, a " +
              "design mockup, a request and sample data, and builds the screen, and a review of it reports gaps to " +
              "Copper's backlog, which feeds the next version of the specifications. The two figures after this one " +
              "show each build in detail.",
          },
          sideBySideFigure(),
        ],
      },
      {
        id: "build-1",
        heading: "Build 1: Copper itself",
        blocks: [
          {
            kind: "paragraph",
            text:
              "Build 1 starts from Copper's specifications: the token file and the definitions, plain data with no " +
              "Figma or Angular code in them. Design writes the Figma drawing code, one file for each component. " +
              "Copper's own build script bundles the plugin, with esbuild, and a person runs its Build library command " +
              "in Figma, where Foundry's machinery inside the run builds the Figma library: its variables, text styles, " +
              "component sets and documentation pages. Engineering writes the Angular components and their stories, " +
              "and checks hold them to the same definitions: each component types its variant inputs from them, and " +
              "its stories, controls and Docs text come from them. Storybook's own builder builds Storybook, on " +
              "Foundry's Storybook setup. Foundry's commands build the rest: the files for AI tools, the copper MCP " +
              "server, the copper-angular package, the token CSS and this website. Each build runs again in CI " +
              `${CI_RUNS}, apart from the run in Figma. People review the Figma library and Storybook, and ` +
              "compare them, before anything is merged; then the change is merged and released.",
          },
          drawn.buildOne,
          {
            kind: "list",
            items: [
              "`check:parity` fails if an Angular component doesn't declare what its definition and contract give it.",
              "The plugin's library checks fail if a built Figma component doesn't match its definition.",
              "`npm run contrast` checks every text and background pair in both themes, and `check:a11y` runs axe on every story in both themes and both densities.",
              "`check:ai` fails if the files for AI tools no longer match the sources.",
            ],
          },
          {
            kind: "note",
            label: "By hand",
            text:
              "Figma plugins don't run in CI, so a person builds the library by running the plugin in Figma, and its " +
              `library checks run there. The other checks above run in CI ${CI_RUNS}.`,
          },
          {
            kind: "paragraph",
            text:
              "These counts are taken from the files each time the site is built. What Copper's specifications set, " +
              "on the left, appears on the right, each count read from its own file:",
          },
          {
            kind: "figure",
            svg: countsDrawing(c),
            caption:
              "Left, what Copper's specifications set. Right, where it appears: the Figma drawing code, the Angular " +
              "components and the files for AI tools. Every number is counted from its file when the site is built.",
            alt: countsAlt(c),
          },
          { kind: "paragraph", text: "Copper at a glance, counted the same way:" },
          { kind: "list", items: atAGlance(c) },
          {
            kind: "paragraph",
            text:
              "A check compares the figure's component count with the README's, which `npm run check:readme` keeps in " +
              "step with the definitions.",
          },
        ],
      },
      {
        id: "build-2",
        heading: "Build 2: a product built with Copper",
        blocks: [
          {
            kind: "paragraph",
            text:
              "Build 2 uses what Copper releases, with what the product's people bring: the request, the design and " +
              "the sample data. An AI tool, or a developer, builds the screen with them. The review sorts what it " +
              "finds: fixes are rework on the screen, and gaps go to the product's backlog or to Copper's. The " +
              "product owner accepts the screen.",
          },
          {
            kind: "paragraph",
            text:
              "Vantage, Copper's sample product, was built this way. Copper supplied the components and the guidance. The " +
              "design, the sample data and the tax engine came from an earlier app of mine; Claude Code drafted the " +
              "request from my product documents, and I reviewed it. Claude Code did the building. My review changed the " +
              "draft, each change a commit of its own, and some of them changed Copper too.",
          },
          buildTwoLinked(drawn.buildTwo, EXAMPLE_PAGE_URL, "The product screen: Vantage, the live example"),
          {
            kind: "links",
            links: [
              { label: "The live example", url: EXAMPLE_PAGE_URL, note: "Vantage, the whole app, running from Copper's Storybook." },
              { label: "Copper and AI tools", url: AI_PAGE_URL, note: "Set up the copper MCP server, and see the files AI tools read." },
              { label: "Install copper-angular", url: INSTALL_URL, note: "The package in an Angular application." },
            ],
          },
        ],
      },
      {
        id: "fund-row",
        heading: "One component through its files: Fund row",
        blocks: [
          {
            kind: "paragraph",
            text:
              "Fund row is one fund an account holds, as a table row. Here it is in each file it passes through, in " +
              "order. Every excerpt is read from the real file when this page is built, and the build fails if one no " +
              "longer matches.",
          },
          fundRowFilesFigure("The Fund row's eight files, numbered in the order below. Each box opens its file's excerpt.", (id) => `#${id}`),
          { kind: "paragraph", text: `1. Its definition: ${modes} modes and ${fundRow.properties.length} properties, as Figma names them.` },
          ex(definitionExcerpt(root), 1),
          {
            kind: "paragraph",
            text: "2. Its contract: in code it is a native table row group, its Details row goes in a slot, and each input and event has a name and a note.",
          },
          ex(contractExcerpt(root), 2),
          {
            kind: "paragraph",
            text: "3. Its documentation: the one sentence Figma shows as its description, when to use it and when not, and the guidelines and the pattern that apply.",
          },
          ex(docsExcerpt(root), 3),
          { kind: "paragraph", text: "4. The Figma plugin's spec for it: the columns it draws, their widths on the 8px grid." },
          ex(pluginExcerpt(root), 4),
          {
            kind: "paragraph",
            text: "5. The Angular component: a `tbody`, its Mode input typed from the definition, so a value the definition doesn't have fails to compile.",
          },
          ex(angularExcerpt(root), 5),
          { kind: "paragraph", text: "6. Its CSS: the same widths, from the spacing tokens. The row keeps them in any table." },
          ex(cssExcerpt(root), 6),
          { kind: "paragraph", text: "7. Its stories: the Docs text, the controls and their defaults come from the definition, the contract and the documentation." },
          ex(storiesExcerpt(root), 7),
          {
            kind: "links",
            links: [
              { label: "Fund row in Storybook", url: `${STORYBOOK_URL}?path=/docs/${storybookDocsId(FUND_ROW)}`, note: "Its Docs page and stories, in both themes." },
              { label: "Fund row, up close", url: FUND_ROW_URL, note: "The row running live, beside the notes on why it is the way it is." },
            ],
          },
          { kind: "paragraph", text: "8. Its entry in the files for AI tools: the same words, with the Angular selector and each input with the Figma property it stands for." },
          ex(aiExcerpt(root), 8),
        ],
      },
      {
        id: "up-close",
        heading: "Four components up close",
        blocks: [
          {
            kind: "paragraph",
            text:
              "The four components whose Figma library pages carry annotations each have a page of their own: the " +
              "component running live from Storybook, beside the notes on why it is the way it is.",
          },
          { kind: "links", links: DEEP_DIVE_LINKS },
        ],
      },
      {
        id: "method",
        heading: "The method",
        blocks: [
          {
            kind: "paragraph",
            text:
              "How Foundry turns a token file and a set of definitions into a library, components and checks, how a team " +
              "keeps a design system with it, and why, are on Foundry's site. It isn't published yet.",
          },
          {
            kind: "links",
            links: [
              { label: "Foundry's site", url: FOUNDRY_SITE_URL, note: "The method Copper and Sterling are built with. Not published yet." },
              { label: "Sterling's site", url: STERLING_SITE_URL, note: "The other design system built with Foundry, in React." },
              { label: "Copper's repository", url: REPOSITORY_URL, note: "Every file this page quotes." },
            ],
          },
        ],
      },
    ],
  };
}

function howItsBuiltPage(ctx: SiteContext): string {
  const base = "../";
  const page = article(ctx);
  return renderPage({
    title: "How Copper is built",
    description: "How Copper is built: the build that makes Copper from one set of definitions, a product team building a screen with it, Copper's counts, and the Fund row followed through its files.",
    base,
    current: "built",
    main: articleHtml(page, { base }),
    css: cssRules(articleCss(page), EXCERPT_CSS, FIGURE_SIZE_CSS),
    // A box of the Fund row's drawing opens its excerpt in a pop-up (without JavaScript, it goes to the excerpt).
    script: ARTICLE_SCRIPT,
    version: ctx.version,
    repositoryUrl: REPOSITORY_URL,
  });
}

const page: PageModule = {
  id: "built",
  out: "how-its-built/index.html",
  build: howItsBuiltPage,
  excerpts: {
    what: "How Copper is built: the Fund row's excerpts (each selector matches once)",
    problems: (ctx) => excerptProblems(ctx.root),
  },
};
export default page;
