// Documentation registry: the one table for every published component's documentation. Plain data, shared by the
// Figma plugin (descriptions, documentation links, usage notes) and the Storybook Docs pages.
//   • description — exactly one sentence: the component's Figma description.
//   • details — variants, properties and rules in one paragraph: the Storybook Docs page's details.
//   • definition — the Figma library's Definition card: a note for a variant value or a property, a line under the
//     variants, and the parts, behavior and layout as lines. The card lists every variant value and property from
//     definitions/components.ts; check:docs fails if a note names one that doesn't exist. Every sentence of details
//     appears here or in code, word for word where it reads well.
//   • code — the In code card's lines: what only a developer needs.
//   • use / dont — "Use when" / "Don't use when", shown in the usage note and in the component's own entry under
//     Guidelines › Component usage.
//   • related — the Guidelines sections, then the Patterns, with rules that apply to it (the constants below). The
//     Figma library draws them as each component's Related row; the files for AI tools point into guidelines.json.
//   • docs — optional. By default a component's documentation link follows DOCS_TARGET (below).
//   • annotations — optional: what the Figma library's annotation block shows (status, summary, the example its markers
//     sit on, the markers' layer paths and notes, key settings, a do / don't pair of examples, accessibility and wording).
//     The pilot's four components have them: Fund row, Summary banner, Scenario card, Account group. `check:docs` checks
//     their shape; the library checks walk each marker's path in the built example.
// The format (the types) is Foundry's (@mcasey10/foundry/format/docs.ts), imported for its types only.

import type { ComponentDoc, DocTarget, ResolvedDoc } from "@mcasey10/foundry/format/docs";
import { dollars, FUNDS, PRICE_AS_OF } from "./sample";

/**
 * Where documentation links point (a component's documentation link in the Figma library):
 *   • "figma"      its own entry under Guidelines › Component usage, in the same file;
 *   • "storybook"  its Docs page in the published Storybook (STORYBOOK_URL in definitions/addresses.ts), the same guidance
 *                  beside the coded component.
 * foundry.config.json's docsTarget says the same, and check:docs fails if they disagree. After a change, the plugin is
 * built and Build library run again.
 */
export const DOCS_TARGET: "figma" | "storybook" = "storybook";

// The related links' targets: the Guidelines sections and the Patterns (definitions/guidelines.ts).
const COLOR: DocTarget = { page: "Guidelines", section: "Color and meaning" };
const FIGURES: DocTarget = { page: "Guidelines", section: "Figures" };
const WORDS: DocTarget = { page: "Guidelines", section: "Words" };
const ROOM: DocTarget = { page: "Guidelines", section: "When room runs out" };
const FUND_LIST: DocTarget = { page: "Patterns", pattern: "Fund list" };
const ORDER_TABLE: DocTarget = { page: "Patterns", pattern: "Order review table" };
const APP_SHELL: DocTarget = { page: "Patterns", pattern: "App shell" };

