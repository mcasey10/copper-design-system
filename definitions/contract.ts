// What each component takes and reports in code beyond its Figma definition (definitions/components.ts): the state
// inputs, the properties with no counterpart in code, and the inputs, events and slots that have no Figma property.
// Target-neutral names: a code target maps them to its own (in Angular an input is input(), an event is output()
// under its own name, and an input x with the event xChange is model(), bound as [(x)]).
// hover, pressed and focus are CSS in every target; disabled is a `disabled` input. This file keeps its own copies of
// Foundry's types (format/contract.ts). Components with no entry take only what their definition gives them.

/** What one component takes and reports in code, beyond what its Figma definition already says. Target-neutral. */
export interface ComponentContract {
  /**
   * State parts that code expresses with an input, part → input name, in the order the inputs are listed.
   * hover / pressed / focus are CSS in every target and never appear here. `disabled` is implied for any State
   * value containing it and comes after the listed inputs, unless it is listed (only to place it earlier).
   */
  stateInputs?: Record<string, string>;
  /** Figma variant axes or properties with no counterpart in code: Figma name → reason. */
  notInCode?: Record<string, string>;
  /** Inputs, events and slots with no Figma property, in the order a target lists them. */
  members?: readonly Member[];
  /**
   * The native element the component is, when its meaning depends on it: "tr" for a table row, "tbody" for a group of
   * rows. In Angular the selector is then an attribute on that element (tbody[cu-fund-row]), so a row is a real row of
   * its table. Without it, the component is its own element (cu-button).
   */
  host?: string;
}

export type Member =
  /** A value the application passes in: data or a setting. */
  | { input: string; note: string }
  /**
   * Something the component reports. Named for what happened: press, valueChange. An event named <x>Change,
   * where x is an input, reports a new value for x: the two form a two-way pair.
   */
  | { event: string; note: string }
  /** Content the application places inside: "default" for the main content, or a name. */
  | { slot: string; note: string };

