// The drawings on Copper's website. Each kind of box has one mark, its outline's color (or, for something still to
// come, a muted fill with no outline), and every box has the same fill; each drawing's key names the marks it uses.
// Outlines are 2px, and each is at least 3:1 against the white it sits on, in both themes. Text inside every box is in
// the ink color. The marks:
//   - Copper (its specifications, and what it releases): the link color (blue);
//   - from the user, or the product's people: the warning badge's fill (orange);
//   - the build and its review: the muted text color (grey). In Build 1 the seven builds are grey, and each build's
//     outline follows Foundry's overview: dashed for Foundry's own command, dotted for another program on Foundry's setup
//     or machinery, solid for another program run by the design system's own script;
//   - written or reviewed by people (Design and Engineering): the success badge's fill (green);
//   - a step every build passes through (a band across the drawing): the ink color, over a faint ink tint;
//   - still to come: a muted fill with no outline.
// The article format's figure classes (@mcasey10/foundry/format/article.ts) offer one accent color, so these drawings
// use Copper's own outline classes and figureHtml writes them, in the markup the article renderer writes for a figure.
// The drawings, each with its text alternative: the two builds side by side (Start here's and How Copper is built's,
// in the layout of Sterling's); the AI layer (the Set up page's); Build 1 in detail; Build 2 in detail; and the Fund
// row's eight files, numbered in the page's order.

import type { ArticleBlock } from "@mcasey10/foundry/format/article";
import { drawingProblems } from "@mcasey10/foundry/format/article";
import { esc as escAttr } from "@mcasey10/foundry/site/shell.mjs";
import { inlineText } from "@mcasey10/foundry/site/render/text";

const n = (v: number) => String(Math.round(v * 10) / 10);
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
interface TextOptions { cls?: string; size?: number; weight?: number; anchor?: "start" | "middle" | "end" }
const text = (x: number, y: number, s: string, { cls = "ink", size = 13, weight, anchor = "middle" }: TextOptions = {}) =>
  `<text class="${cls}" x="${n(x)}" y="${n(y)}" text-anchor="${anchor}" font-size="${size}"${weight ? ` font-weight="${weight}"` : ""}>${esc(s)}</text>`;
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
/** The overview's key words for the three outlines. */
const OUTLINE_KEY: Record<BuildOutline, string> = {
  command: "Foundry's own command",
  machinery: "another program, on Foundry's setup or machinery",
  own: "another program, run by the design system's own script",
};
const OUTLINE_DRAWN: Record<BuildOutline, string> = { command: "dashed", machinery: "dotted", own: "solid" };
const DASH: Record<BuildOutline, string> = {
  command: ' stroke-dasharray="6 4"',
  machinery: ' stroke-dasharray="1.5 3.5" stroke-linecap="round"',
  own: "",
};

/** The kinds of box, each marked only by its outline's color; `coming` by a muted fill with no outline. */
type OutlineKind = "copper" | "user" | "build" | "people" | "band";
type Kind = OutlineKind | "coming";

/**
 * A box's outline in its kind's color, over the same panel fill as every other box; with a build's dashes when given
 * (the panel's own hairline is then taken off, so only the dashes show). A band has a faint ink tint under its outline;
 * something still to come has a muted fill and no outline.
 */
function sideOutline(kind: Kind, x: number, y: number, w: number, h: number, radius = 6, dash?: BuildOutline): string {
  const r = `x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${radius}"`;
  if (kind === "coming") return `<rect class="muted" ${r} fill-opacity="0.12"/>`;
  const fill = dash ? `<rect class="panel" ${r} stroke-width="0"/>` : `<rect class="panel" ${r}/>`;
  const tint = kind === "band" ? `<rect class="ink" ${r} fill-opacity="0.04"/>` : "";
  return `${fill}${tint}<rect class="outline-${kind}" ${r} stroke-width="2"${dash ? DASH[dash] : ""}/>`;
}