/** Every published component's documentation, by its Figma name. */
export const COMPONENT_DOCS: Record<string, ComponentDoc> = {
  "Controls/Button": {
    description: "Starts an action, in primary, secondary or link style.",
    details:
      "Kind (primary / secondary / link) × Size (md / sm / lg) × State (default / hover / pressed / focus / disabled). Label " +
      "is a component property. Height and side padding follow the Density mode at md and sm. lg is the touch size: 48 tall " +
      "in both densities, filling its container. Its label wraps rather than being cut. The link kind is text only, looks " +
      "the same at md and sm, and is underlined in every state.",
    use: "the user starts an action. One primary per area; secondary for the others; link for a quiet action in a row or a control.",
    dont:
      "the user goes to another page, or the words sit in a sentence or a small label line (use a Link), or the action " +
      "needs an icon to be understood (Copper has no icons yet).",
    related: [WORDS, FUND_LIST],
    definition: {
      variantNotes: {
        Kind: { link: "Text only, looks the same at md and sm, and is underlined in every state. At lg its target is 48 tall." },
        Size: { lg: "The touch size: 48 tall in both densities, filling its container. Its label wraps rather than being cut." },
      },
      layout: ["Height and side padding follow the Density mode at md and sm."],
    },
  },
  "Controls/Link": {
    description: "Underlined text that goes to a page or does something, in a sentence or a small label line.",
    details:
      "Size (md / sm) × State (default / hover / focus). Label is a component property. sm is 12px (Label-link), for " +
      "banners and small label lines; md is 14px (Body-link), for body text. Always underlined, so never told by color " +
      "alone. It hugs its line, so it adds no height to the line it sits in; its focus ring sits outside it. No stroke " +
      "and no disabled state: don't show a link that can't be used. In code a native link when it has an address, " +
      "and a button that reports press when it does something, such as opening a dialog. The same in both densities.",
    use: "words in a sentence or a label line go somewhere or open something, such as the banner's Change and Target allocation.",
    dont:
      "it is an action in a row or a control's own action, such as Edit or a notice's action (use Button's link kind, " +
      "with its 24px target), or the main action of an area (use a primary Button).",
    related: [COLOR],
    definition: {
      variantNotes: { Size: { md: "14px (Body-link), for body text.", sm: "12px (Label-link), for banners and small label lines." } },
      variantFoot: "No stroke and no disabled state: don't show a link that can't be used.",
      behavior: ["Always underlined, so never told by color alone."],
      layout: ["It hugs its line, so it adds no height to the line it sits in; its focus ring sits outside it.", "The same in both densities."],
    },
    code: ["A native link when it has an address, and a button that reports press when it does something, such as opening a dialog."],
  },
  "Controls/Radio": {
    description: "One option of a group, of which the user selects exactly one.",
    details:
      "Size (md / lg) × Checked (false / true) × State (default / hover / focus / disabled). Label, Show label, " +
      "Description, Show description and Content (a slot) are component properties. A 16px circle with a 2px ring; a " +
      "selected radio has an accent ring with an accent dot, so its center is never mistaken for an empty one. The label " +
      "is Body-medium. Size (md / lg): lg is the touch size, a card with a description and content, all of it the target. " +
      "Its circle is 24px and its label Heading; selected, the card is tinted with a 2px accent border. The description " +
      "and the content show only at lg. The same in both densities. The group is the parent's: its options sit together " +
      "under their question, and the parent checks one. Disabled is exempt from contrast, as every disabled control. " +
      "Without Show label, the label is still the radio's accessible name.",
    use: "the user picks exactly one of a few options that are all worth seeing at once, such as an account or a cost basis method.",
    dont:
      "the user may pick several options or none (use Checkboxes), there are many options (use a list the user can " +
      "search), or picking one starts an action at once (use buttons).",
    related: [COLOR],
    definition: {
      variantNotes: {
        Size: {
          md: "A 16px circle and its label on one line.",
          lg: "The touch size: a card with a description and content, all of it the target.",
        },
        Checked: { true: "An accent ring with an accent dot, so its center is never mistaken for an empty one." },
        State: { disabled: "Exempt from contrast, as every disabled control." },
      },
      parts: [
        "A circle with a 2px ring, 16px, or 24px at lg.",
        "The label is Body-medium, or Heading at lg.",
        "At lg, the description and the content (a slot), such as what the choice changes. Selected, the card is tinted with a 2px accent border.",
      ],
      behavior: ["The group is the parent's: its options sit together under their question, and the parent checks one."],
      layout: ["The same in both densities: md hugs its label; lg fills its container, 12 from the next card."],
    },
    code: [
      "Without Show label, the label is still the radio's accessible name.",
      "At lg the description and the content describe the radio: a screen reader reads them after its label.",
    ],
  },
  "Controls/Segmented control": {
    description: "Two options side by side in a pill, of which exactly one is selected, such as Automated and Manual.",
    details:
      "Size (md / sm / lg) × Selected (first / second) × State (default / hover / focus). Label 1, Label 2 and Show icons are " +
      "component properties. md is the mode toggle: 32-tall segments in a 1.5px border, with the automated (a lightning " +
      "bolt) and manual (a pencil) icons, 6 from their labels; sm is a setting's toggle, such as the optimization " +
      "priority: 28-tall segments in a 1px border, no icons (Show icons does nothing there). The selected segment is " +
      "filled with the accent and white text; under the pointer the other segment tints; the focus ring goes round the " +
      "whole control. Labels are Body-strong and never truncate; at lg they wrap. lg is the touch size of the mode toggle: " +
      "two equal segments across its container. The same in both densities. In code a radio group: Tab " +
      "enters at the selected segment, the arrow keys move and select; its label names the group.",
    use: "the user switches between two modes or settings that apply at once, such as Automated and Manual, or Tax-first and Balance-first.",
    dont:
      "there are more than two options or the choice needs explaining first (use Radios), or choosing starts an action " +
      "(use buttons).",
    related: [WORDS, APP_SHELL],
    definition: {
      variantNotes: {
        Size: {
          md: "The mode toggle: 32-tall segments in a 1.5px border, with the automated (a lightning bolt) and manual (a pencil) icons, 6 from their labels.",
          sm: "A setting's toggle, such as the optimization priority: 28-tall segments in a 1px border, no icons (Show icons does nothing there).",
          lg: "The touch size of the mode toggle: two equal segments, 48 tall, across its container, with the same icons and border as md.",
        },
      },
      parts: ["Labels are Body-strong and never truncate; at lg they wrap."],
      behavior: ["The selected segment is filled with the accent and white text; under the pointer the other segment tints; the focus ring goes round the whole control."],
      layout: ["The same in both densities."],
    },
    code: ["A radio group: Tab enters at the selected segment, the arrow keys move and select; its label names the group."],
  },
  "Controls/Kebab menu": {
    description: "A three-dot button that opens a short menu of actions for the thing it sits on.",
    details:
      "Expanded (false / true) × State (default / hover / focus). A 24px target with the three-dot icon; under the pointer " +
      "it tints, and it stays tinted while its menu is open. Open, the menu shows below it, right edges aligned, outside " +
      "its box: a Popover 160 wide, its items 32 tall in Body text. In Figma the items are text layers in the menu's slot: " +
      "edit them on the instance (an instance whose items are edited keeps its own items; the Popover's surface still " +
      "follows the library), and the menu's width is the library's. Delete isn't red: the word says it, and the " +
      "application confirms it. The same in both densities. In code the menu button pattern: Enter, Space or Down opens " +
      "it with the first item focused, the arrow keys, Home and End move, choosing an item or Escape closes it and focus " +
      "returns to the button; its label names it (More options).",
    use: "a card or a row has a few secondary actions that would crowd it, such as a scenario's Duplicate and Delete.",
    dont: "the action is the main one of the area (show it as a Button), or there is only one action (show that action).",
    related: [COLOR, WORDS],
    definition: {
      variantNotes: { Expanded: { true: "The menu shows below it, right edges aligned, outside its box: a Popover 160 wide, its items 32 tall in Body text." } },
      parts: [
        "A 24px target with the three-dot icon.",
        "In Figma the items are text layers in the menu's slot: edit them on the instance (an instance whose items are edited keeps its own items; the Popover's surface still follows the library), and the menu's width is the library's.",
      ],
      behavior: ["Under the pointer it tints, and it stays tinted while its menu is open.", "Delete isn't red: the word says it, and the application confirms it."],
      layout: ["The same in both densities."],
    },
    code: ["The menu button pattern: Enter, Space or Down opens it with the first item focused, the arrow keys, Home and End move, choosing an item or Escape closes it and focus returns to the button; its label names it (More options)."],
  },
  "Controls/Checkbox": {
    description: "A box the user checks to turn one option on or off, with an optional label.",
    details:
      "Checked (false / true) × State (default / hover / focus / disabled). Label and Show label are component " +
      "properties. Size (md / lg): lg is the touch size, a 24px box in a target 48 tall. md is a 16px box. A checked box " +
      "is filled and shows a check mark, so it never relies on color alone. The same in both densities: the box takes no " +
      "height or padding from the Density mode. Without Show label, the label is still the box's accessible name.",
    use: "the user turns one option on or off, such as selling all shares of a fund, or picks any number of items from a list.",
    dont: "the user must pick exactly one of several options, or the choice starts an action at once (use a button).",
    related: [COLOR, FUND_LIST],
    definition: {
      variantNotes: { Size: { md: "A 16px box.", lg: "The touch size, a 24px box in a target 48 tall. Its label is Body, and wraps." } },
      behavior: ["A checked box is filled and shows a check mark, so it never relies on color alone."],
      layout: ["The same in both densities: the box takes no height or padding from the Density mode."],
    },
    code: ["Without Show label, the label is still the box's accessible name."],
  },
  "Input/Text field": {
    description: "A labeled field for typing a short value, with helper text and an error state.",
    details:
      "Size (md / sm) × State (default / focus / error / error-focus / disabled) × Content (value / placeholder). " +
      "Label, Value, Placeholder, Helper, Show label and Show helper are component properties. The label is in the " +
      "primary text color. In an error, the border turns the critical color and the helper text becomes the error " +
      "message. Height and side padding follow the Density mode; the width doesn't.",
    use: "the user types a short value, such as a name or an order number.",
    dont: "the user picks from a few fixed options, or writes more than one line.",
    related: [COLOR, WORDS],
    definition: {
      parts: ["The label is in the primary text color."],
      behavior: ["In an error, the border turns the critical color and the helper text becomes the error message."],
      layout: ["Height and side padding follow the Density mode; the width doesn't."],
    },
  },
  "Input/Amount input": {
    description: "A field for typing an amount in dollars, shares or percent, right-aligned in tabular figures.",
    details:
      "Unit (dollars / shares / percent) × Size (md / sm / lg) × State (default / focus / error / error-focus / disabled). " +
      "Label, Value, Helper, Show label and Show helper are component properties. The units look the same: what is " +
      "typed is read as written, a decimal point marking the fraction (25000 becomes $25,000.00, 25 becomes 25%), and " +
      "shown with 2 decimals for dollars, 3 for shares, and as a whole percent with % after it (33.5 becomes 34%), " +
      "formatted when the field loses focus. Each change is also reported as it is typed, so a total can follow. A " +
      "negative number isn't formatted: it stays as typed for the application to mark. The value is right-aligned in " +
      "Body-numeric (Title at lg) and never truncated. In an error, the border turns the critical color and the helper " +
      "text becomes the error message. lg is the touch size: 48 tall in both densities, filling its container, its text " +
      "at 20 so that a phone's browser doesn't zoom in on it. At md and sm, height and side padding follow the Density " +
      "mode; the width doesn't.",
    use:
      "the user types a dollar amount, a number of shares or a percentage, such as an amount to sell or a target mix: md " +
      "on a page, sm in a table row, lg on a narrow screen or wherever people touch. Name a percent field by what it's a " +
      "percentage of, such as Stocks.",
    dont: "the value isn't an amount (use a text field), or the amount is shown but not edited (show it as text).",
    related: [FIGURES, FUND_LIST],
    definition: {
      variantNotes: {
        Size: {
          lg: "The touch size: 48 tall in both densities, filling its container. The label in Body-strong, the value in Title, at 20 so that a phone's browser doesn't zoom in on it.",
        },
      },
      parts: ["The value is right-aligned in Body-numeric (Title at lg) and never truncated."],
      behavior: [
        "The units look the same: what is typed is read as written, a decimal point marking the fraction (25000 becomes $25,000.00, 25 becomes 25%), and shown with 2 decimals for dollars, 3 for shares, and as a whole percent with % after it (33.5 becomes 34%), formatted when the field loses focus.",
        "Each change is also reported as it is typed, as the field would hold it if left then, so a total can follow the typing.",
        "A negative number isn't formatted: it stays as typed, for the application to mark as an error.",
        "In an error, the border turns the critical color and the helper text becomes the error message.",
      ],
      layout: ["At md and sm, height and side padding follow the Density mode; the width doesn't. lg is the same in both densities."],
    },
  },
  "Data/Badge": {
    description: "A short uppercase label on a solid fill that flags a condition or a status of a row or a value.",
    details:
      "Tone (warning / neutral / info / success) × Icon (warning / clock / info / check). Label and Show icon are " +
      "component properties. The tone says how much it matters: warning (amber, with text/on-warning) for something to " +
      "act on or know, neutral, info and success (slate, blue, green, with white text) for a status. The icon says what " +
      "kind of flag it is: the warning sign for a requirement, the clock for a holding period or an order that's " +
      "processing (info), info for a note (neutral or info), the check for something done (success). Every tone takes " +
      "every icon; use the pairs above. The label always says what the badge means, so it never relies on color alone. " +
      "Text in the Badge style (11/16, uppercase); 20px tall, the same in both densities.",
    use: "a row or a value needs a short flag the user should notice, such as a holding period, a required amount, or an order's status.",
    dont: "the message needs a sentence or an action (use a notice), or the label would be more than a few words.",
    related: [COLOR, WORDS],
    // As approved in review.
    definition: {
      variantNotes: {
        Tone: {
          warning: "Amber, with text/on-warning: something to act on or know.",
          neutral: "Slate, with white text: a status.",
          info: "Blue, with white text: a status.",
          success: "Green, with white text: a status.",
        },
        Icon: {
          warning: "A requirement.",
          clock: "A holding period, or an order that's processing (info).",
          info: "A note (neutral or info).",
          check: "Something done (success).",
        },
      },
      variantFoot: "Every tone takes every icon; use the pairs above.",
      propertyNotes: { Label: "Always says what the badge means, so it never relies on color alone." },
      layout: ["Text in the Badge style (11/16, uppercase); 20px tall, the same in both densities."],
    },
  },
  "Data/Figure": {
    description: "A figure whose color follows its direction: a gain or loss by its sign, an impact against the target.",
    details:
      "Direction (none / gain / loss / toward / away) × Size (large / medium / small). Value is a text property. Gain " +
      "and loss follow the figure's sign (finance/gain, finance/loss); toward and away an impact on the portfolio's mix " +
      "against the target allocation (finance/toward, finance/away); none is text/primary, for a dash, zero, or a figure " +
      "without a direction. The value always carries its sign, and an impact its asset class, so the color is never the " +
      "only sign. Size is the text style: large (Heading, the Summary banner's figures), medium (Body-strong-numeric, a " +
      "Fund row's), small (Label-strong, impact lines). Never truncated; the same in both densities. Nested and " +
      "exposed in the Summary banner and the Fund row, so each figure's value and direction are set on its instance; in " +
      "code a gain's direction follows its sign.",
    use: "a figure inside a component is colored by what it means: a gain or loss, or an impact on the mix.",
    dont: "the figure has no direction (use the component's own text), or the meaning isn't in its text too.",
    related: [COLOR, FIGURES],
    definition: {
      variantNotes: {
        Direction: {
          none: "text/primary, for a dash, zero, or a figure without a direction.",
          gain: "For a positive figure (finance/gain).",
          loss: "For a negative figure (finance/loss).",
          toward: "An impact that moves the mix toward the target allocation (finance/toward).",
          away: "An impact that moves the mix away from the target allocation (finance/away).",
        },
        Size: { large: "Heading, the Summary banner's figures.", medium: "Body-strong-numeric, a Fund row's.", small: "Label-strong, impact lines." },
      },
      variantFoot: "Size is the text style.",
      parts: ["Nested and exposed in the Summary banner and the Fund row, so each figure's value and direction are set on its instance."],
      behavior: ["The value always carries its sign, and an impact its asset class, so the color is never the only sign.", "Never truncated."],
      layout: ["The same in both densities."],
    },
    code: ["A gain's direction follows its sign."],
  },
  "Data/Value row": {
    description: "One label and its value on a line, which can lead to a change or to another screen.",
    details:
      "Kind (line / plain / change / open) × State (default / hover / focus). Line is a line inside a card. Plain, change " +
      "and open are rows on their own, at least 48 tall, divided from the next. Change adds a word that opens what " +
      "changes the value; open adds a chevron and goes to another screen. In both, the whole row is the target. Line and " +
      "plain look the same in every state. Show sub label and Show sub value add a second line; Strong label makes the " +
      "label the row's name. The value is a Figure, exposed, so its color follows its direction. A label or a " +
      "name takes as many lines as it needs, and neither it nor the value is ever shortened. The value is level with the " +
      "label's first line; when both don't fit on a line, it goes under the label. " +
      "The same in both densities.",
    use: "a list of facts about one thing: a sale's totals, a setting with Change, a fund in an order.",
    dont: "values are compared across columns (use a table), or there is one figure alone (use a Figure).",
    related: [FIGURES, WORDS, ROOM],
    definition: {
      variantNotes: {
        Kind: {
          line: "A line inside a card.",
          plain: "A row on its own, which is read and can't be pressed.",
          change: "Adds a word that opens what changes the value.",
          open: "Adds a chevron and goes to another screen.",
        },
        State: { hover: "Line and plain look the same in every state." },
      },
      propertyNotes: {
        "Show sub label": "Show sub label and Show sub value add a second line.",
        "Strong label": "Makes the label the row's name. Turn Show label off with it.",
      },
      parts: ["The value is a Figure, exposed, so its color follows its direction."],
      behavior: ["In change and open, the whole row is the target."],
      layout: [
        "Plain, change and open are rows on their own, at least 48 tall, divided from the next.",
        "A label or a name takes as many lines as it needs, and neither it nor the value is ever shortened.",
        "The value is level with the label's first line, and the second lines follow under each. When both don't fit on a line, the value goes under the label.",
        "The chevron is centered on the row.",
        "The same in both densities.",
      ],
    },
    code: [
      "A change row's button reads its word first, then its label and value, such as “Change Amount $0.00”; an open row's reads its label and value.",
      "Line and plain are text, the label then its value, and not Tab stops.",
      "Rows that are a list take role=\"listitem\", and the element around them role=\"list\".",
    ],
  },
  "Data/Details row": {
    description: "The line under a fund row that explains it and opens the fund's lot details.",
    details:
      "Expanded (false / true) × State (default / hover / focus / disabled). Details text, Show details text and Show " +
      "badge are component properties; the badge is a Badge, exposed, so its label is set on the row. The Lot details " +
      "trigger is a button that opens the lot details below, indented on the inset surface; the lot details are a " +
      "slot: a Lot details table for each holding period, then a Lot detail totals. The trigger is disabled until there is something to show. The line is at least 32 tall and grows with a " +
      "long details text.",
    use: "a fund row needs one line of explanation, a flag, or lot details the user can open.",
    dont: "the content isn't about the row above it, or it must always be visible (put it in the row).",
    related: [FUND_LIST],
    definition: {
      variantNotes: { State: { disabled: "The trigger is disabled until there is something to show." } },
      propertyNotes: {
        "Show badge": "The badge is a Badge, exposed, so its label is set on the row.",
        "Lot details": "A Lot details table for each holding period, then a Lot detail totals.",
      },
      parts: ["The Lot details trigger is a button that opens the lot details below, indented on the inset surface."],
      layout: ["The line is at least 32 tall and grows with a long details text."],
    },
  },
  "Data/Lot details table": {
    description: "One holding period's tax lots of a fund, as a table under its heading.",
    details:
      "Term (long-term / short-term) sets the heading: Long-term holdings or Short-term holdings. The column headings " +
      "are a Lot detail header; the lots are a slot of Lot detail rows, one per lot. The columns can't be sorted, so " +
      "the headings show no sort arrows. The table fills the Details row's lot details. In code a table whose caption " +
      "is the heading.",
    use: "a fund's lots are shown inside its Details row: one table for the long-term lots, one for the short-term.",
    dont: "the rows aren't one fund's tax lots, or the user needs to sort or page through them (use a data table).",
    related: [FIGURES],
    definition: {
      variantNotes: { Term: { "long-term": "The heading: Long-term holdings.", "short-term": "The heading: Short-term holdings." } },
      propertyNotes: { Lots: "A slot of Lot detail rows, one per lot." },
      parts: ["The column headings are a Lot detail header."],
      behavior: ["The columns can't be sorted, so the headings show no sort arrows."],
      layout: ["The table fills the Details row's lot details."],
    },
    code: ["A table whose caption is the heading."],
  },
  "Data/Lot detail header": {
    description: "The column headings of a lot table.",
    details:
      "No properties. Shares to sell, Shares owned, Total cost, Est. gain/loss, Per share, Est. available proceeds and " +
      "Date acquired, in Label-strong on the inset panel's header surface, figure columns right-aligned. Its height " +
      "follows the Density mode. In code a row of column headers.",
    use: "a Lot details table names its columns (the table places it).",
    dont: "the table isn't a lot table: its headings are fixed.",
    related: [FIGURES],
    definition: {
      parts: ["Shares to sell, Shares owned, Total cost, Est. gain/loss, Per share, Est. available proceeds and Date acquired, in Label-strong on the inset panel's header surface, figure columns right-aligned."],
      layout: ["Its height follows the Density mode."],
    },
    code: ["A row of column headers."],
  },
  "Data/Lot detail row": {
    description:
      "One tax lot of a fund: its shares, cost, estimated gain or loss and proceeds, with the shares to sell from it.",
    details:
      "Notice (none / hold-period) × Direction (gain / loss). Shares to sell, Shares owned, Total cost, Est gain loss, " +
      "Per share, Est proceeds, Date acquired, Notice title and Notice text are text properties; Show shares input and " +
      "Show read-only shares are booleans: use one or the other, never both or neither. Under the specific-lot method " +
      "the row holds an Amount input in shares and an All checkbox; under other methods the shares the method chose " +
      "show as text. A gain carries an up arrow and a plus sign, a loss a down arrow and a minus sign, as well as their " +
      "color. Hold-period marks a lot that becomes long-term soon: the warning surface, a bar at its start, and a line " +
      "under the values with a clock, a title and a sentence that says what waiting saves. Figures are right-aligned in " +
      "tabular figures and never truncated; every value sits on one line with the field's text. The row's height " +
      "follows the Density mode. In code a table row group; the notice line is its second row.",
    use: "the user reviews a fund's lots, or picks how many shares to sell from each under the specific-lot method.",
    dont:
      "the row is a fund, not a lot (use a Fund row), or the lot's notice is about something other than its holding " +
      "period (the row has only that notice).",
    related: [COLOR, FIGURES],
    definition: {
      variantNotes: {
        Notice: { "hold-period": "Marks a lot that becomes long-term soon: the warning surface, a bar at its start, and a line under the values with a clock, a title and a sentence that says what waiting saves." },
      },
      propertyNotes: {
        "Show shares input": "Under the specific-lot method the row holds an Amount input in shares and an All checkbox.",
        "Show read-only shares": "Shows the shares the method chose as text, for every method but specific lot; the row shows either these or the Amount input, never both or neither.",
      },
      behavior: [
        "A gain carries an up arrow and a plus sign, a loss a down arrow and a minus sign, as well as their color.",
        "Figures are right-aligned in tabular figures and never truncated.",
      ],
      layout: ["Every value sits on one line with the field's text.", "The row's height follows the Density mode."],
    },
    code: ["A table row group; the notice line is its second row."],
  },
  "Data/Lot detail totals": {
    description:
      "The totals of the shares chosen to sell from a fund's lots: shares, cost, estimated gain or loss and proceeds.",
    details:
      "Direction (none / gain / loss). Shares to sell, Total cost, Est gain loss, Est proceeds, Price as of and Price " +
      "per share are text properties. Under the heading Total impact of selected shares to sell, each total sits under " +
      "its lot table column, its label over its value. Figures are right-aligned in tabular figures and never " +
      "truncated, except the total shares: left, under their label, since they sit under both the field and the All " +
      "checkbox of the rows above. A gain carries an up arrow and a plus sign, a loss a down arrow and a minus sign, as " +
      "well as their color; none has no arrow, for a dash before any shares are chosen. The price note is written " +
      `whole, such as ${PRICE_AS_OF} and ${dollars(FUNDS.growth.price)} per share. Its height follows the Density mode. In code a ` +
      "table whose caption is the heading.",
    use: "a fund's lot details end: after its lot tables, in the Details row's lot details, whether the lots are editable or read-only.",
    dont: "the figures aren't the shares chosen from one fund's lots (use a summary banner for the whole sale).",
    related: [COLOR, FIGURES],
    definition: {
      variantNotes: { Direction: { none: "No arrow, for a dash before any shares are chosen." } },
      behavior: [
        "Figures are right-aligned in tabular figures and never truncated, except the total shares: left, under their label, since they sit under both the field and the All checkbox of the rows above.",
        "A gain carries an up arrow and a plus sign, a loss a down arrow and a minus sign, as well as their color.",
        `The price note is written whole, such as ${PRICE_AS_OF} and ${dollars(FUNDS.growth.price)} per share.`,
      ],
      layout: [
        "Under the heading Total impact of selected shares to sell, each total sits under its lot table column, its label over its value.",
        "Its height follows the Density mode.",
      ],
    },
    code: ["A table whose caption is the heading."],
  },
  "Data/Fund table header": {
    description: "The column headings of a fund list, over its Fund rows.",
    details:
      "No properties. Fund and Position, in Label-strong on the table header surface, each aligned as its column; the " +
      "other columns are labeled inside their cells, so their headings are empty. Its cells take the Fund row's " +
      "widths. Its height follows the Density mode. A line on its top and bottom; the bottom line is the first Fund " +
      "row's top edge, so the two never double. In code a row of column headers in the list's thead.",
    use: "a fund list starts: once, above its first Fund row.",
    dont: "the rows aren't Fund rows (their columns differ), or the list is a lot table (it has a Lot detail header).",
    related: [ROOM, FUND_LIST],
    definition: {
      parts: ["Fund and Position, in Label-strong on the table header surface, each aligned as its column; the other columns are labeled inside their cells, so their headings are empty."],
      layout: [
        "Its cells take the Fund row's widths.",
        "Its height follows the Density mode.",
        "A line on its top and bottom; the bottom line is the first Fund row's top edge, so the two never double.",
      ],
    },
    code: ["A row of column headers in the list's thead."],
  },
  "Data/Fund row": {
    description:
      "One fund the user holds, as a table row: the recommended sale in Automated mode, or the controls to choose one " +
      "in Manual mode.",
    details:
      "Mode (automated / active / inactive). Fund name, Symbol, Shares, Balance, Sell amount, Method and Est tax are " +
      "text properties; Show sell amount input, Show read-only amount and Show details row are booleans. The estimated " +
      "gains and the Impact are Figures, exposed: set each one's value and direction on it. Automated shows " +
      "every figure as read-only text; active holds the Sell amount label over an Amount input (or over the amount as " +
      "text, when the lots set it: in Figma use one or the other, Show sell amount input or Show read-only amount, " +
      "never both or neither), Sell all " +
      "shares, the method with an Edit link, and a Cancel button; inactive shows the fund and its position with a Sell button. " +
      "Figures are bold, in tabular figures, right-aligned and never truncated; a figure not yet known shows a dash, " +
      "and per-fund tax in an IRA shows N/A. A gain is colored by its sign (none for zero or a dash), the Impact toward " +
      "or away from the target, always with its signed percent and asset class (none without a target). The fund name " +
      "truncates. The symbol is a Link (md), as in the Scenario card, so a fund looks the same everywhere: activating " +
      "it reports a fund press with the symbol, and the application decides what opens. Every label is pinned " +
      "to the top of its cell, so the labels share one line, and every value is centered in a row as tall as the Amount " +
      "input, so the values, the input's text and the Sell all shares checkbox share one line too; the action is " +
      "centered. The row's height and paddings follow the Density mode. In code the row is a table row group holding " +
      "its Details row. Its columns keep their widths in any table; Action takes the rest, and a narrower container " +
      "scrolls.",
    use: "the user reviews or builds a sale fund by fund, in the fund list of an account.",
    dont:
      "the fund isn't in the account the user is selling from (show it read-only in its account's list), or the list " +
      "only reports holdings (use a plain table row).",
    related: [FIGURES, ROOM, FUND_LIST],
    // The Definition and In code words as approved in review.
    definition: {
      variantNotes: {
        Mode: {
          automated: "Every figure as read-only text: the system's sale.",
          active: "The Sell amount over an Amount input (or the amount as text, when the lots set it), Sell all shares, the method with an Edit link, and Cancel.",
          inactive: "The fund and its position, with a Sell button.",
        },
      },
      propertyNotes: {
        "Show sell amount input": "With Show read-only amount: one or the other, never both or neither.",
        "Show read-only amount": "The amount as text, when the lots set it.",
        "Show details row": "The Details row under the row, which explains it and opens its lot details.",
      },
      parts: [
        "The symbol is a Link (md), as in the Scenario card, so a fund looks the same everywhere.",
        "The estimated gains and the Impact are Figures, exposed: set each one's value and direction on it.",
      ],
      behavior: [
        "Figures are bold, in tabular figures, right-aligned and never truncated; a figure not yet known is a dash; per-fund tax in an IRA is N/A.",
        "A gain is colored by its sign (none for zero or a dash); the Impact toward or away from the target, with its signed percent and asset class (none without a target).",
        "The fund name truncates.",
      ],
      layout: [
        "Labels are pinned to the top of their cells and share one line; the values, the input's text and the Sell all shares checkbox share another; the action is centered.",
        "Height and paddings follow the Density mode; column widths don't.",
      ],
    },
    code: [
      "A table row group holding its Details row.",
      "Activating the symbol reports a fund press with the symbol; the application decides what opens.",
      "Columns keep their widths in any table; Action takes the rest, and a narrower container scrolls.",
    ],
    // As approved in review; marker 1's note is the designer's own wording.
    annotations: {
      status: "Ready",
      summary:
        "One fund in an account's fund list, as a table row. Automated shows the system's sale; active holds the controls to build one; inactive, a fund outside the sale.",
      example: "Active",
      markers: [
        { path: ["Main row", "Sell amount", "Content", "Amount input"], note: "So amounts read the way people say them, typing 25000 gives $25,000.00, never cents first." },
        { path: ["Main row", "Sell all shares", "Content", "Checkbox"], note: "When the user sells the whole position, Sell all shares does it in one step, with no share count to type." },
        { path: ["Main row", "Cost basis", "Content", "Edit"], note: "When the user wants to choose the lots, Edit opens them; until then the method shown is the system's pick." },
        { path: ["Main row", "Long term gains", "Content", "Value"], note: "So color is never the only cue, a gain or loss always carries its sign (+ or −) as well as its color." },
        { path: ["Main row", "Impact", "Content", "Value"], note: "So the user sees what the sale does to their mix, Impact names the direction with its percent and class." },
        { path: ["Main row", "Action", "Button"], note: "When the user changes their mind, Cancel takes the fund out of the sale and back to inactive." },
      ],
      settings: [
        { property: "Mode", note: "Automated: the system's sale, read-only. Active: the user builds one. Inactive: not in the sale." },
        { property: "Show sell amount input", note: "In an active row, the input or (Show read-only amount) the amount as text when lots set it: one, never both." },
        { property: "Show details row", note: "On when the row has a method sentence or lots to open; off for a fund with neither." },
      ],
      pair: {
        do: { example: "Active, before an amount", note: "Show a dash in every figure until the user enters an amount." },
        dont: { example: "Active, zeros before an amount", note: "Don't show $0.00 before an amount: it reads as no gain and no tax." },
      },
      accessibility: [
        "In code the row is a row group in a real table, and the fund name is its row header.",
        "The amount field is named for its fund (\"Sell amount, SBF02\"), so each row's field is told apart.",
      ],
      wording: ["A figure not yet known: \"—\". Per-fund tax in an IRA: \"N/A\".", "Labels in sentence case; the Eyebrow style sets the capitals."],
    },
  },
  "Data/Summary banner": {
    description:
      "The sale's totals in one band above the fund list: the sale total, the tax assumptions, the estimated gains and " +
      "tax, and the impact on the portfolio's mix.",
    details:
      "Account type (taxable / traditional IRA / Roth IRA) sets the columns: a taxable account shows the tax bracket, " +
      "what's realized this year and the short- and long-term gains; a traditional IRA the ordinary income rate, one " +
      "gain or loss with no tax impact, the ordinary income tax and the early withdrawal penalty; a Roth IRA its " +
      "tax-free status, with no Change link. Sale total, Sale share, Tax bracket, Income tax rate, YTD short term, YTD " +
      "long term, Est tax and Penalty are text properties; Show change, Show breakdown and Show why show the Change " +
      "link and the Breakdown and Why? Expandable details where the account type has them. The gains and the two impact lines " +
      "are Figures, exposed: a gain colored by its sign, an impact line toward or away from the target, always with " +
      "its sign and asset class. A figure not yet known is a dash; before an amount turn Show breakdown off. Labels " +
      "share one line, values start on one line under them, aligned at their tops, and the details share a line. It " +
      "fills the width it's given (at least the fund list's) and looks the same in both densities. Change and Target " +
      "allocation are Links (sm); Breakdown and Why? are Expandable details, which open their own pop-ups. In code a " +
      "group with a description list; it reports its links, and the application places what Breakdown and Why? open.",
    use: "a sale has an amount: once, above the fund list, from the moment an amount is entered.",
    dont: "before any amount is entered (show nothing: the page starts with the amount alone), or for the totals of one fund's lots (use Lot detail totals).",
    related: [COLOR, FIGURES],
    // The Definition and In code words as approved in review.
    definition: {
      variantNotes: {
        "Account type": {
          taxable: "The tax bracket, what's realized this year, and the short- and long-term gains.",
          "traditional IRA": "The ordinary income rate, one gain or loss with no tax impact, the ordinary income tax and the early withdrawal penalty.",
          "Roth IRA": "Its tax-free status, with no Change link.",
        },
      },
      propertyNotes: {
        "Show change": "The Change link, where the account type has it.",
        "Show breakdown": "The Breakdown detail; off before an amount.",
        "Show why": "The Why? detail, where the account type has it.",
      },
      parts: [
        "Change and Target allocation are Links (sm); Breakdown and Why? are Expandable details, which open their own pop-ups.",
        "The gains and the two impact lines are Figures, exposed.",
      ],
      behavior: [
        "A gain is colored by its sign; an impact line toward or away from the target, always with its sign and asset class.",
        "A figure not yet known is a dash.",
      ],
      layout: [
        "Labels share one line; values start on one line under them, aligned at their tops; the details share a line.",
        "It fills the width it's given (at least the fund list's) and looks the same in both densities.",
      ],
    },
    code: ["A group with a description list.", "It reports its links; the application places what Breakdown and Why? open."],
    // As approved in review.
    annotations: {
      status: "Ready",
      summary:
        "The sale's totals in one band above the fund list. Account type sets the columns: the tax bracket and the gains for a taxable account, the income rate and the penalty for an IRA.",
      example: "Taxable",
      markers: [
        { path: ["Sale total", "Value", "Text"], note: "So the user sees the sale's size first, the total leads, with its share of the portfolio under it." },
        { path: ["Tax rate", "Detail", "Link"], note: "When the bracket is wrong, Change lets the user set it and the estimates follow; a Roth IRA has no Change." },
        { path: ["Short term gains", "Value", "Figure"], note: "So color is never the only cue, each gain carries its sign; it shows a dash until there is an amount." },
        { path: ["Tax", "Detail", "Trigger"], note: "When the user asks how the tax was reached, Breakdown opens the lines behind it, ending with the rate." },
        { path: ["Impact", "Value", "Line 1"], note: "So the user sees what the sale does to their mix, each line says toward or away from the target, and its class." },
        { path: ["Impact", "Detail", "Link"], note: "When the user wants to see or change the target, Target allocation opens it." },
      ],
      settings: [
        { property: "Account type", note: "Sets the columns: taxable shows the bracket, YTD and two gains; an IRA its rate, one gain or loss, the penalty." },
        { property: "Show breakdown", note: "Off before an amount: with no figures there is nothing to break down." },
        { property: "Show change", note: "Off where the bracket can't be changed from this screen; a Roth IRA has no Change in any case." },
      ],
      pair: {
        do: { example: "Taxable", note: "Write every impact line with its sign, its percent and its asset class." },
        dont: { example: "Taxable, impact by color only", note: "Don't drop the sign and the class: color alone can't say toward or away from the target." },
      },
      accessibility: [
        "In code a group with a description list, so each label is read with its value.",
        "Breakdown and Why? are disclosure buttons; Escape closes them and returns focus to the trigger.",
      ],
      wording: ["Labels in sentence case (Est. net tax); the Eyebrow style sets the capitals.", "A figure not yet known is \"—\", never $0.00."],
    },
  },
  "Data/Expandable detail": {
    description: "A label with a chevron that opens a short detail below it, such as a figure's breakdown.",
    details:
      "Expanded (false / true) × State (default / hover / focus). Label is a component property. The trigger is the " +
      "label in Label with the chevron, 4 apart, in text/muted-on-tint, on a 16-tall line, so it adds no height to the " +
      "line it sits in; under the pointer it turns text/primary; its focus ring sits inside it (a tightly packed line). " +
      "Open, the chevron turns over and a Popover shows 8 below the line, left edges aligned, outside its box, so it never " +
      "moves the layout. In Figma the detail is the Popover's slot: edit it on the instance (an instance whose detail is " +
      "edited keeps its own; the Popover's surface still follows the library). The same in both densities. In code a " +
      "disclosure button; Escape or a click outside closes the detail, and focus returns to the trigger after Escape. " +
      "In code the panel stays on the screen: above the line when there's no room below, and to the trigger's left " +
      "(right edges aligned) when there's no room on the right, as for a trigger at a card's right edge.",
    use: "a figure or a line needs a short explanation the user asks for, such as the Summary banner's Breakdown and Why?.",
    dont:
      "the detail must always be seen (show it on the page), it is long or needs a decision (use a dialog), or it opens " +
      "rows below (use a Details row).",
    related: [COLOR],
    definition: {
      variantNotes: {
        Expanded: { true: "The chevron turns over and a Popover shows 8 below the line, left edges aligned, outside its box, so it never moves the layout." },
        State: { hover: "Under the pointer it turns text/primary.", focus: "Its focus ring sits inside it (a tightly packed line)." },
      },
      parts: [
        "The trigger is the label in Label with the chevron, 4 apart, in text/muted-on-tint, on a 16-tall line, so it adds no height to the line it sits in.",
        "In Figma the detail is the Popover's slot: edit it on the instance (an instance whose detail is edited keeps its own; the Popover's surface still follows the library).",
      ],
      layout: ["The same in both densities."],
    },
    code: [
      "A disclosure button; Escape or a click outside closes the detail, and focus returns to the trigger after Escape.",
      "The panel stays on the screen: above the line when there's no room below, and to the trigger's left (right edges aligned) when there's no room on the right, as for a trigger at a card's right edge.",
    ],
  },
  "Data/Disclosure": {
    description: "A titled part of a page that opens and closes in place.",
    details:
      "Expanded (false / true) × State (default / hover / focus). Title and Summary are component properties; Show summary " +
      "shows the line that says what is inside. Content is a slot, shown when open: it reaches the edges, so a paragraph " +
      "brings its own space around it. The whole row opens and closes it, and the page moves to make room. In code a " +
      "heading with a button inside. The same in both densities.",
    use: "a page has a part most people can skip, and its title and summary are enough to decide.",
    dont:
      "it belongs to a table row (use the Details row), it is a short note beside a control (use an Expandable detail), " +
      "or people need it before they go on (show it).",
    related: [WORDS, ROOM],
    definition: {
      variantNotes: {
        Expanded: { true: "The chevron turns over and the content shows, after a line." },
        State: { focus: "The focus ring sits inside the row." },
      },
      propertyNotes: {
        "Show summary": "Shows the line that says what is inside.",
        Content: "A slot, shown when open. It reaches the edges, so a paragraph brings its own space around it.",
      },
      behavior: ["The whole row opens and closes it, and the page moves to make room."],
      layout: ["The row is at least 48 tall. The title and the summary wrap.", "The same in both densities."],
    },
    code: [
      "A heading with a button inside, read as its title, its summary, and whether it is open.",
      "The content stays in the page, hidden while it is closed, and keeps what was typed or chosen in it.",
    ],
  },
  "Data/Allocation stacked bar": {
    description: "A portfolio's mix of stocks, bonds and reserves as one bar: the current mix, the target or the mix after a sale.",
    details:
      "Kind (current / target / after) × Size (md / sm). Show label, Show legend, Show stocks, Show bonds and Show " +
      "reserves are booleans. Three segments in their chart colors, the target lighter; the row label's words come " +
      "from Kind (Current, Target, After sale). md is 24 tall and writes each segment's whole percent on it (on a " +
      "segment of 8% or more); sm is 12 tall with no percentages, for a summary that writes the figures beside it. " +
      "Segments are 2px apart, showing the surface behind; neighbouring segments can be below 3:1 by design, since the " +
      "figures carry the meaning: the percentages, the row label, and beside a small bar its figures. Whole percents " +
      "are each rounded on their own, so they can sum to 101. In Figma each kind is one fixed picture from the sample's " +
      "mixes: an instance sets which labels and segments show, not widths. In code the widths come from the mix it is " +
      "given, and the bar is one image named by its row label and percentages. The same in both densities.",
    use: "a screen compares mixes, such as a scenario's current, target and after-sale bars, or a summary's before and after.",
    dont:
      "the exact figures matter more than the shape (write them in a table), or the mix has other classes than " +
      "stocks, bonds and reserves.",
    related: [COLOR, FIGURES],
    definition: {
      variantNotes: {
        Size: {
          md: "24 tall and writes each segment's whole percent on it (on a segment of 8% or more).",
          sm: "12 tall with no percentages, for a summary that writes the figures beside it.",
        },
      },
      variantFoot: "In Figma each kind is one fixed picture from the sample's mixes: an instance sets which labels and segments show, not widths.",
      propertyNotes: { "Show label": "The row label's words come from Kind (Current, Target, After sale)." },
      parts: ["Three segments in their chart colors, the target lighter."],
      behavior: [
        "Neighbouring segments can be below 3:1 by design, since the figures carry the meaning: the percentages, the row label, and beside a small bar its figures.",
        "Whole percents are each rounded on their own, so they can sum to 101.",
      ],
      layout: ["Segments are 2px apart, showing the surface behind.", "The same in both densities."],
    },
    code: ["The widths come from the mix it is given, and the bar is one image named by its row label and percentages."],
  },
  "Data/Scenario card": {
    description: "One scenario of a sale as a card: its funds, its tax, its impact on the asset mix, and its actions.",
    details:
      "Mode (automated / manual). Name, Account name and Account number are text properties; Funds is a slot of fund " +
      "rows. The heading holds the name over the account (its name, then its masked number: cards side by side can " +
      "belong to different accounts; with too little room only the name truncates, the number staying whole), " +
      "and beside them, centered on the two lines, a Badge (automated: System recommendation and its priority, " +
      "Tax-first or Balance-first, info; manual: Custom, neutral; no icon) and a Kebab menu with Duplicate and Delete. " +
      "Then the funds sold, a row each: the symbol (a Link, as the Fund row's: activating it reports a fund press with " +
      "the symbol) over the fund name (which truncates), the amount and the estimated tax " +
      "in bold, the cost basis method, the short- and long-term gain or loss in whole dollars, colored by sign; the tax " +
      "summary, the net taxable gain and the estimated total tax bold, each after a rule, the gains and losses colored " +
      "by sign, state tax muted, and last Breakdown (an Expandable detail, as on the Summary banner) under the total, " +
      "whose lines end with the effective rate, for reference; the asset mix impact: the current mix, the target and the mix after the sale as Allocation " +
      "stacked bars under their legend, then a table of the same shares to one decimal and the gap to the target, colored " +
      "away from it unless it is zero, each class's heading after its legend dot; the narrative in a neutral Notice; and " +
      "Edit scenario (secondary) and Review order (primary). Figures are right-aligned, in tabular figures, never " +
      "truncated, and always carry their sign, so color is never the only sign. It is read-only: the kebab menu, the " +
      "symbols and the buttons report what was chosen, and Breakdown opens what the application places in it. 448 wide in Figma; in code " +
      "it fills the width it's given, its tables, words and bars with it, so three sit side by side; 448 is also its " +
      "minimum (given less, it keeps 448 and its container scrolls). Its rows' heights follow the Density mode. In Figma the figures are " +
      "text layers: edit them on the instance, and place the scenario's rows in the Funds slot. In code an article named " +
      "by its heading.",
    use: "a screen compares sale scenarios side by side, or shows one scenario's full detail before its order is reviewed.",
    dont:
      "the sale is being built or edited (use the Fund rows and the Summary banner), or only the totals are needed (use " +
      "a Summary banner).",
    related: [FIGURES, WORDS, ROOM],
    definition: {
      variantNotes: {
        Mode: {
          automated: "The badge reads System recommendation and its priority (Tax-first or Balance-first), in the info tone.",
          manual: "The badge reads Custom, in the neutral tone.",
        },
      },
      propertyNotes: { Funds: "A slot of fund rows." },
      parts: [
        "The heading holds the name over the account (its name, then its masked number: cards side by side can belong to different accounts; with too little room only the name truncates, the number staying whole).",
        "Beside them, centered on the two lines, a Badge (no icon) and a Kebab menu with Duplicate and Delete.",
        "The funds sold, a row each: the symbol (a Link, as the Fund row's: activating it reports a fund press with the symbol) over the fund name (which truncates), the amount and the estimated tax in bold, the cost basis method, the short- and long-term gain or loss in whole dollars, colored by sign.",
        "The tax summary, the net taxable gain and the estimated total tax bold, each after a rule, the gains and losses colored by sign, state tax muted, and last Breakdown (an Expandable detail, as on the Summary banner) under the total, whose lines end with the effective rate, for reference.",
        "The asset mix impact: the current mix, the target and the mix after the sale as Allocation stacked bars under their legend, then a table of the same shares to one decimal and the gap to the target, colored away from it unless it is zero, each class's heading after its legend dot.",
        "The narrative in a neutral Notice.",
        "Edit scenario (secondary) and Review order (primary).",
        "In Figma the figures are text layers: edit them on the instance, and place the scenario's rows in the Funds slot.",
      ],
      behavior: [
        "Figures are right-aligned, in tabular figures, never truncated, and always carry their sign, so color is never the only sign.",
        "It is read-only: the kebab menu, the symbols and the buttons report what was chosen, and Breakdown opens what the application places in it.",
      ],
      layout: ["448 wide in Figma.", "Its rows' heights follow the Density mode."],
    },
    code: [
      "It fills the width it's given, its tables, words and bars with it, so three sit side by side; 448 is also its minimum (given less, it keeps 448 and its container scrolls).",
      "An article named by its heading.",
    ],
    // As approved in review.
    annotations: {
      status: "Ready",
      summary:
        "One scenario of a sale as a card: its funds, its tax, its impact on the asset mix, and its actions. Cards sit side by side, so scenarios can be compared.",
      example: "System recommendation",
      markers: [
        { path: ["Header", "Name and account", "Name"], note: "So cards side by side are told apart, each leads with its name; when room runs out, only the name shortens." },
        { path: ["Header", "Name and account", "Account", "Account number"], note: "Because cards can belong to different accounts, the masked number always shows in full." },
        { path: ["Header", "Badge"], note: "So the user knows how a scenario was made, the badge says System recommendation with its priority, or Custom." },
        { path: ["Header", "Kebab menu"], note: "When the user wants another version or none, Duplicate and Delete wait in the menu, out of the way." },
      ],
      sideMarkers: [
        { path: ["Tax summary", "Breakdown", "Trigger"], note: "When the user asks how the tax was reached, Breakdown opens the lines behind it, ending with the effective rate." },
        { path: ["Asset mix", "Bars"], note: "To show the sale's effect at a glance, the current, target and after-sale mixes stack as bars, the target lighter." },
        { path: ["Asset mix", "Table", "Columns"], note: "Because the table repeats the bars in figures, each heading carries its legend dot; the words keep the text color." },
        { path: ["Asset mix", "Table", "Gap to target"], note: "The gap to target is what's left to rebalance, so it carries its sign and is colored only when it isn't zero." },
        { path: ["Narrative", "Notice"], note: "Figures alone don't say why this scenario: a neutral Notice gives the reasoning in plain words, with no title." },
        { path: ["Actions"], note: "When the user is ready, Review order (primary) moves on; Edit scenario (secondary) changes the scenario first." },
      ],
      settings: [
        { property: "Mode", note: "Automated: the system's recommendation, badged with its priority. Manual: one the user made, badged Custom." },
        { property: "Funds", note: "One row per fund the scenario sells; edit the rows' figures on the instance." },
        { property: "Account name", note: "The account's name, which shortens; Account number stays whole beside it." },
      ],
      pair: {
        do: { example: "System recommendation", note: "Name the scenario by what sets it apart; the account has its own line." },
        dont: { example: "Account in the name", note: "Don't repeat the account in the name: the name is what shortens, and the account is already shown." },
      },
      accessibility: [
        "In code an article named by its heading, so a screen reader can move from card to card.",
        "Gains, losses and gaps carry their sign as well as their color.",
      ],
      wording: ["Badge: System recommendation · Tax-first or Balance-first, or Custom.", "Actions start with a verb: Edit scenario, Review order."],
    },
  },
  "Data/Processing timeline": {
    description: "What happens to an order after it's placed: four steps side by side, the ones done marked with a check.",
    details:
      "Progress (1 to 4) is how many steps are done. Each step is a 24px mark over its title (Body-strong) and a line " +
      "(Label, muted): a done step's mark is the success fill with a white check, a step not done yet a ring with its " +
      "number, so fill and shape tell them apart, not color alone; every title stays the normal text color. A thin line " +
      "joins the marks. No properties: the four steps are the same for every order (submitted, executed at the day's " +
      "price, settled, lot records updated); in Figma their words are text layers, edited in place on an instance. It " +
      "fills the width it's given, the steps sharing it, the same in both densities; in code, narrower than four " +
      "readable columns (480), the steps stack, one per line. In code an ordered list: each step's state is words a " +
      "screen reader reads, and the first step not done is marked as the current one.",
    use: "an order has been placed and the screen tells the user what happens next, and which steps are done.",
    dont:
      "the steps are choices the user makes (use the screens' own navigation), or only the order's status is needed (use " +
      "a Badge: Processing on the order's screens, Executed in the transaction history).",
    related: [COLOR],
    definition: {
      variantFoot: "Progress (1 to 4) is how many steps are done.",
      parts: [
        "Each step is a 24px mark over its title (Body-strong) and a line (Label, muted).",
        "A thin line joins the marks.",
        "The four steps are the same for every order (submitted, executed at the day's price, settled, lot records updated); in Figma their words are text layers, edited in place on an instance.",
      ],
      behavior: ["A done step's mark is the success fill with a white check, a step not done yet a ring with its number, so fill and shape tell them apart, not color alone; every title stays the normal text color."],
      layout: ["It fills the width it's given, the steps sharing it, the same in both densities."],
    },
    code: [
      "Narrower than four readable columns (480), the steps stack, one per line.",
      "An ordered list: each step's state is words a screen reader reads, and the first step not done is marked as the current one.",
    ],
  },
  "Data/Summary card": {
    description: "A card with a header band over its content, for the summaries of an order's screens.",
    details:
      "Tone (neutral / success) sets the band: neutral is surface/subtle over a border/subtle rule; success is the " +
      "success notice's surface and edge, for good news. Title is the band's heading (Body-strong, truncating); Show " +
      "detail shows Detail at its right (Body, such as an account, never shortened); Show message shows Message under " +
      "the title (Body, wrapping), with the success sign in the success tone, so the green is never the only sign. Content " +
      "is a slot, space/16 inside: the body is the screen's content, not the card's, so each use places its own (figures, " +
      "a table, a Processing timeline) and two cards' bodies differ as their screens do. surface/raised, " +
      "radius/md and a border/default edge, no shadow. It fills the width it's given (in Figma 560, resized on an " +
      "instance). The band is 48 tall (40 in Compact) and grows with a message. In code an article named by its heading, " +
      "at the heading level it's given.",
    use: "a screen shows a summary in parts, each under its own heading: an order's summary, its tax, what happens next.",
    dont:
      "the summary is one band of totals above a list (use a Summary banner), or it's a message about the page (use a " +
      "Notice), or it compares sale scenarios (use a Scenario card).",
    related: [COLOR, ROOM],
    definition: {
      variantNotes: {
        Tone: {
          neutral: "The band: surface/subtle over a border/subtle rule.",
          success: "The band: the success notice's surface and edge, for good news.",
        },
      },
      propertyNotes: {
        Title: "The band's heading (Body-strong, truncating).",
        "Show detail": "Shows Detail at its right (Body, such as an account, never shortened).",
        "Show message": "Shows Message under the title (Body, wrapping), with the success sign in the success tone, so the green is never the only sign.",
        Content: "space/16 inside: the body is the screen's content, not the card's, so each use places its own (figures, a table, a Processing timeline) and two cards' bodies differ as their screens do.",
      },
      parts: ["surface/raised, radius/md and a border/default edge, no shadow."],
      layout: ["It fills the width it's given (in Figma 560, resized on an instance).", "The band is 48 tall (40 in Compact) and grows with a message."],
    },
    code: ["An article named by its heading, at the heading level it's given."],
  },
  "Data/Order fund row": {
    description: "One row of an order's fund table: the column headings, one fund sold, or the total.",
    details:
      "Kind header shows the headings (Fund, Method, Amount, Gain/loss, Est. tax; Label-strong on surface/subtle between " +
      "two border/default rules). Kind row shows one fund: its symbol, a Link, over its name (Caption, muted, truncating); " +
      "the method (muted); the amount (bold); the gain or loss, with its sign and term (+$1,322.31 ST), colored by sign " +
      "(in Figma an exposed Figure); and the estimated tax; under a border/subtle rule. Kind total shows Total and the " +
      "amount sold on surface/muted. Show est tax shows the last column. Fund fills the rest; Method 120, Amount 128, " +
      "Gain/loss 168 and Est. tax 112 wide. Figures are right-aligned with tabular digits and never shortened. The rows' " +
      "heights follow the Density mode (header 36, row 48, total 40; Compact 32, 40, 36). In code a table row.",
    use: "a screen lists the funds of an order: Review order (with a total row), Order submitted (no est. tax), each transaction history entry.",
    dont:
      "the user is choosing the funds and amounts to sell (use the Fund rows), or a scenario's funds sit in its card (the " +
      "Scenario card has its own).",
    related: [FIGURES, ORDER_TABLE],
    definition: {
      variantNotes: {
        Kind: {
          header: "Shows the headings (Fund, Method, Amount, Gain/loss, Est. tax; Label-strong on surface/subtle between two border/default rules).",
          row: "Shows one fund: its symbol, a Link, over its name (Caption, muted, truncating); the method (muted); the amount (bold); the gain or loss, with its sign and term (+$1,322.31 ST), colored by sign (in Figma an exposed Figure); and the estimated tax; under a border/subtle rule.",
          total: "Shows Total and the amount sold on surface/muted.",
        },
      },
      propertyNotes: { "Show est tax": "Shows the last column." },
      behavior: ["Figures are right-aligned with tabular digits and never shortened."],
      layout: [
        "Fund fills the rest; Method 120, Amount 128, Gain/loss 168 and Est. tax 112 wide.",
        "The rows' heights follow the Density mode (header 36, row 48, total 40; Compact 32, 40, 36).",
      ],
    },
    code: ["A table row."],
  },
  "Data/Order entry": {
    description: "One order in the transaction history: its date, order number and status, its funds, its totals and settlement.",
    details:
      "The date (Body-strong) over its order number (Label, muted), the status at the right (a Badge: Executed, success, " +
      "with the check). Funds is a slot of Order fund rows: the header, then one row per fund. Under them a border/default " +
      "rule and the totals line, row/totals-height tall: Total sold and Net taxable gain, then at the right Est. net tax " +
      "and the effective rate (labels muted, figures bold and tabular). Last, where the proceeds settle (Label, muted). " +
      "No surface of its own: it sits in a Summary card, entries one under another. It fills the width it's given (in " +
      "Figma 800, resized on an instance); in code, in a narrow container the totals wrap and the funds scroll sideways. " +
      "In code an article named by its date and order number, the date a heading at the level it's given.",
    use: "a screen lists the orders placed, each with its funds and totals: the transaction history.",
    dont:
      "only the status of one order is needed (use a Badge), or the order is still being reviewed (use Order fund rows " +
      "in a Summary card).",
    related: [FIGURES, ORDER_TABLE],
    definition: {
      propertyNotes: { Funds: "A slot of Order fund rows: the header, then one row per fund." },
      parts: [
        "The date (Body-strong) over its order number (Label, muted), the status at the right (a Badge: Executed, success, with the check).",
        "Under them a border/default rule and the totals line, row/totals-height tall: Total sold and Net taxable gain, then at the right Est. net tax and the effective rate (labels muted, figures bold and tabular).",
        "Last, where the proceeds settle (Label, muted).",
      ],
      layout: ["No surface of its own: it sits in a Summary card, entries one under another.", "It fills the width it's given (in Figma 800, resized on an instance)."],
    },
    code: [
      "In a narrow container the totals wrap and the funds scroll sideways.",
      "An article named by its date and order number, the date a heading at the level it's given.",
    ],
  },
  "Data/Account group": {
    description: "One account in a list of accounts: a band to select it and open its funds, over the funds.",
    details:
      "Selected (false / true) × Expanded (false / true) × Read only (false / true) × State (default / hover / focus). " +
      "Account name, Account number, Allocation and Balance are text properties; Show badge (off) and Show chevron (on) are " +
      "booleans; Funds is a slot. The band, row/height tall with row/details-padding-x at its sides, on surface/subtle: a " +
      "Radio, the name (Body-strong), the masked number (Label, muted, never shortened), an optional Badge (exposed: such as " +
      "the traditional IRA's remaining RMD), then at the right the mix (Label, muted), the balance (Body-strong-numeric) and " +
      "the chevron (a 24px round area, the 16px chevron turned over when open). Selecting an account (the radio, or a click " +
      "anywhere on its band but the chevron) also opens it, and the account selected before closes: one active account at " +
      "a time, since each account type is taxed differently. The chevron only opens and closes. Hover tints the radio's " +
      "circle; the chevron's area takes surface/pressed under the pointer. Read only (the lot page): the same look, the " +
      "radio drawn but not a control, the chevron still working. Funds, shown only when open, holds a Fund table header " +
      "and the account's Fund rows. A 1px border/subtle edge, square corners; a screen stacks one group per account. In " +
      "code the accounts are one radio group the parent names (Tab to the selected account, the arrow keys move and " +
      "select; the parent marks it read-only on the lot page); narrower than 640 the badge and the mix move to a second " +
      "line and the funds scroll sideways.",
    use: "a screen lists the user's accounts to choose the one to act on (Show chevron off), or shows them read-only with previews of each one's funds (Show chevron on).",
    dont:
      "only one account is shown (show its name and number in a heading or a Summary card), or the choice isn't of an " +
      "account (use Radios).",
    related: [WORDS, ROOM],
    definition: {
      variantNotes: {
        "Read only": { true: "For the lot page: the same look, the radio drawn but not a control, the chevron still working." },
        State: { hover: "Tints the radio's circle; the chevron's area takes surface/pressed under the pointer." },
      },
      propertyNotes: {
        "Show badge": "Off by default.",
        "Show chevron": "On by default.",
        Funds: "Shown only when open, holds a Fund table header and the account's Fund rows.",
      },
      parts: ["The band, row/height tall with row/details-padding-x at its sides, on surface/subtle: a Radio, the name (Body-strong), the masked number (Label, muted, never shortened), an optional Badge (exposed: such as the traditional IRA's remaining RMD), then at the right the mix (Label, muted), the balance (Body-strong-numeric) and the chevron (a 24px round area, the 16px chevron turned over when open)."],
      behavior: [
        "Selecting an account (the radio, or a click anywhere on its band but the chevron) also opens it, and the account selected before closes: one active account at a time, since each account type is taxed differently.",
        "The chevron only opens and closes.",
      ],
      layout: ["A 1px border/subtle edge, square corners; a screen stacks one group per account."],
    },
    code: [
      "The accounts are one radio group the parent names (Tab to the selected account, the arrow keys move and select; the parent marks it read-only on the lot page).",
      "Narrower than 640 the badge and the mix move to a second line and the funds scroll sideways.",
    ],
    // As approved in review.
    annotations: {
      status: "Ready",
      summary:
        "One account in a list of accounts: a band to select it and open its funds, over the funds. One account is active at a time, since each account type is taxed differently.",
      example: "Traditional IRA, selected",
      markers: [
        { path: ["Band", "Identity", "Radio"], note: "Because each account is taxed differently, selecting one opens it and closes the account selected before." },
        { path: ["Band", "Identity", "Account", "Number"], note: "So two accounts with the same name are told apart, the masked number always shows in full." },
        { path: ["Band", "Identity", "Badge"], note: "When an account needs attention, such as an IRA's remaining RMD, the badge says so in words." },
        { path: ["Band", "Summary", "Allocation"], note: "So the user can compare accounts before opening one, the band shows each account's mix." },
        { path: ["Band", "Summary", "End", "Balance"], note: "So the user sees what there is to sell, the balance sits at the band's right, in tabular figures." },
      ],
      settings: [
        { property: "Selected", note: "The radio's value; selecting also opens the account and closes the one selected before." },
        { property: "Read only", note: "The lot page: the same look, the radio drawn but not a control; the chevron still works." },
        { property: "Show chevron", note: "Off on the sale pages, so only the selected account's funds show; on where accounts are previewed." },
      ],
      pair: {
        do: { example: "Traditional IRA, selected", note: "Use the badge for something the user must know or act on, such as a remaining RMD." },
        dont: { example: "Taxable, badge repeats the type", note: "Don't badge what the band already says, such as the account's type." },
      },
      accessibility: [
        "In code the accounts are one radio group: Tab reaches the selected one, and the arrow keys move and select.",
        "The chevron is its own button, named for the account; it only opens and closes.",
      ],
      wording: ["The number is masked to its last four digits after an ellipsis: ...4782.", "The mix reads Stocks / Bonds / Reserves, in whole percents."],
    },
  },
  "Feedback/Notice": {
    description: "A message about the page or the task, with an icon by tone and an optional action.",
    details:
      "Tone (warning / neutral / success). Title and Body are text properties; Show title and Show action are booleans. " +
      "Warning is for a condition the user should act on or know before going on, such as no target allocation: the " +
      "warning surface, a bar at its start and the warning icon. Neutral is for advice that shouldn't alarm, such as how " +
      "estimates are made: the neutral surface, a border and the information icon. Success confirms that something " +
      "worked, such as an order placed: the success surface, a success border and a check in a ring. The icon is never the only sign: the " +
      "title or the text says what it is about. The action is a link Button. It fills the width it's given and its " +
      "text wraps; the icon and the action sit on the first line of text. It looks the same in both " +
      "densities. If it appears while the user works, place it in a polite live region. In code its action is a slot.",
    use:
      "the page or the task has a condition the user should know about, such as a recommendation made without a target " +
      "allocation, advice that applies to everything on the page, or a confirmation that the task worked.",
    dont:
      "the message is about one row or one lot (use the row's own notice or a badge), or it is an input's error (use the " +
      "field's error).",
    related: [COLOR],
    definition: {
      variantNotes: {
        Tone: {
          warning: "For a condition the user should act on or know before going on, such as no target allocation: the warning surface, a bar at its start and the warning icon.",
          neutral: "For advice that shouldn't alarm, such as how estimates are made: the neutral surface, a border and the information icon.",
          success: "Confirms that something worked, such as an order placed: the success surface, a success border and a check in a ring.",
        },
      },
      parts: ["The action is a link Button."],
      behavior: ["The icon is never the only sign: the title or the text says what it is about."],
      layout: ["It fills the width it's given and its text wraps; the icon and the action sit on the first line of text.", "It looks the same in both densities."],
    },
    code: ["If it appears while the user works, place it in a polite live region.", "Its action is a slot."],
  },
  "Feedback/Coach mark": {
    description: "A beacon beside a control that opens a short tip about it.",
    details:
      "Expanded (false / true) × State (default / hover / focus). The beacon is a 12px dot in the beacon color in a 24px " +
      "target; under the pointer the target tints. Open, the tip shows below the beacon, right edges aligned, outside " +
      "its box, so an open coach mark never moves the layout: a Popover with its accent bar, the tip's words, then Got " +
      "it. In Figma the words are a text layer in the tip's slot: edit them on the instance (an instance whose tip is " +
      "edited keeps its own words and button; the Popover's surface still follows the library). It looks the same in " +
      "both densities. In code the beacon is a button with two inputs that hold words: tip, the words the open tip " +
      "shows, and label, the beacon's name for screen readers (such as \"Tip: automated and manual modes\"), which " +
      "isn't shown on screen. Got it, Escape or a click outside closes the tip, and focus returns to the beacon after " +
      "Got it or Escape. Pop-ups open one at a time: opening a tip, a menu or an expandable detail, by mouse or " +
      "keyboard, closes any other.",
    use: "a control needs a word of explanation the first time someone meets it, such as the automated and manual modes.",
    dont:
      "the words are needed to use the control (write them on the page), the message is about the page or the task (use " +
      "a Notice), or it explains a figure (use the figure's own details).",
    related: [APP_SHELL],
    definition: {
      variantNotes: {
        Expanded: { true: "The tip shows below the beacon, right edges aligned, outside its box, so an open coach mark never moves the layout: a Popover with its accent bar, the tip's words, then Got it." },
        State: { hover: "Under the pointer the target tints." },
      },
      parts: [
        "The beacon is a 12px dot in the beacon color in a 24px target.",
        "In Figma the words are a text layer in the tip's slot: edit them on the instance (an instance whose tip is edited keeps its own words and button; the Popover's surface still follows the library).",
      ],
      behavior: [
        "Got it, Escape or a click outside closes the tip, and focus returns to the beacon after Got it or Escape.",
        "Pop-ups open one at a time: opening a tip, a menu or an expandable detail, by mouse or keyboard, closes any other.",
      ],
      layout: ["It looks the same in both densities."],
    },
    code: ["The beacon is a button with two inputs that hold words: tip, the words the open tip shows, and label, the beacon's name for screen readers (such as \"Tip: automated and manual modes\"), which isn't shown on screen."],
  },
  "Overlay/Popover": {
    description: "The surface that pops up from a control, with an edge and the popover shadow.",
    details:
      "A single component. Show accent (off by default) draws a bar in the beacon color across its top, as the coach " +
      "mark's tip does. Content is a slot: each use places its own. 320 wide (a Kebab menu's 160), as tall as its " +
      "content, space/16 inside and space/12 between items. It looks the same in both densities. In code its opener " +
      "makes it a native pop-up: it closes on Escape or a click outside, and sits below its control; one is open at a time.",
    use: "a control opens something short beside it: a coach mark's tip, an expandable detail, a kebab menu.",
    dont: "the content needs the user's full attention or a decision (use a dialog), or it should stay on the page.",
    related: [WORDS],
    definition: {
      propertyNotes: {
        "Show accent": "Off by default: draws a bar in the beacon color across its top, as the coach mark's tip does.",
        Content: "Each use places its own.",
      },
      layout: ["320 wide (a Kebab menu's 160), as tall as its content, space/16 inside and space/12 between items.", "It looks the same in both densities."],
    },
    code: ["Its opener makes it a native pop-up: it closes on Escape or a click outside, and sits below its control; one is open at a time."],
  },
  "Overlay/Dialog": {
    description: "A panel over the page that asks for the user's attention or a decision before they go on.",
    details:
      "Placement (center / bottom) × Size (sm 520 / md 560 / lg 800) × Tone (default / warning). Placement (center / " +
      "bottom): bottom is for a narrow screen, the full width of its bottom edge, with lg Buttons one above the other and " +
      "a 48 close button; a tap outside closes it too, except in the warning tone. Size is a centered dialog's width: " +
      "bottom looks the same at every Size. Title is a component property; it wraps, never " +
      "shortened. Show close shows the close button (an ×, the 24px round area under the pointer and on focus); Show " +
      "secondary button shows the second Button; Show third button (off by default) shows a third, between them, for a " +
      "question with three answers. Content is a slot: each use places its own. The main action comes first, then " +
      "the secondary one, centered all sm Buttons on the left; their words are set on the dialog. Warning adds the " +
      "warning sign before the title and a stripe down the left edge; its main button stays primary and names the " +
      "action. Centered: space/24 inside, space/16 under the title and space/24 above the buttons, no lines, its Buttons " +
      "following the Density mode. At the bottom: space/16 inside, a line above the buttons, the same in both densities. " +
      "No edge, no shadow. Figma draws the panel only; in code it opens modally over the scrim, " +
      "Escape, the close button and the secondary button close it, and focus moves in (the first field, else the main " +
      "button; Cancel in the warning tone) and goes back to where it was.",
    use:
      "the user must decide or enter something before going on: a setting changed in a few fields, a confirmation; on a " +
      "narrow screen, with Placement bottom, a choice that returns to the same place.",
    dont:
      "the content is short and belongs beside its control (use a Popover), or it informs without asking anything (use " +
      "a Notice), or the action can be undone easily (just do it), or on a narrow screen the content is a step of its " +
      "own (give it a screen).",
    related: [COLOR, WORDS],
    definition: {
      variantNotes: {
        Placement: {
          center: "Over the middle of the page.",
          bottom: "For a narrow screen: the full width of its bottom edge, with lg Buttons one above the other and a 48 close button. It looks the same at every Size.",
        },
        Size: { sm: "520 wide, centered.", md: "560 wide, centered.", lg: "800 wide, centered." },
        Tone: { warning: "Adds the warning sign before the title and a stripe down the left edge; its main button stays primary and names the action." },
      },
      propertyNotes: {
        Title: "It wraps, never shortened.",
        "Show close": "Shows the close button (an ×, the 24px round area under the pointer and on focus; 48px at the bottom).",
        "Show secondary button": "Shows the second Button. At the bottom, a warning always shows it.",
        "Show third button": "Off by default: shows a third Button (secondary) between the main one and the second, for a question with three answers.",
        Content: "Each use places its own.",
      },
      parts: [
        "The main action comes first, then a third if shown, then the secondary one: sm Buttons on the left when centered, lg Buttons one above the other at the bottom. Their words are set on the dialog.",
        "Figma draws the panel only.",
      ],
      layout: [
        "Centered: space/24 inside, space/16 under the title and space/24 above the buttons, no lines. Its Buttons follow the Density mode.",
        "At the bottom: space/16 inside, a line above the buttons, and as tall as its content, up to the screen's height less space/40. The same in both densities.",
        "No edge, no shadow.",
      ],
    },
    code: [
      "It opens modally over the scrim, Escape, the close button and the secondary button close it, and focus moves in (the first field, else the main button; Cancel in the warning tone) and goes back to where it was.",
      "At the bottom, a tap on the scrim closes it too, except in the warning tone. Focus starts on the option already chosen, and the page behind doesn't scroll. It slides up, unless the user asked for less motion.",
      "The autofocus attribute on the dialog starts focus on its title: for content with nothing to fill in, so it is read before it is acted on.",
      "Only the content scrolls; on a screen under 560 tall, the whole panel does, and focus starts on the title when there is no field, so the panel opens at its start.",
      "At the bottom it keeps clear of a phone's home bar and notch, on a page that fills the screen (viewport-fit=cover).",
      "Give a button placed in the actions slot the size of the others: sm when centered, lg at the bottom.",
    ],
  },
  "Navigation/Page title": {
    description: "A screen's title row: the title and, where the screen has a mode, the mode toggle with its tip's beacon.",
    details:
      "A single component. Title is the page's one heading, in Display; it wraps, never shortened. Show mode toggle shows " +
      "the toggle (a Segmented control, md: Automated and Manual) and its Coach mark's beacon at the right; Show coach " +
      "mark the beacon alone. It hugs its content: the space above and below is the page's. The same in both densities. In " +
      "code the title is an h1; narrow, the toggle moves under the title.",
    use: "every screen's title, with the toggle on the screens where the user chooses how the sale is made.",
    dont: "a section's heading inside a page (use a heading in the content), or a dialog's title (the Dialog has its own).",
    related: [APP_SHELL],
    definition: {
      propertyNotes: {
        Title: "The page's one heading, in Display; it wraps, never shortened.",
        "Show mode toggle": "Shows the toggle (a Segmented control, md: Automated and Manual) and its Coach mark's beacon at the right.",
        "Show coach mark": "The beacon alone.",
      },
      layout: ["It hugs its content: the space above and below is the page's.", "The same in both densities."],
    },
    code: ["The title is an h1; narrow, the toggle moves under the title."],
  },
  "Navigation/Header link": {
    description: "One of the header's global features: a thin-line icon over its label, going to a page.",
    details:
      "Icon (search / help / messages / documents / profile / sign-out) × State (default / hover / focus). Label is a " +
      "component property. The icon is 24px on its own grid, text/primary, over the label in Body. Under the pointer the " +
      "label is underlined, as every navigation item marks the pointer; focus rings it outside. No badge. The same in both " +
      "densities. In code a link named by its label; narrow, the label hides on screen and stays its name.",
    use: "the App header's global features, each going to its page.",
    dont: "an action on the page (use a Button), or a link in text (use a Link).",
    related: [APP_SHELL],
    definition: {
      parts: ["The icon is 24px on its own grid, text/primary, over the label in Body.", "No badge."],
      behavior: ["Under the pointer the label is underlined, as every navigation item marks the pointer; focus rings it outside."],
      layout: ["The same in both densities."],
    },
    code: ["A link named by its label; narrow, the label hides on screen and stays its name."],
  },
  "Navigation/Top item": {
    description: "One item of the header's top row: a link, or a button that opens a menu of links.",
    details:
      "Current (false / true) × Expanded (false / true) × State (default / hover / focus). Label and Show chevron are " +
      "component properties. Body words, 16 on each side; with Show chevron, a chevron after them opens a menu. Current: " +
      "bold words and a 2px ink line under them. Under the pointer, and while its menu is open, the 2px ink line shows; " +
      "open, the chevron turns over and the menu shows below, left edges aligned, outside its box: a Popover 200 wide, its " +
      "links 32 tall in Body, the one under the pointer underlined. In Figma the links are text layers in the menu's slot: " +
      "edit them on the instance. Focus rings the item inside its edge. The same in both densities. In code a link, or a " +
      "disclosure (a button and a list of links): Escape or a click outside closes the menu.",
    use:
      "the App header's top row: a few areas of the application, each a short menu of its pages or a link; a plain " +
      "link: Show chevron off.",
    dont: "the second level of navigation (use the Section tabs), or actions (use a Kebab menu or Buttons).",
    related: [COLOR, APP_SHELL],
    definition: {
      variantNotes: {
        Current: { true: "Bold words and a 2px ink line under them." },
        Expanded: { true: "The chevron turns over and the menu shows below, left edges aligned, outside its box: a Popover 200 wide, its links 32 tall in Body, the one under the pointer underlined." },
      },
      propertyNotes: { "Show chevron": "A chevron after the words opens a menu." },
      parts: ["Body words, 16 on each side.", "In Figma the links are text layers in the menu's slot: edit them on the instance."],
      behavior: ["Under the pointer, and while its menu is open, the 2px ink line shows.", "Focus rings the item inside its edge."],
      layout: ["The same in both densities."],
    },
    code: ["A link, or a disclosure (a button and a list of links): Escape or a click outside closes the menu."],
  },
  "Navigation/App header": {
    description: "The application's header: its mark and name, its global features, and the top row of navigation.",
    details:
      "A single component, 1375 wide in Figma. Row 1, 64 tall: the mark (Letter in a 36 tile, accent with text on solid " +
      "fills), a divider, the Product name (Small, muted), then the global features at the right (Header links, exposed). " +
      "Row 2, 40 tall, under a light line: the top items (Top items, exposed). The header's shadow is under both. Show " +
      "features and Show top items show each part; Show item 5 and Show item 6 the fifth and sixth items. Every item goes " +
      "to a page. The same in both densities. In code a header; the mark and the name link to the first screen when given " +
      "its address; narrow, the features' labels hide, then the name, and the top items scroll sideways.",
    use: "the top of every screen of an application.",
    dont: "a section's heading or toolbar inside a page.",
    related: [APP_SHELL],
    definition: {
      propertyNotes: {
        "Show features": "Shows the global features.",
        "Show top items": "Shows the top items.",
        "Show item 5": "Shows the fifth top item.",
        "Show item 6": "Shows the sixth top item.",
      },
      parts: [
        "Row 1, 64 tall: the mark (Letter in a 36 tile, accent with text on solid fills), a divider, the Product name (Small, muted), then the global features at the right (Header links, exposed).",
        "Row 2, 40 tall, under a light line: the top items (Top items, exposed).",
        "The header's shadow is under both.",
      ],
      behavior: ["Every item goes to a page."],
      layout: ["1375 wide in Figma.", "The same in both densities."],
    },
    code: ["A header; the mark and the name link to the first screen when given its address; narrow, the features' labels hide, then the name, and the top items scroll sideways."],
  },
  "Navigation/Section tab": {
    description: "One tab of the Section tabs: a link to a section, marked when selected.",
    details:
      "Selected (false / true) × State (default / hover / focus). Label is a component property. Body words, 12 on each " +
      "side; selected, bold words and a 2px accent line under them, so never color alone. Under the pointer a 2px ink line " +
      "shows. Focus rings the tab inside its edge. The same in both densities. In code a link; selected, it is the current page.",
    use: "inside the Section tabs.",
    dont: "on its own (use the Section tabs), or for switching panels within a page (the tabs go to pages).",
    related: [COLOR, APP_SHELL],
    definition: {
      variantNotes: { Selected: { true: "Bold words and a 2px accent line under them, so never color alone." } },
      parts: ["Body words, 12 on each side."],
      behavior: ["Under the pointer a 2px ink line shows.", "Focus rings the tab inside its edge."],
      layout: ["The same in both densities."],
    },
    code: ["A link; selected, it is the current page."],
  },
  "Navigation/Section tabs": {
    description: "The second row of navigation: a bar of tabs, each going to a section, one of them selected.",
    details:
      "A single component, 1375 wide in Figma, 48 tall, with a light line under it. Its tabs are Section tabs, exposed: " +
      "set each one's Label and which is Selected on the instance. Two show by default; Show tab 3 to Show tab 8 show the " +
      "others. The same in both densities. In code a navigation list of links, the selected one the current page, not a " +
      "tab list (they go to pages); narrow, the bar scrolls sideways with the selected tab in view.",
    use: "the sections of the area the page is in, under the App header.",
    dont: "switching panels within one page, or a long list of destinations (use a menu).",
    related: [APP_SHELL],
    definition: {
      parts: ["Its tabs are Section tabs, exposed: set each one's Label and which is Selected on the instance.", "Two show by default; Show tab 3 to Show tab 8 show the others."],
      layout: ["1375 wide in Figma, 48 tall, with a light line under it.", "The same in both densities."],
    },
    code: ["A navigation list of links, the selected one the current page, not a tab list (they go to pages); narrow, the bar scrolls sideways with the selected tab in view."],
  },
  "Navigation/Screen header": {
    description: "The bar at the top of a narrow screen: where you are, and the way back.",
    details:
      "Kind (main / detail). Title, Subtitle, Letter and Message count are component properties; Show subtitle, " +
      "Show messages and Show message count show each part. Main is a place the Bottom navigation goes to: " +
      "the mark, the title and Messages. Detail is a screen opened from another: Back and the title, with a second line. " +
      "The title and its second line show in full, on as many lines as they need, and the bar grows. " +
      "With larger text the mark stays a square, and the count covers only the envelope's corner. " +
      "The focus ring of its buttons is white, as the usual one doesn't show on the accent. The same in both densities.",
    use: "the screen is narrow and people move through it one step at a time.",
    dont: "the page is wide (use the App header with a Page title), or the content is a dialog (it has its own title).",
    related: [COLOR, ROOM],
    definition: {
      variantNotes: {
        Kind: {
          main: "A place the Bottom navigation goes to: the mark, the title and Messages.",
          detail: "A screen opened from another: Back and the title, with a second line.",
        },
      },
      propertyNotes: {
        "Show subtitle": "Shows the second line, such as an account's number. Detail only.",
        "Show messages": "Shows Messages. Main only.",
        "Show message count": "Shows how many messages are new.",
      },
      behavior: ["The focus ring of its buttons is white, as the usual one doesn't show on the accent."],
      layout: [
        "At least 64 tall, and as wide as the screen.",
        "The title and its second line show in full, on as many lines as they need, and the bar grows.",
        "With larger text the mark grows and stays a square, and the count grows away from the envelope, covering only its corner.",
        "The same in both densities.",
      ],
    },
    code: [
      "A header with the screen's one h1. Back and Messages are buttons that report; the application goes back or opens the messages.",
      "It is a block as wide as its container. The application keeps it at the top of the screen while the content scrolls.",
      "On a phone with a notch the bar fills the space beside it and its parts keep clear. That needs viewport-fit=cover in the page's viewport meta tag.",
    ],
  },
  "Navigation/Bottom navigation": {
    description: "The product's main places, at the bottom of a narrow screen, each an icon and a word.",
    details:
      "Current (first to fifth). Three to five items in equal columns, each an icon over its words; Show item 4 and Show " +
      "item 5 show the last two. The current one has bold words in the accent and a bar along its top edge, so it is " +
      "never told by color alone. Name each place with one short word. A word is never shortened or broken: where the places " +
      "don't fit side by side, as with larger text, they take a second row. " +
      "In code a list of links, one of them current. The same in both densities.",
    use: "a narrow screen needs its three to five main places in reach at all times.",
    dont:
      "there are more than five places, the links are sections of one place (use Section tabs), or the user is in the " +
      "middle of a task (leave it out, so the task's own actions are there instead).",
    related: [COLOR, WORDS],
    definition: {
      variantNotes: {
        Current: {
          first: "The first place is current.",
          second: "The second place is current.",
          third: "The third place is current.",
          fourth: "The fourth place is current.",
          fifth: "The fifth place is current: turn on Show item 5.",
        },
      },
      propertyNotes: { "Show item 4": "Shows a fourth place.", "Show item 5": "Shows a fifth place." },
      behavior: ["The current place has bold words in the accent and a bar along its top edge, so it is never told by color alone."],
      layout: [
        "At least 64 tall, as wide as the screen, in equal columns.",
        "Name each place with one short word. A word is never shortened or broken in the middle.",
        "Where the places don't fit side by side, as with larger text, they take a second row: four as two and two, five as three and two or two and three. A column is wider than the others only when its word needs it.",
        "In Figma the places stay in one row, as text there has one size. A word that breaks is too long: choose a shorter one.",
        "The same in both densities.",
      ],
    },
    code: [
      "A navigation list of links, one of them the current page. It takes any list of places, each an icon, words and an address.",
      "It is a block as wide as its container. The application keeps it at the bottom of the screen, and the content scrolls clear of it.",
      "On a phone with a home bar the surface fills the space behind it and the links keep clear. That needs viewport-fit=cover in the page's viewport meta tag.",
    ],
  },
  "Data/Account card": {
    description: "One account in a list on a narrow screen: its name, number, mix and balance. The card opens it.",
    details:
      "State (default / hover / focus). Account name, Account number, Balance and Allocation are component properties; " +
      "Show badge shows a Badge under them, such as the remaining RMD. The whole card is one link, with a chevron at its " +
      "right. The name takes as many lines as it needs, with the balance level with the first; the name, the balance " +
      "and the number are never shortened. The same in both densities.",
    use: "a narrow screen lists accounts, each of which opens on its own screen.",
    dont: "the user chooses an account within a task, or its funds show in place (use the Account group).",
    related: [FIGURES, WORDS, ROOM],
    definition: {
      variantNotes: {
        State: { default: "At rest.", hover: "Under the pointer: the card takes surface/hover.", focus: "Reached by the keyboard: the focus ring goes round the card." },
      },
      propertyNotes: {
        "Account number": "The masked number, never shortened.",
        Allocation: "The account's mix, in words.",
        "Show badge": "Shows a Badge under the words, such as the remaining RMD. Off by default.",
      },
      behavior: ["The whole card is one link, with a chevron at its right."],
      layout: [
        "The name takes as many lines as it needs, with the balance level with the first; the name, the balance and the number are never shortened.",
        "The same in both densities.",
      ],
    },
    code: [
      "A link with an address, or a button without one. It fills its container; put the cards in a list under a heading.",
      "Where the name and the balance don't fit side by side, the balance goes under the name, as a Value row's value does. Figma can't draw that, so there the name wraps.",
    ],
  },
};

