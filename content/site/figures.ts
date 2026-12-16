// The drawings on How Copper is built, in the article format's figure classes (@mcasey10/foundry/format/article.ts),
// so each takes either theme. Their marks are the ones Foundry's own drawings use, copied here because Copper's site
// can't import Foundry's site content: Design is marked by a solid accent line, Engineering by a solid neutral line,
// the product team by an accent outline, Foundry by a light tint under a heavier outline. In Build 1, each build is
// outlined as Foundry's overview outlines it: dashed for Foundry's own command, dotted for another program on Foundry's
// setup or machinery, solid for another program run by Copper's own script; dashed means nothing else. Something still
// to come is a muted fill with no outline. Text on a tinted fill (Foundry's, the muted one and the highlighted one) is in the ink color:
// muted text can't keep 4.5:1 on a tint in Reference. Every mark is also labeled, so a role never rests on its line alone. Six
// drawings, each with its text alternative: Copper's two builds; the two builds side by side, in the layout of
// Sterling's (Start here's), and the AI layer (the Set up page's), both with outline colors as Sterling's figure marks
// its boxes; Build 1 in detail; Build 2 in detail; and the Fund row's eight files, numbered in the page's order.

import { drawingProblems } from "@mcasey10/foundry/format/article";
import { esc as escAttr } from "@mcasey10/foundry/site/shell.mjs";
import { inlineText } from "@mcasey10/foundry/site/render/text";
import type { CopperCounts } from "./counts";

type Role = "product" | "design" | "engineering";

/** Each owner's line. The product team owns no part of the repository; its mark is an accent outline. */
const ROLE_LINE: Record<Exclude<Role, "product">, { cls: string }> = {
  design: { cls: "line accent" },
  engineering: { cls: "line" },
};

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

/** A role's mark, a short vertical bar at a box's left edge: its owner line, or for the product team an accent outline. */
function roleBar(role: Role, x: number, y: number, length: number): string {
  if (role === "product") return `<rect class="accent-subtle" x="${n(x - 3)}" y="${n(y)}" width="6" height="${n(length)}" rx="2" stroke-width="1.5"/>`;
  return `<path class="${ROLE_LINE[role].cls}" stroke-width="6" d="M${n(x)} ${n(y)} L${n(x)} ${n(y + length)}"/>`;
}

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
const OUTLINE_ATTRS: Record<BuildOutline, string> = {
  command: ' stroke-dasharray="6 4" stroke-width="1.5"',
  machinery: ' stroke-dasharray="1.5 3" stroke-linecap="round" stroke-width="2"',
  own: ' stroke-width="1.5"',
};

type Kind = "panel" | "accent-subtle" | "foundry" | "coming" | BuildOutline;
/** A box's outline: a panel, a highlighted box, Foundry's tint, a muted fill with no outline (coming), or a build's outline. */
function outline(kind: Kind, x: number, y: number, w: number, h: number): string {
  const r = `x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="6"`;
  if (kind === "foundry") return `<rect class="ink" ${r} fill-opacity="0.08"/><rect class="line" ${r} stroke-width="2"/>`;
  if (kind === "command" || kind === "machinery" || kind === "own") return `<rect class="panel" ${r}/><rect class="line" ${r}${OUTLINE_ATTRS[kind]}/>`;
  if (kind === "coming") return `<rect class="muted" ${r} fill-opacity="0.12"/>`;
  return `<rect class="${kind}" ${r}/>`;
}

/** The class of a box's lines: muted, or ink on a tinted fill (muted text fails 4.5:1 on a tint in Reference). */
const rowClass = (kind: Kind) => (kind === "foundry" || kind === "coming" || kind === "accent-subtle" ? "ink" : "muted");

