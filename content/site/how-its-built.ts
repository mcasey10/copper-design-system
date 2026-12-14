// How Copper is built (how-its-built/index.html): an article page (@mcasey10/foundry/format/article.ts). Three figures
// in sequence (figures.ts): Copper's two builds, an overview; Build 1 in detail, followed by the sources and what
// follows from them, drawn when the site builds with Copper's counts (counts.ts); and Build 2 in detail. Then the Fund
// row's eight files as a numbered drawing (figures.ts), and the Fund row in each of them, as excerpts read from the real
// files (excerpts.ts), which check:excerpts checks. Then links to the four components up close (deep-dives.ts). The
// method itself is Foundry's, on Foundry's site. A page module (@mcasey10/foundry/site/types.ts), listed in pages.ts.

import { COMPONENTS } from "../../definitions/components";
import { AI_PAGE_URL, FOUNDRY_SITE_URL, FUND_ROW_URL, INSTALL_URL, REPOSITORY_URL, STERLING_SITE_URL, STORYBOOK_URL } from "../../definitions/addresses";
import { storybookDocsId } from "../../definitions/docs";
import type { ArticlePage } from "@mcasey10/foundry/format/article";
import { esc, renderPage } from "@mcasey10/foundry/site/shell.mjs";
import { ARTICLE_CSS, articleHtml } from "@mcasey10/foundry/site/render/article";
import { cssRules } from "@mcasey10/foundry/site/render/css";
import { EXCERPT_CSS } from "@mcasey10/foundry/site/render/excerpt";
import type { PageModule, SiteContext } from "@mcasey10/foundry/site/types";
import { copperCounts, type CopperCounts } from "./counts";
import { DEEP_DIVE_LINKS } from "./deep-dives";
import {
  BUILD_TWO_ALT, FUND_ROW_FILES_ALT, TWO_BUILDS_ALT, buildOneAlt, buildOneDrawing, buildTwoDrawing, fundRowFilesDrawing, twoBuildsDrawing,
} from "./figures";
import {
  FUND_ROW, aiExcerpt, angularExcerpt, contractExcerpt, cssExcerpt, definitionExcerpt, docsExcerpt, excerptProblems, pluginExcerpt,
  storiesExcerpt, type FileExcerpt,
} from "./excerpts";

/** An arrowhead every arrow in a drawing shares (its id is the drawing's own). */
const arrowhead = (id: string) =>
  `<defs><marker id="${id}" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="8" markerHeight="8" orient="auto"><path class="line" d="M1 1 L7 4 L1 7"/></marker></defs>`;

/** A box: its title in bold, then its lines in muted text. */
function box(x: number, y: number, w: number, h: number, title: string, lines: string[], kind: "panel" | "accent-subtle" = "panel") {
  const text = lines.map((l, i) => `<text class="muted" x="${x + 14}" y="${y + 46 + i * 19}" font-size="12">${esc(l)}</text>`).join("");
  return `<rect class="${kind}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/><text class="ink" x="${x + 14}" y="${y + 25}" font-size="14" font-weight="600">${esc(title)}</text>${text}`;
}

