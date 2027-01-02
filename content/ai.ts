// Copper's words for the files for AI tools (ai/) and llms.txt, and the definitions they are built from. Foundry's
// export (`npm run export:ai`) reads this module, named in foundry.config.json `ai.content`, and writes no sentence of
// its own about Copper: every description, note and instruction in ai/ is here or in definitions/.
// The format (the types) is Foundry's (@mcasey10/foundry/format/ai.ts).

import type { AiContent } from "@mcasey10/foundry/format/ai";
import type { Guideline } from "@mcasey10/foundry/format/guidelines";
import { sentence } from "@mcasey10/foundry/format/guidelines";
import { COMPONENTS } from "../definitions/components";
import { CONTRACT } from "../definitions/contract";
import { docFor, storybookDocsId } from "../definitions/docs";
import { GUIDELINES, PATTERNS } from "../definitions/guidelines";
import {
  AI_FILES_URL, AI_PAGE_URL, COPPER_SITE_URL, FIGMA_LIBRARY_URL, INSTALL_URL, LLMS_TXT_URL, MCP_SERVER_DOWNLOAD_URL,
  MCP_SETUP_URL, RAW_URL, RELEASES_URL, REPOSITORY_URL, STORYBOOK_URL, TOKENS_URL, packageUrl,
} from "../definitions/addresses";
import dtcg from "./dtcg";

/**
 * Each Guidelines section's summary and a short name for each of its rules, in the rules' order: the export gives
 * every section a summary and every rule a term. The rules themselves are definitions/guidelines.ts's, word for word.
 */
const SECTION_WORDS: Record<string, { summary: string; terms: string[] }> = {
  "Color and meaning": {
    summary: "Color never carries a meaning alone, and designs use the semantic Color variables.",
    terms: ["Never color alone", "Semantic colors", "Muted text"],
  },
  Figures: {
    summary: "How a figure shows: a dash until it's known, its sign, right-aligned and never shortened.",
    terms: ["Not yet known", "Signs", "Alignment"],
  },
  Words: {
    summary: "How labels, account numbers and actions are written.",
    terms: ["Sentence case", "Account numbers", "Actions"],
  },
  "When room runs out": {
    summary: "What gives way in a narrow space: a name shortens in a table and wraps on a narrow screen; figures and column widths don't give way.",
    terms: ["Long names", "Figures stay whole", "Rows keep their widths"],
  },
};

const guidelines: Guideline[] = GUIDELINES.map((g) => {
  const words = SECTION_WORDS[g.name];
  if (!words || words.terms.length !== g.rules.length) {
    throw new Error(`content/ai.ts: the section "${g.name}" needs a summary and one term for each of its ${g.rules.length} rules in SECTION_WORDS`);
  }
  return { name: g.name, summary: words.summary, rules: g.rules.map((rule, i): [string, string] => [words.terms[i], rule]), doDont: [] };
});

/** A file on the repository's main branch as plain text, which is what a tool reading llms.txt wants. */
const rawUrl = (file: string) => `${RAW_URL}${file}`;

const PUBLIC =
  "Only the exported components, the token custom properties (--cu-…) and the text classes (.cu-text-…) are public. " +
  "A component's own classes and inner elements are not: never select, style or rely on them.";
const APPLICATION_SETS =
  "The application, never a component, sets data-theme on the root element and the density class (cu-density-compact) on an ancestor.";
const FICTIONAL = "All sample data in Copper is fictional. Keep it that way in anything generated from these files.";