/** A box: its title in bold, then its lines (muted, or ink on a tint), left-aligned; with a role's bar at its left edge if given. */
function box(x: number, y: number, w: number, h: number, title: string, rows: string[], kind: Kind = "panel", role?: Role) {
  const left = role ? x + 24 : x + 14;
  return (
    outline(kind, x, y, w, h) +
    (role ? roleBar(role, x + 10, y + 10, h - 20) : "") +
    text(left, y + 24, title, { size: 14, weight: 600, anchor: "start" }) +
    lines(left, y + 44, rows, 18, { cls: rowClass(kind), size: 12, anchor: "start" })
  );
}

/** A box with its title and lines centered. */
function centered(x: number, y: number, w: number, h: number, title: string, rows: string[], kind: Kind = "panel") {
  const top = rows.length ? y + 24 : y + h / 2 + 5;
  return outline(kind, x, y, w, h) + text(x + w / 2, top, title, { size: 14, weight: 600 }) + lines(x + w / 2, y + 44, rows, 18, { cls: rowClass(kind), size: 12 });
}

type KeyMark = Role | Kind;
/** The key: each mark and what it means, in one row from the left. */
function key(y: number, items: [KeyMark, string][]): string {
  let x = 0;
  const out: string[] = [];
  for (const [mark, label] of items) {
    if (mark === "design" || mark === "engineering") out.push(`<path class="${ROLE_LINE[mark].cls}" stroke-width="6" d="M${x} ${y} L${x + 22} ${y}"/>`);
    else if (mark === "product") out.push(`<rect class="accent-subtle" x="${x}" y="${y - 4}" width="22" height="8" rx="2" stroke-width="1.5"/>`);
    else out.push(outline(mark, x, y - 8, 22, 16));
    out.push(text(x + 30, y + 4, label, { cls: "muted", size: 12, anchor: "start" }));
    x += 46 + label.length * 6.4;
  }
  return out.join("");
}

// 1. Copper's two builds, an overview: Build 1 from the specifications to the release, in the order Foundry's own
// overview draws (the builds and their checks, the reviews, then the release); Build 2 from the release to a product.

/** The seven elements of a release, in the order Foundry's overview draws them, in two lines. */
const RELEASED_ROWS = ["The Figma library, the token CSS, this website,", "the files for AI tools, the copper MCP server, the package, Storybook"];

export function twoBuildsDrawing(): string {
  const id = "cu-two-arrow";
  const C = 280; // the centre line of both builds
  return [
    `<svg viewBox="0 0 760 872" xmlns="http://www.w3.org/2000/svg">${marker(id)}`,
    text(0, 16, "Build 1: Copper, the design system", { size: 13, weight: 600, anchor: "start" }),
    centered(130, 30, 300, 58, "Copper's specifications", ["tokens, definitions, docs and guidelines"], "accent-subtle"),
    arrow(id, 230, 88, 135, 124),
    arrow(id, 330, 88, 425, 124),
    box(0, 128, 270, 62, "Figma drawing code", ["Design writes it"], "panel", "design"),
    box(290, 128, 270, 62, "Angular components and stories", ["Engineering writes them"], "panel", "engineering"),
    arrow(id, 135, 190, 135, 224),
    arrow(id, 425, 190, 425, 224),
    box(0, 228, 560, 118, "Seven builds, each with its checks", ["The Figma library (bundled, then run in Figma), Storybook,", "the token CSS, the files for AI tools, the copper MCP server,", "this website and the copper-angular package.", "They run again in CI on every pull request, apart from the run in Figma."]),
    outline("foundry", 580, 228, 180, 118),
    lines(670, 262, ["Foundry,", "at a tagged version"], 18, { size: 13, weight: 600 }),
    lines(670, 302, ["the commands, checks", "and machinery they use"], 17, { cls: rowClass("foundry"), size: 12 }),
    arrow(id, C, 346, C, 378),
    centered(30, 382, 500, 62, "Review, before anything is merged", ["People review the Figma library and Storybook, and compare them"]),
    arrow(id, C, 444, C, 476),
    centered(0, 480, 560, 44, "Merge, then release", []),
    arrow(id, C, 524, C, 556),
    centered(30, 560, 500, 80, "Copper, released", RELEASED_ROWS, "accent-subtle"),
    text(0, 676, "Build 2: a product built with Copper", { size: 13, weight: 600, anchor: "start" }),
    arrow(id, C, 640, C, 690),
    box(30, 694, 500, 62, "An AI tool builds a product screen", ["with the copper MCP server, the files for AI tools and copper-angular"], "panel", "product"),
    arrow(id, C, 756, C, 788),
    centered(160, 792, 240, 58, "Vantage", ["Copper's sample product: coming"], "coming"),
    `</svg>`,
  ].join("");
}

