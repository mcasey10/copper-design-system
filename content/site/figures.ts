// The drawings on Copper's website. Each kind of box has one mark, its outline's color (or, for something still to
// come, a muted fill with no outline), and every box has the same fill; each drawing's key names the marks it uses.
// Outlines are 2px. Text inside every box is in the ink color. The marks are the article format's kinds of box
// (@mcasey10/foundry/format/article.ts, the kindN-outline classes), each a color role foundry.config.json names, which
// Foundry's renderer checks at 3:1 or more against the page and the figure's frame in both themes:
//   - kind1, Copper (its specifications, and what it releases): the link color (blue), roles.kind1;
//   - kind2, from the user, or the product's people: the warning badge's fill (orange), roles.kind2;
//   - kind3, the build and its review: the muted text color (grey), roles.kind3; a build Foundry's own command makes is
//     dashed, as Foundry's overview draws it;
//   - kind4, written or reviewed by people (Design and Engineering): the success badge's fill (green), roles.kind4;
//   - kind5, a step every build passes through (a band across a drawing): the ink color, roles.kind5 (Foundry's Build 1
//     draws the bands);
//   - still to come: a muted fill with no outline.
// The drawings, each with its text alternative: the two builds side by side, the build that makes Copper and a product
// team building a screen with it (How Copper is built's, in the layout of Sterling's); the AI layer (the Set up page's); and the Fund row's eight files, numbered in the page's
// order, each a link to its excerpt. Build 1 and Build 2 in detail are Foundry's (site/build-diagrams.ts), drawn from
// foundry.config.json in the same kinds.

import type { ArticleBlock, ArticlePage } from "@mcasey10/foundry/format/article";
import { articleCss, articleHtml } from "@mcasey10/foundry/site/render/article";

const n = (v: number) => String(Math.round(v * 10) / 10);
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
interface TextOptions { cls?: string; size?: number; weight?: number; anchor?: "start" | "middle" | "end"; id?: string }
const text = (x: number, y: number, s: string, { cls = "ink", size = 13, weight, anchor = "middle", id }: TextOptions = {}) =>
  `<text${id ? ` id="${id}"` : ""} class="${cls}" x="${n(x)}" y="${n(y)}" text-anchor="${anchor}" font-size="${size}"${weight ? ` font-weight="${weight}"` : ""}>${esc(s)}</text>`;
/** Lines of text, one under another, the first at y. */
const lines = (x: number, y: number, rows: string[], step: number, o: TextOptions = {}) => rows.map((r, i) => text(x, y + i * step, r, o)).join("");

/** An arrowhead every arrow in a drawing shares (its id is the drawing's own). */
const marker = (id: string) =>
  `<defs><marker id="${id}" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="8" markerHeight="8" orient="auto"><path class="line" d="M1 1 L7 4 L1 7"/></marker></defs>`;
/** A straight arrow. */
const arrow = (id: string, x1: number, y1: number, x2: number, y2: number) =>
  `<path class="line" d="M${n(x1)} ${n(y1)} L${n(x2)} ${n(y2)}" marker-end="url(#${id})"/>`;
/** An arrow along a path of straight lines. */
const elbow = (id: string, d: string) => `<path class="line" d="${d}" marker-end="url(#${id})"/>`;

/**
 * A build's outline, as Foundry's overview draws it: `command`, one of Foundry's own commands (dashed); `machinery`,
 * another program running on Foundry's setup or machinery (dotted); `own`, another program, run by the design system's
 * own script (solid).
 */
type BuildOutline = "command" | "machinery" | "own";
const DASH: Record<BuildOutline, string> = {
  command: ' stroke-dasharray="6 4"',
  machinery: ' stroke-dasharray="1.5 3.5" stroke-linecap="round"',
  own: "",
};

/** The kinds of box, each marked only by its outline's color; `coming` by a muted fill with no outline. */
type OutlineKind = "copper" | "user" | "build" | "people" | "band";
type Kind = OutlineKind | "coming";
/** Each kind's number: its class kindN-outline, in the color foundry.config.json's roles.kindN names. */
const KIND: Record<OutlineKind, number> = { copper: 1, user: 2, build: 3, people: 4, band: 5 };