/** The sources on the left, what follows from them on the right, Foundry's commands and checks between: Copper's counts. */
function sourcesDrawing(c: CopperCounts): string {
  const [first, ...rest] = c.colorThemes;
  const left: [string, string[]][] = [
    ["tokens/tokens.json", [`${c.tokens.color} colors in ${c.colorThemes.length} themes: ${first}, ${rest.join(", ")}`, `Spacing ${c.tokens.spacing} · Size ${c.tokens.size} · Density ${c.tokens.density} (${c.densityModes.length} modes)`, `${c.textStyles} text styles · ${c.tokens.primitives} primitives`]],
    ["definitions/components.ts", [`${c.components} components in ${c.categories.length} categories`, `${c.variants} variants, ${c.properties} properties`]],
    ["definitions/contract.ts", [`What ${c.contracts} components take and report`, "in code, beyond their Figma properties"]],
    ["definitions/docs.ts, guidelines.ts", [`${c.docs} documentation entries`, `${c.sections} guideline sections, ${c.patterns} patterns`]],
  ];
  const right: [string, string[]][] = [
    ["The Figma library", ["Variables: Color, Spacing, Size, Density", `${c.textStyles} text styles · ${c.components} component sets`, `${c.variants} variants · documentation pages`]],
    ["Angular components", [`${c.coded} components that follow the definitions`, "Stories and Docs pages; copper-angular"]],
    ["Files for AI tools (ai/)", [`${c.aiEntries} component entries · the tokens (DTCG)`, `${c.sections} sections, ${c.patterns} patterns · the copper server`]],
    ["This website", [`The token reference: ${c.contrastPairsPerTheme} contrast`, "pairs in each theme · Storybook"]],
  ];
  const H = 100;
  const GAP = 16;
  const TOP = 36;
  const y = (i: number) => TOP + i * (H + GAP);
  const bottom = y(4) - GAP;
  const parts = [
    `<text class="muted" x="0" y="20" font-size="12">Copper's sources</text>`,
    `<text class="muted" x="460" y="20" font-size="12">What is built from them, or checked against them</text>`,
    `<rect class="accent-subtle" x="330" y="${TOP}" width="100" height="${bottom - TOP}" rx="6"/>`,
    `<text class="ink" x="380" y="${(TOP + bottom) / 2 - 8}" text-anchor="middle" font-size="14" font-weight="600">Foundry</text>`,
    `<text class="ink" x="380" y="${(TOP + bottom) / 2 + 12}" text-anchor="middle" font-size="12">commands</text>`,
    `<text class="ink" x="380" y="${(TOP + bottom) / 2 + 28}" text-anchor="middle" font-size="12">and checks</text>`,
    ...left.map(([title, lines], i) => box(0, y(i), 300, H, title, lines)),
    ...right.map(([title, lines], i) => box(460, y(i), 300, H, title, lines)),
    ...left.map((_, i) => `<path class="line" d="M300 ${y(i) + H / 2} L326 ${y(i) + H / 2}" marker-end="url(#cu-sources-arrow)"/>`),
    ...right.map((_, i) => `<path class="line" d="M430 ${y(i) + H / 2} L456 ${y(i) + H / 2}" marker-end="url(#cu-sources-arrow)"/>`),
  ];
  return `<svg viewBox="0 0 760 ${bottom + 4}" xmlns="http://www.w3.org/2000/svg">${arrowhead("cu-sources-arrow")}${parts.join("")}</svg>`;
}

/** The sources drawing's text alternative: every box, in reading order. */
function sourcesAlt(c: CopperCounts): string {
  return (
    `Copper's sources, each read by Foundry's commands and checks. The token file holds ${c.tokens.color} colors in ` +
    `${c.colorThemes.length} themes (${c.colorThemes.join(" and ")}), ${c.tokens.spacing} spacing, ${c.tokens.size} size and ` +
    `${c.tokens.density} density tokens in ${c.densityModes.length} modes, ${c.textStyles} text styles and ${c.tokens.primitives} ` +
    `primitives. definitions/components.ts holds ${c.components} components in ${c.categories.length} categories, with ` +
    `${c.variants} variants and ${c.properties} properties. definitions/contract.ts says what ${c.contracts} components take ` +
    `and report in code. definitions/docs.ts and guidelines.ts hold ${c.docs} documentation entries, ${c.sections} guideline ` +
    `sections and ${c.patterns} patterns. From them: the Figma library (its variables, ${c.textStyles} text styles, ` +
    `${c.components} component sets with ${c.variants} variants, and documentation pages); ${c.coded} Angular components ` +
    `that follow the definitions, with stories, Docs pages and the copper-angular package; the files for AI tools ` +
    `(${c.aiEntries} component entries, the tokens, ${c.sections} sections and ${c.patterns} patterns) and the copper MCP ` +
    `server; and this website, whose token reference shows ${c.contrastPairsPerTheme} contrast pairs in each theme.`
  );
}

/** An excerpt block, as the article format takes it. */
const ex = (e: FileExcerpt) => ({ kind: "excerpt" as const, source: e.source, label: e.label, text: e.text });

