// Component definitions: every published component's variant properties and component properties, as plain data.
// One source for two builds:
//   • the Figma plugin creates each component's variants and properties from it, and its library checks fail if a
//     built component doesn't match;
//   • the Angular components type their inputs from it (VariantValue), their "All variants" stories come from it,
//     and the parity check fails if a coded component doesn't match.
// Names and values are written exactly as Figma shows them (sentence case: "Show label"). In code a property name
// becomes camelCase (showLabel); values keep the same strings. The first value of each variant property is the
// default. This file keeps its own copies of Foundry's types (format/components.ts), so nothing it reaches imports
// Foundry.

export type PropertyType = "TEXT" | "BOOLEAN" | "INSTANCE_SWAP" | "SLOT";

export interface PropertyDef {
  name: string;
  type: PropertyType;
  /** TEXT: the default text. BOOLEAN: the default value. */
  default?: string | boolean;
}

export interface ComponentDef {
  /** Variant properties in declaration order, each with its values in display order. */
  variants: Record<string, readonly string[]>;
  /** Component properties (text, boolean, slot), in the order they're created. */
  properties: readonly PropertyDef[];
}

const text = (name: string, value: string): PropertyDef => ({ name, type: "TEXT", default: value });
const bool = (name: string, value: boolean): PropertyDef => ({ name, type: "BOOLEAN", default: value });
const slot = (name: string): PropertyDef => ({ name, type: "SLOT" });

const BUTTON_STATES = ["default", "hover", "pressed", "focus", "disabled"] as const;
const FIELD_STATES = ["default", "focus", "error", "error-focus", "disabled"] as const;