/** A box of one kind: its title in bold, then its lines, left-aligned, all in the ink color. */
function sideBox(x: number, y: number, w: number, h: number, title: string, rows: string[], kind: Kind): string {
  return (
    sideOutline(kind, x, y, w, h) +
    text(x + 14, y + 24, title, { size: 14, weight: 600, anchor: "start" }) +
    lines(x + 14, y + 44, rows, 18, { size: 12, anchor: "start" })
  );
}

/** A box of one kind with its title (one or more lines, in bold) and its lines centered, all in the ink color. */
function centerBox(
  x: number, y: number, w: number, h: number, title: string[], rows: string[], kind: Kind,
  { dash, titleSize = 13, rowSize = 11 }: { dash?: BuildOutline; titleSize?: number; rowSize?: number } = {},
): string {
  const cx = x + w / 2;
  const titleStep = titleSize + 3;
  const rowStep = rowSize + 3;
  const height = title.length * titleStep + rows.length * rowStep + (rows.length ? 4 : 0);
  const top = rows.length || title.length > 1 ? y + (h - height) / 2 + titleSize - 2 : y + h / 2 + titleSize / 2 - 2;
  return (
    sideOutline(kind, x, y, w, h, 6, dash) +
    lines(cx, top, title, titleStep, { size: titleSize, weight: 600 }) +
    lines(cx, top + title.length * titleStep + 4, rows, rowStep, { size: rowSize })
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

/**
 * Copper's own figure classes, the outline colors. The article format's figure classes (ink, muted, line, panel,
 * accent, accent-subtle) offer one accent color, so a drawing that uses these is written by figureHtml, not by the
 * article renderer.
 */
const OUTLINE_CLASSES = ["outline-copper", "outline-user", "outline-build", "outline-people", "outline-band"];

/**
 * A drawing with its caption, in the markup the article renderer writes for a figure (Foundry's site/render/
 * article.ts), for a drawing that uses the outline classes. It stops on anything Foundry's drawingProblems finds
 * (a color written into the drawing, a style, a script, a shape without a class), except the outline classes.
 */
export function figureHtml(f: { svg: string; alt: string; caption: string }, base: string): string {
  const allowed = new RegExp(`^uses the class "(${OUTLINE_CLASSES.join("|")})", which isn't a figure class`);
  const problems = drawingProblems(f.svg).filter((p) => !allowed.test(p));
  if (problems.length) throw new Error(`figureHtml: the drawing ${problems[0]}`);
  const svg = f.svg.trim().replace(/^<svg/, `<svg role="img" aria-label="${escAttr(f.alt)}"`);
  return `<figure class="article-figure"><div class="article-figure__frame">${svg}</div><figcaption>${inlineText(f.caption, base)}</figcaption></figure>`;
}

/** A figure whose drawing uses the outline classes: its drawing, text alternative and caption. */
export interface OutlineFigure { svg: string; alt: string; caption: string }

/**
 * Figures with the outline classes inside an article page. `block` gives the article a stand-in figure (a drawing the
 * article renderer takes, holding one word that marks it) and keeps the real one; `fill` puts each real figure, written
 * by figureHtml, in its stand-in's place in the rendered article, and stops unless each stand-in is there exactly once.
 */
export function outlineFigures(base: string) {
  const figures: OutlineFigure[] = [];
  const mark = (i: number) => `cu-outline-figure-${i}`;
  return {
    block(f: OutlineFigure): ArticleBlock {
      const m = mark(figures.push(f) - 1);
      return { kind: "figure", svg: `<svg viewBox="0 0 1 1" xmlns="http://www.w3.org/2000/svg"><text class="ink">${m}</text></svg>`, alt: m, caption: m };
    },
    fill(html: string): string {
      let out = html;
      figures.forEach((f, i) => {
        const word = `>${mark(i)}</text>`;
        const at = out.indexOf(word);
        if (at < 0 || out.indexOf(word, at + 1) >= 0) throw new Error(`outlineFigures: the stand-in for figure ${i + 1} isn't there exactly once`);
        const start = out.lastIndexOf(`<figure class="article-figure">`, at);
        const end = out.indexOf("</figure>", at) + "</figure>".length;
        out = out.slice(0, start) + figureHtml(f, base) + out.slice(end);
      });
      if (out.includes("cu-outline-figure-")) throw new Error("outlineFigures: a stand-in is left in the page");
      return out;
    },
  };
}

/** The outline colors on Start here and the Set up page, by token: the link color, the warning badge's fill and the muted text color. */
export const FIGURE_OUTLINE_CSS = `
.article-figure svg .outline-copper { fill: none; stroke: var(--color-text-link); }
.article-figure svg .outline-user { fill: none; stroke: var(--color-status-warning-solid); }
.article-figure svg .outline-build { fill: none; stroke: var(--color-text-muted); }
`;

/** The two more outline colors the detailed drawings use, by token: the success badge's fill and the ink color. */
export const FIGURE_DETAIL_CSS = `
.article-figure svg .outline-people { fill: none; stroke: var(--color-status-success-solid); }
.article-figure svg .outline-band { fill: none; stroke: var(--color-text-primary); }
`;

/** The figures read best at their drawn size or a little larger, never stretched to a wide window. */
export const FIGURE_SIZE_CSS = `
.article-figure__frame svg { max-width: 920px; margin: 0 auto; }
`;

// 1. The two builds, side by side in the layout of Sterling's: building Copper on the left (the specifications, then
// the three things that follow them and are checked against them), building with Copper on the right (what the user
// brings, the AI tool, the screen, the review), and the review's gaps going back to Copper's backlog and on to the next
// version of the specifications. Start here shows it, and How Copper is built shows it first, from this one definition.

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
  "Diagram of two builds, side by side. Each kind of box has its own outline color: blue for Copper, orange for what " +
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
    "One build makes Copper. The other builds a screen with it, and what the review finds goes back into Copper. In a " +
    "team, the people building with Copper refine the AI's draft and report gaps; the design system's owners decide " +
    "what goes into the next version. Vantage, Copper's sample product, is still to come.",
  alt: SIDE_BY_SIDE_ALT,
});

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
export const aiLayerFigure = (version: string) => ({
  svg: aiLayerDrawing(version),
  alt: aiLayerAlt(version),
  caption:
    "How the AI layer is built and used. Nothing is published yet: until the first Release, the website isn't " +
    "deployed (npm run site builds it into the site folder), the MCP server is mcp/dist/server.js, and the package is " +
    "the file npm run package writes.",
});