function article(ctx: SiteContext): ArticlePage {
  const c = copperCounts(ctx.root);
  const fundRow = COMPONENTS[FUND_ROW];
  const modes = Object.values(fundRow.variants)[0].length;
  const root = ctx.root;
  return {
    title: "How Copper is built",
    lead:
      "Copper's Figma library and its Angular components work from one set of definitions, and checks fail if either " +
      "drifts from them. This page shows Copper's part: its two builds, what each one makes, and one component " +
      "followed through its files. The method itself, and how a team keeps a design system with it, is on Foundry's site.",
    contents: "On this page",
    sections: [
      {
        id: "builds",
        heading: "Two builds",
        blocks: [
          {
            kind: "paragraph",
            text:
              "Copper is built twice. Build 1 makes Copper itself. From Copper's specifications, Design writes the " +
              "Figma drawing code and Engineering writes the Angular components and their stories. Seven builds then " +
              "make Copper's elements, each with its checks. People review the Figma library and Storybook before " +
              "anything is merged, and then the change is merged and released. Build 2 is what a product team does " +
              "with the release: an AI tool uses the copper MCP server, the files for AI tools and the copper-angular " +
              "package to build a product screen.",
          },
          { kind: "figure", svg: twoBuildsDrawing(), caption: "Copper's two builds: Build 1 makes and releases Copper; Build 2 builds a product with it. Vantage, Copper's sample product, is still to come.", alt: TWO_BUILDS_ALT },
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
              "server, the copper-angular package, the token CSS and this website.",
          },
          { kind: "figure", svg: buildOneDrawing(c), caption: "Build 1 in detail: who writes what, and what builds each element.", alt: buildOneAlt(c) },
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
              "library checks run there. The other checks above run in CI on every push.",
          },
          {
            kind: "paragraph",
            text:
              "Copper's specifications, counted when this page was built, and what is built from them or checked " +
              "against them:",
          },
          {
            kind: "figure",
            svg: sourcesDrawing(c),
            caption:
              "Left, Copper's sources, counted when this page was built. Right, what is built from them or checked " +
              "against them; Foundry's commands and checks sit between.",
            alt: sourcesAlt(c),
          },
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
              "Build 2 uses what Copper releases. A product team's AI tool reads the copper MCP server and the files " +
              "for AI tools to choose Copper's components and tokens, and the screen is written in Angular with the " +
              "copper-angular package. Vantage, Copper's sample product, is to be built this way; it is still to come.",
          },
          { kind: "figure", svg: buildTwoDrawing(), caption: "Build 2 in detail: what an AI tool reads to build a product screen with Copper.", alt: BUILD_TWO_ALT },
          {
            kind: "links",
            links: [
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
          { kind: "figure", svg: fundRowFilesDrawing(), caption: "The Fund row's eight files, numbered in the order below.", alt: FUND_ROW_FILES_ALT },
          { kind: "paragraph", text: `1. Its definition: ${modes} modes and ${fundRow.properties.length} properties, as Figma names them.` },
          ex(definitionExcerpt(root)),
          {
            kind: "paragraph",
            text: "2. Its contract: in code it is a native table row group, its Details row goes in a slot, and each input and event has a name and a note.",
          },
          ex(contractExcerpt(root)),
          {
            kind: "paragraph",
            text: "3. Its documentation: the one sentence Figma shows as its description, when to use it and when not, and the guidelines and the pattern that apply.",
          },
          ex(docsExcerpt(root)),
          { kind: "paragraph", text: "4. The Figma plugin's spec for it: the columns it draws, their widths on the 8px grid." },
          ex(pluginExcerpt(root)),
          {
            kind: "paragraph",
            text: "5. The Angular component: a `tbody`, its Mode input typed from the definition, so a value the definition doesn't have fails to compile.",
          },
          ex(angularExcerpt(root)),
          { kind: "paragraph", text: "6. Its CSS: the same widths, from the spacing tokens. The row keeps them in any table." },
          ex(cssExcerpt(root)),
          { kind: "paragraph", text: "7. Its stories: the Docs text, the controls and their defaults come from the definition, the contract and the documentation." },
          ex(storiesExcerpt(root)),
          {
            kind: "links",
            links: [
              { label: "Fund row in Storybook", url: `${STORYBOOK_URL}?path=/docs/${storybookDocsId(FUND_ROW)}`, note: "Its Docs page and stories, in both themes." },
              { label: "Fund row, up close", url: FUND_ROW_URL, note: "The row running live, beside the notes on why it is the way it is." },
            ],
          },
          { kind: "paragraph", text: "8. Its entry in the files for AI tools: the same words, with the Angular selector and each input with the Figma property it stands for." },
          ex(aiExcerpt(root)),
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
  return renderPage({
    title: "How Copper is built",
    description: "How Copper is built: its two builds, from one set of definitions to a product screen, with Copper's counts and the Fund row followed through its files.",
    base,
    current: "built",
    main: articleHtml(article(ctx), { base }),
    css: cssRules(ARTICLE_CSS, EXCERPT_CSS, BUILT_CSS),
    version: ctx.version,
    repositoryUrl: REPOSITORY_URL,
  });
}

/** The figures read best at their drawn size or a little larger, never stretched to a wide window. */
const BUILT_CSS = `
.article-figure__frame svg { max-width: 920px; margin: 0 auto; }
`;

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