const DEFINITIONS = {
  // 3 × 3 × 5 = 45 variants. md (48px) is the page action; sm (36px) the buttons inside a row; lg (48px in both
  // densities) is the touch size: it fills its container, and its label wraps. The link kind looks the same at md and
  // sm; at lg its target is 48px. No icon property: Copper has no icons yet.
  "Controls/Button": {
    variants: { Kind: ["primary", "secondary", "link"], Size: ["md", "sm", "lg"], State: BUTTON_STATES },
    properties: [text("Label", "Button")],
  },
  // 2 × 2 × 4 = 16 variants. md is a 16px box; lg the touch size, a 24px box in a target 48 tall. Both the same in both
  // densities. Checked is a variant property, not a State: it is the control's value. No pressed state: a press toggles
  // Checked.
  "Controls/Checkbox": {
    variants: { Size: ["md", "lg"], Checked: ["false", "true"], State: ["default", "hover", "focus", "disabled"] },
    properties: [text("Label", "Label"), bool("Show label", true)],
  },
  // 2 × 3 = 6 variants. Text that goes somewhere or does something, in a sentence or a small label line: sm (12, as in
  // banners) or md (14, in body text). Always underlined, through its text style, so never told by color alone. It hugs
  // its line; no stroke, no disabled state (a link that can't be used isn't shown). In code an <a> when it has an
  // address, a <button> when it acts. Button keeps its link kind for actions inside controls.
  "Controls/Link": {
    variants: { Size: ["md", "sm"], State: ["default", "hover", "focus"] },
    properties: [text("Label", "Link")],
  },
  // 2 × 2 × 4 = 16 variants. One option of a group, of which exactly one is selected: a circle with a 2px ring and, when
  // checked, an accent ring with an accent dot. Size: md is the 16px circle with one line; lg, the touch size, a 24px
  // circle in a card the whole of which is the target, with a description and content (a slot), such as what the choice
  // changes, which md doesn't show. Both the same in both densities, as Checkbox. Checked is the control's value; the
  // group (its name and which option is checked) is the parent's.
  "Controls/Radio": {
    variants: { Size: ["md", "lg"], Checked: ["false", "true"], State: ["default", "hover", "focus", "disabled"] },
    properties: [
      text("Label", "Label"), bool("Show label", true), text("Description", "What this option does."), bool("Show description", false),
      slot("Content"),
    ],
  },
  // 3 × 2 × 3 = 18 variants. Two options side by side in a pill, of which exactly one is selected: the mode toggle (md:
  // 32-tall segments in a 1.5px border, with the automated and manual icons) and the optimization priority toggle (sm:
  // 28-tall segments in a 1px border, no icons). lg is the touch size of the mode toggle: two equal segments, 48 tall,
  // across its container. The segments are layers, not components. Selected is the control's
  // value; hover tints the unselected segment, focus rings the whole control (the selected segment holds the keyboard
  // focus). Show icons does nothing at sm, which has no icons. The same in both densities. In code a radio group.
  "Controls/Segmented control": {
    variants: { Size: ["md", "sm", "lg"], Selected: ["first", "second"], State: ["default", "hover", "focus"] },
    properties: [text("Label 1", "Option 1"), text("Label 2", "Option 2"), bool("Show icons", true)],
  },
  // 2 × 3 = 6 variants. A 24px button with three dots that opens a menu: Expanded is the menu's value, as the coach
  // mark's tip. Open, a Popover 160 wide below the button, right edges aligned, outside its box; its items are layers in
  // the Popover's slot, edited in place on an instance (Figma can't point a property at slot content), so no properties.
  // Open + hover tints the second item; open + focus rings the first (a menu opened by the keyboard). The same in both
  // densities.
  "Controls/Kebab menu": {
    variants: { Expanded: ["false", "true"], State: ["default", "hover", "focus"] },
    properties: [],
  },
  // 2 × 5 × 2 = 20 variants. md (48px) is the page input; sm (28px) the input inside a table row.
  "Input/Text field": {
    variants: { Size: ["md", "sm"], State: FIELD_STATES, Content: ["value", "placeholder"] },
    properties: [
      text("Label", "Label"),
      text("Value", "Value"),
      text("Placeholder", "Enter a value"),
      text("Helper", "Helper text"),
      bool("Show label", true),
      bool("Show helper", true),
    ],
  },
  // 3 × 3 × 5 = 45 variants. One field for dollars, shares and percent: the units look the same and differ only in how
  // code formats the value. md (48px) is the page input; sm (28px, 120px wide) the input inside a table row; lg (48px in
  // both densities) the touch size: it fills its container, its text at 20px. Value is one default for every variant, in
  // dollars, as Figma keeps one default per text property; code starts empty.
  "Input/Amount input": {
    variants: { Unit: ["dollars", "shares", "percent"], Size: ["md", "sm", "lg"], State: FIELD_STATES },
    properties: [
      text("Label", "Amount"),
      text("Value", "$1,250.00"),
      text("Helper", "Helper text"),
      bool("Show label", true),
      bool("Show helper", true),
    ],
  },
  // 4 × 4 = 16 variants. The tone is how much the flag matters, a solid fill: warning (amber, to act on), neutral, info
  // and success. Icon is what kind of flag it is: warning (the default), clock (a holding period, an order processing),
  // info, check (done). Every tone takes every icon; the docs name the pairs in use. The label says what the badge means,
  // so color is never the only sign; Show icon shows the icon before it. The same in both densities.
  "Data/Badge": {
    variants: { Tone: ["warning", "neutral", "info", "success"], Icon: ["warning", "clock", "info", "check"] },
    properties: [text("Label", "Badge"), bool("Show icon", true)],
  },
  // 5 × 3 = 15 variants. One figure whose color follows its direction, nested and exposed in the Summary banner and the
  // Fund row, so a designer sets each figure's value and direction on its instance: none (a dash, zero, or no
  // direction), gain and loss (by its sign), toward and away (an impact, against the target allocation). The value
  // always carries its sign, so the color is never the only sign. Size is the text style: large (the banner's figures),
  // medium (a row's), small (impact lines). The same in both densities.
  "Data/Figure": {
    variants: { Direction: ["none", "gain", "loss", "toward", "away"], Size: ["large", "medium", "small"] },
    properties: [text("Value", "—")],
  },
  // 4 × 3 = 12 variants. One label with its value, in a list. Kind line is a line inside a card, 20 tall; the other three
  // are rows on their own, at least 48 tall and divided from the next: plain is text; change adds a word (Action) that
  // opens what changes the value; open adds a chevron, and the whole row goes to another screen. State changes nothing in
  // line and plain, which can't be pressed. Sub label and Sub value are a second, quieter line under each. Strong label
  // shows the label as a name, in Heading: a second layer, since a Figma boolean can only show a layer, so Show label
  // hides the first. The value is a nested Figure, exposed, so a gain or an impact has its sign's color. The same in both
  // densities.
  "Data/Value row": {
    variants: { Kind: ["line", "plain", "change", "open"], State: ["default", "hover", "focus"] },
    properties: [
      text("Label", "Label"),
      text("Sub label", "Second line"),
      text("Sub value", "Second line"),
      text("Action", "Change"),
      bool("Show sub label", false),
      bool("Show sub value", false),
      bool("Show value", true),
      bool("Show label", true),
      bool("Strong label", false),
    ],
  },
  // 2 × 4 = 8 variants. The line under a Fund row: the details text, a badge, and the Lot details trigger, which opens
  // the lot details (a slot) below. Expanded is the disclosure's value, as Checked is the Checkbox's. The trigger is
  // disabled until there is something to show (State disabled).
  // 1 variant (a single component, no properties). The column headings of a lot table, figure columns right-aligned.
  "Data/Lot detail header": { variants: {}, properties: [] },
  // 2 × 2 = 4 variants. One tax lot. Notice hold-period marks a lot that becomes long-term soon. Direction gives the gain
  // or loss its arrow and color; its sign is in the text. Under the specific-lot method the row holds an Amount input in
  // shares and an "All" checkbox (Show shares input); under other methods the shares the method chose show as text (Show
  // read-only shares): one or the other, since a Figma boolean can only show a layer, not hide one and show another.
  // Shares to sell is the read-only text; the field's value is the exposed Amount input's.
  "Data/Lot detail row": {
    variants: { Notice: ["none", "hold-period"], Direction: ["gain", "loss"] },
    properties: [
      text("Shares to sell", "0.000"),
      text("Shares owned", "0.000"),
      text("Total cost", "$0.00"),
      text("Est gain loss", "$0.00"),
      text("Per share", "$0.00"),
      text("Est proceeds", "$0.00"),
      text("Date acquired", "01/01/2000"),
      text("Notice title", "Wait & save opportunity"),
      text("Notice text", "Your estimated tax goes down by $0.00 if you wait until this lot becomes long-term, in 0 days."),
      bool("Show shares input", true),
      bool("Show read-only shares", false),
    ],
  },
  // 2 variants. One holding period's lots, under a heading: Term sets the heading's words. The column headings are a Lot
  // detail header inside the table; the lots are a slot of Lot detail rows. No sort controls: the columns can't be sorted.
  "Data/Lot details table": {
    variants: { Term: ["long-term", "short-term"] },
    properties: [slot("Lots")],
  },
  // 3 variants. The totals of the shares chosen to sell, under a fund's lot tables: total shares, cost, estimated gain or
  // loss and proceeds, and the price they're estimated at. Direction gives the total gain or loss its arrow and color
  // (none: no figure yet, or zero); its sign is in the text. The columns are the lot tables'. The price note is written
  // whole by the application, as the lot row's notice sentence is.
  "Data/Lot detail totals": {
    variants: { Direction: ["none", "gain", "loss"] },
    properties: [
      text("Shares to sell", "—"),
      text("Total cost", "—"),
      text("Est gain loss", "—"),
      text("Est proceeds", "—"),
      text("Price as of", "Price as of 01/01/2000"),
      text("Price per share", "$0.00 per share"),
    ],
  },
  "Data/Details row": {
    variants: { Expanded: ["false", "true"], State: ["default", "hover", "focus", "disabled"] },
    properties: [
      text("Details text", "Details message"),
      bool("Show details text", true),
      bool("Show badge", true),
      slot("Lot details"),
    ],
  },
  // 1 variant (a single component, no properties). The column headings of a fund list, at the Fund row's column widths:
  // Fund and Position; the other columns are labeled inside their cells.
  "Data/Fund table header": { variants: {}, properties: [] },
  // 3 variants. One holding in the fund list of Fund Selection: automated (the system's recommended sale, read-only),
  // active (in the sale, in Manual mode), inactive (not in the sale). Mode is the row's axis; every other difference is
  // a boolean. The estimated gains and the Impact are nested Figures, exposed, each with its own value and direction:
  // the gains by their sign, the Impact toward or away from the target allocation, always with the signed percent and
  // the asset class as text. A figure not yet known is "—". In active rows the sell amount is either the Amount input (Show sell amount input) or
  // the amount as text (Show read-only amount, when the lots set it), always under its "Sell amount" label: one or the
  // other, since a Figma boolean can only show a layer, not hide one and show another. The symbol is a Link, as in the
  // Scenario card, so a fund looks the same everywhere: in Figma the Symbol text drawn as Link md (Body-link, text/link),
  // in code a Link that reports a fund press. The row isn't interactive; its controls are.
  "Data/Fund row": {
    variants: { Mode: ["automated", "active", "inactive"] },
    properties: [
      text("Fund name", "Fund name"),
      text("Symbol", "SYMBL"),
      text("Shares", "0.000 SHARES"),
      text("Balance", "$0.00"),
      text("Sell amount", "—"),
      text("Method", "MinTax"),
      text("Est tax", "—"),
      bool("Show sell amount input", true),
      bool("Show read-only amount", false),
      bool("Show details row", true),
    ],
  },
  // 3 variants. The sale's totals in one band above the fund list, once an amount is entered. Account type sets the
  // columns (definitions/banner.ts): taxable (the tax bracket, what's realized this year, the short- and long-term
  // gains), traditional IRA (the ordinary income rate, one gain or loss with no tax impact, the ordinary income tax, the
  // early withdrawal penalty) or Roth IRA (its tax-free status, no Change link). The gains and the impact lines are
  // nested Figures, exposed, each with its own value and direction. A figure not yet known is "—", the default; before
  // an amount the application also turns Show breakdown off. A property with no layer in a variant does nothing there
  // (Show change in a Roth IRA; Show why, Penalty and Income tax rate in a taxable account; Tax bracket and the YTD
  // lines in an IRA). The same in both densities.
  "Data/Summary banner": {
    variants: { "Account type": ["taxable", "traditional IRA", "Roth IRA"] },
    properties: [
      text("Sale total", "—"),
      text("Sale share", "0.0% of portfolio"),
      text("Tax bracket", "24% ST / 15% LT"),
      text("Income tax rate", "24%"),
      text("YTD short term", "ST $0.00"),
      text("YTD long term", "LT $0.00"),
      text("Est tax", "—"),
      text("Penalty", "N/A"),
      bool("Show change", true),
      bool("Show breakdown", true),
      bool("Show why", true),
    ],
  },
  // 2 × 3 = 6 variants. A trigger (a label and a chevron) that opens a short detail below it, such as a figure's
  // Breakdown or Why?: Expanded is the detail's value. Open, a Popover below the trigger's line, left edges aligned,
  // outside its box; its content is the Popover's slot, edited in place on an instance. Label is the trigger's words.
  // The same in both densities.
  "Data/Expandable detail": {
    variants: { Expanded: ["false", "true"], State: ["default", "hover", "focus"] },
    properties: [text("Label", "Details")],
  },
  // 2 × 3 = 6 variants. A titled part of a page that opens in place: a row with its title, a line under it (Show summary)
  // that says what is inside, and a chevron; below it the content (a slot), shown only when Expanded. Expanded is the
  // part's value, as the Details row's. State is the pointer or the keyboard on the row. The same in both densities.
  "Data/Disclosure": {
    variants: { Expanded: ["false", "true"], State: ["default", "hover", "focus"] },
    properties: [text("Title", "Title"), text("Summary", "What is inside"), bool("Show summary", true), slot("Content")],
  },
  // 3 × 2 = 6 variants. A portfolio's mix as one bar of three segments, Stocks, Bonds and Reserves, each in its chart
  // color: the current mix, the target (drawn lighter) or the mix after the sale. Its row label's words come from Kind
  // (Show label); a legend above names the colors (Show legend). md (24 tall) writes each segment's percentage on it;
  // sm (12) has no labels, for a summary that writes the figures beside it. Segments are 2px apart, showing the surface.
  // In Figma each kind is one fixed picture from the sample's mixes (its widths and percentages; an instance sets the
  // labels it shows and which segments are visible, not widths); code draws the real widths from the data. The same in
  // both densities.
  "Data/Allocation stacked bar": {
    variants: { Kind: ["current", "target", "after"], Size: ["md", "sm"] },
    properties: [bool("Show label", true), bool("Show legend", false), bool("Show stocks", true), bool("Show bonds", true), bool("Show reserves", true)],
  },
  // 2 variants. One scenario of a sale, as a card the Scenario Analysis screen shows up to three of side by side: its name
  // over its account (the account's name and masked number), and beside them, centered on the two lines, a badge
  // (automated: the system's recommendation with its priority; manual: custom) and a kebab menu (Duplicate, Delete); the
  // funds sold (a slot of rows: as many as the scenario sells, each symbol a Link, as the Fund row's); the tax summary,
  // its last line Breakdown under the total (the effective rate is Breakdown's last line, not the card's); the asset mix now, at the target and after the sale,
  // as three Allocation stacked bars over a table with the gap to the target, each class's heading after its legend dot;
  // the narrative, a neutral Notice; and Edit scenario and Review order. Read-only: its buttons and menu report what was
  // chosen. Mode is how the scenario was made, the badge its only difference. In Figma each variant shows the system
  // recommendation's figures (the bars' fixed pictures are its mixes): edit a copy's words on the instance. The account
  // is two text properties, Account name and Account number (masked), so that with too little room only the name
  // truncates and the number, which tells accounts apart, stays whole; their defaults are the system recommendation's
  // account (definitions/sample.ts; the library check compares them). Its rows' heights follow the Density mode, so the
  // card is shorter in Compact.
  "Data/Scenario card": {
    variants: { Mode: ["automated", "manual"] },
    properties: [text("Name", "Scenario 1"), text("Account name", "Taxable brokerage"), text("Account number", "...4782"), slot("Funds")],
  },
  // 4 variants. What happens to an order after it's placed: four steps side by side (definitions/words.ts: submitted,
  // executed at the day's price, settled, lot records updated), each a 24px mark over its title and a line. Progress is
  // how many steps are done (1 to 4; an order on screen has been submitted): a done step's mark is the success fill with
  // a check, a step not done yet a ring with its number, so fill and shape differ, never color alone. A thin line joins
  // the marks. No properties: the steps' words are the process, the same for every order; in Figma they are text layers,
  // edited in place on an instance; code takes the tax year. It fills the width it's given; in code, narrower than four
  // readable columns, the steps stack. The same in both densities.
  "Data/Processing timeline": {
    variants: { Progress: ["1", "2", "3", "4"] },
    properties: [],
  },
  // 2 variants. A card with a header band over its content (a slot), for the summaries of an order's screens. Tone sets
  // the band: neutral (surface/subtle) or success (the success notice's surface and edge), for good news. Title is the
  // band's heading; Detail (Show detail) sits at its right, such as an account; Message (Show message) is a line under the
  // title, with the success sign in the success tone, so the tone is never told by color alone. The card fills the width
  // it's given. Its band's height follows the Density mode.
  "Data/Summary card": {
    variants: { Tone: ["neutral", "success"] },
    properties: [
      text("Title", "Card title"), text("Detail", "Card detail"), bool("Show detail", false), text("Message", "Card message"),
      bool("Show message", false), slot("Content"),
    ],
  },
  // 3 variants. One row of an order's fund table, the same on Review order, Order submitted and each transaction history
  // entry. Kind: header (the column headings), row (one fund sold: its symbol, drawn as a Link, over its name; the
  // method; the amount; the gain or loss, a nested Figure, exposed, its color by sign and its sign and term in the text;
  // the estimated tax) or total (Total and the amount sold). Show est tax shows the last column (off on Order submitted,
  // which gives no tax per fund). A property with no layer in a variant does nothing there. Figures are right-aligned,
  // tabular and never truncated; the fund's name truncates. The rows' heights follow the Density mode.
  "Data/Order fund row": {
    variants: { Kind: ["header", "row", "total"] },
    properties: [
      text("Symbol", "SYMBL"), text("Fund name", "Fund name"), text("Method", "MinTax"), text("Amount", "$0.00"), text("Est tax", "$0.00"),
      bool("Show est tax", true),
    ],
  },
  // A single component. One order in the transaction history: its date over its order number, its status (a Badge,
  // exposed in Figma: Executed), its funds (a slot of Order fund rows: the header, then a row per fund), its totals line
  // (Total sold and Net taxable gain, then at the right Est. net tax and the effective rate) and where its proceeds
  // settle. It fills the width it's given; in code, in a narrow container the totals wrap and the funds scroll sideways.
  "Data/Order entry": {
    variants: {},
    properties: [
      text("Date", "01/01/2000"), text("Order number", "ORD-000000"), text("Total sold", "$0.00"), text("Net taxable gain", "$0.00"),
      text("Est net tax", "$0.00"), text("Effective rate", "0.00%"), text("Settlement", "Settlement details"), slot("Funds"),
    ],
  },
  // 2 × 2 × 2 × 3 = 24 variants. One account in a screen's list of accounts: its band over its funds; a screen stacks
  // one per account. The band: a radio that selects the account, its name, its masked number, an optional badge (such
  // as the traditional IRA's remaining RMD), its mix and its balance, and a chevron that opens and closes its funds (a
  // slot, shown only when Expanded). Selected is the radio's value and Expanded the funds', as the Radio's Checked and
  // the Details row's Expanded; selecting an account also opens it, and the one selected before closes. Read only (the
  // lot page): the same look, the radio drawn but not a control. State is the pointer or the keyboard on the band's
  // first control: the radio when it selects (its circle tints on hover, its ring on focus), the chevron when read only
  // (its round area on hover, its ring on focus). Show chevron (on) shows the chevron: the sale pages turn it off, so
  // only the selected account's funds show. Account name and Account number are two properties, as the Scenario card's,
  // so the name can shorten and the number never does; the defaults are the taxable account's (definitions/sample.ts).
  // The band's height and sides follow the Density mode.
  "Data/Account group": {
    variants: { Selected: ["false", "true"], Expanded: ["false", "true"], "Read only": ["false", "true"], State: ["default", "hover", "focus"] },
    properties: [
      text("Account name", "Taxable brokerage"), text("Account number", "...4782"), text("Allocation", "72% Stocks / 11% Bonds / 16% Reserves"),
      text("Balance", "$513,802.40"), bool("Show badge", false), bool("Show chevron", true), slot("Funds"),
    ],
  },
  // 3 variants. A message about the page or the task, above the content it's about. Tone sets the surface, the bar or
  // border and the icon: warning (the warning sign, such as the degraded-mode notice), neutral (the information sign,
  // such as an advisory note) or success (a check in a ring, such as an order placed). The icon is never the only sign:
  // the title or the text says what the notice is about. Show action shows a link Button after the text (exposed in
  // Figma, so its Label is set on the notice). The same in both densities.
  "Feedback/Notice": {
    variants: { Tone: ["warning", "neutral", "success"] },
    properties: [text("Title", "Notice title"), text("Body", "Notice text"), bool("Show title", true), bool("Show action", true)],
  },
  // 2 × 3 = 6 variants. A beacon that marks a control with a tip: a 12px dot in the beacon color, centered in a 24px
  // target. Expanded is the tip's value, as the Details row's: open, it shows the tip below the beacon, right edges
  // aligned, outside the beacon's box, so an open coach mark never moves the layout. The tip is a Popover with its accent
  // bar: the tip's words, then Got it. No properties: in Figma the tip's words are a text layer in the Popover's slot,
  // edited in place on each instance (Figma can't point a property at a slot's content). The same in both densities.
  "Feedback/Coach mark": {
    variants: { Expanded: ["false", "true"], State: ["default", "hover", "focus"] },
    properties: [],
  },
  // 1 variant (a single component). The one surface that pops up from a control: the coach mark's tip, and what a
  // trigger or a menu opens. 320 wide and as tall as its content (a slot), with an edge and the popover shadow. Show
  // accent draws a bar in the beacon color across its top (the coach mark's tip). The same in both densities.
  "Overlay/Popover": {
    variants: {},
    properties: [bool("Show accent", false), slot("Content")],
  },
  // 2 × 3 × 2 = 12 variants. A modal panel that asks for the user's attention or a decision. Placement is where it sits:
  // center (the default), over the middle of the page; or bottom, on a narrow screen: the full width of its bottom edge,
  // its top corners rounded, its Buttons lg, one above the other after a line, and its close button's target 48. Size is
  // a centered dialog's width (sm 520, md 560, lg 800), sm first, as most dialogs are short confirmations; bottom looks
  // the same at every Size. Tone default, or warning: the warning sign before the
  // title and a stripe down the left edge, for a dialog before something that can't easily be undone; the main button
  // stays the ordinary primary, its words naming the action. Title (wraps, never shortened), a close button (Show close),
  // the content (a slot), then the main action and, after it, the secondary one (Show secondary button), both sm Buttons,
  // on the left. A third answer, when the question has one, goes between them (Show third button, off by default: in
  // code the slot actions). Centered, no lines; no edge, no shadow: in code the scrim behind it sets it apart; Figma draws
  // the panel only. A centered dialog's Buttons follow the Density mode; its spacing doesn't, nor does anything at the
  // bottom.
  "Overlay/Dialog": {
    variants: { Placement: ["center", "bottom"], Size: ["sm", "md", "lg"], Tone: ["default", "warning"] },
    properties: [
      text("Title", "Dialog title"),
      bool("Show close", true),
      bool("Show secondary button", true),
      bool("Show third button", false),
      slot("Content"),
    ],
  },
  // A single component. A screen's title row: the title (the page's one heading, Display) at the left and, on the screens
  // that choose a mode, the mode toggle at the right (a Segmented control, md) with its Coach mark's beacon after it. Show
  // mode toggle shows the toggle and its beacon; Show coach mark the beacon alone. Every screen uses it, the toggle off
  // where there's no mode. The same in both densities.
  "Navigation/Page title": {
    variants: {},
    properties: [text("Title", "Page title"), bool("Show mode toggle", true), bool("Show coach mark", true)],
  },
  // 6 × 3 = 18 variants. One of the App header's global features, such as Search or Messages: a 24px thin-line icon over
  // its label (Body), going to a page. Icon is the feature's icon; under the pointer the label is underlined, as every
  // navigation item marks the pointer; focus rings it. The same in both densities.
  "Navigation/Header link": {
    variants: { Icon: ["search", "help", "messages", "documents", "profile", "sign-out"], State: ["default", "hover", "focus"] },
    properties: [text("Label", "Label")],
  },
  // 2 × 2 × 3 = 12 variants. One item of the App header's top row: a link, or (Show chevron) a button that opens a menu of
  // links below it. Current marks the section the page is in: its words bold and a 2px ink line under them. Expanded is
  // the menu's value: open, the line shows, the chevron turns over, and the menu (a Popover 200 wide, left edges aligned,
  // outside its box) lists its links; its items are layers in the Popover's slot, edited in place on an instance. Under
  // the pointer the 2px ink line shows; in an open menu the item under the pointer is underlined. Focus rings the item
  // inside its edge. The same in both densities.
  "Navigation/Top item": {
    variants: { Current: ["false", "true"], Expanded: ["false", "true"], State: ["default", "hover", "focus"] },
    properties: [text("Label", "Menu"), bool("Show chevron", true)],
  },
  // A single component. The application's header, across the top of every screen: row 1, the mark (a letter in a tile,
  // in the theme's accent), the product's name after a divider, and the global features at the right (Header links,
  // exposed); row 2, the top items (Top items, exposed). The header's shadow is under both. Letter and Product name are its
  // words; Show features and Show top items show each part; Show item 5 and Show item 6 the fifth and sixth top items. The
  // same in both densities.
  "Navigation/App header": {
    variants: {},
    properties: [
      text("Letter", "P"), text("Product name", "Product name"), bool("Show features", true), bool("Show top items", true),
      bool("Show item 5", true), bool("Show item 6", false),
    ],
  },
  // 2 × 3 = 6 variants. One tab of the Section tabs: a link to a section. Selected marks the section the page is in: its
  // words bold and a 2px accent line under them, so never told by color alone. Under the pointer a 2px ink line shows;
  // focus rings the tab inside its edge. The same in both densities.
  "Navigation/Section tab": {
    variants: { Selected: ["false", "true"], State: ["default", "hover", "focus"] },
    properties: [text("Label", "Tab")],
  },
  // A single component. The second row of navigation, under the App header: a bar of Section tabs (exposed), one of them
  // selected. Figma holds up to eight (Show tab 3 to Show tab 8); code takes a list. The same in both densities.
  "Navigation/Section tabs": {
    variants: {},
    properties: [
      bool("Show tab 3", false), bool("Show tab 4", false), bool("Show tab 5", false), bool("Show tab 6", false), bool("Show tab 7", false),
      bool("Show tab 8", false),
    ],
  },
  // 2 variants. The bar at the top of a narrow screen, in the theme's accent. Kind main is one of the places the
  // Bottom navigation goes to: the mark, the title, and Messages with its count. Kind detail is a screen opened from
  // another: Back, and the title with a line under it (Show subtitle). The title is the screen's one heading. Its buttons
  // are layers: in code hover and focus are CSS. The same in both densities.
  "Navigation/Screen header": {
    variants: { Kind: ["main", "detail"] },
    properties: [
      text("Title", "Screen name"), text("Subtitle", "...4782"), text("Letter", "P"), text("Message count", "1"),
      bool("Show subtitle", true), bool("Show messages", true), bool("Show message count", true),
    ],
  },
  // A single component. The product's main places at the bottom of a narrow screen: equal columns, each an icon over its
  // words, one of them current. Current is never told by color alone: its words are bold and a bar runs along its top
  // edge. Figma holds three to five (Show item 4, Show item 5); code takes a list. The items are layers, each with its
  // icon. The same in both densities.
  "Navigation/Bottom navigation": {
    variants: { Current: ["first", "second", "third", "fourth", "fifth"] },
    properties: [bool("Show item 4", true), bool("Show item 5", false)],
  },
  // 3 variants. One account, as a card that is one link: its name and balance, its masked number and mix under them, an
  // optional badge (such as the traditional IRA's remaining RMD) and a chevron. It holds no funds and selects nothing:
  // it opens the account. Account name and Account number are two properties, as the Account group's: the name wraps, and
  // neither is ever shortened. State is the pointer or the keyboard on the card. The same in both densities.
  "Data/Account card": {
    variants: { State: ["default", "hover", "focus"] },
    properties: [
      text("Account name", "Taxable brokerage"), text("Account number", "...4782"), text("Balance", "$513,802.40"),
      text("Allocation", "72% stocks, 11% bonds, 16% reserves"), bool("Show badge", false),
    ],
  },
} as const satisfies Record<string, ComponentDef>;