const content: AiContent = {
  sources: {
    components: COMPONENTS,
    contract: CONTRACT,
    docFor,
    guidelines,
    patterns: PATTERNS,
    sentence,
    storybookDocsUrl: (name) => `${STORYBOOK_URL}?path=/docs/${storybookDocsId(name)}`,
    storybookDocsId,
  },

  // Where the export is published: the ai/ folder of the site, beside Storybook. The Figma library is its
  // Figma Community page.
  urls: { export: AI_FILES_URL, figmaFile: FIGMA_LIBRARY_URL, raw: RAW_URL },

  componentsDescription:
    "Every published Copper component. `figma` lists the properties as the Figma library names them; `angular` gives the " +
    "coded component's class, selector and import, and its inputs, models and outputs, each input with the Figma property " +
    "it stands for. Figma names are sentence case and map one to one to camelCase inputs (Show icon ↔ showIcon). Code has " +
    "no `state` input: hover, pressed and focus are CSS, and disabled is the `disabled` input (see each component's " +
    "`states`). `related` points into guidelines.json.",

  guidelinesDescription:
    "Copper's guidelines and patterns. Sections are the rules that hold across every component; patterns are how the " +
    "components go together on a screen, step by step. Components point here from components.json (related).",

  dtcg,

  contains: (counts) => ({
    "components.json": `${counts.components} components: what each is for, when to use it, its Figma properties, its Angular inputs and outputs, and its links.`,
    "tokens.dtcg.json": "Every token in the Design Tokens (DTCG) format: colors in both themes, Patina and Reference, spacing, sizes, the Default and Compact densities, and the text styles, each with its CSS name.",
    "guidelines.json": `${counts.sections} guideline sections (the rules) and ${counts.patterns} patterns (how the components go together, step by step).`,
  }),

  index: ({ version, files, tools, packageName: PACKAGE }) => ({
    description:
      "A design system for investment account screens, in two color themes: design tokens, a Figma library, the same " +
      "components in Angular, and files and an MCP server for AI tools, from one set of definitions.",
    summary:
      "Copper is a design system for investment account screens, in two color themes: design tokens, a Figma library, the " +
      "same components in Angular (the copper-angular package), and files and an MCP server for AI tools, from one set " +
      "of definitions.",
    links: {
      website: COPPER_SITE_URL,
      export: AI_FILES_URL,
      llmsTxt: LLMS_TXT_URL,
      repository: REPOSITORY_URL,
      releases: RELEASES_URL,
      storybook: STORYBOOK_URL,
      tokenReference: TOKENS_URL,
      install: INSTALL_URL,
      aiTools: AI_PAGE_URL,
    },
    // How an application gets and uses the Angular components.
    package: {
      install: `npm install ${packageUrl(version)}`,
      note: "Not on a package registry: npm installs it from the GitHub Release.",
      setup: INSTALL_URL,
      styles: [`node_modules/${PACKAGE}/fonts.css`, `node_modules/${PACKAGE}/styles.css`],
      stylesNote:
        "List fonts.css and styles.css in the application's global styles (angular.json), before the application's own " +
        "src/styles.css: styles.css holds the tokens (--cu-… custom properties) " +
        "and the text style classes (.cu-text-…), and fonts.css loads Inter. Each component brings its own CSS.",
      components: `import { Button, FundRow } from "${PACKAGE}";`,
      componentsNote: "Each component is a standalone Angular component: import its class into the component that uses it.",
      public: PUBLIC,
      colorMode: 'Patina by default. For Reference, set data-theme="reference" on the root element.',
      density: "Default unless an ancestor has the class cu-density-compact.",
      applicationSets: APPLICATION_SETS,
    },
    // The MCP server: the same information, as tools an MCP client calls.
    mcpServer: {
      download: MCP_SERVER_DOWNLOAD_URL,
      setup: MCP_SETUP_URL,
      note:
        "One file, copper-mcp.js, on the GitHub Release. It needs Node.js 20 or later, runs on your machine, and makes no " +
        "network requests. Register it with any MCP client: command node, argument the file's full path.",
    },
    howToUse: [
      "If the Copper MCP server is connected, call its tools: they answer from these same files.",
      "Choose components from components.json: match the task to `description`, `useWhen`, and `dontUseWhen`. Use only components that are listed; Copper has no others.",
      "Follow a component's `related` entries into guidelines.json (by `id`) for the rules and patterns that apply to it.",
      "Build screens from the patterns in guidelines.json. Each pattern says when to use it and explains its parts step by step.",
      "In code, import the Angular component from the package (`angular.import`) and use the inputs and outputs under `angular`. There is no `state` input (see `states`).",
      PUBLIC,
      "Style only with tokens from tokens.dtcg.json, through the CSS custom property or class named in each token's $extensions. Never write a raw color, size, or font value.",
      "Use the semantic color tokens (color.*), never the primitives, and never rely on color alone for meaning: pair it with a sign, an icon or a label.",
      APPLICATION_SETS,
      FICTIONAL,
    ],
    // The content of llms.txt at the site root. A section has a title and any of `text` (paragraphs) and `links`.
    llmsTxt: {
      intro: "When generating designs or code with Copper:",
      guidance: [
        "Use only the components listed in components.json. Copper has no others.",
        PUBLIC,
        "Style only with tokens, through the CSS custom property or class named for each token. Never write a raw color, size, or font value.",
        "Use the semantic color tokens, never the primitives, and never rely on color alone for meaning: pair it with a sign, an icon or a label.",
        APPLICATION_SETS,
        FICTIONAL,
      ],
      sections: [
        {
          title: "Files for AI tools",
          links: [
            { title: "index.json", url: `${AI_FILES_URL}index.json`, note: "What the files contain, their version, and how to use them. Start here." },
            ...files.map((f) => ({ title: f.file, url: f.url, note: f.contains })),
          ],
        },
        {
          title: "MCP server",
          text: [
            "Copper has a small read-only MCP server with the same information as these files. An MCP client calls it as a " +
              "tool; it doesn't read this file. It is one file, `copper-mcp.js`, on the GitHub Release, and it needs Node.js 20 " +
              "or later. It runs on your machine and makes no network requests.",
            "Download it, then register it with any MCP client: command `node`, argument the file's full path. In Claude Code: " +
              '`claude mcp add --scope project copper -- node "/full/path/to/copper-mcp.js"`.',
            `Tools: ${tools.join(", ")}.`,
          ],
          links: [
            { title: "Download", url: MCP_SERVER_DOWNLOAD_URL, note: "The server, latest version." },
            { title: "Setup", url: MCP_SETUP_URL, note: "Every step, with how to check each one." },
            { title: "Tools", url: rawUrl("mcp/README.md"), note: "What each tool takes and returns." },
          ],
        },
        {
          title: "Documentation",
          links: [
            { title: "README", url: rawUrl("README.md"), note: "What Copper is, what it holds, and how to run its checks." },
            { title: "Themes", url: rawUrl("docs/themes.md"), note: "The two color themes, Patina and Reference." },
            { title: "Changelog", url: rawUrl("CHANGELOG.md"), note: "What changed in each release." },
          ],
        },
        {
          title: "Optional",
          links: [
            { title: "Storybook", url: STORYBOOK_URL, note: "The Angular components running in the browser, with a Docs page for each. An interactive site, not plain text." },
            { title: "Website", url: COPPER_SITE_URL, note: "Copper's home page." },
            { title: "Token reference", url: TOKENS_URL, note: "Every token with its value in both themes." },
            { title: "Install", url: INSTALL_URL, note: "How to install the Angular package and use it in an application." },
            { title: "Copper and AI tools", url: AI_PAGE_URL, note: "How these files and the MCP server are built and used." },
          ],
        },
      ],
    },
  }),
};

export default content;