// 2. Build 1 in detail, top to bottom, in the process and order of Foundry's overview with Copper's names: Copper's
// specifications; Design writes the Figma drawing code (left) and Engineering the Angular components and stories
// (right); the seven builds in one row, in the overview's order, each outlined as the overview outlines it, each with
// the npm script Copper runs it by (package.json, plugin/package.json, angular/package.json); a band: they run again in
// CI on every pull request, every push to main or ci, and on demand (.github/workflows/ci.yml), apart from the run in Figma; under the plugin's bundle, a person
// runs Build library in Figma, with Foundry's machinery inside the run (plugin/src/main.ts hands it to Foundry's
// runPlugin with the library checks); the two reviews, compared; a band: merge, then release, where in Figma a person
// builds the library in the library file and publishes it; and Copper's seven elements, released. Who owns which backlog,
// and the findings that go back from each review to its writer, are on Foundry's site.

/** The seven builds, left to right, in the overview's order: each one's title, its note and its outline, and the element it makes. */
const BUILDS: { title: string[]; note: string[]; outline: BuildOutline; element: string[] }[] = [
  { title: ["Bundle the plugin"], note: ["esbuild, run by", "Copper's own script:", "npm run build", "in plugin/"], outline: "own", element: ["Figma library"] },
  { title: ["Token CSS"], note: ["npm run", "tokens:css"], outline: "command", element: ["Token CSS"] },
  { title: ["Website"], note: ["npm run site"], outline: "command", element: ["Website"] },
  { title: ["Files for", "AI tools"], note: ["npm run", "export:ai"], outline: "command", element: ["Files for", "AI tools"] },
  { title: ["The copper", "MCP server"], note: ["npm run", "mcp:build,", "from those files"], outline: "command", element: ["The copper", "MCP server"] },
  { title: ["Package"], note: ["copper-angular:", "npm run package"], outline: "command", element: ["Package:", "copper-angular"] },
  { title: ["Storybook"], note: ["Storybook, on", "Foundry's setup:", "npm run", "build-storybook", "in angular/"], outline: "machinery", element: ["Storybook"] },
];