/**
 * A box's outline in its kind's color, over the same panel fill as every other box; with a build's dashes when given
 * (the panel's own hairline is then taken off, so only the dashes show). A band has a faint ink tint under its outline;
 * something still to come has a muted fill and no outline. `id` names the outline (a figure's linked box).
 */
function sideOutline(kind: Kind, x: number, y: number, w: number, h: number, radius = 6, dash?: BuildOutline, id?: string): string {
  const r = `x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${radius}"`;
  if (kind === "coming") return `<rect class="muted" ${r} fill-opacity="0.12"/>`;
  const fill = dash ? `<rect class="panel" ${r} stroke-width="0"/>` : `<rect class="panel" ${r}/>`;
  const tint = kind === "band" ? `<rect class="ink" ${r} fill-opacity="0.04"/>` : "";
  return `${fill}${tint}<rect${id ? ` id="${id}"` : ""} class="kind${KIND[kind]}-outline" ${r} stroke-width="2"${dash ? DASH[dash] : ""}/>`;
}

/** A box of one kind: its title in bold, then its lines, left-aligned, all in the ink color. */
function sideBox(x: number, y: number, w: number, h: number, title: string, rows: string[], kind: Kind): string {
  return (
    sideOutline(kind, x, y, w, h) +
    text(x + 14, y + 24, title, { size: 14, weight: 600, anchor: "start" }) +
    lines(x + 14, y + 44, rows, 18, { size: 12, anchor: "start" })
  );
}

/** A key entry: a kind's mark (with a build's dashes when given) and what it means. */
type KeyItem = [Kind, string] | [OutlineKind, string, BuildOutline];

/** The key: each kind's mark and what it means, in one row from the left. */
function sideKey(y: number, items: KeyItem[], x0 = 0): string {
  let x = x0;
  const out: string[] = [];
  for (const [kind, label, dash] of items) {
    const w = dash ? 30 : 22;
    out.push(sideOutline(kind, x, y - 8, w, 16, 3, dash));
    out.push(text(x + w + 8, y + 4, label, { cls: "muted", size: 12, anchor: "start" }));
    x += w + 24 + label.length * 6.4;
  }
  return out.join("");
}

/** A box's mark and the key, for a drawing written on its page (How Copper is built's counts). */
export const figureOutline = sideOutline;
export const figureKey = sideKey;

/** A figure block with a drawing, as the article format takes it. */
export type FigureBlock = Extract<ArticleBlock, { kind: "figure" }>;

/**
 * A figure on a page that isn't an article (the Set up page): Foundry's article renderer writes it, as the one figure of
 * a one-section article, and this returns that figure's markup and the CSS its drawing needs (articleCss: the kinds it
 * draws). Stops unless the rendered article holds exactly one figure.
 */
export function figureOutsideArticle(figure: FigureBlock, base: string): { html: string; css: string } {
  const page: ArticlePage = { title: "Figure", sections: [{ id: "figure", heading: "Figure", blocks: [figure] }] };
  const html = articleHtml(page, { base });
  const open = `<figure class="article-figure`;
  const start = html.indexOf(open);
  const end = html.indexOf("</figure>", start) + "</figure>".length;
  if (start < 0 || html.indexOf(open, start + 1) >= 0 || end < start) throw new Error("figureOutsideArticle: the rendered article doesn't hold exactly one figure");
  return { html: html.slice(start, end), css: articleCss(page) };
}

/**
 * The figures read best at their drawn size or a little larger, never stretched to a wide window. A linked drawing's
 * map (the drawing and the links laid over its boxes) takes the same width, so each link stays over its box.
 */
export const FIGURE_SIZE_CSS = `
.article-figure__frame svg { max-width: 920px; margin: 0 auto; }
.article-figure__map { max-width: 920px; margin: 0 auto; }
`;

// 1. The two builds, side by side in the layout of Sterling's: building Copper on the left (the specifications, then
// the three things that follow them and are checked against them), building with Copper on the right (what the user
// brings, the AI tool, the screen, the review), and the review's gaps going back to Copper's backlog and on to the next
// version of the specifications. How Copper is built shows it first; it is on no other page.

/** The three kinds of box on the two builds' figure. */
const SIDE_KEY: KeyItem[] = [["copper", "Copper"], ["user", "From the user"], ["build", "The build and its review"]];