/**
 * A component's default documentation target, by DOCS_TARGET: its Docs page in the Storybook at `storybook`, or its own
 * Component usage entry.
 */
const defaultTarget = (name: string, storybook?: string): DocTarget =>
  DOCS_TARGET === "storybook" && storybook
    ? { url: `${storybook}?path=/docs/${storybookDocsId(name)}`, label: `Storybook › ${name.slice(name.lastIndexOf("/") + 1)}` }
    : { page: "Guidelines", component: name };

/**
 * A component's documentation with its link target resolved, or undefined if it has none. The link follows DOCS_TARGET:
 * with "storybook", the component's Docs page in the Storybook published at `storybook`, which the Figma plugin, the one
 * reader of the link, passes (STORYBOOK_URL). This file imports no address: Storybook's stories read it too, and a module
 * that its main bundle and its introduction page both import is kept apart from that page's bundle, which then keeps a
 * name made from the build folder's path. Without `storybook` (the stories, the AI export and check:docs, which read the
 * words only), the link is the component's own Component usage entry.
 */
export function docFor(name: string, storybook?: string): ResolvedDoc | undefined {
  const entry = COMPONENT_DOCS[name];
  return entry && { ...entry, docs: entry.docs ?? defaultTarget(name, storybook) };
}

/**
 * The id of a component's Storybook Docs page: its stories sit under "Components/" followed by its name
 * ("Controls/Button" → "components-controls-button--docs"). `foundry check:docs` reads it.
 */
export const storybookDocsId = (name: string): string =>
  `${`Components/${name}`.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}--docs`;