/**
 * When CI runs, as .github/workflows/ci.yml's triggers say: on pull_request, on push to the main and ci branches only,
 * and on workflow_dispatch (on demand). How Copper is built's text says the same, from this.
 */
export const CI_RUNS = "on every pull request, every push to main or ci, and on demand";

/** The two bands across the drawing, each a step every build passes through. */
const CI_BAND = {
  name: `Run again in CI ${CI_RUNS}`,
  note: "CI bundles the plugin, but a person runs Build library in Figma; it checks the files for AI tools rather than rebuilding them.",
};
const RELEASE_BAND = {
  name: "Merge, then release",
  note: "In Figma, a person runs Build library in the library file, where its checks run, and publishes the library.",
};
/** Under the plugin's bundle: the run in Figma, with Foundry's machinery inside it. */
const RUN = {
  name: "Run Build library in Figma",
  note: "A person runs it in Figma.",
  machinery: ["Inside the run, Foundry's", "plugin machinery builds the", "variables, text styles,", "components and pages, then", "runs the library checks."],
};

/** The columns: the plugin's is wider, for the run in Figma below it; the other six are as wide as each other. */
const COLUMNS = [{ x: 0, w: 160 }, ...[0, 1, 2, 3, 4, 5].map((i) => ({ x: 172 + i * 126, w: 116 }))];
const colMid = (i: number) => COLUMNS[i].x + COLUMNS[i].w / 2;