export function sideBySideDrawing(): string {
  const id = "cu-side-arrow";
  const L = 20, LW = 360; // building Copper: the specifications and the backlog
  const O = 68, OW = 312; // the three things that follow the specifications
  const R = 460, RW = 440; // building with Copper
  const UW = (RW - 24) / 3; // the three things the user brings
  const H = 54; // a box with a title and one line
  const top = 30; // the specifications and what the user brings
  const out = [124, 188, 252]; // the tops of the three that follow the specifications
  const AI = { y: 180, h: out[2] + H - 180 };
  const screen = 338, review = 418; // the screen's and the review's tops; the backlog sits beside the review
  const mid = (y: number) => y + H / 2;
  return [
    `<svg viewBox="0 0 920 520" xmlns="http://www.w3.org/2000/svg">${marker(id)}`,
    text(L, 16, "Building Copper", { size: 13, weight: 600, anchor: "start" }),
    text(R, 16, "Building with Copper", { size: 13, weight: 600, anchor: "start" }),
    // Building Copper.
    sideBox(L, top, LW, H, "Copper's specifications", ["tokens, definitions, docs and guidelines"], "copper"),
    `<path class="line" d="M44 ${top + H} L44 ${mid(out[2])}"/>`,
    text(56, 108, "each follows them and is checked against them", { cls: "muted", size: 12, anchor: "start" }),
    ...out.map((y) => arrow(id, 44, mid(y), O - 4, mid(y))),
    sideBox(O, out[0], OW, H, "Figma library", ["variables, text styles, components"], "copper"),
    sideBox(O, out[1], OW, H, "copper-angular package", ["Angular components"], "copper"),
    sideBox(O, out[2], OW, H, "AI files and copper MCP server", ["guidance for AI tools"], "copper"),
    sideBox(L, review, LW, H, "Copper backlog: gaps and new needs", ["feeds the next version of the specifications"], "copper"),
    elbow(id, `M${L} ${mid(review)} L6 ${mid(review)} L6 ${mid(top)} L${L - 4} ${mid(top)}`),
    // Building with Copper.
    ...(["Design mockup", "Request", "Sample data"] as const).map((title, i) =>
      sideBox(R + i * (UW + 12), top, UW, H, title, [["what it looks like", "what it does", "what it shows"][i]], "user")),
    ...[0, 1, 2].map((i) => arrow(id, R + i * (UW + 12) + UW / 2, top + H, R + i * (UW + 12) + UW / 2, AI.y - 4)),
    arrow(id, O + OW, mid(out[1]), R - 4, mid(out[1])),
    arrow(id, O + OW, mid(out[2]), R - 4, mid(out[2])),
    // The AI tool's box, its words in the middle of its height, as in Sterling's.
    sideOutline("build", R, AI.y, RW, AI.h),
    text(R + 14, AI.y + AI.h / 2 - 4, "AI coding tool", { size: 14, weight: 600, anchor: "start" }),
    text(R + 14, AI.y + AI.h / 2 + 16, "builds the screen", { size: 12, anchor: "start" }),
    arrow(id, R + RW / 2, AI.y + AI.h, R + RW / 2, screen - 4),
    sideBox(R, screen, RW, H, "A product screen", ["the AI's draft"], "build"),
    arrow(id, R + RW / 2, screen + H, R + RW / 2, review - 4),
    sideBox(R, review, RW, H, "Review", ["checks, judgment, iteration"], "build"),
    arrow(id, R, mid(review), L + LW + 4, mid(review)),
    text(420, mid(review) - 8, "gaps reported", { cls: "muted", size: 11 }),
    // The key: the same outlines.
    sideKey(506, SIDE_KEY),
    `</svg>`,
  ].join("");
}

