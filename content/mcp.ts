// Copper's profile for its MCP server, `copper`: every sentence a client reads that is Copper's own: the instructions
// it gets on connecting, each tool's title, description and argument descriptions, the --version label, and the reply
// texts that name Copper's things. The server's code (Foundry's) reads it, named in foundry.config.json `mcp.profile`,
// and the build bundles it into the released file, copper-mcp.js.
// The format (the type) is Foundry's (@mcasey10/foundry/format/mcp.ts).

import type { McpProfile } from "@mcasey10/foundry/format/mcp";

const list = (names: string[]) => names.join(", ");
const listOr = (names: string[]) => (names.length > 1 ? `${list(names.slice(0, -1))} or ${names[names.length - 1]}` : list(names));

const profile: McpProfile = {
  versionLabel: "Copper MCP server",

  instructions: (INDEX, META) => [
    `${INDEX.summary} This server answers from Copper ${META.exportVersion} (${/^\d{4}-\d{2}-\d{2}$/.test(META.released) ? `released ${META.released}` : "not yet released"}).`,
    "Start with list_components and list_guidelines, or search. When generating designs or code with Copper:",
    ...INDEX.llmsTxt.guidance.map((rule) => `- ${rule}`),
    `In code, the Angular components come from the ${INDEX.package.name} package: ${INDEX.package.components} ${INDEX.package.componentsNote} ${INDEX.package.stylesNote}`,
    `Theme: ${INDEX.package.colorMode} Density: ${INDEX.package.density}`,
  ],

  tools: ({ categories: CATEGORIES, collections: COLLECTIONS, modesOf, sections: SECTIONS, patterns: PATTERNS, searchLimit: SEARCH_LIMIT }) => {
    const sectionNames = list(SECTIONS.map((s) => s.name));
    const patternNames = list(PATTERNS.map((p) => p.name));
    return {
      list_components: {
        title: "List Copper components",
        description:
          "List Copper's components with a one-line description of each. Call this first to see what exists before designing or coding " +
          `a screen: Copper has no components beyond these. Optional \`category\` narrows the list to one folder: ${listOr(CATEGORIES)}. ` +
          "Returns each component's Figma name, Angular class and description, and, with no category, how to install the Angular " +
          "package and use its components and styles. Use get_component for the full entry.",
        args: { category: `One of: ${list(CATEGORIES)}. Leave out for every component.` },
      },
      get_component: {
        title: "Get a Copper component",
        description:
          "Get everything about one Copper component: what it is for, when to use it and when not to, its Figma variant and component " +
          "properties, its Angular selector, inputs, models and outputs (each input with the Figma property it stands for), how each " +
          'state is expressed in code, and links. `name` accepts the Figma name ("Data/Fund row"), the Angular class ("FundRow"), or ' +
          "the id, in any letter case. An unknown name returns an error listing the closest matches.",
        args: { name: 'A Figma name ("Data/Fund row"), an Angular class ("FundRow"), or an id.' },
      },
      get_tokens: {
        title: "List Copper design tokens",
        description:
          `List Copper's design tokens. With no arguments, returns the collections (${list(COLLECTIONS)}), how many tokens each has, ` +
          "and their modes. With `collection`, returns every token in it: name, CSS custom property or class, value, and description. " +
          `Optional \`mode\` gives values for one mode: ${listOr(modesOf("color"))} for color (the two themes); ${listOr(modesOf("density"))} ` +
          "for density. Use semantic color tokens, not primitives, in designs and code.",
        args: {
          collection: `One of: ${list(COLLECTIONS)}. Leave out for an overview of the collections.`,
          mode: `${listOr(modesOf("color"))} (color) or ${listOr(modesOf("density"))} (density). Leave out for every mode.`,
        },
      },
      get_token: {
        title: "Get a Copper design token",
        description:
          "Get one Copper design token: its type, description, CSS custom property or class, the token it aliases, and its value in every " +
          'mode with the value it resolves to. `name` accepts the Figma name ("surface/page"), the CSS name ("--cu-color-surface-page"), ' +
          'the DTCG path ("color.surface.page"), or a text style ("Body"). An unknown name returns an error listing the closest matches.',
        args: { name: 'A token name in any of its forms: "surface/page", "--cu-color-surface-page", "color.surface.page", or "Body".' },
      },
      list_guidelines: {
        title: "List Copper guidelines and patterns",
        description:
          `List Copper's ${SECTIONS.length} guideline sections (the rules) and ${PATTERNS.length} patterns (how the components go together), ` +
          "each with a one-line summary. Call this to see which rules and patterns exist before reading one with get_guideline or get_pattern.",
      },
      get_guideline: {
        title: "Get a Copper guideline section",
        description:
          `Get one section of Copper's guidelines: its rules. Sections: ${sectionNames}. Call this before making a decision the section ` +
          "covers, for example Figures for how an amount, a gain or a figure not yet known is shown.",
        args: { section: `One of: ${sectionNames}.` },
      },
      get_pattern: {
        title: "Get a Copper pattern",
        description:
          `Get one Copper pattern: how components go together, with when to use it, when not to, and its numbered steps. Patterns: ${patternNames}. ` +
          "Call this before building a screen or a part of one the pattern covers.",
        args: { name: `One of: ${patternNames}.` },
      },
      search: {
        title: "Search Copper",
        description:
          'Search Copper\'s components, guidelines, patterns, and tokens for a word or phrase, for example "fund", "disabled", or ' +
          '"masked". Use this when you don\'t know which component, guideline section, pattern, or token covers a question. Returns ' +
          `the best matches (up to ${SEARCH_LIMIT}) with their type, name, a short excerpt, and the tool to call for the full entry.`,
        args: { query: 'A word or short phrase, for example "fund" or "masked".' },
      },
    };
  },

  messages: {
    searchEmpty: "Give search a word or phrase of two or more letters, for example \"fund\" or \"masked\".",
  },

  // The component folders, alphabetically after Controls.
  categories: { first: "Controls" },
};

export default profile;
