// The Components page: Foundry's scaffold (@mcasey10/foundry/plugin/library/pages/components.ts) draws the page frame,
// its header, each section's title and description (content/figma.ts) and each component's usage note from
// definitions/docs.ts; Copper builds its components into the sections. Nothing here is deleted and redrawn: the
// sections, the component sets and the preview rows are matched by name and updated in place, so instances stay linked.
// Under each component set, three preview rows of instances show it in the other three combinations of theme and
// density (the set itself is in Patina at the Default density, the page's modes): each row is a frame with its Color
// and Density modes set. A section holds one or more components, each as its set (or its single component), its
// "Previews/<name>" frame and its usage note; a frame still named "Previews" (from before a section held two) is renamed
// in place, so its instances stay linked. A preview instance whose set's text default doesn't fit its variant gets its
// own values (PREVIEW_PROPERTIES): Amount input's shares previews show 12.500, not the set's $1,250.00, and each lot row
// shows a fictional lot. A preview entry may name a "Preview" beside its variant properties: a second instance of the
// same variant with other values (the read-only lot row). The row components (the lot table's parts, Details row, Fund
// row, Fund table header) stack their preview instances, as rows of a table; the others line them up side by side. Slots
// in previews are filled: each Lot details table preview holds two lots, and each expanded Details row preview holds a
// long-term and a short-term table and then a Lot detail totals (before any shares are chosen, as its lots show). The
// Fund table header's preview rows also show it over two Fund rows, as a fund list. A composite is built after the sets
// it nests: the Data section builds Badge, Lot detail header, Lot detail row, Lot details table, Lot detail totals,
// Details row, Fund row, then Fund table header (its previews hold Fund rows), the Summary banner (which nests Figures and
// Links, so the Controls section builds Link first) and the Allocation stacked bar (its previews stacked, as a scenario
// shows its bars). The Feedback section builds Notice, which nests the link Button: its previews show the degraded-mode
// notice, an advisory note, and the notice without its title and without its action. Link and Radio follow Checkbox in
// the Controls section, and the bar follows the banner, each added at the end of its section so the earlier ones keep
// their places. The Overlay section, last, holds the Popover (a single component with a slot; previews without and with
// its accent); it is built before the Coach mark, which nests it and follows Notice in the Feedback section. The coach
// mark's set sits in a frame of its own that leaves room on the left for its variants' tips, which lie outside the
// beacon (each tip's right edge is its beacon's), and its previews show the closed beacon at rest, hovered and focused,
// then an open coach mark in a frame of its own, its tip with the automated and manual modes' words. Since the Kebab menu
// (Controls) and the Expandable detail (Data, which the Summary banner nests) nest the Popover too, the Overlay section and
// its Popover are built first of all: a section placed past the end lands last and moves into place as the sections
// before it are made, so the page's order is unchanged. The Segmented control and the Kebab menu follow Radio in the
// Controls section (the kebab's set in a frame of its own that leaves room on the left for its menu, as the coach mark's);
// the Expandable detail goes at the end of the Data section but is built before the Summary banner, which nests it (a
// component placed past the end lands last, and the banner and the bar then take their places before it). The kebab's
// and the expandable detail's previews show the closed trigger at rest, hovered and focused, then an open one in a frame
// of its own: a scenario's Duplicate and Delete (open at rest, hovered and focused, so the items' states have instances
// to read), and the automated sale's breakdown. The Scenario card, which nests a Badge, a Kebab menu, Allocation stacked
// bars, a Notice and Buttons, is built last of all, at the end of the Data section; its previews show both modes side by
// side, as Scenario Analysis compares cards. Badge's previews add an info badge
// with the clock (Processing) and a success badge with the check (Executed); Notice's add the success notice for the
// sample order. The Dialog, which nests Buttons, is built once the Controls section's Button exists, after the Popover
// in the Overlay section; its Content slots are made once its set exists, before its previews, which show an sm dialog
// in each tone side by side: the default one as the set draws it, and a warning one whose words name its action (the
// slot's text fills the slot's width and wraps, so a longer sentence stays inside the panel). The
// Processing timeline and then the Summary card follow the Scenario card at the end of the Data section; the timeline's
// previews stack each Progress, and the card's stack the order's summary (with its account), the tax summary (success,
// with its message) and what happens next, a wider card whose slot holds a timeline. The card's Content slots are made
// once its set exists, before its previews. The Order fund row (which nests a Figure) and then the Order entry (a single
// component, which nests a Badge and holds Order fund rows in its Funds slot) follow the Summary card: the row's previews
// are two tables as screens show them, each under its screen's name, a header, the gain row, the loss row and the total
// with no gap: Review order's (Est. tax in every row) and Order submitted's (Show est tax off in every row); the entry's
// preview is the sample history's entry, its slot's default content the entry's rows. The Account group (which nests a Radio and a
// Badge and holds a Fund table header and Fund rows in its Funds slot) follows the Order entry, its Funds slots made once
// its set exists, before its previews: stacked, as a screen lists the accounts, the sale page's three (no chevron: the
// taxable account selected and open, the traditional IRA with its RMD badge, the Roth IRA under the pointer), then the lot
// page's read-only two (chevrons on: the taxable account selected and open, the traditional IRA's chevron under the
// pointer), then the taxable account open again, its slot holding the Fund table header and an automated, an active and
// an inactive Fund row, so every column of a fund shows inside a group (its default content stays the inactive rows).
// The Navigation section, last on the page, holds the shell: Page title (a single component that nests a Segmented
// control and a Coach mark, so it's built once the Controls and Feedback sections exist; its previews stacked, with and
// without the mode toggle), Header link (each icon at rest, then Messages under the pointer and focused), Top item (its
// set not clipping its open variants' menus, which lie below and to the right; its previews current, at rest, under the
// pointer and focused, then a plain link (Show chevron off: a boolean, so browsing variants doesn't show it), then the
// open ones in a frame of their own that leaves room for each menu), App header (a single
// component nesting Header links and Top items), Section tab (selected, at rest, under the pointer, focused) and Section
// tabs (a single component nesting Section tabs; its previews stacked, two tabs and six). The library's words are
// placeholders (definitions/words.ts).

import { Kit, pinModes } from "@mcasey10/foundry/plugin/core/helpers";
import { buildComponentsPage as buildScaffold, type ComponentsScaffold } from "@mcasey10/foundry/plugin/library/pages/components";
import {
  ensureComponentSet, ensureFrame, ensureInstance, ensureText, prune, setProps, variantOf, type ComponentSetSpec,
  type Props,
} from "@mcasey10/foundry/plugin/core/ensure";
import { roleVar, roleStyle } from "@mcasey10/foundry/plugin/core/roles";
import { buttonSpec } from "../components/button";
import { checkboxSpec } from "../components/checkbox";
import { linkSpec } from "../components/link";
import { radioSpec } from "../components/radio";
import { allocationBarSpec } from "../components/allocationBar";
import { textFieldSpec } from "../components/textField";
import { amountInputSpec } from "../components/amountInput";
import { badgeSpec } from "../components/badge";
import { detailsRowSpec, ensureLotDetails } from "../components/detailsRow";
import { dropImpactStatusVariants, fundRowSpec } from "../components/fundRow";
import { figureSpec } from "../components/figure";
import { summaryBannerSpec } from "../components/summaryBanner";
import { ensureLotDetailHeader } from "../components/lotDetailHeader";
import { lotDetailRowSpec } from "../components/lotDetailRow";
import { DEFAULT_LOTS, ensureLots, lotDetailsTableSpec, placeLots, sampleLot, type Lot } from "../components/lotDetailsTable";
import { bannerValues, fundRow as sampleRow, lotTotals, picksOf, PRICE_AS_OF } from "../../../definitions/sample";
import { lotDetailTotalsSpec } from "../components/lotDetailTotals";
import { ensureFundTableHeader } from "../components/fundTableHeader";
import { noticeSpec } from "../components/notice";
import { ensurePopover, slotOf as popoverSlot } from "../components/popover";
import { coachMarkSpec, TIP_X, TIP_Y } from "../components/coachMark";
import { segmentedControlSpec } from "../components/segmentedControl";
import { kebabMenuSpec, MENU_X, MENU_Y } from "../components/kebabMenu";
import { expandableDetailSpec, PANEL_Y } from "../components/expandableDetail";
import { ensureFunds, scenarioCardSpec } from "../components/scenarioCard";
import { dialogSpec, ensureContent } from "../components/dialog";
import { processingTimelineSpec, TIMELINE_WIDTH } from "../components/processingTimeline";
import { ensureCardContent, slotOf as cardSlot, summaryCardSpec } from "../components/summaryCard";
import { orderFundRowSpec } from "../components/orderFundRow";
import { ensureOrderEntry } from "../components/orderEntry";
import { accountGroupSpec, ensureAccountFunds } from "../components/accountGroup";
import { ensurePageTitle } from "../components/pageTitle";
import { headerLinkSpec } from "../components/headerLink";
import { topItemSpec, NAV_MENU_WIDTH, NAV_MENU_Y } from "../components/topItem";
import { ensureAppHeader } from "../components/appHeader";
import { sectionTabSpec } from "../components/sectionTab";
import { ensureSectionTabs } from "../components/sectionTabs";
import { HEADER_FEATURES, SECTION_TABS, TOP_ITEMS } from "../../../definitions/words";
import { TIPS } from "../../../definitions/tips";
import { ORDER } from "../../../definitions/sample";
import { accountGroups, breakdownLines, CHOICES, orderEntries, orderPlaced, SCENARIO_MENU, STATUS_BADGES, summaryCards } from "../../../definitions/words";
import { space, setNum } from "@mcasey10/foundry/plugin/core/helpers";
import content from "../../../content/figma";