export const TWO_BUILDS_ALT =
  "Copper's two builds, top to bottom. Build 1, Copper, the design system: a highlighted box, Copper's specifications " +
  "(tokens, definitions, docs and guidelines), with two arrows down to the writers: Figma drawing code, which Design " +
  "writes, marked with Design's line, and the Angular components and stories, which Engineering writes, marked with " +
  "Engineering's line. Both lead into one box, seven builds, each with its checks: the Figma library (bundled, then run " +
  "in Figma), Storybook, the token CSS, the files for AI tools, the copper MCP server, this website and the " +
  "copper-angular package; they run again in CI on every pull request, apart from the run in Figma. Beside it, tinted, " +
  "Foundry at a tagged version: the commands, checks and machinery they use. " +
  "Then review, before anything is merged: people review the Figma library and Storybook, and compare them. Then merge, " +
  "then release. Then a highlighted box, Copper, released: the Figma library, the token CSS, this website, the files " +
  "for AI tools, the copper MCP server, the package and Storybook. Build 2, a product built with Copper: an arrow from " +
  "the release to a box marked with the product team's " +
  "outline, an AI tool builds a product screen with the copper MCP server, the files for AI tools and copper-angular; " +
  "then an arrow to a box with a muted fill and no outline, Vantage, Copper's sample product, coming.";

/** Copper's two builds as a figure, with its caption, on How Copper is built. */
export const twoBuildsFigure = () => ({
  kind: "figure" as const,
  svg: twoBuildsDrawing(),
  caption: "Copper's two builds: Build 1 makes and releases Copper; Build 2 builds a product with it. Vantage, Copper's sample product, is still to come.",
  alt: TWO_BUILDS_ALT,
});

// 1b. Start here's two builds, side by side in the layout of Sterling's: building Copper on the left (the
// specifications, then the three things that follow them and are checked against them), building with Copper on the
// right (what the user brings, the AI tool, the screen, the review), and the review's gaps going back to Copper's
// backlog and on to the next version of the specifications. As in Sterling's figure, each kind of box has one mark, its
// outline's color, and every box has the same fill: Copper's boxes are outlined in the link color (blue), what the user
// brings in the warning badge's fill (orange), and the build and its review in the muted text color (grey). Each
// outline is 2px and at least 3:1 against the white it sits on, in both themes. Text inside every box is in the ink
// color. The key shows the same outlines.

/** The three kinds of box on Start here's figure, each marked only by its outline's color. */
type SideKind = "copper" | "user" | "build";
const SIDE_KEY: [SideKind, string][] = [["copper", "Copper"], ["user", "From the user"], ["build", "The build and its review"]];

/** A box's outline in its kind's color, over the same panel fill as every other box. */
function sideOutline(kind: SideKind, x: number, y: number, w: number, h: number, radius = 6): string {
  const r = `x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${radius}"`;
  return `<rect class="panel" ${r}/><rect class="outline-${kind}" ${r} stroke-width="2"/>`;
}

/** A box of one kind: its title in bold, then its lines, left-aligned, all in the ink color. */
function sideBox(x: number, y: number, w: number, h: number, title: string, rows: string[], kind: SideKind): string {
  return (
    sideOutline(kind, x, y, w, h) +
    text(x + 14, y + 24, title, { size: 14, weight: 600, anchor: "start" }) +
    lines(x + 14, y + 44, rows, 18, { size: 12, anchor: "start" })
  );
}