export const SIDE_BY_SIDE_ALT =
  "Diagram of two builds, side by side: on the left, the build that makes Copper; on the right, a product team " +
  "building a screen with Copper. Each kind of box has its own outline color: blue for Copper, orange for what " +
  "the user brings, grey for the build and its review. On the left, building Copper, in blue: Copper's specifications " +
  "(tokens, definitions, docs and guidelines), with a line down to three boxes, labeled: each follows them " +
  "and is checked against them. The three are the Figma library (variables, text styles, components), the " +
  "copper-angular package (Angular components), and the AI files and copper MCP server (guidance for AI tools). On the " +
  "right, building with Copper: three boxes in orange, from the user: a design mockup " +
  "(what it looks like), a request (what it does) and sample data (what it shows). They go, with the package and the " +
  "AI files and MCP server, to an AI coding tool, in grey, which builds the screen: a product screen, the AI's draft, in " +
  "grey. A review of it (checks, judgment, iteration), in grey, reports gaps to Copper's backlog of gaps and new needs, " +
  "in blue, which feeds the next version of the specifications. A key shows the three outlines: blue, Copper; orange, " +
  "from the user; grey, the build and its review.";

/** The two builds side by side, with Sterling's headline and its note on a team, in Copper's names. */
export const sideBySideFigure = () => ({
  kind: "figure" as const,
  svg: sideBySideDrawing(),
  caption:
    "One build makes Copper. In the other, a product team builds a screen with it, and what the review finds goes back into Copper. In a " +
    "team, the people building with Copper refine the AI's draft and report gaps; the design system's owners decide " +
    "what goes into the next version. Vantage, Copper's sample product, was built this way.",
  alt: SIDE_BY_SIDE_ALT,
});

/**
 * Build 2 in detail, Foundry's drawing, with its last box a link to the sample product (`target`). Foundry's drawing
 * gives its boxes no ids, so this gives them to that one: its title, and the outline drawn just before it. Stops if the
 * drawing has changed so that either isn't there exactly once.
 */
export function buildTwoLinked(figure: ArticleBlock, target: string, label: string): FigureBlock {
  if (figure.kind !== "figure" || !figure.svg) throw new Error("buildTwoLinked: Build 2 isn't a drawing");
  const title = ">The product screen, accepted by its product owner</text>";
  const parts = figure.svg.split(title);
  if (parts.length !== 2) throw new Error("buildTwoLinked: the product screen's title isn't in Build 2's drawing exactly once");
  const words = parts[0].lastIndexOf("<text ");
  const box = parts[0].lastIndexOf("<rect ", words);
  if (!/^<rect class="kind\d-outline" [^>]*\/>$/.test(parts[0].slice(box, words))) throw new Error("buildTwoLinked: the product screen's outline isn't just before its title");
  const svg =
    `${parts[0].slice(0, box)}<rect id="product-screen" ${parts[0].slice(box + "<rect ".length, words)}` +
    `<text id="product-screen-title" ${parts[0].slice(words + "<text ".length)}${title}${parts[1]}`;
  return { ...figure, svg, links: [{ box: "product-screen", heading: "product-screen-title", target, label }] };
}

// 1c. The Set up page's figure: how Copper's AI layer is built and used, in the order of Sterling's ("How the AI layer
// is built and used"), drawn top to bottom, 760 wide like Copper's other figures (Sterling's is 1325). Copper's sources; npm run export:ai
// writes the files for AI tools (ai/); npm run site puts them on the website with llms.txt (read by URL), and
// npm run mcp:build bundles them into the copper MCP server (tool calls); npm run package makes copper-angular, which
// your code imports; your AI tool writes your code. Until the first Release, the server is mcp/dist/server.js and the
// package the file npm run package writes; the website isn't deployed yet (the caption says so). Copper's parts are
// outlined in Copper's blue, yours in orange, as on Start here's figure; every command is a label on its arrow.

/** Where npm run package writes the package, for one version (foundry.config.json's targets.angular.package.out). */
export const packageFile = (version: string) => `angular/package/copper-angular-${version}.tgz`;