/** The component sets, for the pages built after this one (Foundations' density sample, the check rows). */
export interface Library {
  button: ComponentSetNode;
  checkbox: ComponentSetNode;
  link: ComponentSetNode;
  radio: ComponentSetNode;
  segmentedControl: ComponentSetNode;
  kebabMenu: ComponentSetNode;
  textField: ComponentSetNode;
  amountInput: ComponentSetNode;
  badge: ComponentSetNode;
  figure: ComponentSetNode;
  lotDetailHeader: ComponentNode;
  lotDetailRow: ComponentSetNode;
  lotDetailsTable: ComponentSetNode;
  lotDetailTotals: ComponentSetNode;
  detailsRow: ComponentSetNode;
  fundRow: ComponentSetNode;
  fundTableHeader: ComponentNode;
  summaryBanner: ComponentSetNode;
  allocationBar: ComponentSetNode;
  expandableDetail: ComponentSetNode;
  scenarioCard: ComponentSetNode;
  processingTimeline: ComponentSetNode;
  summaryCard: ComponentSetNode;
  orderFundRow: ComponentSetNode;
  orderEntry: ComponentNode;
  accountGroup: ComponentSetNode;
  notice: ComponentSetNode;
  coachMark: ComponentSetNode;
  popover: ComponentNode;
  dialog: ComponentSetNode;
  pageTitle: ComponentNode;
  headerLink: ComponentSetNode;
  topItem: ComponentSetNode;
  appHeader: ComponentNode;
  sectionTab: ComponentSetNode;
  sectionTabs: ComponentNode;
}

/** The preview rows under each set: a label, and the modes of its frame by token group. */
export const PREVIEW_ROWS: { label: string; modes: Record<string, string> }[] = [
  { label: "Patina · Compact", modes: { color: "Patina", density: "Compact" } },
  { label: "Reference · Default", modes: { color: "Reference", density: "Default" } },
  { label: "Reference · Compact", modes: { color: "Reference", density: "Compact" } },
];

/** A preview entry's extra key: a second instance of a variant, named "<variant>, <preview>". */
const PREVIEW = "Preview";

/**
 * The instances in each preview row: Button's kinds at both sizes; Checkbox unchecked and checked, at rest and disabled;
 * Text field's default, error and disabled at both sizes; Amount input in dollars at md (default, error, disabled), and at
 * sm in dollars and shares (default) and in shares with an error; Badge with each icon; Figure in each direction at the
 * medium size, then a large gain and a small impact; the Lot detail header; Lot detail
 * row's gain, loss and hold-period gain, and a read-only gain; Lot details table in both Terms; Lot detail totals in each
 * Direction; Details row collapsed, expanded and disabled; Fund row in each mode; the Fund table header; the Summary
 * banner for each account type with the sample sales, and the taxable one before an amount; Link at both sizes, and
 * hovered; Radio unchecked and checked, at rest and disabled; the Allocation stacked bar's three kinds at md, then the
 * current mix with its legend, and the current mix and the mix after the sale at sm; Notice in each
 * tone, and the warning without its title and without its action. A single component (no variants) has one entry with no
 * properties.
 */
