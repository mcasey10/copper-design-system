// The drawings on How Copper is built, in the article format's figure classes (@mcasey10/foundry/format/article.ts),
// so each takes either theme. Their marks are the ones Foundry's own drawings use, copied here because Copper's site
// can't import Foundry's site content: Design is marked by a solid accent line, Engineering by a solid neutral line,
// the product team by an accent outline, Foundry by a light tint under a heavier outline; a dotted outline is a step a
// person runs by hand in Figma, and a dashed one something still to come. Every mark is also labeled, so a role never
// rests on its line alone. Four drawings, each with its text alternative: Copper's two builds; Build 1 in detail;
// Build 2 in detail; and the Fund row's eight files, numbered in the page's order.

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

type Kind = "panel" | "accent-subtle" | "foundry" | "by-hand" | "coming";
/** A box's outline: a panel, a highlighted box, Foundry's tint, a dotted (by hand) or a dashed (coming) outline. */
function outline(kind: Kind, x: number, y: number, w: number, h: number): string {
  const r = `x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="6"`;
  if (kind === "foundry") return `<rect class="ink" ${r} fill-opacity="0.08"/><rect class="line" ${r} stroke-width="2"/>`;
  if (kind === "by-hand") return `<rect class="panel" ${r}/><rect class="line" ${r} stroke-width="2" stroke-dasharray="2 4"/>`;
  if (kind === "coming") return `<rect class="line" ${r} stroke-width="1.5" stroke-dasharray="7 5"/>`;
  return `<rect class="${kind}" ${r}/>`;
}

/** A box: its title in bold, then its lines in muted text, left-aligned; with a role's bar at its left edge if given. */
function box(x: number, y: number, w: number, h: number, title: string, rows: string[], kind: Kind = "panel", role?: Role) {
  const left = role ? x + 24 : x + 14;
  return (
    outline(kind, x, y, w, h) +
    (role ? roleBar(role, x + 10, y + 10, h - 20) : "") +
    text(left, y + 24, title, { size: 14, weight: 600, anchor: "start" }) +
    lines(left, y + 44, rows, 18, { cls: "muted", size: 12, anchor: "start" })
  );
}

