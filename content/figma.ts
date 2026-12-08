// Copper's words on its Figma pages: the Cover, Read me, Foundations, the component pages (one per category, with
// their contents, guidance cards, examples rows and annotation blocks, and the Test page), Guidelines and Patterns. The plugin
// (plugin/src/main.ts) passes them to Foundry's page builders; the name, tagline and version come from
// foundry.config.json's designSystem and package.json. What the pages draw with is the config's roles, and what they
// show comes from tokens/tokens.json, definitions/components.ts and definitions/docs.ts. Every sample here is fictional.

import type { FigmaContent } from "@mcasey10/foundry/format/figma";
import { componentSummary } from "../definitions/components";
import { COMPONENT_DOCS } from "../definitions/docs";

const content = {
  foundations: {
    title: "Foundations",
    intro:
      "Drawn from tokens/tokens.json each time the plugin builds the library. Change the tokens and build again: " +
      "changes made here by hand are replaced.",
    sections: [
      {
        kind: "colors",
        collection: "color",
        title: "Color",
        description:
          "The semantic colors, each an alias of a primitive, in both themes side by side: Patina, the default, and " +
          "Reference. A theme changes colors only. Never rely on color alone: a gain, a loss or a status also carries a " +
          "sign, an icon or a label.",
        groups: [
          { label: "Surface", prefixes: ["surface/"] },
          { label: "Border", prefixes: ["border/"] },
          { label: "Text", prefixes: ["text/"] },
          { label: "Accent and focus", prefixes: ["accent/", "focus/"] },
          { label: "Status", prefixes: ["status/"] },
          { label: "Finance", prefixes: ["finance/"] },
          { label: "Chart", prefixes: ["chart/"] },
          { label: "Shadow", prefixes: ["shadow/"] },
        ],
      },
      {
        kind: "ramps",
        collection: "primitives",
        title: "Primitives",
        description: "The raw values the semantic colors alias, grouped by hue. Hidden from publishing: use the semantic colors in designs.",
      },
      {
        kind: "typography",
        title: "Typography",
        description: "One font family for every style. Line heights are multiples of 4, so text sits on the 4px grid; Display, a single-line page title, is set tight. Each style shows its size, line height and font style.",
        samples: {
          Display: "Account overview",
          Title: "Review your changes",
          Heading: "Holdings",
          Body: "Changes stay in a draft until you submit them.",
          "Body-medium": "Keep the current allocation",
          "Body-strong": "$12,480.00",
          "Body-link": "View details",
          "Body-strong-link": "Sample Growth Fund",
          "Body-numeric": "$15,000.00",
          "Body-strong-numeric": "−$123,456.78",
          Small: "Sample Bond Fund · 1,204.551 shares",
          "Small-strong": "Total",
          "Small-italic": "Details are shown for the selected account.",
          Label: "Market value",
          "Label-strong": "+$318.40 (+2.6%)",
          "Label-link": "View definitions",
          "Label-numeric": "1,204.551",
          "Label-strong-numeric": "+$2,523.24",
          Caption: "As of the last close · fictional data",
          Eyebrow: "Target allocation",
          Badge: "Required",
        },
      },
      {
        kind: "scales",
        title: "Spacing, radius, size, stroke and elevation",
        description:
          "Spacing (gaps and padding) and radius share the Spacing collection; sizes, strokes and shadow offsets share Size. " +
          "Bars, squares and corners are bound to the variables they show; shadow offsets are listed as values.",
        row: "Scales/Row",
        panels: [
          { name: "Spacing/Scale", label: "Spacing · gap and padding", collection: "spacing", match: "^space/" },
          { name: "Radius/Scale", label: "Radius", collection: "spacing", match: "^radius/", row: { name: "Radius/Row" } },
          { name: "Size/Scale", label: "Size and stroke", collection: "size", match: "^(size|stroke)/", row: { name: "Size/Row", align: "MAX" } },
          { name: "Elevation/Scale", label: "Elevation · shadow offsets", collection: "size", match: "^elevation/" },
        ],
      },
      {
        kind: "modes",
        collection: "density",
        title: "Density",
        description:
          "Two modes, Default and Compact. Each Density token aliases a Size or Spacing step. Buttons, input fields and " +
          "rows take their heights and side paddings from them, and an input field the gaps between its label, field and " +
          "helper text: set a frame's Density mode to switch. Type is the same in both densities. Each panel shows a " +
          "primary button and a text field at both sizes in its mode.",
      },
    ],
  },

  components: {
    title: "Components",
    description:
      "Built from definitions/components.ts and the tokens, and updated in place each time the plugin builds the " +
      "library, so instances stay linked. Each component set is shown in Patina at the Default density; the Test page " +
      "shows instances in the other three combinations of theme and density.",
    // One section per component, on its category's page: its title the name's last part, its description the
    // component's one sentence from definitions/docs.ts (its Figma description).
    sections: Object.keys(COMPONENT_DOCS).reduce<Record<string, string>>((out, name) => {
      out[name.slice(name.indexOf("/") + 1)] = COMPONENT_DOCS[name].description;
      return out;
    }, {}),
    // Each category page's description.
    pages: {
      Controls:
        "Button, Checkbox, Link, Radio, Segmented control and Kebab menu, the controls the user acts with. Button's " +
        "primary and secondary kinds are pills whose height and side padding follow the Density mode, and its link kind " +
        "is underlined text; Checkbox is a 16px box and Radio a 16px circle in both densities; Link is underlined text " +
        "that hugs its line, in a sentence or a small label line. Segmented control (Size × Selected × State) is two " +
        "options in a pill, the mode toggle at md and a setting's toggle at sm. Kebab menu (Expanded × State) is a " +
        "three-dot button that opens a 160-wide Popover of actions; edit its items in the menu's slot on the instance.",
      Input:
        "Text field and Amount input, the fields the user types into. An error is a critical border with Helper as " +
        "the message. Height, side padding and gaps follow the Density mode; the width doesn't.",
      Data:
        "Badge, Figure, the lot table (Lot detail header, Lot detail row, Lot details table, Lot detail totals), Details " +
        "row, Fund row, Fund table header, Summary banner, Allocation stacked bar, Expandable detail, Scenario card, " +
        "Processing timeline, Summary card, Order fund row, Order entry and Account group. Badge (Tone × Icon) is a short uppercase label on a solid fill that flags a " +
        "condition or a status of a row or a value, 20px tall in both densities. Figure (Direction × Size) is a figure colored by " +
        "what it means, a gain or loss by its sign or an impact against the target, nested and exposed in the rows. Fund " +
        "row (Mode) is one fund in a " +
        "fund list, its symbol drawn as a Link, under the list's Fund table header, with a Details row under it that explains the row and opens its " +
        "lot details (a slot): a Lot details table for each holding period (Term), its Lot detail header, and a slot of " +
        "Lot detail rows (Notice × Direction), one per lot, then the Lot detail totals (Direction) of the shares chosen. " +
        "Summary banner (Account type) is the sale's totals in one band above the fund list, its links Links, its " +
        "Breakdown and Why? Expandable details. " +
        "Allocation stacked bar (Kind × Size) is a mix as one bar, each kind a fixed picture from the sample: the " +
        "current mix, the target (lighter) or the mix after the sale. Expandable detail (Expanded × State) is a label " +
        "with a chevron that opens a Popover below it; edit what it shows in the Popover's slot on the instance. " +
        "Scenario card (Mode) is one scenario of a sale, 448 wide: its name over its account, its badge and kebab menu " +
        "centered beside them, its funds (a slot of rows, each symbol drawn as a Link, as the Fund row's), its tax " +
        "summary ending with Breakdown under the total, its mix as three bars over a table whose headings carry " +
        "the legend's dots, its narrative in a Notice, and its actions; each variant shows the system " +
        "recommendation's figures, so edit a copy's words on the instance and place its rows in the slot. " +
        "Processing timeline (Progress) is what happens to an order after it's placed, four steps side by side, the " +
        "ones done marked with a check and the rest a ring with its number; edit its words on the instance. Summary " +
        "card (Tone) is a card with a header band, its title, an optional detail at the right and an optional message " +
        "under the title (with the success sign in the success tone), over its content (a slot). Order fund row (Kind) " +
        "is one row of an order's fund table: its headings, one fund sold (its gain or loss a Figure, exposed) or the " +
        "total; Show est tax shows the last column. Order entry is one order in the transaction history: its date and " +
        "order number, its status (a Badge, exposed), its funds (a slot of Order fund rows), its totals and where its " +
        "proceeds settle. All four fill the width they're given, so resize an instance. Account group (Selected × " +
        "Expanded × Read only × State) is one account in a list of accounts: a band with its radio, name, masked " +
        "number, an optional badge (exposed), its mix, its balance and a chevron (Show chevron), over its funds (a slot " +
        "of a Fund table header and Fund rows, shown when open); stack one per account. " +
        "The rows' heights and paddings follow the Density mode; their column widths don't.",
      Feedback:
        "Notice and Coach mark. Notice is a message about the page or the task. Tone (warning / neutral / success) sets " +
        "the surface, the bar or border and the icon, the warning sign, the information sign or a check in a ring, never " +
        "color alone: the title " +
        "or the text says what it is about. The action is a link Button, exposed, so its words are set on the notice. It " +
        "fills the width it's given and its text wraps. Coach mark (Expanded × State) is a beacon beside a control that " +
        "opens a tip about it: a Popover below the beacon, outside its 24px box, with the tip's words and Got it; edit " +
        "the words in the tip's slot on the instance. Both are the same in both densities.",
      Overlay:
        "Popover, the surface that pops up from a control: 320 wide (a Kebab menu's 160), with an edge and the popover " +
        "shadow, its content a slot. Show accent draws the beacon-colored bar across its top, as the coach mark's tip " +
        "does. It is the same in both densities. Dialog (Size × Tone) is a panel that asks for a decision: 520, 560 or " +
        "800 wide, its title, a close button, its content (a slot), then the main action and the secondary one, both sm " +
        "Buttons whose words are set on the dialog. Warning adds the warning sign and a stripe down its left edge. Figma " +
        "draws the panel only; in code it opens over a scrim. Only its Buttons follow the Density mode.",
      Navigation:
        "Page title, Header link, Top item, App header, Section tab and Section tabs, the shell of every screen. Page title " +
        "is the screen's title, with the mode toggle and its beacon where the screen has a mode (Show mode toggle). App " +
        "header is the application's header, 1375 wide: its mark (a letter in a tile, in the theme's accent), its name, its " +
        "global features (Header links: Icon × State, a thin-line icon over its label) and its top row (Top items: Current × " +
        "Expanded × State, a link or a button that opens a 200-wide Popover of links; edit the links in the menu's slot on " +
        "the instance). Section tabs is the second row of navigation, 1375 wide, its Section tabs (Selected × State) exposed: " +
        "set each tab's words and which is selected on the instance. The current item is marked by bold words and a 2px line " +
        "(ink in the top row, the accent for a section tab), never color alone; under the pointer, every navigation item " +
        "shows an underline. The library's words are placeholders. All are the same in both densities.",
    },
    usage: { use: "Use when", dont: "Don't use when", guidance: "Full guidance" },
    // The annotated layout's words, as approved in review.
    statuses: ["Ready", "New", "Deprecated"],
    header: { category: "Category", status: "Status", builtFrom: "Built from", variants: "Variants", summary: "Summary", none: "none" },
    examples: { caption: "Examples" },
    // Each component page's frame: its heading, then the page's intro (pages, above) and the contents, a link to each
    // component's section with its one sentence.
    contents: { heading: "{category} — Contents" },
    // The guidance column's four cards: Description, Definition (from each entry's definition in definitions/docs.ts),
    // Usage guidance and In code (its code lines).
    cards: {
      description: "Description",
      definition: "Definition",
      usage: "Usage guidance",
      code: "In code",
      category: "Category",
      status: "Status",
      builtFrom: "Built from",
      variants: "Variants",
      properties: "Properties",
      parts: "Parts",
      behavior: "Behavior",
      layout: "Layout",
      use: "Use when",
      dont: "Don't use when",
      related: "Related",
      storybook: "Storybook",
      none: "none",
      propertyTypes: { TEXT: "Text", BOOLEAN: "Boolean", INSTANCE_SWAP: "Instance", SLOT: "Slot" },
    },
    annotations: { title: "Annotations", settings: "Key settings", accessibility: "Accessibility", wording: "Wording", do: "Do", dont: "Don't" },
    test: {
      description:
        "For checks: every component in the other three combinations of theme and density (Patina · Compact, Reference · " +
        "Default, Reference · Compact). Holds instances only, no components.",
    },
  },

  patterns: {
    title: "Patterns",
    // Wide enough for a 1375-wide composition beside its notes: 1375 + space/16 at each side of the composition, the
    // gap (space/32), the notes (up to 480), the pattern's space/24 sides and the page's space/40 sides.
    width: 2048,
    intro:
      "How Copper's components go together on a screen. Each composition is built from the library's own components, " +
      "and each numbered marker matches the note beside it.",
    use: "Use when",
    dont: "Don't use when",
    footer: "Drawn from definitions/guidelines.ts each time the plugin builds the library. Change the source, not this page.",
  },

  guidelines: {
    title: "Guidelines",
    // Wide enough for a row component's live preview: a Fund row or Details row instance is 1375 wide, its preview adds
    // space/16 at each side, the section space/24 and the page space/40, so 1375 + 32 + 48 + 80 = 1535.
    width: 1536,
    intro:
      "How to use Copper's components. Each component's documentation link opens its entry under Component usage, " +
      "until Copper's Storybook is published.",
    related: "Related",
    componentUsage: {
      title: "Component usage",
      summary:
        "One entry per component: what it is, its default variant, its variants and properties, when to use it and " +
        "when to use something else.",
      use: "Use when",
      dont: "Don't use when",
    },
    footer: "Drawn from definitions/docs.ts each time the plugin builds the library. Change the source, not this page.",
  },

  readme: {
    title: "Read me",
    width: 960,
    subtitle: ({ version }) => `Version ${version}`,
    intro: ({ tagline }) =>
      `${tagline}. Every page in this file is drawn by Copper's plugin from tokens/tokens.json and the component ` +
      `definitions. All data shown is fictional.`,
    sections: [
      {
        kind: "definitions",
        title: "What's in this file",
        rows: [
          ["Variables", "Primitives, Color (two themes: Patina and Reference), Spacing, Size and Density (Default and Compact)."],
          ["Text styles", "Every text style, in one font family."],
          ["Foundations", "Every color in both themes, the primitives, the text styles, the spacing, radius, size, stroke and elevation scales, and both densities."],
          // Counted from definitions/components.ts, so the count and the categories stay right by themselves; the
          // Components page and Storybook list every name.
          ["Components", `${componentSummary()}, built from definitions/components.ts on these variables and text styles, a page per category, each component with its header card and examples.`],
          ["Guidelines", "Component usage: one entry per component, which its documentation link opens."],
          ["Patterns", "Three compositions of the components, each with its numbered notes: Fund list, Order review table and App shell."],
          ["Test", "Every component in the other three combinations of theme and density, for checks. Instances only, no components."],
        ],
      },
      {
        kind: "definitions",
        title: "The two themes",
        rows: [
          ["Patina", "The default theme: the first mode of the Color collection, and the one these pages are shown in."],
          ["Reference", "Colors measured from a working prototype, with a few adjusted where they fell short of contrast."],
          ["Switching", "Set a frame's Color mode to Patina or Reference. A theme changes colors only: type, spacing, radius, sizes and strokes are the same in both."],
        ],
      },
      {
        kind: "definitions",
        title: "The two densities",
        rows: [
          ["Default", "The first mode of the Density collection, and the one these pages are shown in."],
          ["Compact", "Shorter buttons, page-level input fields and rows, with less side padding. Type is the same in both densities."],
          ["Switching", "Set a frame's Density mode to Default or Compact."],
        ],
      },
      {
        kind: "definitions",
        title: "Using the colors",
        rows: [
          ["Semantic colors", "Use the Color variables in designs, never the primitives."],
          ["Never color alone", "Pair a gain, a loss, a status or a direction with a sign, an icon or a label."],
          ["Muted text", "text/muted goes on white surfaces only (surface/page, surface/raised); text/muted-on-tint goes on any tinted surface."],
          ["Contrast", "Every text and background pair the color roles define is checked in both themes."],
        ],
      },
      {
        kind: "definitions",
        title: "Where Copper comes from",
        rows: [
          ["The source", "Copper's repository is the source: tokens/tokens.json and the component definitions. This file is an output: the plugin draws it from the repository, and anything edited here by hand is replaced at the next build."],
          ["Two outputs", "The plugin builds this Figma library from one set of definitions, and Copper's Angular components follow the same definitions; the checks fail if the two drift apart. Foundry, the toolkit Copper is built with, supplies the plugin and the checks."],
        ],
      },
      {
        kind: "steps",
        title: "Changing Copper",
        items: [
          "Change the source in the repository: tokens/tokens.json, a component's definition in definitions/components.ts, or its documentation in definitions/docs.ts. When a component changes, change its Angular component in angular/ in the same change.",
          "Run the full check set, as CI runs it on every push; every check must pass. The list is in the repository's README.",
          "Build the plugin (npm run build in plugin/) and run Build library again. The Cover, this page, Foundations, Guidelines and Patterns are drawn again where they were; the component pages and the Test page are updated in place, so their instances stay linked.",
        ],
      },
      {
        kind: "definitions",
        title: "Proposing a change from Figma",
        rows: [
          ["If you work in Figma", "Don't change the library's components, variables or styles in this file: the next build replaces the edits. Draw the change in a frame or a copy of your own, and send it to Copper's maintainer with what it should change and why. The maintainer changes the source; both the library and the Angular components follow, and the next build brings the change here."],
        ],
      },
    ],
    footer: "Drawn from tokens/tokens.json each time the plugin builds the library. Change the tokens, not this page.",
  },

  cover: {
    title: "Cover",
    width: 1920,
    height: 960,
    padding: 96,
    // Narrow enough to leave the Scenario card and its callouts their room at the right (plugin/src/main.ts).
    titleWidth: 800,
    pinModes: { color: "Patina" },
    eyebrow: { text: "TOKENS · THEMES · COMPONENTS", size: 28, style: "Semi Bold", letterSpacing: 12 },
    name: { size: 200, style: "Bold" },
    tagline: { size: 44, style: "Regular", wrap: true },
    version: { text: ({ version }) => `Version ${version}`, size: 28, style: "Medium" },
  },
} satisfies FigmaContent;

export default content;

/**
 * The cover's callouts, top to bottom: each names a layer of the Scenario card placed on the cover (plugin/src/main.ts),
 * a label in a designer's words for someone who doesn't know the card yet, and a line saying what the eye sees there.
 */
export const COVER_CALLOUTS: { layer: string; label: string; line: string }[] = [
  { layer: "Funds", label: "Fund detail rows", line: "Symbol over name, figures aligned right" },
  { layer: "Tax summary", label: "Tax summary", line: "Signed line items, with the total in bold" },
  { layer: "Asset mix", label: "Asset mix bar graphs", line: "Current, target and after-sale mixes" },
];