export const PREVIEW_VARIANTS: Record<string, Props[]> = {
  "Controls/Button": [
    { Kind: "primary", Size: "md", State: "default" },
    { Kind: "primary", Size: "sm", State: "default" },
    { Kind: "secondary", Size: "md", State: "default" },
    { Kind: "secondary", Size: "sm", State: "default" },
    { Kind: "link", Size: "md", State: "default" },
    { Kind: "link", Size: "sm", State: "default" },
  ],
  "Controls/Checkbox": [
    { Checked: "false", State: "default" },
    { Checked: "true", State: "default" },
    { Checked: "false", State: "disabled" },
    { Checked: "true", State: "disabled" },
  ],
  "Controls/Link": [
    { Size: "md", State: "default" },
    { Size: "sm", State: "default" },
    { Size: "md", State: "hover" },
  ],
  "Controls/Radio": [
    { Checked: "true", State: "default" },
    { Checked: "false", State: "default" },
    { Checked: "true", State: "disabled" },
    { Checked: "false", State: "disabled" },
  ],
  "Input/Text field": [
    { Size: "md", State: "default", Content: "value" },
    { Size: "md", State: "error", Content: "value" },
    { Size: "md", State: "disabled", Content: "value" },
    { Size: "sm", State: "default", Content: "value" },
    { Size: "sm", State: "error", Content: "value" },
    { Size: "sm", State: "disabled", Content: "value" },
  ],
  "Input/Amount input": [
    { Unit: "dollars", Size: "md", State: "default" },
    { Unit: "dollars", Size: "md", State: "error" },
    { Unit: "dollars", Size: "md", State: "disabled" },
    { Unit: "dollars", Size: "sm", State: "default" },
    { Unit: "shares", Size: "sm", State: "default" },
    { Unit: "shares", Size: "sm", State: "error" },
  ],
  "Data/Badge": [
    { Tone: "warning", Icon: "warning" },
    { Tone: "warning", Icon: "clock" },
    { Tone: "neutral", Icon: "info" },
    { Tone: "info", Icon: "clock" },
    { Tone: "success", Icon: "check" },
  ],
  "Controls/Segmented control": [
    { Size: "md", Selected: "first", State: "default" },
    { Size: "md", Selected: "second", State: "default" },
    { Size: "sm", Selected: "first", State: "default" },
    { Size: "sm", Selected: "second", State: "default" },
  ],
  // The open menu is added after these, in a frame of its own (openMenu), so it covers nothing.
  "Controls/Kebab menu": [
    { Expanded: "false", State: "default" },
    { Expanded: "false", State: "hover" },
    { Expanded: "false", State: "focus" },
  ],
  // The open detail is added after these, in a frame of its own (openDetail), so it covers nothing.
  "Data/Expandable detail": [
    { Expanded: "false", State: "default" },
    { Expanded: "false", State: "hover" },
    { Expanded: "false", State: "focus" },
  ],
  "Data/Figure": [
    { Direction: "none", Size: "medium" },
    { Direction: "gain", Size: "medium" },
    { Direction: "loss", Size: "medium" },
    { Direction: "toward", Size: "medium" },
    { Direction: "away", Size: "medium" },
    { Direction: "gain", Size: "large" },
    { Direction: "toward", Size: "small" },
  ],
  "Data/Lot detail header": [{}],
  "Data/Lot detail row": [
    { Notice: "none", Direction: "gain" },
    { Notice: "none", Direction: "loss" },
    { Notice: "hold-period", Direction: "gain" },
    { Notice: "none", Direction: "gain", [PREVIEW]: "read-only" },
  ],
  "Data/Lot details table": [{ Term: "long-term" }, { Term: "short-term" }],
  "Data/Lot detail totals": [{ Direction: "none" }, { Direction: "gain" }, { Direction: "loss" }],
  "Data/Details row": [
    { Expanded: "false", State: "default" },
    { Expanded: "true", State: "default" },
    { Expanded: "false", State: "disabled" },
  ],
  "Data/Fund row": [{ Mode: "automated" }, { Mode: "active" }, { Mode: "inactive" }],
  "Data/Fund table header": [{}],
  "Data/Summary banner": [
    { "Account type": "taxable" },
    { "Account type": "traditional IRA" },
    { "Account type": "Roth IRA" },
    { "Account type": "taxable", [PREVIEW]: "before an amount" },
  ],
  "Data/Allocation stacked bar": [
    { Kind: "current", Size: "md" },
    { Kind: "target", Size: "md" },
    { Kind: "after", Size: "md" },
    { Kind: "current", Size: "md", [PREVIEW]: "with legend" },
    { Kind: "current", Size: "sm" },
    { Kind: "after", Size: "sm" },
  ],
  // Side by side, as Scenario Analysis compares cards: both show the system recommendation's figures, with each badge.
  "Data/Scenario card": [{ Mode: "automated" }, { Mode: "manual" }],
  // Stacked: each Progress, from the sample order's one step done to all four.
  "Data/Processing timeline": [{ Progress: "1" }, { Progress: "2" }, { Progress: "3" }, { Progress: "4" }],
  // Stacked: the order's summary (its account as the Detail), the tax summary (success, with its message), and what
  // happens next, holding a Processing timeline.
  "Data/Summary card": [{ Tone: "neutral" }, { Tone: "success" }, { Tone: "neutral", [PREVIEW]: "what happens next" }],
  // None of its own: its previews are two tables, added in frames of their own (orderTables): Review order's, with
  // Est. tax in every row, and Order submitted's, with Show est tax off in every row.
  "Data/Order fund row": [],
  // The sample history's entry (its slot's default content is that entry's rows).
  "Data/Order entry": [{}],
  // Stacked, as a screen lists the accounts: the sale page's three (no chevron), then the lot page's read-only two; last,
  // the taxable account open with an automated, an active and an inactive fund (fillAccount), so every column shows.
  "Data/Account group": [
    { Selected: "true", Expanded: "true", "Read only": "false", State: "default" },
    { Selected: "false", Expanded: "false", "Read only": "false", State: "default" },
    { Selected: "false", Expanded: "false", "Read only": "false", State: "hover" },
    { Selected: "true", Expanded: "true", "Read only": "true", State: "default" },
    { Selected: "false", Expanded: "false", "Read only": "true", State: "hover" },
    { Selected: "true", Expanded: "true", "Read only": "false", State: "default", [PREVIEW]: "every fund mode" },
  ],
  "Feedback/Notice": [
    { Tone: "warning" },
    { Tone: "neutral" },
    { Tone: "warning", [PREVIEW]: "without title" },
    { Tone: "warning", [PREVIEW]: "without action" },
    { Tone: "warning", [PREVIEW]: "narrow, three lines" },
    { Tone: "success" },
  ],
  // The open coach mark is added after these, in a frame of its own (openTip), so its tip covers nothing.
  "Feedback/Coach mark": [
    { Expanded: "false", State: "default" },
    { Expanded: "false", State: "hover" },
    { Expanded: "false", State: "focus" },
  ],
  "Overlay/Popover": [{}, { [PREVIEW]: "with accent" }],
  // Side by side: the sm dialog in each tone. The set shows every size.
  "Overlay/Dialog": [
    { Size: "sm", Tone: "default" },
    { Size: "sm", Tone: "warning" },
  ],
  // Stacked: the title with the mode toggle and its beacon, then without (the order screens and the history).
  "Navigation/Page title": [{}, { [PREVIEW]: "without mode toggle" }],
  // Each icon at rest, then Messages under the pointer (its label underlined) and focused.
  "Navigation/Header link": [
    { Icon: "search", State: "default" },
    { Icon: "help", State: "default" },
    { Icon: "messages", State: "default" },
    { Icon: "documents", State: "default" },
    { Icon: "profile", State: "default" },
    { Icon: "sign-out", State: "default" },
    { Icon: "messages", State: "hover" },
    { Icon: "messages", State: "focus" },
  ],
  // Then a plain link: Show chevron off (a boolean, not a variant). The open menus are added after these, in a frame of
  // their own (openNavMenu), so they cover nothing.
  "Navigation/Top item": [
    { Current: "true", Expanded: "false", State: "default" },
    { Current: "false", Expanded: "false", State: "default" },
    { Current: "false", Expanded: "false", State: "hover" },
    { Current: "false", Expanded: "false", State: "focus" },
    { Current: "false", Expanded: "false", State: "default", [PREVIEW]: "plain link" },
  ],
  "Navigation/App header": [{}],
  "Navigation/Section tab": [
    { Selected: "true", State: "default" },
    { Selected: "false", State: "default" },
    { Selected: "false", State: "hover" },
    { Selected: "false", State: "focus" },
  ],
  // Stacked: two tabs (the default), then six.
  "Navigation/Section tabs": [{}, { [PREVIEW]: "six tabs" }],
};

/** The warning preview's words: a question, a sentence in its slot, and a main button that names the action. Generic. */
const WARNING_DIALOG = {
  title: "Discard your changes?",
  text: "Your changes on this page haven't been saved. If you leave now, they're lost.",
  primary: "Discard changes",
};

/**
 * A Dialog preview's slot text fills the slot's width and wraps, as the main's placeholder does (written only where the
 * instance's text differs: a preview made before the placeholder wrapped). A warning preview's words in its slot and on
 * its main Button; the default preview keeps the set's.
 */
const fillDialog: Fill = async (dialog, props) => {
  const words = slotIn(dialog, "Content")?.findChild((n) => n.type === "TEXT" && n.name === "Text") as TextNode | null;
  if (words && words.layoutSizingHorizontal !== "FILL") words.layoutSizingHorizontal = "FILL";
  if (words && words.textAutoResize !== "HEIGHT") words.textAutoResize = "HEIGHT";
  if (props.Tone !== "warning") return;
  const primary = dialog.findOne((n) => n.type === "INSTANCE" && n.name === "Primary") as InstanceNode | null;
  if (primary) setProps(primary, { Label: WARNING_DIALOG.primary });
  if (words && words.characters !== WARNING_DIALOG.text) words.characters = WARNING_DIALOG.text;
};

/** The narrow notice preview's width (size/448's value): its body wraps to three lines beside the icon and the link. */
const NARROW_NOTICE = 448;

/** Sets whose preview instances stack, as rows of a table, rather than sit side by side. */
const STACKED_PREVIEWS = [
  "Data/Lot detail header", "Data/Lot detail row", "Data/Lot details table", "Data/Lot detail totals", "Data/Details row", "Data/Fund row",
  "Data/Fund table header", "Data/Summary banner", "Data/Allocation stacked bar", "Feedback/Notice", "Data/Processing timeline",
  "Data/Summary card", "Data/Order fund row", "Data/Account group", "Navigation/Page title", "Navigation/App header", "Navigation/Section tabs",
];

/**
 * An Account group preview's words and booleans (definitions/words.ts, from definitions/sample.ts): the selected one is
 * the taxable account (its slot's default rows are that account's); an unselected one at rest, or read only, the
 * traditional IRA with its RMD badge; under the pointer on the sale page, the Roth IRA. The chevron shows only on the lot
 * page (read only).
 */