export function aiLayerDrawing(version: string): string {
  const id = "cu-ai-arrow";
  const label = (x: number, y: number, s: string, anchor: "start" | "end" = "start") => text(x, y, s, { cls: "muted", size: 12, anchor });
  return [
    `<svg viewBox="0 0 760 500" xmlns="http://www.w3.org/2000/svg">${marker(id)}`,
    sideBox(0, 0, 760, 58, "Copper's sources", ["tokens/tokens.json and definitions/"], "copper"),
    arrow(id, 200, 58, 200, 126),
    label(208, 98, "npm run export:ai"),
    arrow(id, 600, 58, 600, 126),
    label(608, 98, "npm run package"),
    sideBox(0, 130, 400, 76, "The files for AI tools, ai/", ["index.json, components.json,", "tokens.dtcg.json, guidelines.json"], "copper"),
    sideBox(440, 130, 320, 76, "copper-angular", ["Angular components; for now, the file", packageFile(version)], "copper"),
    arrow(id, 80, 206, 80, 266),
    label(88, 242, "npm run site"),
    arrow(id, 285, 206, 285, 266),
    label(293, 242, "npm run mcp:build"),
    sideBox(0, 270, 160, 76, "The website", ["llms.txt and ai/"], "copper"),
    sideBox(170, 270, 230, 76, "The copper MCP server", ["copper-mcp.js once released;", "for now, mcp/dist/server.js"], "copper"),
    arrow(id, 80, 346, 80, 406),
    label(88, 382, "read by URL"),
    arrow(id, 285, 346, 285, 406),
    label(293, 382, "tool calls"),
    arrow(id, 600, 206, 600, 406),
    label(608, 310, "imported by"),
    sideBox(0, 410, 400, 50, "Your AI tool", [], "user"),
    arrow(id, 400, 435, 476, 435),
    text(438, 426, "writes", { cls: "muted", size: 12 }),
    sideBox(480, 410, 280, 50, "Your code", [], "user"),
    sideKey(490, [["copper", "Copper"], ["user", "Yours"]]),
    `</svg>`,
  ].join("");
}

export const aiLayerAlt = (version: string): string =>
  "How Copper's AI layer is built and used, top to bottom. Copper's parts are outlined in blue, yours in orange. At the " +
  "top, Copper's sources: tokens/tokens.json and definitions/. An arrow labeled npm run export:ai leads to the files " +
  "for AI tools, ai/: index.json, components.json, tokens.dtcg.json and guidelines.json. An arrow labeled npm run " +
  `package leads to copper-angular, the Angular components; for now, the file ${packageFile(version)}. From ai/, an ` +
  "arrow labeled npm run site leads to the website, with llms.txt and ai/, and an arrow labeled npm run mcp:build to " +
  "the copper MCP server: copper-mcp.js once released, for now mcp/dist/server.js. The website reaches your AI tool, " +
  "read by URL; the MCP server reaches it through tool calls. Your AI tool writes your code, and copper-angular is " +
  "imported by your code. A key: blue, Copper; orange, yours.";

/** The Set up page's figure, with its caption: what is true until the first Release. */
export const aiLayerFigure = (version: string): FigureBlock => ({
  kind: "figure",
  svg: aiLayerDrawing(version),
  alt: aiLayerAlt(version),
  caption:
    "How the AI layer is built and used. Nothing is published yet: until the first Release, the website isn't " +
    "deployed (npm run site builds it into the site folder), the MCP server is mcp/dist/server.js, and the package is " +
    "the file npm run package writes.",
});

// 2. When CI runs, for How Copper is built's text. Build 1 and Build 2 in detail are drawn by Foundry from
// foundry.config.json (site.buildDiagrams), its CI band in words from .github/workflows/ci.yml's triggers.

/**
 * When CI runs, as .github/workflows/ci.yml's triggers say: on pull_request, on push to the main and ci branches only,
 * and on workflow_dispatch (on demand). How Copper is built's text says it, from this.
 */
export const CI_RUNS = "on every pull request, every push to main or ci, and on demand";

// 3. The Fund row's eight files, numbered in the page's order: four on the first row, four on the second. Each is
// outlined by its kind: Copper's specifications (blue), what Design or Engineering writes (green), and the file
// Foundry's own command writes (grey, dashed: npm run export:ai writes ai/). Each box is a link to its file's excerpt
// on How Copper is built (the excerpt's id, `excerpt`): on that page it opens the excerpt in a pop-up.