export function buildOneDrawing(): string {
  const id = "cu-one-arrow";
  const SPEC = { x: 130, y: 0, w: 660, h: 76 };
  const WR = { y: 112, h: 72, design: { x: 0, w: 300 }, engineering: { x: 620, w: 300 } };
  const BUS = 202;
  const BUILD = { y: 232, h: 118 };
  const CI = { y: 370, h: 52 };
  const RUN_BOX = { x: 0, y: 444, w: 210, h: 140 };
  const REV = { y: 606, h: 60 };
  const REL = { y: 690, h: 52 };
  const EL = { y: 766, h: 46 };
  const last = COLUMNS.length - 1;
  const ai = 3, mcp = 4;
  // One unit of room on every side, so the outlines at the edges aren't cut in half.
  const out: string[] = [`<svg viewBox="-1 -1 922 946" xmlns="http://www.w3.org/2000/svg">${marker(id)}`];
  // Copper's specifications.
  out.push(
    centerBox(SPEC.x, SPEC.y, SPEC.w, SPEC.h, ["Copper's specifications"],
      ["Component definitions, tokens, docs and guidelines, config:", "definitions/, tokens/tokens.json, foundry.config.json"], "copper",
      { titleSize: 14, rowSize: 12 }),
  );
  // The writers, each from the specifications.
  out.push(arrow(id, 230, SPEC.h, 230, WR.y - 2));
  out.push(arrow(id, 760, SPEC.h, 760, WR.y - 2));
  out.push(centerBox(WR.design.x, WR.y, WR.design.w, WR.h, ["Design writes", "the Figma drawing code"], ["plugin/src/, one file for each component"], "people", { titleSize: 14, rowSize: 12 }));
  out.push(centerBox(WR.engineering.x, WR.y, WR.engineering.w, WR.h, ["Engineering writes", "the Angular components and stories"], ["angular/src/"], "people", { titleSize: 14, rowSize: 12 }));
  // From the writers to their builds: Design's to the plugin's bundle, Engineering's to the package and Storybook.
  out.push(arrow(id, colMid(0), WR.y + WR.h, colMid(0), BUILD.y - 2));
  out.push(arrow(id, colMid(5), WR.y + WR.h, colMid(5), BUILD.y - 2));
  out.push(arrow(id, colMid(last), WR.y + WR.h, colMid(last), BUILD.y - 2));
  // The builds that read the specifications directly: one trunk, branching.
  out.push(`<path class="line" d="M${colMid(ai)} ${SPEC.h} L${colMid(ai)} ${BUS} L${colMid(1)} ${BUS}"/>`);
  out.push(text(colMid(ai) + 8, 160, "read directly", { cls: "muted", size: 12, anchor: "start" }));
  for (const i of [1, 2, ai]) out.push(arrow(id, colMid(i), BUS, colMid(i), BUILD.y - 2));
  // The MCP server, from the files for AI tools.
  out.push(elbow(id, `M${colMid(ai) + 30} ${BUILD.y} L${colMid(ai) + 30} ${BUILD.y - 14} L${colMid(mcp) - 22} ${BUILD.y - 14} L${colMid(mcp) - 22} ${BUILD.y - 2}`));
  // The two reviews joined, drawn before the builds' arrows, which cross it.
  const revMid = REV.y + REV.h / 2;
  out.push(`<path class="line" stroke-dasharray="1.5 4" stroke-linecap="round" stroke-width="2" d="M${COLUMNS[0].w} ${revMid} L${COLUMNS[last].x} ${revMid}"/>`);
  out.push(text((colMid(2) + colMid(3)) / 2, revMid - 7, "compared", { cls: "muted", size: 12 }));
  // Each build's arrow on down: the plugin's to the run, then its review; Storybook's to its review; the others to
  // their elements.
  out.push(arrow(id, colMid(0), BUILD.y + BUILD.h, colMid(0), RUN_BOX.y - 2));
  out.push(arrow(id, colMid(0), RUN_BOX.y + RUN_BOX.h, colMid(0), REV.y - 2));
  out.push(arrow(id, colMid(0), REV.y + REV.h, colMid(0), EL.y - 2));
  out.push(arrow(id, colMid(last), BUILD.y + BUILD.h, colMid(last), REV.y - 2));
  out.push(arrow(id, colMid(last), REV.y + REV.h, colMid(last), EL.y - 2));
  for (const i of [1, 2, 3, 4, 5]) out.push(arrow(id, colMid(i), BUILD.y + BUILD.h, colMid(i), EL.y - 2));
  // The builds.
  BUILDS.forEach((b, i) => out.push(centerBox(COLUMNS[i].x, BUILD.y, COLUMNS[i].w, BUILD.h, b.title, b.note, "build", { dash: b.outline })));
  // The bands, drawn over the arrows, so each arrow passes through them.
  const band = (y: number, h: number, b: { name: string; note: string }) =>
    sideOutline("band", 0, y, 920, h, 2) + text(460, y + 21, b.name, { size: 13, weight: 600 }) + text(460, y + 39, b.note, { size: 12 });
  out.push(band(CI.y, CI.h, CI_BAND));
  out.push(band(REL.y, REL.h, RELEASE_BAND));
  // The run in Figma, under the plugin's bundle, with Foundry's machinery inside it.
  out.push(sideOutline("build", RUN_BOX.x, RUN_BOX.y, RUN_BOX.w, RUN_BOX.h, 6, "machinery"));
  out.push(text(RUN_BOX.x + 12, RUN_BOX.y + 22, RUN.name, { size: 13, weight: 600, anchor: "start" }));
  out.push(text(RUN_BOX.x + 12, RUN_BOX.y + 40, RUN.note, { size: 12, anchor: "start" }));
  out.push(lines(RUN_BOX.x + 12, RUN_BOX.y + 64, RUN.machinery, 15, { size: 12, anchor: "start" }));
  // The two reviews.
  out.push(centerBox(COLUMNS[0].x, REV.y, COLUMNS[0].w, REV.h, ["Review"], ["People review the", "Figma library"], "people", { rowSize: 12 }));
  out.push(centerBox(COLUMNS[last].x, REV.y, COLUMNS[last].w, REV.h, ["Review"], ["People review", "Storybook"], "people", { rowSize: 12 }));
  // Copper, released: the seven elements.
  BUILDS.forEach((b, i) => out.push(centerBox(COLUMNS[i].x, EL.y, COLUMNS[i].w, EL.h, b.element, [], "copper", { titleSize: 12 })));
  out.push(text(460, EL.y + EL.h + 28, "Copper, released: its seven elements", { size: 14, weight: 600 }));
  // The key.
  const keyY = EL.y + EL.h + 68;
  out.push(sideKey(keyY, [["copper", "Copper"], ["people", "Written or reviewed by people"], ["band", "A step every build passes through"]]));
  out.push(sideKey(keyY + 26, [["build", OUTLINE_KEY.command, "command"], ["build", OUTLINE_KEY.machinery, "machinery"]]));
  out.push(sideKey(keyY + 52, [["build", OUTLINE_KEY.own, "own"]]));
  out.push(`</svg>`);
  return out.join("");
}