function accountValues(p: Props): Record<string, string | boolean> {
  const readOnly = p["Read only"] === "true";
  const key = p.Selected === "true" ? "taxable" : p.State === "hover" && !readOnly ? "Roth IRA" : "traditional IRA";
  const a = accountGroups().find((x) => x.key === key)!;
  return {
    "Account name": a.accountName, "Account number": a.accountNumber, Allocation: a.allocation, Balance: a.balance,
    "Show badge": !!a.badge, "Show chevron": readOnly,
  };
}

/**
 * The Order fund row's preview tables, as screens show them: Review order's, with Est. tax in every row, and Order
 * submitted's, with Show est tax off in every row (the code's "Without est. tax" story). Each row of a table: its name,
 * its kind and the sample history's fund it shows (definitions/words.ts): the gain row, then the loss row.
 */
const ORDER_TABLES: { name: string; estTax: boolean }[] = [
  { name: "Review order", estTax: true },
  { name: "Order submitted", estTax: false },
];
const ORDER_TABLE_ROWS: { name: string; kind: string; fund?: number }[] = [
  { name: "Header", kind: "header" },
  { name: "Fund 1", kind: "row", fund: 0 },
  { name: "Fund 2", kind: "row", fund: 1 },
  { name: "Total", kind: "total" },
];

/** An Order fund row preview's values (the sample history's entry), by kind and fund, and its Show est tax. */
function orderRowValues(kind: string, fund: number | undefined, estTax: boolean): Record<string, string | boolean> {
  const entry = orderEntries()[0];
  if (kind === "total") return { Amount: entry.totals.totalSold, "Show est tax": estTax };
  if (kind !== "row" || fund === undefined) return { "Show est tax": estTax };
  const r = entry.rows[fund];
  return { Symbol: r.symbol, "Fund name": r.fundName, Method: r.method, Amount: r.amount, "Est tax": r.estTax, "Show est tax": estTax };
}

/**
 * The two tables, each in a frame of its own under its screen's name (Caption, as a preview row's), its rows stacked with
 * no gap, as the table draws them; a row's nested Figure takes its gain or loss and the direction its sign gives.
 */
const orderTables = (row: ComponentSetNode): More => async (kit, items, from) => {
  const frames: SceneNode[] = [];
  for (const [t, table] of ORDER_TABLES.entries()) {
    const frame = ensureFrame(items, table.name, { gap: space(kit, "space/8") }, from + t);
    const caption = await ensureText(kit, frame, "Caption", table.name, roleStyle("textLabel"), roleVar(kit, "textMuted"), 0);
    const rows = ensureFrame(frame, "Rows", { gap: space(kit, "space/0") }, 1);
    const placed: InstanceNode[] = [];
    for (const [i, r] of ORDER_TABLE_ROWS.entries()) {
      const inst = await ensureInstance(rows, r.name, variantOf(row, { Kind: r.kind }), i);
      setProps(inst, orderRowValues(r.kind, r.fund, table.estTax));
      if (r.kind === "row" && r.fund !== undefined) {
        const value = orderEntries()[0].rows[r.fund].gainLoss;
        const figure = inst.findOne((n) => n.type === "INSTANCE" && n.name === "Value" && n.parent?.name === "Gain loss") as InstanceNode | null;
        if (figure) setProps(figure, { Value: value, Direction: signDirection(value) });
      }
      placed.push(inst);
    }
    prune(rows, placed);
    prune(frame, [caption, rows]);
    frames.push(frame);
  }
  return frames;
};

/**
 * The last Account group preview ("every fund mode"): the taxable account open, its slot holding the Fund table header,
 * then an automated, an active and an inactive Fund row (the sample sale's, as the Fund row's own previews), each filling
 * the slot, in place of the default inactive rows, so every column of a fund shows inside a group. New names, so the
 * default rows ("Fund 1", "Fund 2") are removed rather than swapped.
 */
const fillAccount = (header: ComponentNode, fundRow: ComponentSetNode): Fill => async (group, p) => {
  if (p[PREVIEW] !== "every fund mode") return;
  const slot = slotIn(group, "Funds");
  if (!slot) return;
  const placed: InstanceNode[] = [await ensureInstance(slot, "Header", header, 0)];
  for (const [i, mode] of ["automated", "active", "inactive"].entries()) {
    const inst = await ensureInstance(slot, `${mode[0].toUpperCase()}${mode.slice(1)} fund`, variantOf(fundRow, { Mode: mode }), i + 1);
    setProps(inst, fundRowValues({ Mode: mode }));
    await fillFundRow(inst, { Mode: mode });
    placed.push(inst);
  }
  for (const inst of placed) if (inst.layoutSizingHorizontal !== "FILL") inst.layoutSizingHorizontal = "FILL";
  prune(slot, placed);
};

/** The Order entry preview's words: the sample history's entry (its rows are the slot's default content). */
function entryValues(): Record<string, string> {
  const e = orderEntries()[0];
  return {
    Date: e.date, "Order number": e.reference, "Total sold": e.totals.totalSold, "Net taxable gain": e.totals.netTaxableGain,
    "Est net tax": e.totals.estNetTax, "Effective rate": e.totals.effectiveRate, Settlement: e.settlement,
  };
}

/** A Summary card preview's words and booleans (definitions/words.ts), by tone and preview. */
function cardValues(p: Props): Record<string, string | boolean> {
  const cards = summaryCards();
  if (p[PREVIEW] === "what happens next") return { Title: cards.next.title };
  if (p.Tone === "success") return { Title: cards.tax.title, Message: cards.tax.message, "Show message": true };
  return { Title: cards.order.title, Detail: cards.order.detail, "Show detail": true };
}

/**
 * The "what happens next" card preview: as wide as the timeline and the slot's space/16 sides (an instance of a card is
 * resized to the width it's given; its width is no token), its slot holding a Processing timeline at the sample order's
 * progress, filling the slot, in place of the placeholder.
 */
const fillCard = (timeline: ComponentSetNode): Fill => async (card, p) => {
  if (p[PREVIEW] !== "what happens next") return;
  const wide = TIMELINE_WIDTH + 2 * 16;
  if (card.width !== wide) card.resize(wide, card.height);
  const slot = cardSlot(card);
  if (!slot) return;
  const placed = await ensureInstance(slot, "Processing timeline", variantOf(timeline, { Progress: String(ORDER.progress) }), 0);
  if (placed.layoutSizingHorizontal !== "FILL") placed.layoutSizingHorizontal = "FILL";
  prune(slot, [placed]);
};

/** A notice preview's words and booleans: the degraded-mode notice, or an advisory note (no action). Fictional. */
function noticeValues(p: Props): Record<string, string | boolean> {
  if (p.Tone === "success") {
    const placed = orderPlaced();
    return { Title: placed.title, Body: placed.body, "Show action": false };
  }
  if (p.Tone === "neutral") {
    return {
      Title: "About these estimates",
      Body: "Estimates use federal rates only and don't include state tax. A tax professional can help with your situation.",
      "Show action": false,
    };
  }
  return {
    Title: "Portfolio balancing is off",
    Body:
      p[PREVIEW] === "narrow, three lines"
        ? "No target allocation on file. This recommendation optimizes for tax impact only, not for your mix."
        : "No target allocation on file. This recommendation optimizes for tax impact only.",
    "Show title": p[PREVIEW] !== "without title",
    "Show action": p[PREVIEW] !== "without action",
  };
}

/** The degraded-mode notice's action words, on its exposed Button; the narrow preview's width. */
const fillNotice: Fill = async (notice, props) => {
  const button = notice.findOne((n) => n.type === "INSTANCE" && n.name === "Button") as InstanceNode | null;
  if (button) setProps(button, { Label: "Set target allocation" });
  if (props[PREVIEW] === "narrow, three lines" && notice.width !== NARROW_NOTICE) notice.resize(NARROW_NOTICE, notice.height);
};

