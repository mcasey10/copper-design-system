// The Fund row in each file it passes through, read from the real files by selector when the site builds
// (@mcasey10/foundry/site/excerpts.ts): each selector must match exactly once, so a renamed key, line or symbol fails
// the build and `npm run check:excerpts`, never silently. How Copper is built and the Fund row's own page (deep-dives.ts)
// show them in this order.

import { fail, findOne, readText, runExcerpts, shortJson, someLines, tsEntry } from "@mcasey10/foundry/site/excerpts";
import { FUND_ROW_FILES } from "./figures";

export const FUND_ROW = "Data/Fund row";

/** One excerpt as the article format takes it. */
export interface FileExcerpt {
  source: string;
  label: string;
  text: string;
}

const COMPONENTS_FILE = "definitions/components.ts";
const CONTRACT_FILE = "definitions/contract.ts";
const DOCS_FILE = "definitions/docs.ts";
const PLUGIN_FILE = "plugin/src/components/fundRow.ts";
const ANGULAR_FILE = "angular/src/fund-row/fund-row.ts";
const CSS_FILE = "angular/src/fund-row/fund-row.css";
const STORIES_FILE = "angular/src/fund-row/fund-row.stories.ts";
const AI_FILE = "ai/components.json";

/** Lines of one entry: the entry first (so its lines need only be unique inside it), then the lines picked from it. */
const entryLines = (root: string, file: string, patterns: RegExp[], what: string) =>
  someLines(tsEntry(readText(root, file), FUND_ROW, what), patterns, what);

export const definitionExcerpt = (root: string): FileExcerpt => ({
  source: COMPONENTS_FILE,
  label: "its variant property and component properties",
  text: tsEntry(readText(root, COMPONENTS_FILE), FUND_ROW, `${COMPONENTS_FILE} ${FUND_ROW}`),
});