export const BUILD_ONE_ALT =
  "Build 1 in detail, top to bottom. Each kind of box has its own outline: blue for Copper, green for what people " +
  "write or review, a dark outline for a band every build passes through, and grey for the builds, dashed, dotted or " +
  "solid by who runs them. At the top, in blue, Copper's specifications: component definitions, tokens, docs and " +
  "guidelines, and config, in definitions/, tokens/tokens.json and foundry.config.json. Two arrows lead to the writers, " +
  "in green: on the left, Design writes the Figma drawing code, in plugin/src/, one file for each component; on the " +
  "right, Engineering writes the Angular components and stories, in angular/src/. Then seven builds in one row, in grey. " +
  BUILDS.map((b) => `${b.title.join(" ")}, outlined ${OUTLINE_DRAWN[b.outline]}: ${b.note.join(" ")}`).join("; ") +
  ". The Figma drawing code leads to the first; the Angular components and stories to the package and Storybook; a " +
  "line marked read directly leads from the specifications to the token CSS, the website and the files for AI tools; " +
  `and the files for AI tools lead to the MCP server. Then a band across the drawing: ${CI_BAND.name}. ${CI_BAND.note} ` +
  `Under the plugin's bundle, outlined dotted, ${RUN.name}. ${RUN.note} ${RUN.machinery.join(" ")} Then the two reviews, ` +
  "in green, joined by a dotted line marked compared: people review the Figma library, under the run, and Storybook, " +
  "under its build. The other five builds' arrows pass straight down between them. Then a second band: " +
  `${RELEASE_BAND.name}. ${RELEASE_BAND.note} At the bottom, in blue, Copper, released: its seven elements, ` +
  `${BUILDS.map((b) => b.element.join(" ")).join(", ")}. Key: blue, Copper; green, written or reviewed by people; a dark ` +
  "outline, a step every build passes through; " +
  (["command", "machinery", "own"] as const).map((o) => `a grey ${OUTLINE_DRAWN[o]} outline, ${OUTLINE_KEY[o]}`).join("; ") +
  ".";