/** The key for outlined boxes: each kind's outline and what it means, in one row from the left. */
function sideKey(y: number, items: [SideKind, string][]): string {
  let x = 0;
  const out: string[] = [];
  for (const [kind, label] of items) {
    out.push(sideOutline(kind, x, y - 8, 22, 16, 3));
    out.push(text(x + 30, y + 4, label, { cls: "muted", size: 12, anchor: "start" }));
    x += 46 + label.length * 6.4;
  }
  return out.join("");
}

/**
 * Copper's own figure classes, the three outline colors. The article format's figure classes (ink, muted, line, panel,
 * accent, accent-subtle) offer one accent color, so a drawing that uses these is written by figureHtml, not by the
 * article renderer.
 */
const OUTLINE_CLASSES = ["outline-copper", "outline-user", "outline-build"];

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

/** The outline colors, by token: the link color, the warning badge's fill and the muted text color. */
export const FIGURE_OUTLINE_CSS = `
.article-figure svg .outline-copper { fill: none; stroke: var(--color-text-link); }
.article-figure svg .outline-user { fill: none; stroke: var(--color-status-warning-solid); }
.article-figure svg .outline-build { fill: none; stroke: var(--color-text-muted); }
`;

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
  const elbow = (d: string) => `<path class="line" d="${d}" marker-end="url(#${id})"/>`;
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
    elbow(`M${L} ${mid(review)} L6 ${mid(review)} L6 ${mid(top)} L${L - 4} ${mid(top)}`),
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

/** Start here's figure: the two builds side by side, with Sterling's headline and its note on a team, in Copper's names. */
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

/** The figures read best at their drawn size or a little larger, never stretched to a wide window. */
export const FIGURE_SIZE_CSS = `
.article-figure__frame svg { max-width: 920px; margin: 0 auto; }
`;

// 2. Build 1 in detail: the specifications, then three columns. Design's: the Figma drawing code, the plugin bundled by
// Copper's own build script with esbuild (solid), Build library run by a person in Figma with Foundry's machinery
// inside (dotted), the Figma library. Engineering's: the Angular components, Storybook (Storybook's own builder on
// Foundry's setup: dotted) and the package (Foundry's command: dashed). Foundry's commands (dashed): the files for AI
// tools, the MCP server, the token CSS and this website. The key uses the overview's marks and words.