/** A sample sale's totals for one fund (definitions/sample.ts) as Lot detail totals' text property values. */
function totalsPreview(fund: "growth" | "bond"): Record<string, string> {
  const t = lotTotals(picksOf("automated", fund));
  return {
    "Shares to sell": t.sharesToSell, "Total cost": t.totalCost, "Est gain loss": t.estGainLoss, "Est proceeds": t.estProceeds,
    "Price as of": t.priceAsOf, "Price per share": t.pricePerShare,
  };
}

/**
 * A totals preview's values, by Direction: dashes before any shares are chosen; a gain (the sample sale's 103.306
 * shares from the growth fund's short-term lot); a loss (its bond fund lot). The stories show the same figures.
 */
const TOTALS_PREVIEW: Record<string, Record<string, string>> = {
  none: { "Price as of": PRICE_AS_OF, "Price per share": totalsPreview("growth")["Price per share"] },
  gain: totalsPreview("growth"),
  loss: totalsPreview("bond"),
};

/** The sample sale's rows (definitions/sample.ts), by the preview's Mode: the growth fund, the bond fund, and the
 * international fund, not in the sale. */
const FUND_PREVIEW: Record<string, ReturnType<typeof sampleRow>> = {
  automated: sampleRow("growth", "automated"),
  active: sampleRow("bond", "automated"),
  inactive: sampleRow("international"),
};

/** A Fund row preview's text property values. */
function fundRowValues(p: Props): Record<string, string> {
  const r = FUND_PREVIEW[p.Mode];
  return { "Fund name": r.fundName, Symbol: r.symbol, Shares: r.shares, Balance: r.balance, "Sell amount": r.sellAmount || "—", "Est tax": r.estTax };
}

/** A Figure preview's value: the sample sale's figure of its direction. */
const FIGURE_PREVIEW: Record<string, string> = {
  none: FUND_PREVIEW.active.estTax,
  gain: FUND_PREVIEW.automated.estShortTermGains,
  loss: FUND_PREVIEW.active.estLongTermGains,
  toward: FUND_PREVIEW.automated.impact,
  away: FUND_PREVIEW.active.impact,
};

/** The direction a figure's text gives it: a gain or loss by its sign, none otherwise. */
const signDirection = (value: string) => (value.startsWith("+") ? "gain" : /^[\u2212-]/.test(value) ? "loss" : "none");

/**
 * Sets a Fund row preview's nested instances: each Figure's value and direction (the gains by their sign, the Impact by
 * its status), and the active row's Amount input to its sell amount.
 */
const fillFundRow: Fill = async (row, p) => {
  if (p.Mode === "inactive") return;
  const r = FUND_PREVIEW[p.Mode];
  const nested = (cell: string, name: string) =>
    row.findOne((n) => n.type === "INSTANCE" && n.name === name && n.parent?.parent?.name === cell) as InstanceNode | null;
  const figures: [string, string, string][] = [
    ["Short term gains", r.estShortTermGains, signDirection(r.estShortTermGains)],
    ["Long term gains", r.estLongTermGains, signDirection(r.estLongTermGains)],
    ["Impact", r.impact, r.impactStatus === "neutral" ? "none" : r.impactStatus],
  ];
  for (const [cell, value, direction] of figures) {
    const figure = nested(cell, "Value");
    if (figure) setProps(figure, { Value: value, Direction: direction });
  }
  const input = nested("Sell amount", "Amount input");
  if (input) setProps(input, { Value: r.sellAmount });
};

/** A Summary banner preview's sample values (definitions/sample.ts), by account type, or before an amount. */
function bannerSample(p: Props) {
  const sale = p["Account type"] === "traditional IRA" ? "traditionalIra" : p["Account type"] === "Roth IRA" ? "rothIra" : "automated";
  return bannerValues(sale, { beforeAnAmount: p[PREVIEW] === "before an amount" });
}

/** A Summary banner preview's text and boolean property values. */
function bannerPreviewValues(p: Props): Record<string, string | boolean> {
  const v = bannerSample(p);
  const props: Record<string, string | boolean> = { "Sale total": v.saleTotal, "Sale share": v.saleShare, "Est tax": v.estTax, "Show breakdown": v.showBreakdown };
  if (v.taxBracket) props["Tax bracket"] = v.taxBracket;
  if (v.ytdShortTerm) props["YTD short term"] = v.ytdShortTerm;
  if (v.ytdLongTerm) props["YTD long term"] = v.ytdLongTerm;
  if (v.incomeTaxRate) props["Income tax rate"] = v.incomeTaxRate;
  if (v.penalty) props.Penalty = v.penalty;
  return props;
}

/** Sets a Summary banner preview's Figures: each gain by its sign, each impact line by its status. */
const fillBanner: Fill = async (banner, p) => {
  const v = bannerSample(p);
  const set = (column: string, name: string, value: string | undefined, direction: string) => {
    const figure = banner.findOne((n) => n.type === "INSTANCE" && n.name === name && n.parent?.parent?.name === column) as InstanceNode | null;
    if (figure && value !== undefined) setProps(figure, { Value: value, Direction: direction });
  };
  set("Short term gains", "Figure", v.estShortTermGains, signDirection(v.estShortTermGains ?? ""));
  set("Long term gains", "Figure", v.estLongTermGains, signDirection(v.estLongTermGains ?? ""));
  set("Gain loss", "Figure", v.estGainLoss, signDirection(v.estGainLoss ?? ""));
  set("Impact", "Line 1", v.impact1, v.impact1Status === "neutral" ? "none" : v.impact1Status);
  set("Impact", "Line 2", v.impact2, v.impact2Status === "neutral" ? "none" : v.impact2Status);
};

/** A lot row preview's values: the default lot of its variant, read-only when the entry says so. */
function lotValues(p: Props): Record<string, string | boolean> {
  const lot = DEFAULT_LOTS.find((l) => l.props.Notice === p.Notice && l.props.Direction === p.Direction) ?? DEFAULT_LOTS[0];
  if (p[PREVIEW] !== "read-only") return lot.values;
  return { ...lot.values, "Shares to sell": "120.000", "Show shares input": false, "Show read-only shares": true };
}

/**
 * Property values set on preview instances, by set, where the set's one default doesn't fit the variant: Amount input's
 * Value default is in dollars, so its shares previews show a share count, formatted as code formats it; each lot row
 * shows a fictional lot.
 */
export const PREVIEW_PROPERTIES: Record<string, (props: Props) => Record<string, string | boolean> | undefined> = {
  "Controls/Link": (p) => ({ Label: p.Size === "sm" ? "Target allocation" : "Transaction history" }),
  "Controls/Radio": (p) => ({ Label: p.Checked === "true" ? "MinTax" : "Spec ID" }),
  "Controls/Segmented control": (p) => {
    const [first, second] = (p.Size === "md" ? CHOICES.modes : CHOICES.priority).options;
    return { "Label 1": first, "Label 2": second };
  },
  "Data/Expandable detail": () => ({ Label: "Breakdown" }),
  "Data/Badge": (p) =>
    p.Tone === "info" ? { Label: STATUS_BADGES.Processing.label } : p.Tone === "success" ? { Label: STATUS_BADGES.Executed.label } : undefined,
  "Data/Allocation stacked bar": (p) => (p[PREVIEW] === "with legend" ? { "Show legend": true } : undefined),
  "Input/Amount input": (p) => (p.Unit === "shares" ? { Value: "12.500" } : undefined),
  "Data/Figure": (p) => ({ Value: FIGURE_PREVIEW[p.Direction] }),
  "Data/Fund row": fundRowValues,
  "Data/Summary banner": bannerPreviewValues,
  "Data/Lot detail row": lotValues,
  "Data/Lot detail totals": (p) => TOTALS_PREVIEW[p.Direction],
  "Feedback/Notice": noticeValues,
  "Overlay/Popover": (p) => (p[PREVIEW] === "with accent" ? { "Show accent": true } : undefined),
  "Overlay/Dialog": (p) => (p.Tone === "warning" ? { Title: WARNING_DIALOG.title } : undefined),
  "Data/Summary card": cardValues,
  "Data/Order entry": entryValues,
  "Data/Account group": accountValues,
  "Navigation/Page title": (p) => (p[PREVIEW] === "without mode toggle" ? { "Show mode toggle": false } : undefined),
  "Navigation/Header link": (p) => ({ Label: HEADER_FEATURES.find((f) => f.icon === p.Icon)?.label ?? "Label" }),
  "Navigation/Top item": (p): Record<string, string | boolean> =>
    p[PREVIEW] === "plain link" ? { Label: TOP_ITEMS[2], "Show chevron": false } : { Label: p.Current === "true" ? TOP_ITEMS[0] : TOP_ITEMS[1] },
  "Navigation/Section tab": (p) => ({ Label: p.Selected === "true" ? SECTION_TABS[0] : SECTION_TABS[1] }),
  "Navigation/Section tabs": (p) =>
    p[PREVIEW] === "six tabs" ? { "Show tab 3": true, "Show tab 4": true, "Show tab 5": true, "Show tab 6": true } : undefined,
};