/** Build 1 in detail, with its caption. */
export const buildOneFigure = (): OutlineFigure => ({
  svg: buildOneDrawing(),
  alt: BUILD_ONE_ALT,
  caption:
    "Build 1 in detail: who writes what, the seven builds and what runs each one, the reviews, and the release. Nothing " +
    "is released yet.",
});

// 3. Build 2 in detail, top to bottom, five steps: Copper, released (the files for AI tools, the copper MCP server,
// copper-angular, the Figma library); the request, the design and the sample data, from the product's people; an AI
// tool, or a developer, builds the screen with them; the review, where fixes are rework and gaps go to the product's
// backlog or Copper's; and the product screen, accepted by its product owner: Vantage, still to come.

export function buildTwoDrawing(): string {
  const id = "cu-two-detail-arrow";
  const W = 920;
  const LANE = 20; // the left lane: from the release to the build, and from the review back to the build
  const REL = { y: 0, h: 62 };
  const USER = { x: 48, y: 104, h: 56 };
  const UW = (W - USER.x - 24) / 3;
  const BUILD = { y: 200, h: 62 };
  const REV = { x: 60, y: 306, w: 500, h: 100 };
  const BACKLOG = { x: 640, w: 280, h: 44 };
  const DONE = { x: 60, y: 448, w: 500, h: 62 };
  const revMid = REV.x + REV.w / 2;
  // One unit of room on every side, so the outlines at the edges aren't cut in half.
  const out: string[] = [`<svg viewBox="-1 -1 ${W + 2} 570" xmlns="http://www.w3.org/2000/svg">${marker(id)}`];
  // 1. Copper, released, and its arrow down the left lane to the build.
  out.push(sideBox(0, REL.y, W, REL.h, "Copper, released", ["The files for AI tools, the copper MCP server, copper-angular, the Figma library"], "copper"));
  out.push(arrow(id, LANE, REL.y + REL.h, LANE, BUILD.y - 2));
  // 2. From the product's people.
  out.push(text(USER.x, USER.y - 12, "From the product's people", { cls: "muted", size: 12, anchor: "start" }));
  (["The request", "The design", "The sample data"] as const).forEach((title, i) => {
    const x = USER.x + i * (UW + 12);
    out.push(sideBox(x, USER.y, UW, USER.h, title, [["what it does", "what it looks like", "what it shows"][i]], "user"));
    out.push(arrow(id, x + UW / 2, USER.y + USER.h, x + UW / 2, BUILD.y - 2));
  });
  // 3. The build.
  out.push(sideBox(0, BUILD.y, W, BUILD.h, "An AI tool, or a developer, builds the screen", ["with them: Copper's release, and the request, the design and the sample data"], "build"));
  out.push(arrow(id, revMid, BUILD.y + BUILD.h, revMid, REV.y - 2));
  // 4. The review: fixes back to the build, gaps to a backlog.
  out.push(sideBox(REV.x, REV.y, REV.w, REV.h, "Review", ["Fixes are rework on the screen.", "Gaps go to the product's backlog or to Copper's backlog."], "build"));
  out.push(elbow(id, `M${REV.x} ${REV.y + REV.h / 2} L${LANE} ${REV.y + REV.h / 2} L${LANE} ${BUILD.y + BUILD.h + 2}`));
  out.push(text(LANE + 8, BUILD.y + BUILD.h + 24, "fixes: rework", { cls: "muted", size: 12, anchor: "start" }));
  const productBacklog = REV.y, copperBacklog = REV.y + REV.h - BACKLOG.h;
  out.push(sideBox(BACKLOG.x, productBacklog, BACKLOG.w, BACKLOG.h, "The product's backlog", [], "user"));
  out.push(sideBox(BACKLOG.x, copperBacklog, BACKLOG.w, BACKLOG.h, "Copper's backlog", [], "copper"));
  out.push(arrow(id, REV.x + REV.w, productBacklog + BACKLOG.h / 2, BACKLOG.x - 4, productBacklog + BACKLOG.h / 2));
  out.push(arrow(id, REV.x + REV.w, copperBacklog + BACKLOG.h / 2, BACKLOG.x - 4, copperBacklog + BACKLOG.h / 2));
  out.push(text((REV.x + REV.w + BACKLOG.x) / 2, REV.y + REV.h / 2 + 4, "gaps", { cls: "muted", size: 12 }));
  // 5. The product screen, accepted: Vantage, still to come.
  out.push(arrow(id, revMid, REV.y + REV.h, revMid, DONE.y - 2));
  out.push(sideBox(DONE.x, DONE.y, DONE.w, DONE.h, "The product screen, accepted by its product owner", ["Vantage, Copper's sample product: coming"], "coming"));
  out.push(sideKey(548, [["copper", "Copper"], ["user", "From the product's people"], ["build", "The build and its review"], ["coming", "Still to come"]]));
  out.push(`</svg>`);
  return out.join("");
}