/** The eight files, in the page's order: what each holds, its folder and its file, its kind, and its excerpt's id. */
export const FUND_ROW_FILES: { what: string; folder: string; file: string; kind: "spec" | "written" | "command"; excerpt: string }[] = [
  { what: "Definition", folder: "definitions/", file: "components.ts", kind: "spec", excerpt: "fund-row-definition" },
  { what: "Contract", folder: "definitions/", file: "contract.ts", kind: "spec", excerpt: "fund-row-contract" },
  { what: "Documentation", folder: "definitions/", file: "docs.ts", kind: "spec", excerpt: "fund-row-docs" },
  { what: "Plugin spec", folder: "plugin/src/components/", file: "fundRow.ts", kind: "written", excerpt: "fund-row-plugin" },
  { what: "Angular component", folder: "angular/src/fund-row/", file: "fund-row.ts", kind: "written", excerpt: "fund-row-angular" },
  { what: "CSS", folder: "angular/src/fund-row/", file: "fund-row.css", kind: "written", excerpt: "fund-row-css" },
  { what: "Stories", folder: "angular/src/fund-row/", file: "fund-row.stories.ts", kind: "written", excerpt: "fund-row-stories" },
  { what: "Entry for AI tools", folder: "ai/", file: "components.json", kind: "command", excerpt: "fund-row-ai" },
];

/** A file's box in the drawing (the id of its outline) and its title (the id of its bold line). */
const fileBox = (i: number) => `fund-row-file-${i + 1}`;
const fileTitle = (i: number) => `fund-row-file-${i + 1}-title`;

/** Each file kind's mark, and its words in the key. */
const FILE_KIND: Record<(typeof FUND_ROW_FILES)[number]["kind"], { item: KeyItem; words: string }> = {
  spec: { item: ["copper", "Copper's specifications"], words: "blue, Copper's specifications" },
  written: { item: ["people", "Written by Design or Engineering"], words: "green, written by Design or Engineering" },
  command: { item: ["build", "Written by Foundry's own command, npm run export:ai", "command"], words: "grey and dashed, written by Foundry's own command, npm run export:ai" },
};

export function fundRowFilesDrawing(): string {
  const W = 178;
  const H = 86;
  const GAP = 16;
  const parts = FUND_ROW_FILES.map((f, i) => {
    const x = (i % 4) * (W + GAP);
    const y = Math.floor(i / 4) * (H + GAP);
    const item = FILE_KIND[f.kind].item;
    return (
      sideOutline(item[0], x, y, W, H, 6, item[2], fileBox(i)) +
      text(x + 22, y + 34, String(i + 1), { size: 22, weight: 600 }) +
      text(x + 42, y + 30, f.what, { size: 13, weight: 600, anchor: "start", id: fileTitle(i) }) +
      lines(x + 14, y + 56, [f.folder, f.file], 16, { size: 11, anchor: "start" })
    );
  });
  const keyY = 2 * H + GAP + 30;
  const key = sideKey(keyY, (["spec", "written"] as const).map((k) => FILE_KIND[k].item)) + sideKey(keyY + 26, [FILE_KIND.command.item]);
  // One unit of room on every side, so the outlines at the edges aren't cut in half.
  return `<svg viewBox="-1 -1 ${4 * W + 3 * GAP + 2} ${keyY + 40}" xmlns="http://www.w3.org/2000/svg">${parts.join("")}${key}</svg>`;
}

export const FUND_ROW_FILES_ALT =
  "Eight boxes, numbered in the order below, each outlined by its kind: " +
  (["spec", "written", "command"] as const).map((k) => FILE_KIND[k].words).join("; ") + ". " +
  FUND_ROW_FILES.map((f, i) => `${i + 1}: ${f.what}, ${f.folder}${f.file}.`).join(" ");

/**
 * The Fund row's files as a figure whose eight boxes are links, each to its file's excerpt: `at` gives the excerpt's
 * address from its id ("#id" on How Copper is built, How Copper is built's address and "#id" elsewhere).
 */
export const fundRowFilesFigure = (caption: string, at: (excerpt: string) => string): FigureBlock => ({
  kind: "figure",
  svg: fundRowFilesDrawing(),
  caption,
  alt: FUND_ROW_FILES_ALT,
  links: FUND_ROW_FILES.map((f, i) => ({
    box: fileBox(i),
    heading: fileTitle(i),
    target: at(f.excerpt),
    label: `${i + 1}, ${f.what}: ${f.folder}${f.file}`,
  })),
});