/**
 * The lots each Lot details table preview holds, by Term: two each, the growth fund's (the stories show all of them): its
 * two oldest long-term lots; its short-term lot with the lowest gain and the one that becomes long-term soon.
 */
export const PREVIEW_LOTS: Record<string, Lot[]> = {
  "long-term": [sampleLot("gain"), sampleLot("secondGain")],
  "short-term": [sampleLot("shortTermGain"), sampleLot("holdPeriod")],
};

/** Fills a preview instance's slot. */
type Fill = (instance: InstanceNode, props: Props) => Promise<void>;

/** The instance's slot named `name`, if it has one. */
const slotIn = (instance: InstanceNode, name: string) => instance.findChild((n) => n.name === name) as FrameNode | null;

/** Places a Lot details table's preview lots in its "Lots" slot. */
const fillTable = (row: ComponentSetNode): Fill => async (table, p) => {
  const slot = slotIn(table, "Lots");
  if (slot) await placeLots(row, slot, PREVIEW_LOTS[p.Term]);
};

/**
 * Places a long-term and a short-term table, each with its lots, then the totals (before any shares are chosen, as the
 * lots' fields show), in an expanded Details row's "Lot details" slot.
 */
const fillDetails = (tableSet: ComponentSetNode, row: ComponentSetNode, totalsSet: ComponentSetNode): Fill => async (details, p) => {
  if (p.Expanded !== "true") return;
  const slot = slotIn(details, "Lot details");
  if (!slot) return;
  const placed: InstanceNode[] = [];
  for (const [i, term] of ["long-term", "short-term"].entries()) {
    const table = await ensureInstance(slot, term === "long-term" ? "Long-term" : "Short-term", variantOf(tableSet, { Term: term }), i);
    if (table.layoutSizingHorizontal !== "FILL") table.layoutSizingHorizontal = "FILL";
    await fillTable(row)(table, { Term: term });
    placed.push(table);
  }
  const totals = await ensureInstance(slot, "Totals", variantOf(totalsSet, { Direction: "none" }), 2);
  if (totals.layoutSizingHorizontal !== "FILL") totals.layoutSizingHorizontal = "FILL";
  setProps(totals, TOTALS_PREVIEW.none);
  placed.push(totals);
  prune(slot, placed);
};

/** More instances in a preview row after the set's own: added at `from` in the row's "Instances" frame. */
type More = (kit: Kit, items: FrameNode, from: number) => Promise<SceneNode[]>;

/** The Fund table header over an automated and an active Fund row, with no gap, as a fund list shows them. */
const fundList = (header: ComponentNode, fundRow: ComponentSetNode): More => async (kit, items, from) => {
  const list = ensureFrame(items, "Fund list", { gap: space(kit, "space/0") }, from);
  const parts: SceneNode[] = [await ensureInstance(list, header.name, header, 0)];
  for (const [i, mode] of ["automated", "active"].entries()) {
    const variant = variantOf(fundRow, { Mode: mode });
    const row = await ensureInstance(list, variant.name, variant, i + 1);
    setProps(row, fundRowValues({ Mode: mode }));
    await fillFundRow(row, { Mode: mode });
    parts.push(row);
  }
  prune(list, parts);
  return [list];
};

/**
 * The open coach mark: an expanded instance in a frame of its own that leaves room for its tip, on the left (the tip's
 * right edge is the beacon's) and below, so the tip covers nothing in the row. Its tip shows the automated and manual
 * modes' words (definitions/tips.ts), edited in place in the tip's slot, as a designer does.
 */
const openTip = (coachMark: ComponentSetNode): More => async (kit, items, from) => {
  const zero = space(kit, "space/0");
  const frame = ensureFrame(items, "Open tip", { direction: "HORIZONTAL", align: "MIN", gap: zero, padding: zero }, from);
  const variant = variantOf(coachMark, { Expanded: "true", State: "default" });
  const instance = await ensureInstance(frame, variant.name, variant, 0);
  prune(frame, [instance]);
  const tip = instance.findChild((n) => n.type === "INSTANCE" && n.name === "Tip") as InstanceNode | null;
  const slot = tip ? popoverSlot(tip) : null;
  const words = slot?.findChild((n) => n.type === "TEXT" && n.name === "Tip text") as TextNode | null;
  if (words && words.characters !== TIPS.modes.words) words.characters = TIPS.modes.words;
  // Positions, not design values: the room the tip takes left of and below the 24px beacon.
  setNum(frame, "paddingLeft", -TIP_X);
  setNum(frame, "paddingBottom", Math.max(0, TIP_Y + (tip ? tip.height : 0) - instance.height));
  return [frame];
};

/**
 * The open kebab menus: an expanded instance in each State (at rest, the pointer on Item 2, Item 1 focused as a menu
 * opened by the keyboard), side by side in a frame of their own that leaves room for each menu, on the left (a menu's
 * right edge is its button's) and below, so no menu covers anything in the row. Their items show a scenario's Duplicate
 * and Delete (definitions/words.ts), edited in place in each menu's slot, as a designer does.
 */
const openMenu = (kebab: ComponentSetNode): More => async (kit, items, from) => {
  const zero = space(kit, "space/0");
  const frame = ensureFrame(items, "Open menu", { direction: "HORIZONTAL", align: "MIN", gap: zero, padding: zero }, from);
  const placed: InstanceNode[] = [];
  let tallest = 0;
  for (const [i, state] of ["default", "hover", "focus"].entries()) {
    const variant = variantOf(kebab, { Expanded: "true", State: state });
    const instance = await ensureInstance(frame, variant.name, variant, i);
    const menu = instance.findChild((n) => n.type === "INSTANCE" && n.name === "Menu") as InstanceNode | null;
    // The words only: the items' frames and looks are the main's.
    for (const [j, words] of SCENARIO_MENU.items.entries()) {
      const label = menu?.findOne((n) => n.type === "TEXT" && n.name === "Label" && n.parent?.name === `Item ${j + 1}`) as TextNode | null;
      if (label && label.characters !== words) label.characters = words;
    }
    tallest = Math.max(tallest, MENU_Y + (menu ? menu.height : 0) - instance.height);
    placed.push(instance);
  }
  prune(frame, placed);
  // Positions, not design values: the room each menu takes left of and below its 24px button.
  setNum(frame, "paddingLeft", -MENU_X);
  setNum(frame, "itemSpacing", -MENU_X);
  setNum(frame, "paddingBottom", Math.max(0, tallest));
  return [frame];
};

/**
 * The open expandable detail: an expanded instance (Label Breakdown) in a frame of its own that leaves room for its panel,
 * on the right and below, so the panel covers nothing in the row. Its panel holds the automated sale's breakdown
 * (definitions/words.ts), one line per figure, edited in place in the panel's slot, as a designer does.
 */