export function buildOneDrawing(c: CopperCounts): string {
  const id = "cu-one-arrow";
  const W = 240;
  const X = [0, 260, 520];
  const mid = (i: number) => X[i] + W / 2;
  return [
    `<svg viewBox="0 0 760 582" xmlns="http://www.w3.org/2000/svg">${marker(id)}`,
    centered(180, 0, 400, 58, "Copper's specifications", ["tokens/tokens.json and definitions/"], "accent-subtle"),
    arrow(id, 300, 58, mid(0), 96),
    arrow(id, 380, 58, mid(1), 96),
    arrow(id, 460, 58, mid(2), 96),
    // Design's column.
    box(X[0], 100, W, 80, "Figma drawing code", ["Design writes it, one file", "for each component"], "panel", "design"),
    arrow(id, mid(0), 180, mid(0), 204),
    box(X[0], 208, W, 80, "Bundle the plugin", ["Copper's own build script,", "with esbuild"], "own"),
    arrow(id, mid(0), 288, mid(0), 312),
    box(X[0], 316, W, 98, "Run Build library in Figma", ["A person runs it; Foundry's", "machinery inside the run", "builds the library"], "machinery"),
    arrow(id, mid(0), 414, mid(0), 438),
    box(X[0], 442, W, 80, "The Figma library", ["Variables, text styles,", `${c.components} component sets, pages`], "accent-subtle"),
    // Engineering's column.
    box(X[1], 100, W, 98, "Angular components", ["Engineering writes them and", "their stories, held to the same", "definitions by checks"], "panel", "engineering"),
    arrow(id, X[1] + 60, 198, X[1] + 60, 222),
    arrow(id, X[1] + 180, 198, X[1] + 180, 222),
    box(X[1], 226, 116, 116, "Storybook", ["Storybook's", "own builder, on", "Foundry's setup"], "machinery"),
    box(X[1] + 124, 226, 116, 116, "Package", ["copper-angular,", "by Foundry's", "package"], "command"),
    // Foundry's commands, each outlined as one.
    box(X[2], 100, W, 80, "Files for AI tools", ["ai/, by Foundry's export:ai,", "from the specifications"], "command"),
    arrow(id, mid(2), 180, mid(2), 204),
    box(X[2], 208, W, 80, "The copper MCP server", ["By Foundry's mcp:build,", "from the files in ai/"], "command"),
    box(X[2], 316, W, 80, "Token CSS, this website", ["By Foundry's tokens:css,", "tokens:site and site"], "command"),
    key(546, [["design", "Design writes"], ["engineering", "Engineering writes"], ["command", OUTLINE_KEY.command]]),
    key(572, [["machinery", OUTLINE_KEY.machinery], ["own", OUTLINE_KEY.own]]),
    `</svg>`,
  ].join("");
}

export const buildOneAlt = (c: CopperCounts): string =>
  "Build 1 in detail. At the top, a highlighted box: Copper's specifications, tokens/tokens.json and definitions/. Three " +
  "arrows lead down to three columns. First column, marked with Design's line: Design writes the Figma drawing code, one " +
  `file for each component; then, outlined ${OUTLINE_DRAWN.own}, bundle the plugin, Copper's own build script, with ` +
  `esbuild; then, outlined ${OUTLINE_DRAWN.machinery}, run Build library in Figma: a person runs it, and Foundry's ` +
  "machinery inside the run builds the library; then, " +
  `highlighted, the Figma library: variables, text styles, ${c.components} component sets and pages. Second column, ` +
  "marked with Engineering's line: Engineering writes the Angular components and their stories, held to the same " +
  `definitions by checks; two arrows down, to Storybook, outlined ${OUTLINE_DRAWN.machinery}, built by Storybook's own ` +
  `builder on Foundry's setup, and, outlined ${OUTLINE_DRAWN.command}, the package, copper-angular, built by Foundry's ` +
  `package command. Third column, three boxes outlined ${OUTLINE_DRAWN.command}: the files for AI tools, ai/, built by ` +
  "Foundry's export:ai from the specifications; an arrow down to the copper MCP server, built by Foundry's mcp:build " +
  "from the files in ai/; and the token CSS and this website, built by Foundry's tokens:css, tokens:site and site. A " +
  "key: Design's line, Design writes; Engineering's line, Engineering writes; " +
  (["command", "machinery", "own"] as const).map((o) => `${OUTLINE_DRAWN[o]} outline, ${OUTLINE_KEY[o]}`).join("; ") +
  ".";

// 3. Build 2 in detail: what Copper releases, read by a product team's AI tool, which builds a product screen; Vantage
// marked as coming.