export const BUILD_TWO_ALT =
  "Build 2 in detail, top to bottom, in five steps. Each kind of box has its own mark: a blue outline for Copper, " +
  "orange for the product's people, grey for the build and its review, and a muted fill with no outline for what is " +
  "still to come. First, in blue, Copper, released: the files for AI tools, the copper MCP server, copper-angular and " +
  "the Figma library. Second, from the product's people, three boxes in orange: the request (what it does), the design " +
  "(what it looks like) and the sample data (what it shows). Third, in grey, with arrows from the release and from all " +
  "three: an AI tool, or a developer, builds the screen with them. Fourth, in grey, the review: fixes are rework on the " +
  "screen, and an arrow marked fixes: rework goes back to the build; gaps go to the product's backlog, in orange, or " +
  "to Copper's backlog, in blue, by two arrows marked gaps. Fifth, with a muted fill and no outline: the product " +
  "screen, accepted by its product owner. Vantage, Copper's sample product, is coming. Key: blue, Copper; orange, from " +
  "the product's people; grey, the build and its review; a muted fill, still to come.";

/** Build 2 in detail, with its caption. */
export const buildTwoFigure = (): OutlineFigure => ({
  svg: buildTwoDrawing(),
  alt: BUILD_TWO_ALT,
  caption:
    "Build 2 in detail: what a product's screen is built with, where its review sends what it finds, and who accepts " +
    "it. Vantage, Copper's sample product, is still to come.",
});

// 4. The Fund row's eight files, numbered in the page's order: four on the first row, four on the second. Each is
// outlined by its kind: Copper's specifications (blue), what Design or Engineering writes (green), and the file
// Foundry's own command writes (grey, dashed: npm run export:ai writes ai/).

/** The eight files, in the page's order: what each holds, its folder and its file, and its kind. */
export const FUND_ROW_FILES: { what: string; folder: string; file: string; kind: "spec" | "written" | "command" }[] = [
  { what: "Definition", folder: "definitions/", file: "components.ts", kind: "spec" },
  { what: "Contract", folder: "definitions/", file: "contract.ts", kind: "spec" },
  { what: "Documentation", folder: "definitions/", file: "docs.ts", kind: "spec" },
  { what: "Plugin spec", folder: "plugin/src/components/", file: "fundRow.ts", kind: "written" },
  { what: "Angular component", folder: "angular/src/fund-row/", file: "fund-row.ts", kind: "written" },
  { what: "CSS", folder: "angular/src/fund-row/", file: "fund-row.css", kind: "written" },
  { what: "Stories", folder: "angular/src/fund-row/", file: "fund-row.stories.ts", kind: "written" },
  { what: "Entry for AI tools", folder: "ai/", file: "components.json", kind: "command" },
];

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
      sideOutline(item[0], x, y, W, H, 6, item[2]) +
      text(x + 22, y + 34, String(i + 1), { size: 22, weight: 600 }) +
      text(x + 42, y + 30, f.what, { size: 13, weight: 600, anchor: "start" }) +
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