/** A box with its title and lines centered. */
function centered(x: number, y: number, w: number, h: number, title: string, rows: string[], kind: Kind = "panel") {
  const top = rows.length ? y + 24 : y + h / 2 + 5;
  return outline(kind, x, y, w, h) + text(x + w / 2, top, title, { size: 14, weight: 600 }) + lines(x + w / 2, y + 44, rows, 18, { cls: "muted", size: 12 });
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

export function twoBuildsDrawing(): string {
  const id = "cu-two-arrow";
  const C = 280; // the centre line of both builds
  return [
    `<svg viewBox="0 0 760 836" xmlns="http://www.w3.org/2000/svg">${marker(id)}`,
    text(0, 16, "Build 1: Copper, the design system", { size: 13, weight: 600, anchor: "start" }),
    centered(130, 30, 300, 58, "Copper's specifications", ["tokens, definitions, docs and guidelines"], "accent-subtle"),
    arrow(id, 230, 88, 135, 124),
    arrow(id, 330, 88, 425, 124),
    box(0, 128, 270, 62, "Figma drawing code", ["Design writes it"], "panel", "design"),
    box(290, 128, 270, 62, "Angular components and stories", ["Engineering writes them"], "panel", "engineering"),
    arrow(id, 135, 190, 135, 224),
    arrow(id, 425, 190, 425, 224),
    box(0, 228, 560, 100, "Seven builds, each with its checks", ["The Figma library (bundled, then run in Figma), Storybook,", "the token CSS, the files for AI tools, the copper MCP server,", "this website and the copper-angular package"]),
    outline("foundry", 580, 228, 180, 100),
    lines(670, 254, ["Foundry,", "at a tagged version"], 18, { size: 13, weight: 600 }),
    lines(670, 294, ["the commands, checks", "and machinery they use"], 17, { cls: "muted", size: 12 }),
    arrow(id, C, 328, C, 360),
    centered(30, 364, 500, 62, "Review, before anything is merged", ["People review the Figma library and Storybook, and compare them"]),
    arrow(id, C, 426, C, 458),
    centered(0, 462, 560, 44, "Merge, then release", []),
    arrow(id, C, 506, C, 538),
    centered(30, 542, 500, 62, "Copper, released", ["The Figma library, the package, the MCP server, the files, the docs"], "accent-subtle"),
    text(0, 640, "Build 2: a product built with Copper", { size: 13, weight: 600, anchor: "start" }),
    arrow(id, C, 604, C, 654),
    box(30, 658, 500, 62, "An AI tool builds a product screen", ["with the copper MCP server, the files for AI tools and copper-angular"], "panel", "product"),
    arrow(id, C, 720, C, 752),
    centered(160, 756, 240, 58, "Vantage", ["Copper's sample product: coming"], "coming"),
    `</svg>`,
  ].join("");
}

export const TWO_BUILDS_ALT =
  "Copper's two builds, top to bottom. Build 1, Copper, the design system: a highlighted box, Copper's specifications " +
  "(tokens, definitions, docs and guidelines), with two arrows down to the writers: Figma drawing code, which Design " +
  "writes, marked with Design's line, and the Angular components and stories, which Engineering writes, marked with " +
  "Engineering's line. Both lead into one box, seven builds, each with its checks: the Figma library (bundled, then run " +
  "in Figma), Storybook, the token CSS, the files for AI tools, the copper MCP server, this website and the " +
  "copper-angular package. Beside it, tinted, Foundry at a tagged version: the commands, checks and machinery they use. " +
  "Then review, before anything is merged: people review the Figma library and Storybook, and compare them. Then merge, " +
  "then release. Then a highlighted box, Copper, released: the Figma library, the package, the MCP server, the files, " +
  "the docs. Build 2, a product built with Copper: an arrow from the release to a box marked with the product team's " +
  "outline, an AI tool builds a product screen with the copper MCP server, the files for AI tools and copper-angular; " +
  "then an arrow to a dashed box, Vantage, Copper's sample product, coming.";

// 2. Build 1 in detail: the specifications, then three columns. Design's: the Figma drawing code, the plugin bundled by
// Copper's own build script with esbuild, Build library run by a person in Figma with Foundry's machinery inside, the
// Figma library. Engineering's: the Angular components, Storybook (Storybook's own builder) and the package (Foundry's
// command). Foundry's commands: the files for AI tools, the MCP server, the token CSS and this website.

export function buildOneDrawing(c: CopperCounts): string {
  const id = "cu-one-arrow";
  const W = 240;
  const X = [0, 260, 520];
  const mid = (i: number) => X[i] + W / 2;
  return [
    `<svg viewBox="0 0 760 564" xmlns="http://www.w3.org/2000/svg">${marker(id)}`,
    centered(180, 0, 400, 58, "Copper's specifications", ["tokens/tokens.json and definitions/"], "accent-subtle"),
    arrow(id, 300, 58, mid(0), 96),
    arrow(id, 380, 58, mid(1), 96),
    arrow(id, 460, 58, mid(2), 88),
    // Design's column.
    box(X[0], 100, W, 80, "Figma drawing code", ["Design writes it, one file", "for each component"], "panel", "design"),
    arrow(id, mid(0), 180, mid(0), 204),
    box(X[0], 208, W, 80, "Bundle the plugin", ["Copper's own build script,", "with esbuild"]),
    arrow(id, mid(0), 288, mid(0), 312),
    box(X[0], 316, W, 98, "Run Build library in Figma", ["A person runs it; Foundry's", "machinery inside the run", "builds the library"], "by-hand"),
    arrow(id, mid(0), 414, mid(0), 438),
    box(X[0], 442, W, 80, "The Figma library", ["Variables, text styles,", `${c.components} component sets, pages`], "accent-subtle"),
    // Engineering's column.
    box(X[1], 100, W, 98, "Angular components", ["Engineering writes them and", "their stories, held to the same", "definitions by checks"], "panel", "engineering"),
    arrow(id, X[1] + 60, 198, X[1] + 60, 222),
    arrow(id, X[1] + 180, 198, X[1] + 180, 222),
    box(X[1], 226, 116, 116, "Storybook", ["Storybook's", "own builder, on", "Foundry's setup"]),
    box(X[1] + 124, 226, 116, 116, "Package", ["copper-angular,", "by Foundry's", "package"], "foundry"),
    // Foundry's commands: one tinted group, the specifications' arrow into it.
    outline("foundry", X[2] - 8, 92, W + 8, 314),
    box(X[2] + 4, 100, W - 16, 80, "Files for AI tools", ["ai/, by Foundry's export:ai,", "from the specifications"]),
    arrow(id, mid(2) - 4, 180, mid(2) - 4, 204),
    box(X[2] + 4, 208, W - 16, 80, "The copper MCP server", ["By Foundry's mcp:build,", "from the files in ai/"]),
    box(X[2] + 4, 316, W - 16, 80, "Token CSS, this website", ["By Foundry's tokens:css,", "tokens:site and site"]),
    key(552, [["design", "Design writes"], ["engineering", "Engineering writes"], ["foundry", "built by Foundry's commands"], ["by-hand", "run by hand in Figma"]]),
    `</svg>`,
  ].join("");
}

export const buildOneAlt = (c: CopperCounts): string =>
  "Build 1 in detail. At the top, a highlighted box: Copper's specifications, tokens/tokens.json and definitions/. Three " +
  "arrows lead down to three columns. First column, marked with Design's line: Design writes the Figma drawing code, one " +
  "file for each component; then bundle the plugin, Copper's own build script, with esbuild; then, in a dotted box, run " +
  "Build library in Figma: a person runs it, and Foundry's machinery inside the run builds the library; then, " +
  `highlighted, the Figma library: variables, text styles, ${c.components} component sets and pages. Second column, ` +
  "marked with Engineering's line: Engineering writes the Angular components and their stories, held to the same " +
  "definitions by checks; two arrows down, to Storybook, built by Storybook's own builder on Foundry's setup, and, " +
  "tinted as Foundry, the package, copper-angular, built by Foundry's package command. Third column, a group tinted as " +
  "Foundry, holding three boxes: the files for AI tools, ai/, built by Foundry's export:ai from the specifications; an " +
  "arrow down to the copper MCP server, built by Foundry's mcp:build from the files in ai/; and the token CSS and this " +
  "website, built by Foundry's tokens:css, tokens:site and site. A key: Design's line, Design writes; Engineering's line, Engineering " +
  "writes; the tint, built by Foundry's commands; the dotted outline, run by hand in Figma.";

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
  "in Angular, built with copper-angular's components. Then a dashed box: Vantage, Copper's sample product, coming. A " +
  "key: the outline, a product team; the dashed outline, still to come.";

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