/** Every definition, by component name. */
export const COMPONENTS: Record<string, ComponentDef> = DEFINITIONS;

/** The name of a defined component, e.g. "Controls/Button". */
export type ComponentName = keyof typeof DEFINITIONS;
/** The values of one variant property, as a union: VariantValue<"Controls/Button", "Kind"> is "primary" | "secondary" | "link". */
export type VariantValue<
  C extends ComponentName,
  P extends keyof (typeof DEFINITIONS)[C]["variants"],
> = (typeof DEFINITIONS)[C]["variants"][P] extends readonly (infer V)[] ? V : never;

/** A component's definition; throws for a name that has none, so a typo fails loudly. */
export function componentDef(name: string): ComponentDef {
  const def = COMPONENTS[name];
  if (!def) throw new Error(`No component definition for "${name}" in definitions/components.ts`);
  return def;
}

/** One property of a component; throws if the component doesn't define it. */
export function propertyDef(component: string, property: string): PropertyDef {
  const def = componentDef(component).properties.find((p) => p.name === property);
  if (!def) throw new Error(`"${component}" has no property "${property}" in definitions/components.ts`);
  return def;
}

/** A text property's default text. */
export const defaultText = (component: string, property: string) => String(propertyDef(component, property).default ?? "");

/** How many variants a component has: the product of its variant properties' value counts (1 if it has none). */
export const variantCount = (def: ComponentDef) => Object.values(def.variants).reduce((n, values) => n * values.length, 1);

/**
 * The components by category (the first part of each name: Controls, Input, Data, …), in the order the definitions
 * first name each, with how many each holds.
 */
export function componentCategories(): { category: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const name of Object.keys(COMPONENTS)) {
    const category = name.split("/")[0];
    counts.set(category, (counts.get(category) ?? 0) + 1);
  }
  return [...counts].map(([category, count]) => ({ category, count }));
}

/**
 * The components in one line, counted from the definitions, for the Figma file's Read me and the README (scripts/
 * check-readme.mjs fails if the README's line isn't this one): "36 components: Controls (6), Input (2), … and
 * Navigation (6)".
 */
export function componentSummary(): string {
  const parts = componentCategories().map(({ category, count }) => `${category} (${count})`);
  const list = parts.length > 1 ? `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}` : parts.join("");
  return `${Object.keys(COMPONENTS).length} components: ${list}`;
}