const openDetail = (detail: ComponentSetNode): More => async (kit, items, from) => {
  const zero = space(kit, "space/0");
  const frame = ensureFrame(items, "Open detail", { direction: "HORIZONTAL", align: "MIN", gap: zero, padding: zero }, from);
  const variant = variantOf(detail, { Expanded: "true", State: "default" });
  const instance = await ensureInstance(frame, variant.name, variant, 0);
  setProps(instance, { Label: "Breakdown" });
  prune(frame, [instance]);
  const panel = instance.findChild((n) => n.type === "INSTANCE" && n.name === "Panel") as InstanceNode | null;
  const words = breakdownLines().map((l) => `${l.label}: ${l.figure}`).join("\n");
  const text = panel ? popoverSlot(panel)?.findChild((n) => n.type === "TEXT" && n.name === "Detail text") as TextNode | null : null;
  if (text && text.characters !== words) text.characters = words;
  // Positions, not design values: the room the panel takes right of and below the trigger's line.
  setNum(frame, "paddingRight", Math.max(0, (panel ? panel.width : 0) - instance.width));
  setNum(frame, "paddingBottom", Math.max(0, PANEL_Y + (panel ? panel.height : 0) - instance.height));
  return [frame];
};

/**
 * The open top items: an expanded instance in each State (at rest, the pointer on Link 2, Link 1 focused as a menu opened
 * by the keyboard), side by side in a frame of their own that leaves room for each menu, on the right (a menu's left
 * edge is its item's) and below, so no menu covers anything in the row. Their links keep the main's placeholder words.
 */
const openNavMenu = (topItem: ComponentSetNode): More => async (kit, items, from) => {
  const zero = space(kit, "space/0");
  const frame = ensureFrame(items, "Open menu", { direction: "HORIZONTAL", align: "MIN", gap: zero, padding: zero }, from);
  const placed: InstanceNode[] = [];
  let tallest = 0;
  for (const [i, state] of ["default", "hover", "focus"].entries()) {
    const variant = variantOf(topItem, { Current: "false", Expanded: "true", State: state });
    const instance = await ensureInstance(frame, variant.name, variant, i);
    setProps(instance, { Label: TOP_ITEMS[1] });
    const menu = instance.findChild((n) => n.type === "INSTANCE" && n.name === "Menu") as InstanceNode | null;
    tallest = Math.max(tallest, NAV_MENU_Y + (menu ? menu.height : 0) - instance.height);
    placed.push(instance);
  }
  prune(frame, placed);
  // Positions, not design values: the room each menu takes right of and below its item.
  setNum(frame, "itemSpacing", NAV_MENU_WIDTH);
  setNum(frame, "paddingRight", NAV_MENU_WIDTH);
  setNum(frame, "paddingBottom", Math.max(0, tallest));
  return [frame];
};

/** The "Previews/<name>" frame at `index` in a section: one row per PREVIEW_ROWS entry, each with its modes set. */
async function previews(kit: Kit, section: FrameNode, index: number, main: ComponentSetNode | ComponentNode, fill?: Fill, more?: More) {
  const name = `Previews/${main.name}`;
  const legacy = section.children.find((c) => c.type === "FRAME" && c.name === "Previews");
  if (legacy && !section.children.some((c) => c.name === name)) legacy.name = name;
  const frame = ensureFrame(section, name, { gap: roleVar(kit, "spaceLg") }, index);
  const rows: SceneNode[] = [];
  for (const [i, { label, modes }] of PREVIEW_ROWS.entries()) {
    const row = ensureFrame(
      frame,
      `Preview/${label}`,
      {
        gap: roleVar(kit, "spaceMd"),
        padding: roleVar(kit, "space2xl"),
        fill: roleVar(kit, "surface"),
        stroke: roleVar(kit, "border"),
        radius: roleVar(kit, "radiusMd"),
      },
      i
    );
    pinModes(kit, row, modes);
    const caption = await ensureText(kit, row, "Caption", label, roleStyle("textLabel"), roleVar(kit, "textMuted"), 0);
    const stacked = STACKED_PREVIEWS.indexOf(main.name) >= 0;
    const items = ensureFrame(row, "Instances", stacked ? { gap: roleVar(kit, "spaceMd") } : { direction: "HORIZONTAL", align: "CENTER", gap: roleVar(kit, "space2xl") }, 1);
    const instances: SceneNode[] = [];
    for (const [j, props] of PREVIEW_VARIANTS[main.name].entries()) {
      const { [PREVIEW]: preview, ...variantProps } = props;
      const variant = main.type === "COMPONENT_SET" ? variantOf(main, variantProps) : main;
      const instance = await ensureInstance(items, preview ? `${variant.name}, ${preview}` : variant.name, variant, j);
      const values = PREVIEW_PROPERTIES[main.name]?.(props);
      if (values) setProps(instance, values);
      await fill?.(instance, props);
      instances.push(instance);
    }
    if (more) instances.push(...(await more(kit, items, instances.length)));
    prune(items, instances);
    prune(row, [caption, items]);
    rows.push(row);
  }
  prune(frame, rows);
}

/**
 * One component in a section, from `index`: its set, its preview rows, then its usage note. `after` finishes the set
 * before its previews are made (the slots); `fill` fills each preview instance's slot.
 */
async function component(
  kit: Kit,
  page: PageNode,
  scaffold: ComponentsScaffold,
  section: FrameNode,
  index: number,
  spec: ComponentSetSpec,
  after?: (set: ComponentSetNode) => Promise<void>,
  fill?: Fill
) {
  const set = await ensureComponentSet(kit, page, section, index, spec);
  await after?.(set);
  await previews(kit, section, index + 1, set, fill);
  await scaffold.usage(section, index + 2, set.name);
  return set;
}