/** Every component's contract, by its Figma name. */
export const CONTRACT: Record<string, ComponentContract> = {
  "Controls/Button": {
    members: [
      { event: "press", note: "The button was activated: a click, Enter or Space. Never while disabled." },
      { input: "type", note: "button (the default) or submit, for the native button inside." },
    ],
  },
  "Controls/Checkbox": {
    // checked (the variant property Checked) and checkedChange form a two-way pair: in Angular one model(), [(checked)].
    members: [
      {
        event: "checkedChange",
        note: "The user checked or unchecked the box: a click on the box or its label, or Space. Never while disabled.",
      },
    ],
  },
  "Controls/Link": {
    // An <a> when it has an address (href); a <button> that reports press when it acts (the Summary banner's Change and
    // Target allocation open dialogs).
    members: [
      { input: "href", note: "The address it goes to. With one, the Link is a native link the browser follows; without, a button." },
      { event: "press", note: "The Link was activated without an address: a click, Enter or Space." },
    ],
  },
  "Controls/Radio": {
    // checked (the variant property Checked) and checkedChange form a two-way pair: in Angular one model(), [(checked)].
    // The group is the parent's: it gives every radio of the group the same name and checks one. The Figma slot Content is
    // the default slot: what the choice changes, such as its figures (lg).
    members: [
      {
        event: "checkedChange",
        note:
          "The user selected this option: a click on the circle or its label, or an arrow key in its group. Never while " +
          "disabled. The user can't unselect a radio: selecting another one of the group does, which the parent sets.",
      },
      { input: "name", note: "The group's name: every radio of one group shares it, so the arrow keys move between them." },
    ],
  },
  "Controls/Segmented control": {
    // A radio group (role radiogroup, named by label) of two native radios drawn as segments. selected (the variant
    // property Selected) and selectedChange form a two-way pair: in Angular one model(), [(selected)]. Tab enters at the
    // selected segment; the arrow keys move and select, as native radios do.
    members: [
      {
        event: "selectedChange",
        note: "The user selected the other segment: a click, an arrow key, or Space on a segment. first | second.",
      },
      {
        input: "label",
        note:
          "The group's accessible name, such as Mode or Optimization priority. No Figma property: the visible caption, if " +
          "any, is the page's.",
      },
    ],
  },
  "Controls/Kebab menu": {
    // The menu button pattern: a native button (aria-haspopup menu, aria-expanded, aria-controls) named by label, and a
    // cu-popover holding a role menu of role menuitem buttons, shown as a native pop-up below the button (right edges
    // aligned, moving above when there's no room below). expanded (the variant property Expanded) and expandedChange form
    // a two-way pair: in Angular one model(), [(expanded)]. In Figma the items are layers in the menu's slot, so code's
    // items input has no Figma property.
    members: [
      {
        event: "expandedChange",
        note:
          "The user opened or closed the menu: a click, Enter, Space, Down or Up on the button opens it (focus on the first " +
          "item, or the last with Up); choosing an item, Escape, Tab, a click outside or opening another pop-up closes it. " +
          "Focus returns to the button after choosing or Escape.",
      },
      { input: "items", note: "The items' words, in order, such as Duplicate and Delete." },
      { event: "select", note: "The user chose an item (a click, Enter or Space on it): its index in items." },
      { input: "label", note: "The button's accessible name, such as More options for Scenario 1. Default: More options." },
    ],
  },
  "Input/Text field": {
    // When invalid is true, the field shows Helper as the error message.
    stateInputs: { error: "invalid" },
    notInCode: { Content: "In code the field shows its placeholder whenever the value is empty, so there is nothing to choose." },
    members: [{ event: "valueChange", note: "The value changed as the user typed." }],
  },
  "Input/Amount input": {
    // When invalid is true, the field shows Helper as the error message. value (the text property Value) and
    // valueChange form a two-way pair: in Angular one model(), [(value)]. valueInput is not part of the pair: it
    // reports each keystroke without changing value.
    stateInputs: { error: "invalid" },
    members: [
      {
        event: "valueChange",
        note:
          "The amount changed: reported, formatted, when the field loses focus or the user presses Enter. What is " +
          "typed is read as written, a decimal point marking the fraction (25000 is $25,000.00, 150.5 is $150.50, " +
          "25 is 25% in percent); text that isn't an amount, a negative number included, is reported as typed.",
      },
      {
        event: "valueInput",
        note:
          "The user changed the text (each key typed, a deletion, a paste): reported on every change, as the field " +
          "would hold it if it were left then (in percent, 35 is reported as 35%), so totals can follow as the user " +
          "types. The field keeps showing what was typed, and value doesn't change until valueChange.",
      },
    ],
  },
  "Data/Value row": {
    // Its own element in every kind. Line and plain are text, the label then its value, and no dt and dd: those are valid
    // only in a dl, which takes no other row, and a list often mixes rows that are read with rows that are pressed.
    // Change and open hold one native button (a native link for open, with an address) as large as the row, so the
    // whole row is the target.
    notInCode: {
      "Show label": "In code strongLabel changes the label's style; in Figma Strong label shows a second layer, so a designer hides the first.",
    },
    members: [
      { input: "value", note: "The value: words or a figure, with its sign. In Figma the exposed Figure's Value." },
      { input: "direction", note: "none | gain | loss | toward | away: the value's color. In Figma the exposed Figure's Direction." },
      { input: "href", note: "The address an open row goes to. With one, the row is a native link the browser follows; without, a button." },
      { event: "press", note: "A change row, or an open row without an address, was activated: a click, Enter or Space." },
    ],
  },
  "Data/Lot detail header": {
    // One row of column headers (<tr cu-lot-detail-header>, each a th with scope col), inside the lot table's thead.
    host: "tr",
  },
  "Data/Lot detail row": {
    // One row group per lot (<tbody cu-lot-detail-row>): the lot's values, then, for a hold-period lot, the notice line
    // as a second row. In Figma the Amount input and the Checkbox are exposed instances; in code sharesToSell is the inner
    // Amount input's [(value)] (and the read-only text), sharesToSellInput passes on its valueInput, and all is the inner
    // Checkbox's checked.
    host: "tbody",
    notInCode: {
      "Show read-only shares": "In code the shares show as text whenever showSharesInput is false: one input, not two.",
    },
    members: [
      {
        event: "sharesToSellChange",
        note:
          "The shares to sell changed: reported, formatted to 3 decimals, when the field loses focus or on Enter (the " +
          "inner Amount input's valueChange), or when All is checked (the lot's shares owned). With Shares to sell, one " +
          "two-way pair.",
      },
      {
        event: "sharesToSellInput",
        note:
          "The shares as they are typed: the inner Amount input's valueInput, passed on, on every change the user makes " +
          "to the field, as it would hold them if left then (12.5 is reported as 12.500), so the lot's figures can follow " +
          "the typing. Shares to sell doesn't change until sharesToSellChange; checking All reports only that.",
      },
      { input: "all", note: "Whether All is checked: every share of the lot is sold." },
      { event: "allChange", note: "The user checked or unchecked All. With all, one two-way pair." },
    ],
  },
  "Data/Lot details table": {
    // A table (<table cu-lot-details-table>) whose caption is the heading. The Figma slot Lots is the default slot: one
    // cu-lot-detail-row per lot, each a row group. The column headings are part of the table.
    host: "table",
  },
  "Data/Lot detail totals": {
    // A table (<table cu-lot-detail-totals>) whose caption is the heading: a row of labels (th with scope col) over a row
    // of values (td), at the lot tables' column widths. The columns without a total have an empty td in both rows.
    host: "table",
  },
  "Data/Details row": {
    // One table row (<tr cu-details-row>) whose one cell spans the table. expanded (the variant property Expanded) and
    // expandedChange form a two-way pair: in Angular one model(), [(expanded)]. The Figma slot Lot details is the
    // default slot: the lot details, shown only when expanded (a Lot details table). In Figma the badge is an exposed
    // Badge; in code the application places a cu-badge in the badge slot.
    host: "tr",
    notInCode: {
      "Show badge": "In code the application places a Badge in the row's badge slot, or doesn't.",
    },
    members: [
      {
        event: "expandedChange",
        note: "The user opened or closed the lot details: a click, Enter or Space on the trigger. Never while disabled.",
      },
      { input: "columns", note: "How many columns the row's one cell spans: the table's column count." },
      { slot: "badge", note: "The row's badge (a cu-badge, such as a holding period's), after the details text." },
    ],
  },
  "Data/Fund table header": {
    // One row of column headings (<tr cu-fund-table-header>) inside the fund list's thead: a th with scope col for Fund and
    // for Position, and an empty td for each other column, so every column has its cell and its width.
    host: "tr",
  },
  "Data/Fund row": {
    // One row group per fund (<tbody cu-fund-row>): the main row, then its Details row. In Figma the Amount input, the
    // Checkbox, the Details row and the Figures (the gains, the Impact) are exposed instances; in code sellAmount is the
    // inner Amount input's [(value)], sellAmountInput passes on its valueInput, sellAll the inner Checkbox's checked, and
    // each Figure's value and direction an input
    // of the row (a gain's direction follows its sign). The symbol is a cu-link (md) with no address, so a button the row
    // reports as fundPress, with the symbol; the Scenario card's symbols report the same event.
    host: "tbody",
    notInCode: {
      "Show details row": "In code the application places a Details row in the row's details slot, or doesn't.",
      "Show read-only amount": "In code the amount shows as text whenever showSellAmountInput is false: one input, not two.",
    },
    members: [
      { slot: "details", note: "The row's Details row (a cu-details-row), placed after the main row." },
      {
        event: "sellAmountChange",
        note:
          "The amount changed: reported, formatted, when the field loses focus or on Enter (the inner Amount input's " +
          "valueChange). With Sell amount, one two-way pair.",
      },
      {
        event: "sellAmountInput",
        note:
          "The amount as it is typed: the inner Amount input's valueInput, passed on, on every change the user makes to " +
          "the field, as it would hold it if left then (250 is reported as $250.00), so the row's figures and the Lot " +
          "details button can follow the typing. Sell amount doesn't change until sellAmountChange.",
      },
      { input: "estShortTermGains", note: "The estimated short-term gains: signed dollars, or a dash. In Figma the exposed Figure's Value; its color follows the sign." },
      { input: "estLongTermGains", note: "The estimated long-term gains, as estShortTermGains." },
      { input: "impact", note: "The impact: the signed percent and the asset class, such as −1.0% US equity, or a dash. In Figma the exposed Figure's Value." },
      { input: "impactStatus", note: "neutral | toward | away: the impact's direction against the target allocation, its color. In Figma the exposed Figure's Direction." },
      { input: "sellAll", note: "Whether Sell all shares is checked." },
      { event: "sellAllChange", note: "The user checked or unchecked Sell all shares. With sellAll, one two-way pair." },
      { event: "sell", note: "The Sell button was activated (inactive rows)." },
      { event: "cancel", note: "The Cancel button was activated (active rows)." },
      { event: "editMethod", note: "The Edit link beside the cost basis method was activated (active rows)." },
      {
        event: "fundPress",
        note:
          "The fund's symbol (a Link) was activated: reported with the fund's symbol, its identity. The application decides " +
          "what opens; the row does nothing else.",
      },
    ],
  },
  "Data/Summary banner": {
    // A group named "Sale summary" (<cu-summary-banner>; not a landmark) holding a description list: each column a term (its label)
    // and its value, then its detail line. In Figma the gains and the impact lines are exposed Figures; in code each
    // figure's value (and an impact line's status) is an input, a gain's direction following its sign. Change and Target
    // allocation are Links (sm) with no address, so buttons the banner reports. Breakdown and Why? are Expandable details
    // (in Figma nested instances): each opens its own pop-up, whose content the application places in the breakdown or
    // why slot.
    members: [
      { input: "estShortTermGains", note: "The estimated short-term gains (taxable): signed dollars, or a dash. In Figma the exposed Figure's Value." },
      { input: "estLongTermGains", note: "The estimated long-term gains (taxable), as estShortTermGains." },
      { input: "estGainLoss", note: "The sale's one gain or loss (IRAs), with no tax impact: signed dollars, or a dash." },
      { input: "impact1", note: "The first impact line: the signed change and the asset class, such as −0.1% Stocks, or a dash." },
      { input: "impact1Status", note: "neutral | toward | away: the first line's direction against the target allocation. In Figma its Figure's Direction." },
      { input: "impact2", note: "The second impact line." },
      { input: "impact2Status", note: "neutral | toward | away: the second line's direction." },
      { event: "change", note: "Change was activated: the application opens the tax-bracket dialog." },
      { slot: "breakdown", note: "What Breakdown opens (under the tax): how the tax is estimated, such as the gains, the losses and the net taxable gain, then the effective rate, for reference." },
      { slot: "why", note: "What Why? opens (under the penalty, IRAs): why there is or isn't an early withdrawal penalty." },
      { event: "targetAllocation", note: "Target allocation was activated: the application opens the target allocation dialog." },
    ],
  },
  "Data/Expandable detail": {
    // A disclosure: a native button (aria-expanded, aria-controls) with the label and the chevron, and a cu-popover shown
    // as a native pop-up below the trigger (left edges aligned, moving above when there's no room below and to the
    // trigger's left, right edges aligned, when there's no room on the right). expanded (the
    // variant property Expanded) and expandedChange form a two-way pair: in Angular one model(), [(expanded)]. The
    // Popover's slot is the default slot: what the trigger opens.
    members: [
      {
        event: "expandedChange",
        note:
          "The user opened or closed the detail: a click, Enter or Space on the trigger; Escape, a click outside or opening " +
          "another pop-up closes it. Focus returns to the trigger after Escape.",
      },
      { slot: "default", note: "What the trigger opens: a short detail, such as a tax breakdown." },
    ],
  },
  "Data/Disclosure": {
    // A heading holding a native button (aria-expanded, aria-controls) with the title and the summary; the content stays
    // in the page, hidden while closed. expanded (the variant property Expanded) and expandedChange form a two-way pair:
    // in Angular one model(), [(expanded)].
    members: [
      { event: "expandedChange", note: "The user opened or closed it: a click, Enter or Space. Focus stays on the row." },
      { input: "headingLevel", note: "The Title's heading level, 2 to 4, where the part sits in the page's outline. Default: 2." },
    ],
  },
  "Data/Allocation stacked bar": {
    // One image (role img) named by its row label and each shown segment's whole percent, such as "Current: Stocks 58%,
    // Bonds 33%, Reserves 10%"; the visible words inside are hidden from assistive technology, which reads the name.
    // Each segment's width is its share; the segments are 2px apart.
    members: [
      { input: "stocks", note: "The mix's share in Stocks, in percent, unrounded: the segment's width. Its label is the whole percent, written on a segment of 8% or more (md)." },
      { input: "bonds", note: "The mix's share in Bonds, as stocks." },
      { input: "reserves", note: "The mix's share in Reserves, as stocks." },
    ],
  },
  "Data/Scenario card": {
    // An article named by its heading (the scenario's name), the account under it, then beside them, centered on both
    // lines: the badge (a cu-badge, info or neutral by mode, no icon) and a cu-kebab-menu (Duplicate, Delete) named "More
    // options for" and the name; the funds sold as a table (its caption hidden), each fund a row headed by its symbol (a
    // cu-link, md, with no address, as the Fund row's: a button the card reports as fundPress, with the symbol) and name;
    // the tax summary as a description list, its last line a cu-expandable-detail (Breakdown) under the estimated total
    // tax; three cu-allocation-stacked-bars and the mix as a table, each class's
    // heading after its legend dot; the narrative in a neutral cu-notice without a title; and two cu-buttons. In Figma the
    // badge, the kebab menu, Breakdown and the notice are exposed instances, the rows layers in the Funds slot, and the
    // figures text layers edited on the instance; in code every figure is an input, as text, except the mix, which is
    // numbers (the bars draw them, the table writes them to one decimal with the gap to the target). In code it fills
    // the width it's given, down to its minimum, size/448 (its Figma width); given less, it keeps that width and
    // overflows its container.
    notInCode: {
      Funds: "In code the rows come from the funds input: one row per fund the scenario sells, in its order.",
    },
    members: [
      {
        input: "priority",
        note:
          "Tax-first | Balance-first: a choice, which applies only when Mode is automated: the optimization priority, in the " +
          "badge (System recommendation · Tax-first). A manual scenario's badge says Custom whatever it is. In Figma the " +
          "exposed Badge's Label.",
      },
      {
        input: "headingLevel",
        note:
          "The name's heading level, 2 to 4, where the card sits in the page's outline; the card's section titles are one " +
          "level under it. Default: 3.",
      },
      {
        slot: "breakdown",
        note:
          "What Breakdown opens (under the estimated total tax), as on the Summary banner: how the tax is estimated, such " +
          "as the gains, the losses harvested, the net taxable gain and the federal tax, then the effective rate, for " +
          "reference.",
      },
      {
        input: "funds",
        note:
          "The funds sold, in order, each as text: symbol, fund name (truncated when long), cost basis method, amount " +
          "(dollars and cents), short- and long-term gain or loss (signed whole dollars, colored by sign) and estimated tax " +
          "(whole dollars). The list grows with the funds.",
      },
      {
        input: "summary",
        note:
          "The tax summary, as text: the short- and long-term capital gains and the losses harvested (signed, colored by " +
          "sign), the net taxable gain, the federal and state tax and the estimated total tax; and the effective rate, which " +
          "isn't a line of the card: it ends what Breakdown opens (definitions/scenario.ts, scenarioBreakdown).",
      },
      {
        input: "mix",
        note:
          "The portfolio's mix now (current), at the target and after the sale: each class's share in percent, unrounded. " +
          "The bars draw them; the table writes them to one decimal, then the gap (target less after, signed; away from " +
          "the target unless it rounds to zero).",
      },
      { input: "narrative", note: "The scenario in a sentence or two, from the application's business logic: its tax and its mix. In Figma the exposed Notice's Body." },
      { event: "duplicate", note: "Duplicate was chosen in the kebab menu: the application adds a copy of the scenario." },
      { event: "remove", note: "Delete was chosen in the kebab menu: the application removes the scenario (and confirms it first)." },
      { event: "edit", note: "Edit scenario was activated: the application opens the scenario for editing." },
      { event: "reviewOrder", note: "Review order was activated: the application opens the order for review." },
      {
        event: "fundPress",
        note:
          "A fund's symbol (a Link) was activated: reported with that fund's symbol, its identity, as the Fund row reports " +
          "it. The application decides what opens; the card does nothing else.",
      },
    ],
  },
  "Data/Processing timeline": {
    // An ordered list (<ol>), one item per step, in definitions/words.ts's words. Each mark is a picture (hidden from
    // screen readers); each step's state is words, hidden on screen ("Done" or "Not yet"), and the first step not done
    // carries aria-current="step". Progress is the variant property, a step count as text ("1" to "4").
    members: [{ input: "taxYear", note: "The tax year the last step's line names, such as 2026. Default: the sample's." }],
  },
  "Data/Summary card": {
    // An <article> named by its heading (the Title), as the Scenario card: not a landmark, so a screen with several
    // cards doesn't fill the landmark list, and the headings give the outline. The Figma slot Content is
    // the default slot: the card's body. The Message's success sign (success tone) is a picture named "Success".
    members: [{ input: "headingLevel", note: "The Title's heading level, 2 to 4, where the card sits in the page's outline. Default: 2." }],
  },
  "Data/Order fund row": {
    // A row of the application's table (<tr cu-order-fund-row>; Order entry's table, or the table a screen places it in):
    // header cells are column headings (th scope="col"), a row's fund cell is its row heading (th scope="row"), and the
    // total row's "Total" too. In Figma the gain or loss is an exposed Figure; in code it's an input, its color following
    // its sign. The symbol is a Link (md) with no address: a button that reports fundPress, as the Fund row's.
    host: "tr",
    members: [
      { input: "gainLoss", note: "The gain or loss with its sign and term, such as +$1,322.31 ST. In Figma the exposed Figure's Value; its color follows the sign." },
      {
        event: "fundPress",
        note: "The fund's symbol (a Link) was activated: reported with the fund's symbol, as the Fund row's. The application decides what opens.",
      },
    ],
  },
  "Data/Order entry": {
    // An <article> named by its date and order number (the date a heading), as the Summary card and the Scenario card are
    // named by theirs. The Figma slot Funds is the default slot: the Order fund rows (a header row in a <thead>, the rows
    // in a <tbody>), inside the entry's own <table>, which scrolls sideways in a narrow container. The totals are a
    // description list. In Figma the status is an exposed Badge; in code the application places a cu-badge in the status
    // slot.
    members: [
      { slot: "status", note: "The order's status (a cu-badge: Executed, success, with the check), at the right of the date." },
      { input: "headingLevel", note: "The date's heading level, 2 to 4, where the entry sits in the page's outline. Default: 3 (inside a Summary card's h2)." },
    ],
  },
  "Data/Account group": {
    // <cu-account-group>: the band, then the funds. The radio is a native radio drawn as Copper's Radio, named by the
    // account's name and "ending in" its number's digits, described by the badge, the mix and the balance; the parent
    // gives every account of one list the same name and wraps them in a radiogroup (role radiogroup, named, such as
    // Accounts), so Tab stops on the selected account and the arrow keys move and select. A click anywhere on the band but
    // the chevron selects too. selected (the variant property Selected) and selectedChange, and expanded (Expanded) and
    // expandedChange, form two two-way pairs: in Angular two model()s, [(selected)] and [(expanded)]. Selecting reports
    // both (selected, then expanded true); when the parent then unselects the account selected before, that one closes
    // and reports expanded false. The chevron is a native button with aria-expanded and aria-controls, named "Funds in"
    // and the account's name. The Figma slot Funds is the default slot: a Fund table header in a <thead> and the Fund rows
    // (each a <tbody>), inside the group's own table, which scrolls sideways in a narrow container, hidden while closed.
    // Read only: no radio input; the circle is a picture with role radio, checked or not, which no key or click changes,
    // and the parent's radiogroup carries aria-readonly="true", so screen readers announce the list as read-only. In
    // Figma the badge is an exposed Badge; in code the application places a cu-badge in the badge slot.
    notInCode: {
      "Show badge": "In code the application places a Badge in the band's badge slot, or doesn't.",
    },
    members: [
      {
        event: "selectedChange",
        note:
          "The user selected this account: a click on the band (not the chevron) or the radio, or an arrow key in its group " +
          "(always true). Never while read only. The user can't unselect an account: selecting another one does, which the " +
          "parent sets.",
      },
      {
        event: "expandedChange",
        note:
          "The account's funds opened or closed: the chevron (a click, Enter or Space), selecting the account (true), or the " +
          "parent unselecting it (false).",
      },
      { input: "name", note: "The group's name: every account of one list shares it, so the arrow keys move between them." },
      { slot: "badge", note: "The account's badge (a cu-badge, such as the traditional IRA's remaining RMD), after its number." },
    ],
  },
  "Feedback/Notice": {
    // In Figma the action is an exposed Button (link, sm); in code the application places a cu-button in the action slot.
    notInCode: {
      "Show action": "In code the application places a link Button in the notice's action slot, or doesn't.",
    },
    members: [{ slot: "action", note: "The notice's action: a cu-button of kind link, such as Set target allocation." }],
  },
  "Feedback/Coach mark": {
    // The beacon is a native button with aria-expanded and aria-controls (the tip). expanded (the variant property
    // Expanded) and expandedChange form a two-way pair: in Angular one model(), [(expanded)]. The tip is a cu-popover
    // shown as a native pop-up below the beacon (right edges aligned, moving above when there's no room below), its
    // accent bar on: the tip's words, then a Got it Button (primary, sm, full width). In Figma the words are a text
    // layer in the tip's slot, so code's tip input has no Figma property.
    members: [
      {
        event: "expandedChange",
        note:
          "The user opened or closed the tip: a click, Enter or Space on the beacon; Got it, Escape, a click outside or " +
          "opening another pop-up (a tip, a menu, an expandable detail) closes it. Focus returns to the beacon after Got it " +
          "or Escape.",
      },
      { input: "tip", note: "The tip's words, shown in the open tip: one or two sentences about the control beside the beacon." },
      {
        input: "label",
        note:
          "The beacon's name for screen readers, such as \"Tip: automated and manual modes\". It isn't shown on screen: the " +
          "beacon is a dot with no words of its own, and screen readers announce this name when it is reached. Each beacon " +
          "on a page gets its own.",
      },
    ],
  },
  "Overlay/Popover": {
    // The surface alone (<cu-popover>), its content projected. The component that opens it makes it a native pop-up
    // (the popover attribute on cu-popover) and places it below its control; on its own it shows as a plain surface.
    // The Figma slot Content is the default slot: what the popover shows (a coach mark's words and Got it, a breakdown,
    // a menu).
  },
  "Overlay/Dialog": {
    // <cu-dialog> wraps a native <dialog>, named by its title (a heading). open (no Figma property: Figma draws the panel
    // open) and openChange form a two-way pair: in Angular one model(), [(open)]. True opens it with showModal(): the
    // page behind is inert and the scrim (surface/scrim) is its backdrop; focus moves into it: the first field of its
    // content (or the one marked autofocus), otherwise the main button; in the warning tone, the secondary button (the
    // least destructive action). False closes it, and focus goes back to what had it before. In Figma the Buttons are
    // exposed instances; in code the main and secondary Buttons' words are inputs, and the third is a cu-button the
    // application places in the slot actions. The Figma slot Content is the default slot.
    // Placement bottom only: a tap on the scrim closes it too, except in the warning tone, which always shows the
    // secondary button; focus starts on the chosen option when the first field is one of a group; and the page behind
    // doesn't scroll. The autofocus attribute on the dialog itself starts focus on its title, for content with nothing to
    // fill in that is to be read first.
    notInCode: {
      "Show third button": "In code the application places a secondary Button in the dialog's actions slot, or doesn't.",
    },
    members: [
      { input: "open", note: "Whether the dialog is open: true shows it modally over the page, false closes it." },
      {
        event: "openChange",
        note:
          "The user closed the dialog: Escape, the close button or the secondary button, or a tap outside one at the bottom " +
          "(always false). With open, one two-way pair. Never reported for the main button, which reports primary.",
      },
      { input: "primaryLabel", note: "The main button's words, naming the action, such as Apply or Delete scenario. In Figma the exposed Primary Button's Label." },
      { input: "secondaryLabel", note: "The secondary button's words. Default: Cancel. In Figma the exposed Secondary Button's Label." },
      { input: "primaryDisabled", note: "Whether the main button is disabled, such as until something has changed." },
      { event: "primary", note: "The main button was activated. The dialog stays open: the application decides what follows, and closes it." },
      {
        slot: "actions",
        note:
          "A third way to answer, when the question has one: a cu-button (secondary, sm), in the row between the main " +
          "button and the secondary one, such as Discard and switch between Save as scenario and Cancel. The application " +
          "decides what it does, and closes the dialog. In Figma the exposed Third Button, shown by Show third button.",
      },
    ],
  },
  "Navigation/Page title": {
    // The title is the page's one h1. The mode toggle is a cu-segmented-control (md, its options CHOICES.modes's words,
    // named Mode) and the beacon a cu-coach-mark with the modes' tip (definitions/tips.ts). mode and modeChange form a
    // two-way pair: in Angular one model(), [(mode)]. Narrower than the title and the toggle side by side, the toggle and
    // its beacon move under the title, at the left.
    members: [
      { input: "mode", note: "Which mode is selected: first (Automated) or second (Manual), the Segmented control's Selected." },
      { event: "modeChange", note: "The user chose the other mode on the toggle: first | second. With mode, one two-way pair." },
    ],
  },
  "Navigation/Header link": {
    // A native link: the icon (a picture, hidden from screen readers) over its label, which names it. Narrow, inside the
    // App header, the label is hidden on screen and stays its name.
    members: [{ input: "href", note: "The address it goes to, such as the application's messages page or its placeholder page." }],
  },
  "Navigation/Top item": {
    // A native link when it has no links (Show chevron off); otherwise a disclosure: a native button (aria-expanded,
    // aria-controls) with the label and the chevron, and a cu-popover 200 wide shown as a native pop-up below it (left
    // edges aligned) holding a list of links, not an application menu. expanded (the variant property Expanded) and
    // expandedChange form a two-way pair: in Angular one model(), [(expanded)]. Current marks it with aria-current="true"
    // (its section holds the page); the link in its menu to the page itself carries aria-current="page".
    notInCode: {
      "Show chevron": "Code shows the chevron exactly when the item has links (a menu); an item without links is a plain link.",
    },
    members: [
      {
        event: "expandedChange",
        note:
          "The user opened or closed the menu: a click, Enter or Space on the item; Escape, a click outside, Tab past its " +
          "last link or opening another pop-up closes it. Focus returns to the item after Escape.",
      },
      { input: "href", note: "Where the item goes when it has no links." },
      {
        input: "links",
        note:
          "The menu's links, in order: each its words and address, one of them marked current when it is the page itself. " +
          "With links, the item opens a menu; without, it is a link.",
      },
    ],
  },
  "Navigation/App header": {
    // A <header> (the page's banner). The mark and the name are one link when the screen gives a home address, plain
    // otherwise; the mark is a picture (its letter isn't read), the name its words. The global features are a list of
    // cu-header-link; the top items a <nav> (named by label) of cu-top-item. In Figma the features and the items are
    // exposed instances; in code they are lists. Narrow, the features hide their labels, then the product's name hides
    // (the mark stays), and the top items scroll sideways.
    notInCode: {
      "Show item 5": "Code takes a list of top items, as many as given.",
      "Show item 6": "Code takes a list of top items, as many as given.",
    },
    members: [
      { input: "homeHref", note: "The address of the application's first screen. With one, the mark and the name link to it." },
      { input: "features", note: "The global features, in order: each its icon (a Header link's Icon), words and address." },
      { input: "items", note: "The top items, in order: each its words and either an address or links (a menu), and whether it is current." },
      { input: "label", note: "The top items' navigation name for screen readers. Default: Main." },
    ],
  },
  "Navigation/Section tab": {
    // A native link. Selected gives it aria-current="page".
    members: [{ input: "href", note: "The address of its section." }],
  },
  "Navigation/Section tabs": {
    // A <nav> (named by label) of cu-section-tab, as a list. Narrow, the bar scrolls sideways with the selected tab in
    // view.
    notInCode: {
      "Show tab 3": "Code takes a list of tabs, as many as given.",
      "Show tab 4": "Code takes a list of tabs, as many as given.",
      "Show tab 5": "Code takes a list of tabs, as many as given.",
      "Show tab 6": "Code takes a list of tabs, as many as given.",
      "Show tab 7": "Code takes a list of tabs, as many as given.",
      "Show tab 8": "Code takes a list of tabs, as many as given.",
    },
    members: [
      { input: "tabs", note: "The tabs, in order: each its words and address." },
      { input: "selected", note: "The selected tab's position in tabs, from 0." },
      { input: "label", note: "The tabs' navigation name for screen readers. Default: Sections." },
    ],
  },
  "Navigation/Screen header": {
    // A <header> (the page's banner), a block as wide as its container: the application places it. The title is an <h1>,
    // the subtitle a line of the same heading group. The mark is a picture named by productName. Back and Messages are
    // native buttons; Messages is named with its count ("Messages, 1 new"). Main shows the mark and Messages, detail shows
    // Back and the subtitle; the properties of the other kind do nothing. Under a phone's notch the bar fills the space and
    // what it holds keeps clear of it (env(safe-area-inset-…), which has a value only when the page's viewport says
    // viewport-fit=cover).
    members: [
      { input: "productName", note: "The product's name, for screen readers: the mark's words. Default: Product name." },
      { input: "backLabel", note: "Where Back goes, for screen readers, such as Back to Taxable brokerage. Default: Back." },
      { event: "back", note: "Back was activated. The application goes one step back, and keeps what was entered." },
      { event: "messages", note: "Messages was activated." },
    ],
  },
  "Navigation/Bottom navigation": {
    // A <nav> (named by label) holding a list of native links, a block as wide as its container: the application places
    // it. Where the places don't fit side by side they take a second row. The current one has aria-current="page". Over a phone's home bar the surface fills the space and the links keep
    // clear of it (env(safe-area-inset-…), which has a value only when the page's viewport says viewport-fit=cover).
    notInCode: {
      "Show item 4": "Code takes a list of items, as many as given.",
      "Show item 5": "Code takes a list of items, as many as given.",
      Current: "Code marks the current item by its position: the input current.",
    },
    members: [
      { input: "items", note: "The places, in order: each its icon, words and address." },
      { input: "current", note: "The current place's position in items, from 0." },
      { input: "label", note: "The navigation's name for screen readers. Default: Main." },
    ],
  },
  "Data/Account card": {
    // One native link, or a button when it has no address, around the whole card, named by its words in reading order:
    // name, "ending in" the number's digits, balance, mix, badge. In Figma the badge is an exposed Badge; in code the
    // application places a cu-badge. A list of cards is the application's: a <ul> under its heading.
    notInCode: { "Show badge": "In code the application places a Badge in the card's badge slot, or doesn't." },
    members: [
      { input: "href", note: "The account's address. Without one the card is a button." },
      { event: "press", note: "The card, without an address, was activated." },
      { slot: "badge", note: "The account's badge (a cu-badge), such as its remaining RMD." },
    ],
  },
};