export const contractExcerpt = (root: string): FileExcerpt => ({
  source: CONTRACT_FILE,
  label: "what it is in code, and some of its members",
  text: entryLines(
    root,
    CONTRACT_FILE,
    [/^"Data\/Fund row": \{$/, /^ {2}host: "tbody",$/, /^ {2}members: \[$/, /^ {4}\{ slot: "details", note:/, /^ {4}\{ input: "sellAll", note:/, /^ {4}\{ event: "sell", note:/],
    `${CONTRACT_FILE} ${FUND_ROW}`
  ),
});

export const docsExcerpt = (root: string): FileExcerpt => ({
  source: DOCS_FILE,
  label: "its description, when to use it and when not, and what applies to it",
  text: entryLines(
    root,
    DOCS_FILE,
    [/^"Data\/Fund row": \{$/, /^ {2}description:$/, /^ {4}"One fund the user holds, as a table row/, /^ {4}"in Manual mode\.",$/, /^ {2}use: "/, /^ {2}dont:$/, /^ {4}"the fund isn't in the account/, /^ {4}"only reports holdings/, /^ {2}related: \[/],
    `${DOCS_FILE} ${FUND_ROW}`
  ),
});

/**
 * An array declaration, from its line to the first line after it that closes it ("];"). Its type annotation holds
 * braces on the declaration's own line, so Foundry's codeSymbol (to the matching brace) would stop there.
 */
function arrayDeclaration(text: string, declaration: string, what: string): string {
  const lines = text.split("\n");
  const starts = lines.flatMap((line, i) => (line.startsWith(`${declaration}:`) || line.startsWith(`${declaration} =`) ? [i] : []));
  if (starts.length !== 1) fail(`${what}: "${declaration}" starts ${starts.length} lines, not 1`);
  const end = lines.findIndex((line, i) => i > starts[0] && line === "];");
  if (end < 0) fail(`${what}: no "];" after "${declaration}"`);
  return lines.slice(starts[0], end + 1).join("\n");
}

export const pluginExcerpt = (root: string): FileExcerpt => ({
  source: PLUGIN_FILE,
  label: "the columns the plugin draws",
  text: arrayDeclaration(readText(root, PLUGIN_FILE), "export const COLUMNS", `${PLUGIN_FILE} COLUMNS`),
});

export const angularExcerpt = (root: string): FileExcerpt => ({
  source: ANGULAR_FILE,
  label: "the component, its Mode input typed from the definition, and three of its members",
  text: someLines(
    readText(root, ANGULAR_FILE),
    [
      /^import type \{ VariantValue \} from "\.\.\/\.\.\/\.\.\/definitions\/components";$/,
      /^ {2}selector: "tbody\[cu-fund-row\]",$/,
      /^export class FundRow \{$/,
      /^ {2}readonly mode = input<VariantValue<"Data\/Fund row", "Mode">>\("automated"\);$/,
      /^ {2}readonly sellAll = model<boolean>\(false\);$/,
      /^ {2}readonly sell = output<void>\(\);$/,
    ],
    `${ANGULAR_FILE} FundRow`
  ),
});

export const cssExcerpt = (root: string): FileExcerpt => ({
  source: CSS_FILE,
  label: "the same column widths, from the spacing tokens",
  text: someLines(
    readText(root, CSS_FILE),
    [/^:host \{$/, /^ {2}--cu-fund-row-fund: /, /^ {2}--cu-fund-row-position: /, /^ {2}--cu-fund-row-sell-amount: /, /^ {2}--cu-fund-row-sell-all: /,
      /^ {2}--cu-fund-row-cost-basis: /, /^ {2}--cu-fund-row-gains: /, /^ {2}--cu-fund-row-tax: /, /^ {2}--cu-fund-row-impact: /],
    `${CSS_FILE} the column widths`
  ),
});

export const storiesExcerpt = (root: string): FileExcerpt => ({
  source: STORIES_FILE,
  label: "the Docs text, controls and defaults, from the definition, the contract and the documentation",
  text: someLines(
    readText(root, STORIES_FILE),
    [
      /^const NAME = "Data\/Fund row";$/,
      /^const def = COMPONENTS\[NAME\];$/,
      /^const doc = docFor\(NAME\);$/,
      /^ {2}parameters: \{ docs: \{ description: \{ component: doc \? docsText\(def, doc\) : "" \} \} \},$/,
      /^ {2}argTypes: angularArgTypes\(def, CONTRACT\[NAME\]\),$/,
      /^ {4}\.\.\.angularDefaultArgs\(def, CONTRACT\[NAME\]\),$/,
    ],
    `${STORIES_FILE} meta`
  ),
});

export const aiExcerpt = (root: string): FileExcerpt => {
  const what = `${AI_FILE} ${FUND_ROW}`;
  const components: { name: string }[] = JSON.parse(readText(root, AI_FILE)).components;
  const entry = findOne(components, (c) => c.name === FUND_ROW, what);
  return {
    source: AI_FILE,
    label: "its entry, shortened: the same words, and the Angular inputs with the Figma property each stands for",
    text: shortJson(
      entry,
      { name: true, description: true, useWhen: true, angular: { component: true, selector: true, import: true, inputs: { $first: 2 } } },
      what
    ),
  };
};

/** Every excerpt, in the page's order. */
export const FUND_ROW_EXCERPTS = [definitionExcerpt, contractExcerpt, docsExcerpt, pluginExcerpt, angularExcerpt, cssExcerpt, storiesExcerpt, aiExcerpt];

/**
 * An excerpt block, as the article format takes it, with the id its box in the Fund row's drawing opens (the file's
 * place in FUND_ROW_FILES, numbered from 1).
 */
export const excerptBlock = (e: FileExcerpt, file: number) => ({ kind: "excerpt" as const, source: e.source, label: e.label, text: e.text, id: FUND_ROW_FILES[file - 1].excerpt });

/** What check:excerpts reports: the message of each excerpt whose selector no longer matches once. */
export const excerptProblems = (root: string) => runExcerpts(FUND_ROW_EXCERPTS.map((e) => () => e(root)));