/** Copper's sections and components, in order. */
async function sections(kit: Kit, page: PageNode, scaffold: ComponentsScaffold): Promise<Library> {
  // The Overlay section first: the Kebab menu, the Expandable detail (and so the Summary banner) and the coach mark nest
  // the Popover (a single component). Placed past the end, it lands last and moves into place as the sections before it
  // are made.
  const overlay = await scaffold.section(5, "Overlay");
  const popover = await ensurePopover(kit, page, overlay, 1);
  await previews(kit, overlay, 2, popover);
  await scaffold.usage(overlay, 3, popover.name);

  const controls = await scaffold.section(1, "Controls");
  const button = await component(kit, page, scaffold, controls, 1, buttonSpec(kit));
  const checkbox = await component(kit, page, scaffold, controls, 4, checkboxSpec(kit));
  const link = await component(kit, page, scaffold, controls, 7, linkSpec(kit));
  const radio = await component(kit, page, scaffold, controls, 10, radioSpec(kit));
  const segmentedControl = await component(kit, page, scaffold, controls, 13, segmentedControlSpec(kit));
  // The kebab menu in a frame of its own that leaves room on the left for its open variants' menus (each menu's right edge
  // is its button's), the set not clipping them.
  const kebabHolder = ensureFrame(controls, "Set/Controls/Kebab menu", { direction: "HORIZONTAL", align: "MIN", gap: space(kit, "space/0"), padding: space(kit, "space/0") }, 16);
  setNum(kebabHolder, "paddingLeft", -MENU_X);
  const kebabMenu = await ensureComponentSet(kit, page, kebabHolder, 0, kebabMenuSpec(kit, { popover }));
  if (kebabMenu.clipsContent) kebabMenu.clipsContent = false;
  await previews(kit, controls, 17, kebabMenu, undefined, openMenu(kebabMenu));
  await scaffold.usage(controls, 18, kebabMenu.name);

  // The Dialog, which nests the Button: after the Popover in the Overlay section, its Content slots made once its set
  // exists, before its previews.
  const dialog = await component(kit, page, scaffold, overlay, 4, dialogSpec(kit, { button }), (set) => ensureContent(kit, set), fillDialog);

  const input = await scaffold.section(2, "Input");
  const textField = await component(kit, page, scaffold, input, 1, textFieldSpec(kit));
  const amountInput = await component(kit, page, scaffold, input, 4, amountInputSpec(kit));

  const data = await scaffold.section(3, "Data");
  const badge = await component(kit, page, scaffold, data, 1, badgeSpec(kit));
  // Figure, a leaf the Fund row (and the Summary banner) nest.
  const figure = await component(kit, page, scaffold, data, 4, figureSpec(kit));
  // The lot table's parts, leaves first: the header (a single component), the row, the table.
  const lotDetailHeader = await ensureLotDetailHeader(kit, page, data, 7);
  await previews(kit, data, 8, lotDetailHeader);
  await scaffold.usage(data, 9, lotDetailHeader.name);
  const lotDetailRow = await component(kit, page, scaffold, data, 10, lotDetailRowSpec(kit, { amountInput, checkbox }));
  const lotDetailsTable = await component(
    kit, page, scaffold, data, 13, lotDetailsTableSpec(kit, { header: lotDetailHeader, row: lotDetailRow }),
    (set) => ensureLots(kit, set, { header: lotDetailHeader, row: lotDetailRow }),
    fillTable(lotDetailRow)
  );
  const lotDetailTotals = await component(kit, page, scaffold, data, 16, lotDetailTotalsSpec(kit));
  const detailsRow = await component(
    kit, page, scaffold, data, 19, detailsRowSpec(kit, { badge }),
    (set) => ensureLotDetails(kit, set),
    fillDetails(lotDetailsTable, lotDetailRow, lotDetailTotals)
  );
  dropImpactStatusVariants(page);
  const fundRow = await component(
    kit, page, scaffold, data, 22, fundRowSpec(kit, { checkbox, amountInput, button, detailsRow, figure }), undefined, fillFundRow
  );
  // The fund list's header (a single component), after the Fund row, since its previews hold Fund rows.
  const fundTableHeader = await ensureFundTableHeader(kit, page, data, 25);
  await previews(kit, data, 26, fundTableHeader, undefined, fundList(fundTableHeader, fundRow));
  await scaffold.usage(data, 27, fundTableHeader.name);
  // The Expandable detail, which the Summary banner nests: built now, placed at the end of the section (past the end, it
  // lands last; the banner and the bar then take their places before it). Its set doesn't clip its open variants' panels.
  const expandableDetail = await ensureComponentSet(kit, page, data, 34, expandableDetailSpec(kit, { popover }));
  if (expandableDetail.clipsContent) expandableDetail.clipsContent = false;
  await previews(kit, data, 35, expandableDetail, undefined, openDetail(expandableDetail));
  await scaffold.usage(data, 36, expandableDetail.name);
  // The Summary banner, which nests Figures, Links and Expandable details, after the fund list's parts.
  const summaryBanner = await component(kit, page, scaffold, data, 28, summaryBannerSpec(kit, { figure, link, expandableDetail }), undefined, fillBanner);
  // The Allocation stacked bar, a leaf, at the end of the section.
  const allocationBar = await component(kit, page, scaffold, data, 31, allocationBarSpec(kit));

  const feedback = await scaffold.section(4, "Feedback");
  const notice = await component(kit, page, scaffold, feedback, 1, noticeSpec(kit, { button }), undefined, fillNotice);

  // The coach mark after Notice, in a frame of its own that leaves room on the left for its variants' tips (each tip's
  // right edge is its beacon's), the set not clipping them.
  const holder = ensureFrame(feedback, "Set/Feedback/Coach mark", { direction: "HORIZONTAL", align: "MIN", gap: space(kit, "space/0"), padding: space(kit, "space/0") }, 4);
  setNum(holder, "paddingLeft", -TIP_X);
  const coachMark = await ensureComponentSet(kit, page, holder, 0, coachMarkSpec(kit, { popover, button }));
  if (coachMark.clipsContent) coachMark.clipsContent = false;
  await previews(kit, feedback, 5, coachMark, undefined, openTip(coachMark));
  await scaffold.usage(feedback, 6, coachMark.name);

  // The Scenario card, which nests a Badge, a Kebab menu, an Expandable detail (Breakdown), Allocation stacked bars, a
  // Notice and Buttons: built last, once the Notice exists, at the end of the Data section (after the Expandable detail).
  // Its Funds slots are made once the set exists, before its previews.
  const scenarioCard = await component(
    kit, page, scaffold, data, 37, scenarioCardSpec(kit, { badge, kebabMenu, allocationBar, notice, button, expandableDetail }),
    (set) => ensureFunds(kit, set)
  );

  // The Processing timeline, a leaf, then the Summary card, whose "what happens next" preview holds a timeline: at the
  // end of the Data section, after the Scenario card. The card's Content slots are made once its set exists, before its
  // previews.
  const processingTimeline = await component(kit, page, scaffold, data, 40, processingTimelineSpec(kit));
  const summaryCard = await component(kit, page, scaffold, data, 43, summaryCardSpec(kit), (set) => ensureCardContent(kit, set), fillCard(processingTimeline));
  // The Order fund row (which nests a Figure), then the Order entry (a single component: it nests a Badge and holds Order
  // fund rows in its slot), after the Summary card.
  // Its previews are two tables, Review order's and Order submitted's, in frames of their own (orderTables).
  const orderFundRow = await ensureComponentSet(kit, page, data, 46, orderFundRowSpec(kit, { figure }));
  await previews(kit, data, 47, orderFundRow, undefined, orderTables(orderFundRow));
  await scaffold.usage(data, 48, orderFundRow.name);
  const orderEntry = await ensureOrderEntry(kit, page, data, 49, { row: orderFundRow, badge });
  await previews(kit, data, 50, orderEntry);
  await scaffold.usage(data, 51, orderEntry.name);
  // The Account group (which nests a Radio and a Badge and holds a Fund table header and Fund rows in its slot), after the
  // Order entry. Its Funds slots are made once the set exists, before its previews.
  const accountDeps = { radio, badge, header: fundTableHeader, fundRow };
  const accountGroup = await component(
    kit, page, scaffold, data, 52, accountGroupSpec(kit, accountDeps), (set) => ensureAccountFunds(kit, set, accountDeps), fillAccount(fundTableHeader, fundRow)
  );

  // The Navigation section, last: the shell. Page title nests the Segmented control and the Coach mark; the App header
  // nests Header links and Top items (whose menus are Popovers); the Section tabs nest Section tabs.
  const navigation = await scaffold.section(6, "Navigation");
  const pageTitle = await ensurePageTitle(kit, page, navigation, 1, { segmentedControl, coachMark });
  await previews(kit, navigation, 2, pageTitle);
  await scaffold.usage(navigation, 3, pageTitle.name);
  const headerLink = await component(kit, page, scaffold, navigation, 4, headerLinkSpec(kit));
  // The top item's set doesn't clip its open variants' menus.
  const topItem = await ensureComponentSet(kit, page, navigation, 7, topItemSpec(kit, { popover }));
  if (topItem.clipsContent) topItem.clipsContent = false;
  await previews(kit, navigation, 8, topItem, undefined, openNavMenu(topItem));
  await scaffold.usage(navigation, 9, topItem.name);
  const appHeader = await ensureAppHeader(kit, page, navigation, 10, { headerLink, topItem });
  await previews(kit, navigation, 11, appHeader);
  await scaffold.usage(navigation, 12, appHeader.name);
  const sectionTab = await component(kit, page, scaffold, navigation, 13, sectionTabSpec(kit));
  const sectionTabs = await ensureSectionTabs(kit, page, navigation, 16, { sectionTab });
  await previews(kit, navigation, 17, sectionTabs);
  await scaffold.usage(navigation, 18, sectionTabs.name);

  return {
    button, checkbox, link, radio, segmentedControl, kebabMenu, textField, amountInput, badge, figure, lotDetailHeader, lotDetailRow,
    lotDetailsTable, lotDetailTotals, detailsRow, fundRow, fundTableHeader, summaryBanner, allocationBar, expandableDetail, scenarioCard,
    processingTimeline, summaryCard, orderFundRow, orderEntry, accountGroup, notice, coachMark, popover, dialog, pageTitle, headerLink,
    topItem, appHeader, sectionTab, sectionTabs,
  };
}

/** Builds the Components page in place and returns the component sets. */
export async function buildComponents(kit: Kit, page: PageNode): Promise<Library> {
  const { built } = await buildScaffold(kit, page, content.components, { sections: (scaffold) => sections(kit, page, scaffold) });
  return built;
}