export function buildTwoDrawing(): string {
  const id = "cu-two-detail-arrow";
  const W = 240;
  const X = [0, 260, 520];
  const mid = (i: number) => X[i] + W / 2;
  return [
    `<svg viewBox="0 0 760 520" xmlns="http://www.w3.org/2000/svg">${marker(id)}`,
    centered(180, 0, 400, 44, "Copper, released", [], "accent-subtle"),
    arrow(id, 300, 44, mid(0), 80),
    arrow(id, 380, 44, mid(1), 80),
    arrow(id, 460, 44, mid(2), 80),
    box(X[0], 84, W, 80, "The copper MCP server", ["Answers an AI tool's questions", "about components and tokens"]),
    box(X[1], 84, W, 80, "The files for AI tools", ["ai/ and llms.txt: components,", "tokens, guidelines, patterns"]),
    box(X[2], 84, W, 80, "copper-angular", ["The package: the components,", "the token CSS and the fonts"]),
    arrow(id, mid(0), 164, 300, 204),
    arrow(id, mid(1), 164, 380, 204),
    arrow(id, mid(2), 164, 460, 204),
    box(180, 208, 400, 80, "A product team's AI tool", ["A person directs it; it chooses Copper's", "components and tokens from what it reads"], "panel", "product"),
    arrow(id, 380, 288, 380, 320),
    box(180, 324, 400, 62, "A product screen in Angular", ["built with copper-angular's components"]),
    arrow(id, 380, 386, 380, 418),
    centered(240, 422, 280, 58, "Vantage", ["Copper's sample product: coming"], "coming"),
    key(508, [["product", "a product team"], ["coming", "still to come"]]),
    `</svg>`,
  ].join("");
}

export const BUILD_TWO_ALT =
  "Build 2 in detail. At the top, a highlighted box: Copper, released. Three arrows lead down to three boxes: the copper " +
  "MCP server, which answers an AI tool's questions about components and tokens; the files for AI tools, ai/ and " +
  "llms.txt, with the components, tokens, guidelines and patterns; and copper-angular, the package, with the components, " +
  "the token CSS and the fonts. All three lead into a box marked with the product team's outline: a product team's AI " +
  "tool; a person directs it, and it chooses Copper's components and tokens from what it reads. Then a product screen " +
  "in Angular, built with copper-angular's components. Then a box with a muted fill and no outline: Vantage, Copper's " +
  "sample product, coming. A key: the outline, a product team; the muted fill, still to come.";

// 4. The Fund row's eight files, numbered in the page's order: four on the first row, four on the second.

/** The eight files, in the page's order: what each holds, its folder and its file. */
export const FUND_ROW_FILES: { what: string; folder: string; file: string }[] = [
  { what: "Definition", folder: "definitions/", file: "components.ts" },
  { what: "Contract", folder: "definitions/", file: "contract.ts" },
  { what: "Documentation", folder: "definitions/", file: "docs.ts" },
  { what: "Plugin spec", folder: "plugin/src/components/", file: "fundRow.ts" },
  { what: "Angular component", folder: "angular/src/fund-row/", file: "fund-row.ts" },
  { what: "CSS", folder: "angular/src/fund-row/", file: "fund-row.css" },
  { what: "Stories", folder: "angular/src/fund-row/", file: "fund-row.stories.ts" },
  { what: "Entry for AI tools", folder: "ai/", file: "components.json" },
];

export function fundRowFilesDrawing(): string {
  const W = 178;
  const H = 86;
  const GAP = 16;
  const parts = FUND_ROW_FILES.map((f, i) => {
    const x = (i % 4) * (W + GAP);
    const y = Math.floor(i / 4) * (H + GAP);
    return (
      `<rect class="panel" x="${x}" y="${y}" width="${W}" height="${H}" rx="6"/>` +
      text(x + 22, y + 34, String(i + 1), { size: 22, weight: 600 }) +
      text(x + 42, y + 30, f.what, { size: 13, weight: 600, anchor: "start" }) +
      lines(x + 14, y + 56, [f.folder, f.file], 16, { cls: "muted", size: 11, anchor: "start" })
    );
  });
  return `<svg viewBox="0 0 760 ${2 * H + GAP + 2}" xmlns="http://www.w3.org/2000/svg">${parts.join("")}</svg>`;
}

export const FUND_ROW_FILES_ALT =
  "Eight boxes, numbered in the order below. " +
  FUND_ROW_FILES.map((f, i) => `${i + 1}: ${f.what}, ${f.folder}${f.file}.`).join(" ");
