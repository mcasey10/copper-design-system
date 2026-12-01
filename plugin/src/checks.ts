// Copper's rows of the library checks ("Build library"; @mcasey10/foundry/plugin/library/checks.ts runs them after
// every page is drawn). Each failure is a line in the run report, and the notification says "library checks: N FAILED".
//   1. Button's link kind uses Body-link and is underlined in every state; the other kinds use Body-strong. (Foundry's
//      link-text rows check one layer in every variant, so they can't hold a rule that depends on the kind.)
//   2. Each newer component's text layers use their text styles: Checkbox's label is Label; Amount input's label is
//      Label, its value Body-numeric (tabular figures), its helper Label, or Label-strong in an error; Badge's label is
//      Badge. Figure: its value in its Size's style (large Heading, medium Body-strong-numeric, small Label-strong).
//      Details row: the details text Small-italic, the trigger's label Label. Fund row: the fund name Label, the
//      symbol and the method Body-strong, eyebrow labels and the shares Eyebrow, the sell amount and the tax
//      Body-strong-numeric (only the cells each mode shows). Lot detail header: every heading Label-strong. Lot detail
//      row: the read-only shares Body-strong-numeric, the figures Label-numeric, the gain or loss Label-strong-numeric,
//      the date Label; in hold-period rows the notice's title Body-strong and its sentence Label. Lot details table: the
//      heading Small-strong. Lot detail totals: the heading Small-strong, the labels Caption, the figures
//      Label-strong-numeric, the price Label-numeric. Fund table header: Fund and Position Label-strong. Notice: the title
//      Body-strong and the body Small. A composite's layers are named by path, so a layer inside a nested instance is never
//      mistaken for the component's own.
//   3. In every component set, every fill, stroke, stroke width, padding, gap and corner radius is bound to a variable.
//      With nothing raw, both themes and both densities resolve everywhere. A side with no stroke (width 0, such as
//      the sides of a row's bottom divider) has nothing to bind.
//   4. Sizes: heights, side paddings and the field's gaps are bound to Density variables, not straight to Size or
//      Spacing, so both densities resolve: Button's primary and secondary kinds (the link kind hugs its label), and every
//      Text field and Amount input. A component that is the same in both densities is bound to its Size and Spacing steps and to no
//      Density variable (Checkbox, Badge, Figure): Checkbox's box is size/16; Badge's padding is space/2 above and below and space/8 at the sides,
//      its gap space/4 and its icon size/16. Details row: its header's minimum height and side padding
//      (row/details-height, row/details-padding-x). Fund row: its main row's height, side padding, top padding and
//      bottom padding (row/height, row/padding-x, row/padding-top, row/padding-bottom), each cell's side padding
//      (row/cell-padding-x; the sell amount space/4 in both densities), and the height of each content row, the row
//      that holds a cell's value, as tall as the Amount input (field/height-sm), in every cell that has a value. Lot
//      detail header: its height (row/nested-header-height), side padding (row/padding-x) and each cell's side padding
//      (row/cell-padding-x). Lot detail row: its main row's height (row/nested-height) and side padding, each cell's side
//      padding and content row (field/height-sm), the read-only shares' width (size/120); in hold-period rows the
//      notice's minimum height (row/details-height) and side paddings (row/padding-x, then row/cell-padding-x), and the
//      bar's left stroke (stroke/accent). Lot details table: the heading's height (row/nested-header-height). Lot detail
//      totals: the heading's height (row/nested-header-height), the totals row's height (row/totals-height) and side
//      padding (row/padding-x), each cell's side padding (row/cell-padding-x) and the gain or loss's gap (space/4). Fund
//      table header: its height (row/header-height), side padding (row/padding-x) and each cell's side padding
//      (row/cell-padding-x; the sell amount space/4). Notice, the same in both densities: space/16 inside on every side,
//      space/12 between its parts, the icon's frame space/2 above and below its size/16 glyph, the action's frame space/2
//      above and below its size/16 line, the warning bar's left stroke (stroke/accent).
//   5. The Fund row's Sell amount in active rows: the "Sell amount" label is always shown, by no property; under it the
//      read-only amount, hidden by default and shown by Show read-only amount, and the Amount input, shown by default by
//      Show sell amount input. The Lot detail row's Shares to sell, the same way: the Amount input and the All checkbox
//      shown by default by Show shares input, the read-only shares hidden by default and shown by Show read-only shares.
//   6. Fund table header: surface/subtle, a border/default line on its top and bottom only (1px each), headings only for
//      Fund and Position, and each cell as wide as the Fund row's cell of the same name (read from the built Fund row).
//   7. Lot detail totals: each cell as wide as the Lot detail header's (read from the built header); the arrow shown in
//      gain and loss and hidden in none; the gain or loss figure and its arrow in finance/gain, finance/loss or
//      text/primary by Direction; the total shares left-aligned (under their label, the fields' left edge above).
//   8. Notice: each tone's surface, glyph and icon color (warning: status/warning-surface, the warning sign in
//      status/warning-icon, the bar in status/warning-accent and no stroke; neutral: status/neutral-surface, the information
//      sign in status/neutral-icon, a 1px border/subtle stroke on every side, not counted in the layout, and no bar); the
//      action a link sm Button, exposed, on the first line of text: a vertical frame hugging a line 16 tall at the top
//      (one line, 20, with its padding), the line fixed, hugging its width and centering the link (so the link sets no
//      height), shown by Show action; the title shown by Show title.
//  10. Summary banner: each account type's columns, in order, with their labels (written here, not read from
//      definitions/banner.ts); status/info-surface; a border/summary divider on the left of every column but the first;
//      its padding (space/16 above and below, space/24 at the sides), each column's side padding (space/12) and gap
//      (space/4), the value row's height (size/32) and the detail line's (size/16), nothing bound to a Density variable;
//      text styles (labels Eyebrow, the sale total Title, the rate Body-strong, the YTD lines and the share Label, the tax
//      and the penalty Heading, the triggers' labels Label); the gains and the impact lines exposed Figures (large,
//      small); Change and Target allocation Link (sm) instances; Change shown by Show change and absent in a Roth IRA, Breakdown by Show breakdown, Why? by
//      Show why and absent in a taxable account.
//  11. No Button instance, on any page and nested ones included, draws a stroke its main component doesn't (primary's and
//      the link kind's strokes are border/transparent; a paint's own opacity doesn't reach instances).
//  12. Link: its Label in Label-link (sm) or Body-link (md), underlined; no Link instance, on any page and nested ones
//      included, draws a stroke (a link has none). The Summary banner's Change and Target allocation are Link sm
//      instances (row 10).
//  13. Radio: its Label in Body-medium; its circle size/16 and, when checked, its dot size/8 (row 4); every Radio
//      instance on any page draws its 2px ring in its Checked and State's color (unchecked border/strong, checked
//      accent/default, accent/hover on hover, border/disabled when disabled), and a dot in the ring's color exactly when
//      checked.
//  14. Allocation stacked bar: every instance on any page draws its kind's picture: a track 320 wide with no fill, its
//      segments Stocks, Bonds and Reserves in that order, 2px apart (space/2), each as wide as its kind's share of the
//      316 between the gaps (the last the rest; recomputed here from definitions/sample.ts), in its chart color (the
//      target's lighter ones); at md the kind's whole percents on the segments of 8% or more, in chart/label (the
//      target's chart/label-target), at sm none. Every kind has at least one instance to read. Its sizes (row 4): the
//      track size/320 wide and size/24 or size/12 tall, as are its segments, the row label size/64, the legend's dots
//      size/8.
//  15. Popover: its placeholder in Body (row 2); its width size/320, space/16 inside and space/12 between items (its
//      slot's too), the accent bar's top stroke stroke/accent (row 4), nothing bound to a Density variable. Every Popover
//      instance on any page, nested ones included (each coach mark's tip): exactly one drop shadow, its color, offset y
//      and blur bound to shadow/popover, elevation/popover-y and elevation/popover-blur and drawn from them in the
//      instance's theme (a main's stored shadow color isn't what it draws, so instances are read); surface/raised; a
//      1px (stroke/1) border/subtle edge on every side; radius/md; its Content slot; the accent bar, an
//      accent/beacon stroke/accent line on its top, shown exactly when Show accent is on. At least one instance with
//      the accent and one without.
//  16. Coach mark: its target and beacon size/24, its dot size/12 (row 4). Every Coach mark instance on any page: a
//      size/12 accent/beacon dot in a size/24 target, surface/hover only when hovered, a focus ring only when focused;
//      closed, no tip; expanded, a visible Popover instance "Tip", absolute at (−296, 32) (right edges aligned, 8 below
//      the beacon), its accent on, its slot's "Tip text" in Body and text/primary with words in it, and "Got it" a
//      primary sm Button filling the tip, labeled Got it. At least one open and one closed instance.
//   9. Figure: its value in its Direction's color (none text/primary, gain finance/gain, loss finance/loss, toward
//      finance/toward, away finance/away). Fund row: in automated and active rows the estimated gains and the Impact are
//      exposed Figure instances (medium for the gains, small for the Impact), and the set has no text property for them.
// The rules are written here, not read from the specs, so a mistake in a spec can't pass its own check.

import type { ComponentCheck, LibraryChecks } from "@mcasey10/foundry/plugin/core/setup";
import { Kit, color, density, size, space } from "@mcasey10/foundry/plugin/core/helpers";
import { layerAt } from "./layers";
import { GLYPHS } from "../../definitions/glyphs";
import { allocationPictures } from "../../definitions/sample";

/** The build's variables and text styles, set when the Components page is built (the checks run after it). */
let kit: Kit | undefined;
export function useKit(k: Kit) {
  kit = k;
}
const theKit = (): Kit => {
  if (!kit) throw new Error("Copper's check rows ran before the Components page was built");
  return kit;
};

/**
 * Each instance's main component inside the component sets, read from the built file with getMainComponentAsync() by
 * readMainComponents, the plugin's last step before Foundry runs these rows. The rows are synchronous, and under
 * documentAccess "dynamic-page" Figma refuses the synchronous instance.mainComponent. Filled by real reads, never from
 * what a builder meant to create, so the rows still test the file as it is.
 */
const MAINS = new Map<string, ComponentNode | null>();
export async function readMainComponents(sets: readonly (ComponentNode | ComponentSetNode)[], pages: readonly PageNode[]): Promise<void> {
  MAINS.clear();
  for (const set of sets) {
    for (const instance of set.findAllWithCriteria({ types: ["INSTANCE"] })) {
      let main: ComponentNode | null = null;
      try {
        main = await instance.getMainComponentAsync();
      } catch {
        main = null;
      }
      MAINS.set(instance.id, main);
    }
  }
  await readInstances(pages);
}

// ---------------------------------------------------------------- 11. Button instances' strokes

/**
 * Every Button instance on the library's pages, nested ones included, with whether it draws a stroke and whether its
 * main component means to. Figma draws a bound paint in an instance with its variable's color and alpha, not the
 * paint's own opacity, so a main can mean "no stroke" (opacity 0) while its instances draw one. What a main means is
 * read from the paint and its variable's value in every mode (aliases followed), since a main's paint read just after
 * a plugin writes it is the paint as written. Read here because the variable reads are asynchronous.
 */
const BUTTON_STROKES: { where: string; draws: boolean; means: boolean; main: string }[] = [];

const weighted = (n: IndividualStrokesMixin) => n.strokeTopWeight + n.strokeRightWeight + n.strokeBottomWeight + n.strokeLeftWeight > 0;
const firstPaint = (n: MinimalStrokesMixin) => (n.strokes.length ? (n.strokes[0] as Paint) : null);

/** A color variable's alpha in each mode, aliases followed (an alias to a missing variable counts as opaque). */
async function alphas(id: string, depth = 0): Promise<number[]> {
  const v = await figma.variables.getVariableByIdAsync(id);
  if (!v || depth > 8) return [1];
  const out: number[] = [];
  for (const value of Object.values(v.valuesByMode)) {
    if (value && typeof value === "object" && "type" in value && value.type === "VARIABLE_ALIAS") out.push(...(await alphas(value.id, depth + 1)));
    else if (value && typeof value === "object" && "r" in value) out.push("a" in value ? (value as RGBA).a : 1);
  }
  return out;
}

/** The Link, Radio and Allocation stacked bar instances on the library's pages, nested ones included, with where each
 * is and its main component's variant properties (read from the main's name), for rows 12 to 14. What they draw is read
 * from the instances themselves when the rows run. */
interface PlacedInstance {
  where: string;
  instance: InstanceNode;
  props: Record<string, string>;
}
const PLACED: Record<string, PlacedInstance[]> = {
  "Controls/Link": [], "Controls/Radio": [], "Data/Allocation stacked bar": [], "Overlay/Popover": [], "Feedback/Coach mark": [],
};

async function readInstances(pages: readonly PageNode[]): Promise<void> {
  BUTTON_STROKES.length = 0;
  for (const list of Object.values(PLACED)) list.length = 0;
  const means = new Map<string, boolean>();
  for (const page of pages) {
    await page.loadAsync();
    for (const instance of page.findAllWithCriteria({ types: ["INSTANCE"] })) {
      let main: ComponentNode | null = null;
      try {
        main = await instance.getMainComponentAsync();
      } catch {
        main = null;
      }
      // Every instance's main, for the rows that check what an instance nests (row 16's tip and Got it).
      if (!MAINS.has(instance.id)) MAINS.set(instance.id, main);
      // A single component (Popover) is placed under its own name; a variant under its set's.
      const single = !!main && main.parent?.type !== "COMPONENT_SET";
      if (!main || (single && !PLACED[main.name])) continue;
      const setName = single ? main.name : (main.parent as ComponentSetNode).name;
      const path: string[] = [];
      for (let n: BaseNode | null = instance; n && n.type !== "PAGE"; n = n.parent) path.unshift(n.name);
      const placed = PLACED[setName];
      if (placed) placed.push({ where: `${page.name} › ${path.join(" › ")}`, instance, props: single ? {} : propsOf(main) });
      if (setName !== "Controls/Button") continue;
      if (!means.has(main.id)) {
        const p = firstPaint(main);
        let m = !!p && p.visible !== false && (p.opacity ?? 1) > 0 && weighted(main);
        const id = p?.type === "SOLID" ? p.boundVariables?.color?.id : undefined;
        if (m && id) m = (await alphas(id)).some((a) => a > 0);
        means.set(main.id, m);
      }
      const p = firstPaint(instance);
      const draws = !!p && p.visible !== false && (p.opacity ?? 1) > 0 && weighted(instance);
      BUTTON_STROKES.push({ where: `${page.name} › ${path.join(" › ")}`, draws, means: means.get(main.id)!, main: main.name });
    }
  }
}

/** Row 11: no Button instance draws a stroke its main component doesn't. */
function buttonStrokeProblems(): string[] {
  return BUTTON_STROKES.filter((b) => b.draws && !b.means).map((b) => `Controls/Button: ${b.where} draws a stroke its main component (${b.main}) doesn't`);
}

/** An instance's main component as read before the checks, or why it can't be checked (a failure, never a throw). */
function mainOf(instance: InstanceNode): ComponentNode | string {
  if (!MAINS.has(instance.id)) return "its main component wasn't read before the checks";
  return MAINS.get(instance.id) ?? "its main component can't be read";
}

type Bound = SceneNode & { boundVariables?: Record<string, unknown> };
const boundId = (node: SceneNode, field: string): string | undefined =>
  ((node as Bound).boundVariables?.[field] as VariableAlias | undefined)?.id;

const variantsOf = (node: ComponentNode | ComponentSetNode): ComponentNode[] =>
  node.type === "COMPONENT_SET" ? (node.children as ComponentNode[]) : [node];

/** A variant's property values, from its name ("Kind=primary, Size=md, State=default"). */
function propsOf(variant: ComponentNode): Record<string, string> {
  const props: Record<string, string> = {};
  for (const part of variant.name.split(", ")) {
    const [key, value] = part.split("=");
    props[key] = value;
  }
  return props;
}

/** Where a node sits, for messages: "Controls/Button / Kind=link, … / Label". */
function where(set: ComponentNode | ComponentSetNode, variant: ComponentNode, node: SceneNode): string {
  const path: string[] = [];
  for (let n: BaseNode | null = node; n && n !== variant; n = n.parent) path.unshift(n.name);
  return [set.name, variant.name, ...path].join(" / ");
}

// ---------------------------------------------------------------- 1. The link kind's text style

function linkProblems(set: ComponentNode | ComponentSetNode): string[] {
  const styles = theKit().styles;
  const problems: string[] = [];
  for (const variant of variantsOf(set)) {
    const kind = propsOf(variant).Kind;
    const label = variant.findOne((n) => n.type === "TEXT" && n.name === "Label") as TextNode | null;
    if (!label) {
      problems.push(`${set.name} / ${variant.name}: no "Label" text`);
      continue;
    }
    // Written here, not read from the spec, so a mistake in the spec can't pass its own check.
    const expected = kind === "link" ? "Body-link" : "Body-strong";
    if (label.textStyleId !== styles.get(expected)?.id) problems.push(`${set.name} / ${variant.name}: "Label" doesn't use the ${expected} text style`);
    if (kind === "link" && label.textDecoration !== "UNDERLINE") {
      problems.push(`${set.name} / ${variant.name}: "Label" isn't underlined; the link kind is never marked by color alone`);
    }
  }
  return problems;
}

// ---------------------------------------------------------------- 2. The newer components' text styles

/** The text style each named text layer must use, by component and variant. */
const TEXT_STYLES: Record<string, (props: Record<string, string>) => Record<string, string>> = {
  "Controls/Checkbox": () => ({ Label: "Label" }),
  "Controls/Link": (p) => ({ Label: p.Size === "sm" ? "Label-link" : "Body-link" }),
  "Controls/Radio": () => ({ Label: "Body-medium" }),
  "Data/Allocation stacked bar": (p) => ({
    "Legend › Stocks › Label": "Caption",
    "Legend › Bonds › Label": "Caption",
    "Legend › Reserves › Label": "Caption",
    "Row › Row label › Label": "Label",
    ...(p.Size === "md"
      ? { "Row › Track › Stocks › Value": "Caption", "Row › Track › Bonds › Value": "Caption", "Row › Track › Reserves › Value": "Caption" }
      : {}),
  }),
  "Input/Amount input": (p) => ({ Label: "Label", Value: "Body-numeric", Helper: p.State.indexOf("error") >= 0 ? "Label-strong" : "Label" }),
  "Data/Badge": () => ({ Label: "Badge" }),
  "Data/Details row": () => ({ "Header › Message › Details text": "Small-italic", "Header › Trigger › Label": "Label" }),
  "Data/Lot detail header": () => LOT_CELLS.reduce((all, cell) => ({ ...all, [`${cell} › Label`]: "Label-strong" }), {} as Record<string, string>),
  "Data/Lot detail row": (p) => ({
    "Main row › Shares to sell › Content › Read-only shares › Value": "Body-strong-numeric",
    "Main row › Shares owned › Content › Value": "Label-numeric",
    "Main row › Total cost › Content › Value": "Label-numeric",
    "Main row › Est gain loss › Content › Value": "Label-strong-numeric",
    "Main row › Per share › Content › Value": "Label-numeric",
    "Main row › Est proceeds › Content › Value": "Label-numeric",
    "Main row › Date acquired › Content › Value": "Label",
    ...(p.Notice === "hold-period" ? { "Notice › Line › Title": "Body-strong", "Notice › Line › Text": "Label" } : {}),
  }),
  "Data/Lot details table": () => ({ "Heading › Label": "Small-strong" }),
  "Data/Lot detail totals": () => ({
    "Heading › Label": "Small-strong",
    "Totals › Shares to sell › Label": "Caption",
    "Totals › Shares to sell › Value": "Label-strong-numeric",
    "Totals › Total cost › Label": "Caption",
    "Totals › Total cost › Value": "Label-strong-numeric",
    "Totals › Est gain loss › Label": "Caption",
    "Totals › Est gain loss › Value › Text": "Label-strong-numeric",
    "Totals › Est proceeds › Label": "Caption",
    "Totals › Est proceeds › Value": "Label-strong-numeric",
    "Totals › Date acquired › Label": "Caption",
    "Totals › Date acquired › Value": "Label-numeric",
  }),
  "Data/Fund table header": () => ({ "Fund › Label": "Label-strong", "Position › Label": "Label-strong" }),
  "Feedback/Notice": () => ({ "Text › Title": "Body-strong", "Text › Body": "Small" }),
  // The slot's placeholder; what a use places there is checked where it's placed (the coach mark's tip, row 16).
  "Overlay/Popover": () => ({ "Content › Text": "Body" }),
  "Data/Figure": (p) => ({ Value: FIGURE_STYLES[p.Size] }),
  "Data/Summary banner": (p) => {
    const type = p["Account type"];
    const styles: Record<string, string> = {
      "Sale total › Label": "Eyebrow",
      "Sale total › Value › Text": "Title",
      "Sale total › Detail › Text": "Label",
      "Tax rate › Label": "Eyebrow",
      "Tax rate › Value › Text": "Body-strong",
      "Tax › Label": "Eyebrow",
      "Tax › Value › Text": "Heading",
      "Tax › Detail › Trigger › Label": "Label",
      "Impact › Label": "Eyebrow",
    };
    if (type === "taxable") {
      Object.assign(styles, { "YTD realized › Label": "Eyebrow", "YTD realized › Value › Line 1": "Label", "YTD realized › Value › Line 2": "Label", "Short term gains › Label": "Eyebrow", "Long term gains › Label": "Eyebrow" });
    } else {
      Object.assign(styles, { "Gain loss › Label": "Eyebrow", "Penalty › Label": "Eyebrow", "Penalty › Value › Text": "Heading", "Penalty › Detail › Trigger › Label": "Label" });
    }
    return styles;
  },
  "Data/Fund row": (p) => ({
    "Main row › Fund › Fund name": "Label",
    "Main row › Fund › Content › Symbol": "Body-strong",
    "Main row › Position › Shares": "Eyebrow",
    "Main row › Position › Content › Balance": "Body-strong-numeric",
    ...(p.Mode === "inactive"
      ? {}
      : {
          "Main row › Sell amount › Label": "Eyebrow",
          "Main row › Sell amount › Content › Value": "Body-strong-numeric",
          "Main row › Cost basis › Label": "Eyebrow",
          "Main row › Cost basis › Content › Method": "Body-strong",
          "Main row › Short term gains › Label": "Eyebrow",
          "Main row › Long term gains › Label": "Eyebrow",
          "Main row › Tax › Label": "Eyebrow",
          "Main row › Tax › Content › Value": "Body-strong-numeric",
          "Main row › Impact › Label": "Eyebrow",
        }),
  }),
};

/** A Figure's text style by Size (written here, not read from the spec). */
const FIGURE_STYLES: Record<string, string> = { large: "Heading", medium: "Body-strong-numeric", small: "Label-strong" };

/** A text layer by name anywhere in the variant, or by path ("Main row › Tax › Value") for a composite. */
const textLayer = (variant: ComponentNode, layer: string): TextNode | null => {
  const node = layer.indexOf(" › ") >= 0 ? layerAt(variant, layer.split(" › ")) : variant.findOne((n) => n.type === "TEXT" && n.name === layer);
  return node && node.type === "TEXT" ? node : null;
};

function textStyleProblems(set: ComponentNode | ComponentSetNode): string[] {
  const styles = theKit().styles;
  const rule = TEXT_STYLES[set.name];
  const problems: string[] = [];
  for (const variant of variantsOf(set)) {
    for (const [layer, expected] of Object.entries(rule(propsOf(variant)))) {
      const text = textLayer(variant, layer);
      if (!text) problems.push(`${set.name} / ${variant.name}: no "${layer}" text`);
      else if (text.textStyleId !== styles.get(expected)?.id) problems.push(`${where(set, variant, text)}: doesn't use the ${expected} text style`);
    }
  }
  return problems;
}

// ---------------------------------------------------------------- 3. Nothing unbound

const STROKE_WIDTHS = ["strokeTopWeight", "strokeRightWeight", "strokeBottomWeight", "strokeLeftWeight"];
const RADII = ["topLeftRadius", "topRightRadius", "bottomLeftRadius", "bottomRightRadius"];
const SPACING = ["paddingLeft", "paddingRight", "paddingTop", "paddingBottom", "itemSpacing"];
const HAS_RADIUS = ["FRAME", "COMPONENT", "RECTANGLE"];

function paintsUnbound(paints: ReadonlyArray<Paint> | PluginAPI["mixed"] | undefined): boolean {
  if (!Array.isArray(paints)) return false;
  return paints.some((p: Paint) => p.visible !== false && !(p.type === "SOLID" && p.boundVariables?.color));
}

function unboundProblems(set: ComponentNode | ComponentSetNode): string[] {
  const problems: string[] = [];
  for (const variant of variantsOf(set)) {
    for (const node of [variant as SceneNode, ...variant.findAll()]) {
      const missing: string[] = [];
      if ("fills" in node && paintsUnbound(node.fills as ReadonlyArray<Paint>)) missing.push("fill");
      if ("strokes" in node && node.strokes.length) {
        if (paintsUnbound(node.strokes)) missing.push("stroke");
        missing.push(...STROKE_WIDTHS.filter((f) => (node as unknown as Record<string, unknown>)[f] !== 0 && !boundId(node, f)));
      }
      if (HAS_RADIUS.indexOf(node.type) >= 0) missing.push(...RADII.filter((f) => !boundId(node, f)));
      if ("layoutMode" in node && node.layoutMode !== "NONE") missing.push(...SPACING.filter((f) => !boundId(node, f)));
      if (missing.length) problems.push(`${where(set, variant, node)}: not bound to a variable: ${missing.join(", ")}`);
    }
  }
  return problems;
}

// ---------------------------------------------------------------- 4. Sizes

/** A binding a size must have: [node, field, the variable, how a message names it]. */
type Binding = [SceneNode | null, string, Variable, string];

/** The bindings each variant's sizes must have, by component. */
function sizeBindings(setName: string, variant: ComponentNode): Binding[] {
  const k = theKit();
  const p = propsOf(variant);
  const md = p.Size === "md";
  const d = (token: string): [Variable, string] => [density(k, token), `the Density variable ${token}`];
  const s = (token: string): [Variable, string] => [size(k, token), `the Size variable ${token}`];
  const sp = (token: string): [Variable, string] => [space(k, token), `the Spacing variable ${token}`];
  if (setName === "Controls/Button") {
    if (p.Kind === "link") return [];
    const padding = md ? "control/padding-x" : "control/padding-x-sm";
    return [
      [variant, "height", ...d(md ? "control/height" : "control/height-sm")],
      [variant, "paddingLeft", ...d(padding)],
      [variant, "paddingRight", ...d(padding)],
    ];
  }
  if (setName === "Controls/Checkbox") {
    const box = variant.findChild((n) => n.type === "FRAME" && n.name === "Box");
    return [
      [box, "width", ...s("size/16")],
      [box, "height", ...s("size/16")],
    ];
  }
  // Link hugs its line: no size of its own; nothing in it is bound to a Density variable (checked below).
  if (setName === "Controls/Link") return [];
  if (setName === "Overlay/Popover") {
    const accent = variant.findChild((n) => n.type === "FRAME" && n.name === "Accent");
    const content = variant.findChild((n) => n.name === "Content");
    return [
      [variant, "width", ...s("size/320")],
      [variant, "paddingTop", ...sp("space/16")],
      [variant, "paddingBottom", ...sp("space/16")],
      [variant, "paddingLeft", ...sp("space/16")],
      [variant, "paddingRight", ...sp("space/16")],
      [variant, "itemSpacing", ...sp("space/12")],
      [content, "itemSpacing", ...sp("space/12")],
      [accent, "strokeTopWeight", ...s("stroke/accent")],
    ];
  }
  if (setName === "Feedback/Coach mark") {
    const beacon = variant.findChild((n) => n.type === "FRAME" && n.name === "Beacon");
    const dot = (beacon && "findChild" in beacon ? beacon.findChild((n) => n.type === "FRAME" && n.name === "Dot") : null) as FrameNode | null;
    return [
      [variant, "width", ...s("size/24")],
      [variant, "height", ...s("size/24")],
      [beacon, "width", ...s("size/24")],
      [beacon, "height", ...s("size/24")],
      [dot, "width", ...s("size/12")],
      [dot, "height", ...s("size/12")],
    ];
  }
  if (setName === "Controls/Radio") {
    const circle = variant.findChild((n) => n.type === "FRAME" && n.name === "Circle") as FrameNode | null;
    const dot = (circle?.findChild((n) => n.type === "FRAME" && n.name === "Dot") ?? null) as FrameNode | null;
    return [
      [circle, "width", ...s("size/16")],
      [circle, "height", ...s("size/16")],
      ...(p.Checked === "true" ? ([[dot, "width", ...s("size/8")], [dot, "height", ...s("size/8")]] as Binding[]) : []),
    ];
  }
  if (setName === "Data/Allocation stacked bar") {
    const height = p.Size === "md" ? "size/24" : "size/12";
    const track = layerAt(variant, ["Row", "Track"]);
    const segments: Binding[] = [];
    for (const name of ["Stocks", "Bonds", "Reserves"]) {
      segments.push([layerAt(variant, ["Row", "Track", name]), "height", ...s(height)]);
      const dot = layerAt(variant, ["Legend", name, "Dot"]);
      segments.push([dot, "width", ...s("size/8")], [dot, "height", ...s("size/8")]);
    }
    return [
      [variant, "itemSpacing", ...sp("space/4")],
      [layerAt(variant, ["Legend"]), "itemSpacing", ...sp("space/16")],
      [layerAt(variant, ["Row"]), "itemSpacing", ...sp("space/8")],
      [layerAt(variant, ["Row", "Row label"]), "width", ...s("size/64")],
      [track, "width", ...s("size/320")],
      [track, "height", ...s(height)],
      [track, "itemSpacing", ...sp("space/2")],
      ...segments,
    ];
  }
  if (setName === "Data/Badge") {
    const icon = variant.findChild((n) => n.type === "FRAME" && n.name === "Icon");
    return [
      [variant, "paddingTop", ...sp("space/2")],
      [variant, "paddingBottom", ...sp("space/2")],
      [variant, "paddingLeft", ...sp("space/8")],
      [variant, "paddingRight", ...sp("space/8")],
      [variant, "itemSpacing", ...sp("space/4")],
      [icon, "width", ...s("size/16")],
      [icon, "height", ...s("size/16")],
    ];
  }
  if (setName === "Data/Details row") {
    const header = variant.findChild((n) => n.type === "FRAME" && n.name === "Header");
    return [
      [header, "minHeight", ...d("row/details-height")],
      [header, "paddingLeft", ...d("row/details-padding-x")],
      [header, "paddingRight", ...d("row/details-padding-x")],
    ];
  }
  if (setName === "Data/Fund row") {
    const main = variant.findChild((n) => n.type === "FRAME" && n.name === "Main row") as FrameNode | null;
    const cells: Binding[] = [];
    for (const name of FUND_ROW_CELLS) {
      const cell = (main?.findChild((n) => n.type === "FRAME" && n.name === name) ?? null) as FrameNode | null;
      const padding = name === "Sell amount" ? sp("space/4") : d("row/cell-padding-x");
      cells.push([cell, "paddingLeft", ...padding], [cell, "paddingRight", ...padding]);
      if (FUND_ROW_VALUES[p.Mode]?.indexOf(name) >= 0) {
        const content = cell?.findChild((n) => n.type === "FRAME" && n.name === "Content") ?? null;
        cells.push([content, "height", ...d("field/height-sm")]);
      }
    }
    return [
      [main, "height", ...d("row/height")],
      [main, "paddingLeft", ...d("row/padding-x")],
      [main, "paddingRight", ...d("row/padding-x")],
      [main, "paddingTop", ...d("row/padding-top")],
      [main, "paddingBottom", ...d("row/padding-bottom")],
      ...cells,
    ];
  }
  if (setName === "Data/Lot detail header") {
    const cells: Binding[] = [];
    for (const name of LOT_CELLS) {
      const cell = variant.findChild((n) => n.type === "FRAME" && n.name === name);
      cells.push([cell, "paddingLeft", ...d("row/cell-padding-x")], [cell, "paddingRight", ...d("row/cell-padding-x")]);
    }
    return [
      [variant, "height", ...d("row/nested-header-height")],
      [variant, "paddingLeft", ...d("row/padding-x")],
      [variant, "paddingRight", ...d("row/padding-x")],
      ...cells,
    ];
  }
  if (setName === "Data/Lot detail row") {
    const main = variant.findChild((n) => n.type === "FRAME" && n.name === "Main row") as FrameNode | null;
    const cells: Binding[] = [];
    for (const name of LOT_CELLS) {
      const cell = (main?.findChild((n) => n.type === "FRAME" && n.name === name) ?? null) as FrameNode | null;
      const content = cell?.findChild((n) => n.type === "FRAME" && n.name === "Content") ?? null;
      cells.push([cell, "paddingLeft", ...d("row/cell-padding-x")], [cell, "paddingRight", ...d("row/cell-padding-x")], [content, "height", ...d("field/height-sm")]);
    }
    const hold: Binding[] = [];
    if (p.Notice === "hold-period") {
      const notice = variant.findChild((n) => n.type === "FRAME" && n.name === "Notice") as FrameNode | null;
      const line = notice?.findChild((n) => n.type === "FRAME" && n.name === "Line") ?? null;
      const bar = variant.findChild((n) => n.type === "FRAME" && n.name === "Accent");
      hold.push(
        [notice, "minHeight", ...d("row/details-height")],
        [notice, "paddingLeft", ...d("row/padding-x")],
        [notice, "paddingRight", ...d("row/padding-x")],
        [line, "paddingLeft", ...d("row/cell-padding-x")],
        [line, "paddingRight", ...d("row/cell-padding-x")],
        [bar, "strokeLeftWeight", ...s("stroke/accent")]
      );
    }
    return [
      [main, "height", ...d("row/nested-height")],
      [main, "paddingLeft", ...d("row/padding-x")],
      [main, "paddingRight", ...d("row/padding-x")],
      ...cells,
      [layerAt(variant, ["Main row", "Shares to sell", "Content", "Read-only shares"]), "width", ...s("size/120")],
      ...hold,
    ];
  }
  if (setName === "Data/Lot details table") {
    return [[variant.findChild((n) => n.type === "FRAME" && n.name === "Heading"), "height", ...d("row/nested-header-height")]];
  }
  if (setName === "Data/Lot detail totals") {
    const totals = variant.findChild((n) => n.type === "FRAME" && n.name === "Totals") as FrameNode | null;
    const cells: Binding[] = [];
    for (const name of LOT_CELLS) {
      const cell = (totals?.findChild((n) => n.type === "FRAME" && n.name === name) ?? null) as FrameNode | null;
      cells.push([cell, "paddingLeft", ...d("row/cell-padding-x")], [cell, "paddingRight", ...d("row/cell-padding-x")]);
    }
    return [
      [variant.findChild((n) => n.type === "FRAME" && n.name === "Heading"), "height", ...d("row/nested-header-height")],
      [totals, "height", ...d("row/totals-height")],
      [totals, "paddingLeft", ...d("row/padding-x")],
      [totals, "paddingRight", ...d("row/padding-x")],
      ...cells,
      [layerAt(variant, ["Totals", "Est gain loss", "Value"]), "itemSpacing", ...sp("space/4")],
    ];
  }
  if (setName === "Feedback/Notice") {
    const icon = variant.findChild((n) => n.type === "FRAME" && n.name === "Icon") as FrameNode | null;
    const glyph = icon?.findChild((n) => n.type === "FRAME" && n.name === "Glyph") ?? null;
    const bar = variant.findChild((n) => n.type === "FRAME" && n.name === "Accent");
    const action = variant.findChild((n) => n.type === "FRAME" && n.name === "Action") as FrameNode | null;
    const line = action?.findChild((n) => n.type === "FRAME" && n.name === "Line") ?? null;
    return [
      [variant, "paddingTop", ...sp("space/16")],
      [variant, "paddingBottom", ...sp("space/16")],
      [variant, "paddingLeft", ...sp("space/16")],
      [variant, "paddingRight", ...sp("space/16")],
      [variant, "itemSpacing", ...sp("space/12")],
      [icon, "paddingTop", ...sp("space/2")],
      [icon, "paddingBottom", ...sp("space/2")],
      [glyph, "width", ...s("size/16")],
      [glyph, "height", ...s("size/16")],
      [action, "paddingTop", ...sp("space/2")],
      [action, "paddingBottom", ...sp("space/2")],
      [line, "height", ...s("size/16")],
      ...(p.Tone === "warning" ? ([[bar, "strokeLeftWeight", ...s("stroke/accent")]] as Binding[]) : []),
    ];
  }
  if (setName === "Data/Fund table header") {
    const cells: Binding[] = [];
    for (const name of FUND_ROW_CELLS) {
      const cell = variant.findChild((n) => n.type === "FRAME" && n.name === name);
      const padding = name === "Sell amount" ? sp("space/4") : d("row/cell-padding-x");
      cells.push([cell, "paddingLeft", ...padding], [cell, "paddingRight", ...padding]);
    }
    return [
      [variant, "height", ...d("row/header-height")],
      [variant, "paddingLeft", ...d("row/padding-x")],
      [variant, "paddingRight", ...d("row/padding-x")],
      ...cells,
    ];
  }
  // Figure hugs its text: it has no size of its own, and nothing in it is bound to a Density variable (checked below).
  if (setName === "Data/Figure") return [];
  if (setName === "Data/Summary banner") {
    const columns = variant.children.filter((n) => n.type === "FRAME") as FrameNode[];
    const each: Binding[] = [];
    for (const c of columns) {
      const value = c.findChild((n) => n.name === "Value");
      const detail = c.findChild((n) => n.name === "Detail");
      each.push(
        [c, "paddingLeft", ...sp("space/12")],
        [c, "paddingRight", ...sp("space/12")],
        [c, "itemSpacing", ...sp("space/4")],
        [value, "height", ...s("size/32")],
        [detail, "height", ...s("size/16")]
      );
    }
    return [
      [variant, "paddingTop", ...sp("space/16")],
      [variant, "paddingBottom", ...sp("space/16")],
      [variant, "paddingLeft", ...sp("space/24")],
      [variant, "paddingRight", ...sp("space/24")],
      ...each,
    ];
  }
  const field = variant.findChild((n) => n.type === "FRAME" && n.name === "Field");
  return [
    [field, "height", ...d(md ? "control/height" : "field/height-sm")],
    [field, "paddingLeft", ...d("field/padding-x")],
    [field, "paddingRight", ...d("field/padding-x")],
    [variant, "itemSpacing", ...d("field/gap")],
  ];
}

/** The Fund row's cells, left to right (written here, not read from the spec). */
const FUND_ROW_CELLS = [
  "Fund", "Position", "Sell amount", "Sell all shares", "Cost basis", "Short term gains", "Long term gains", "Tax", "Impact", "Action",
];

/** The Fund row's cells that hold a value, in a content row, by Mode (Action never has one). */
const FUND_ROW_VALUES: Record<string, string[]> = {
  automated: ["Fund", "Position", "Sell amount", "Cost basis", "Short term gains", "Long term gains", "Tax", "Impact"],
  active: ["Fund", "Position", "Sell amount", "Sell all shares", "Cost basis", "Short term gains", "Long term gains", "Tax", "Impact"],
  inactive: ["Fund", "Position"],
};

/** The lot table's cells, left to right, in the Lot detail header and the Lot detail row (written here, not read from the spec). */
const LOT_CELLS = ["Shares to sell", "Shares owned", "Total cost", "Est gain loss", "Per share", "Est proceeds", "Date acquired"];

/** Components that are the same in both densities: nothing in them may be bound to a Density variable. */
const SAME_IN_BOTH_DENSITIES = [
  "Controls/Checkbox", "Controls/Link", "Controls/Radio", "Data/Badge", "Data/Figure", "Data/Summary banner", "Data/Allocation stacked bar",
  "Overlay/Popover",
];

function sizeProblems(set: ComponentNode | ComponentSetNode): string[] {
  const k = theKit();
  const problems: string[] = [];
  const densityIds = new Set<string>();
  const densityCollection = density(k, "field/gap").variableCollectionId;
  for (const variable of k.vars.values()) if (variable.variableCollectionId === densityCollection) densityIds.add(variable.id);
  for (const variant of variantsOf(set)) {
    for (const [node, field, variable, label] of sizeBindings(set.name, variant)) {
      if (!node) {
        problems.push(`${set.name} / ${variant.name}: a layer is missing for ${field} (${label})`);
        continue;
      }
      if (boundId(node, field) !== variable.id) problems.push(`${where(set, variant, node)}: ${field} isn't bound to ${label}`);
    }
    if (SAME_IN_BOTH_DENSITIES.indexOf(set.name) < 0) continue;
    for (const node of [variant as SceneNode, ...variant.findAll()]) {
      const bound = Object.entries((node as Bound).boundVariables ?? {}).filter(([, a]) => densityIds.has((a as VariableAlias | undefined)?.id ?? ""));
      for (const [field] of bound) problems.push(`${where(set, variant, node)}: ${field} is bound to a Density variable; this component is the same in both densities`);
    }
  }
  return problems;
}

// ---------------------------------------------------------------- 5. The Fund row's Sell amount

/** Each Sell amount layer of an active Fund row: its path, whether it shows by default, and the boolean that shows it. */
const SELL_AMOUNT_ACTIVE: [string[], boolean, string | null][] = [
  [["Main row", "Sell amount", "Label"], true, null],
  [["Main row", "Sell amount", "Content", "Value"], false, "Show read-only amount"],
  [["Main row", "Sell amount", "Content", "Amount input"], true, "Show sell amount input"],
];

/** Each Shares to sell layer of a Lot detail row, the same way. */
const SHARES_TO_SELL: [string[], boolean, string | null][] = [
  [["Main row", "Shares to sell", "Content", "Amount input"], true, "Show shares input"],
  [["Main row", "Shares to sell", "Content", "Checkbox"], true, "Show shares input"],
  [["Main row", "Shares to sell", "Content", "Read-only shares"], false, "Show read-only shares"],
];

/** Problems with layers shown by booleans: each layer's boolean and whether it shows by default. */
function shownByProblems(
  set: ComponentNode | ComponentSetNode,
  layers: [string[], boolean, string | null][],
  applies: (props: Record<string, string>) => boolean = () => true
): string[] {
  const problems: string[] = [];
  for (const variant of variantsOf(set)) {
    if (!applies(propsOf(variant))) continue;
    for (const [path, shown, boolean] of layers) {
      const node = layerAt(variant, path);
      if (!node) {
        problems.push(`${set.name} / ${variant.name}: no "${path.join(" › ")}"`);
        continue;
      }
      const key = node.componentPropertyReferences?.visible;
      const by = key ? key.split("#")[0] : null;
      if (by !== boolean) problems.push(`${where(set, variant, node)}: shown by ${by ?? "no property"}, not by ${boolean ?? "no property (always shown)"}`);
      if (node.visible !== shown) problems.push(`${where(set, variant, node)}: ${node.visible ? "shown" : "hidden"} by default, not ${shown ? "shown" : "hidden"}`);
    }
  }
  return problems;
}

// ---------------------------------------------------------------- 6. The Fund table header

/** The variable a node's first fill (or stroke) is bound to. */
const paintVar = (paints: ReadonlyArray<Paint> | PluginAPI["mixed"] | undefined): string | undefined =>
  Array.isArray(paints) && paints[0]?.type === "SOLID" ? (paints[0] as SolidPaint).boundVariables?.color?.id : undefined;

/** A sibling component or set in the same section, by name. */
const sibling = (set: BaseNode, name: string) =>
  (set.parent && "children" in set.parent ? (set.parent as ChildrenMixin).children.find((n) => n.name === name) : undefined) as
    | ComponentNode
    | ComponentSetNode
    | undefined;

function headerProblems(set: ComponentNode | ComponentSetNode): string[] {
  const k = theKit();
  const problems: string[] = [];
  const fundRow = sibling(set, "Data/Fund row");
  const rowMain = fundRow ? (variantsOf(fundRow)[0].findChild((n) => n.name === "Main row") as FrameNode | null) : null;
  if (!rowMain) problems.push(`${set.name}: no Fund row in its section to compare the columns with`);
  for (const variant of variantsOf(set)) {
    if (paintVar(variant.fills) !== color(k, "surface/subtle").id) problems.push(`${set.name}: its fill isn't surface/subtle`);
    if (paintVar(variant.strokes) !== color(k, "border/default").id) problems.push(`${set.name}: its line isn't border/default`);
    const weights = [variant.strokeTopWeight, variant.strokeRightWeight, variant.strokeBottomWeight, variant.strokeLeftWeight];
    if (weights.join(",") !== "1,0,1,0") problems.push(`${set.name}: its lines are ${weights.join(" / ")} (top / right / bottom / left), not 1 / 0 / 1 / 0`);
    for (const name of FUND_ROW_CELLS) {
      const cell = variant.findChild((n) => n.type === "FRAME" && n.name === name) as FrameNode | null;
      if (!cell) {
        problems.push(`${set.name}: no "${name}" cell`);
        continue;
      }
      const label = cell.findChild((n) => n.type === "TEXT" && n.name === "Label");
      const headed = name === "Fund" || name === "Position";
      if (!!label !== headed) problems.push(`${where(set, variant, cell)}: ${headed ? "has no heading" : "has a heading; only Fund and Position do"}`);
      const rowCell = rowMain?.findChild((n) => n.name === name);
      if (rowCell && Math.abs(rowCell.width - cell.width) > 0.01) problems.push(`${where(set, variant, cell)}: ${cell.width} wide, the Fund row's ${rowCell.width}`);
    }
  }
  return problems;
}

// ---------------------------------------------------------------- 7. Lot detail totals

/** The gain or loss total's color by Direction (written here, not read from the spec). */
const TOTALS_INK: Record<string, string> = { none: "text/primary", gain: "finance/gain", loss: "finance/loss" };

function totalsProblems(set: ComponentNode | ComponentSetNode): string[] {
  const k = theKit();
  const problems: string[] = [];
  const header = sibling(set, "Data/Lot detail header");
  if (!header) problems.push(`${set.name}: no Lot detail header in its section to compare the columns with`);
  for (const variant of variantsOf(set)) {
    const p = propsOf(variant);
    for (const name of LOT_CELLS) {
      const cell = layerAt(variant, ["Totals", name]);
      const head = header ? variantsOf(header)[0].findChild((n) => n.name === name) : null;
      if (!cell) problems.push(`${set.name} / ${variant.name}: no "Totals › ${name}" cell`);
      else if (head && Math.abs(head.width - cell.width) > 0.01) problems.push(`${where(set, variant, cell)}: ${cell.width} wide, the Lot detail header's ${head.width}`);
    }
    const arrow = layerAt(variant, ["Totals", "Est gain loss", "Value", "Arrow"]);
    const glyph = arrow && "children" in arrow ? (arrow as FrameNode).findChild((n) => n.name === "Glyph") : null;
    const text = layerAt(variant, ["Totals", "Est gain loss", "Value", "Text"]);
    const ink = color(k, TOTALS_INK[p.Direction]).id;
    if (!arrow || arrow.visible !== (p.Direction !== "none")) problems.push(`${set.name} / ${variant.name}: the arrow is ${arrow?.visible ? "shown" : "hidden"}; it shows in gain and loss only`);
    if (!glyph || paintVar((glyph as GeometryMixin).fills) !== ink) problems.push(`${set.name} / ${variant.name}: the arrow isn't ${TOTALS_INK[p.Direction]}`);
    if (!text || paintVar((text as TextNode).fills) !== ink) problems.push(`${set.name} / ${variant.name}: the total gain or loss isn't ${TOTALS_INK[p.Direction]}`);
    const shares = layerAt(variant, ["Totals", "Shares to sell"]) as FrameNode | null;
    const value = layerAt(variant, ["Totals", "Shares to sell", "Value"]) as TextNode | null;
    if (!shares || shares.counterAxisAlignItems !== "MIN" || !value || value.textAlignHorizontal !== "LEFT") {
      problems.push(`${set.name} / ${variant.name}: the total shares aren't left-aligned under their label`);
    }
  }
  return problems;
}

// ---------------------------------------------------------------- 8. Notice

/** Each tone's surface, glyph and icon color (written here, not read from the spec). */
const NOTICE_LOOK: Record<string, { fill: string; glyph: keyof typeof GLYPHS; ink: string }> = {
  warning: { fill: "status/warning-surface", glyph: "warning", ink: "status/warning-icon" },
  neutral: { fill: "status/neutral-surface", glyph: "info", ink: "status/neutral-icon" },
};

function noticeProblems(set: ComponentNode | ComponentSetNode): string[] {
  const k = theKit();
  const problems: string[] = [];
  for (const variant of variantsOf(set)) {
    const p = propsOf(variant);
    const look = NOTICE_LOOK[p.Tone];
    const at = `${set.name} / ${variant.name}`;
    if (!look) {
      problems.push(`${at}: no look for Tone ${p.Tone}`);
      continue;
    }
    if (paintVar(variant.fills) !== color(k, look.fill).id) problems.push(`${at}: its fill isn't ${look.fill}`);
    const glyph = layerAt(variant, ["Icon", "Glyph"]) as FrameNode | null;
    if (!glyph || glyph.getPluginData("svg").indexOf(GLYPHS[look.glyph]) < 0) problems.push(`${at}: the icon isn't the ${look.glyph} glyph`);
    const shape = glyph?.findChild((n) => n.name === "Glyph") as VectorNode | null;
    if (!shape || paintVar(shape.fills) !== color(k, look.ink).id) problems.push(`${at}: the icon isn't ${look.ink}`);
    const bar = variant.findChild((n) => n.type === "FRAME" && n.name === "Accent") as FrameNode | null;
    if (p.Tone === "warning") {
      if (!bar || paintVar(bar.strokes) !== color(k, "status/warning-accent").id) problems.push(`${at}: no status/warning-accent bar`);
      if (variant.strokes.length) problems.push(`${at}: has a stroke; the warning tone has the bar only`);
    } else {
      if (bar) problems.push(`${at}: has a bar; only the warning tone has one`);
      const weights = [variant.strokeTopWeight, variant.strokeRightWeight, variant.strokeBottomWeight, variant.strokeLeftWeight];
      if (paintVar(variant.strokes) !== color(k, "border/subtle").id || weights.join(",") !== "1,1,1,1") problems.push(`${at}: its border isn't a 1px border/subtle stroke on every side`);
    }
    if (variant.strokesIncludedInLayout) problems.push(`${at}: its border counts in the layout (the notice would grow by 2)`);
    const action = layerAt(variant, ["Action"]) as FrameNode | null;
    const line = layerAt(variant, ["Action", "Line"]) as FrameNode | null;
    // The link sits on the first line of text: the action is one line tall (20) at the top, so it sets no height.
    if (!action || action.layoutMode !== "VERTICAL" || action.layoutSizingVertical !== "HUG" || action.layoutSizingHorizontal !== "HUG" || action.primaryAxisAlignItems !== "MIN" || action.counterAxisAlignItems !== "CENTER") {
      problems.push(`${at}: the action isn't a vertical frame hugging its line at the top (the link would leave the first line)`);
    }
    if (!line || Math.abs(line.height - 16) > 0.01 || line.layoutSizingVertical !== "FIXED" || line.layoutSizingHorizontal !== "HUG" || line.counterAxisAlignItems !== "CENTER") {
      problems.push(`${at}: the action's line isn't 16 tall, fixed, hugging its width and centering the link (the link would set the notice's height or leave the first line)`);
    }
    const button = layerAt(variant, ["Action", "Line", "Button"]) as InstanceNode | null;
    const main = button?.type === "INSTANCE" ? mainOf(button) : null;
    if (!button || button.type !== "INSTANCE" || !button.isExposedInstance) problems.push(`${at}: the action isn't an exposed Button instance`);
    else if (typeof main === "string") problems.push(`${at}: the action's Button: ${main}`);
    else if (main?.parent?.name !== "Controls/Button" || main.name.indexOf("Kind=link") < 0 || main.name.indexOf("Size=sm") < 0) problems.push(`${at}: the action isn't a link sm Button`);
    if (action?.componentPropertyReferences?.visible?.split("#")[0] !== "Show action") problems.push(`${at}: the action isn't shown by Show action`);
    const title = layerAt(variant, ["Text", "Title"]);
    if (title?.componentPropertyReferences?.visible?.split("#")[0] !== "Show title") problems.push(`${at}: the title isn't shown by Show title`);
  }
  return problems;
}

// ---------------------------------------------------------------- 9. Figure, and the Fund row's Figures

/** A Figure's color by Direction (written here, not read from the spec). */
const FIGURE_INK: Record<string, string> = {
  none: "text/primary", gain: "finance/gain", loss: "finance/loss", toward: "finance/toward", away: "finance/away",
};

function figureProblems(set: ComponentNode | ComponentSetNode): string[] {
  const k = theKit();
  const problems: string[] = [];
  for (const variant of variantsOf(set)) {
    const p = propsOf(variant);
    const value = variant.findChild((n) => n.type === "TEXT" && n.name === "Value") as TextNode | null;
    if (!value || paintVar(value.fills) !== color(k, FIGURE_INK[p.Direction]).id) {
      problems.push(`${set.name} / ${variant.name}: the value isn't ${FIGURE_INK[p.Direction]}`);
    }
  }
  return problems;
}

/** The Fund row's cells that hold a Figure, and its Size (written here, not read from the spec). */
const FUND_ROW_FIGURES: Record<string, string> = { "Short term gains": "medium", "Long term gains": "medium", Impact: "small" };

function fundRowFigureProblems(set: ComponentNode | ComponentSetNode): string[] {
  const problems: string[] = [];
  if (set.type === "COMPONENT_SET") {
    for (const key of Object.keys(set.componentPropertyDefinitions)) {
      const name = key.split("#")[0];
      if (["Est short term gains", "Est long term gains", "Impact"].indexOf(name) >= 0) problems.push(`${set.name}: still has the text property ${name}; it is the Figure's Value`);
    }
  }
  for (const variant of variantsOf(set)) {
    if (propsOf(variant).Mode === "inactive") continue;
    for (const [cell, size] of Object.entries(FUND_ROW_FIGURES)) {
      const figure = layerAt(variant, ["Main row", cell, "Content", "Value"]) as InstanceNode | null;
      const main = figure?.type === "INSTANCE" ? mainOf(figure) : null;
      if (!figure || figure.type !== "INSTANCE" || !figure.isExposedInstance) problems.push(`${set.name} / ${variant.name}: ${cell}'s value isn't an exposed Figure instance`);
      else if (typeof main === "string") problems.push(`${set.name} / ${variant.name}: ${cell}'s value: ${main}`);
      else if (main?.parent?.name !== "Data/Figure" || main.name.indexOf(`Size=${size}`) < 0) problems.push(`${set.name} / ${variant.name}: ${cell}'s value isn't a ${size} Figure`);
    }
  }
  return problems;
}

// ---------------------------------------------------------------- 10. Summary banner

/** Each account type's columns and labels (written here, not read from definitions/banner.ts). */
const BANNER: Record<string, [string, string][]> = {
  taxable: [["Sale total", "Sale total"], ["Tax rate", "Tax bracket"], ["YTD realized", "YTD realized"], ["Short term gains", "Est. ST gains"], ["Long term gains", "Est. LT gains"], ["Tax", "Est. net tax"], ["Impact", "Impact"]],
  "traditional IRA": [["Sale total", "Sale total"], ["Tax rate", "Ordinary income rate"], ["Gain loss", "Est. gain/loss (no tax impact)"], ["Tax", "Est. ordinary income tax"], ["Penalty", "Early withdrawal penalty"], ["Impact", "Impact"]],
  "Roth IRA": [["Sale total", "Sale total"], ["Tax rate", "Tax status"], ["Gain loss", "Est. gain/loss (no tax impact)"], ["Tax", "Est. net tax"], ["Penalty", "Early withdrawal penalty"], ["Impact", "Impact"]],
};

function bannerProblems(set: ComponentNode | ComponentSetNode): string[] {
  const k = theKit();
  const problems: string[] = [];
  const figureAt = (variant: ComponentNode, path: string[], size: string) => {
    const f = layerAt(variant, path) as InstanceNode | null;
    const main = f?.type === "INSTANCE" ? mainOf(f) : null;
    if (typeof main === "string") problems.push(`${set.name} / ${variant.name}: ${path.join(" › ")}: ${main}`);
    else if (!f || f.type !== "INSTANCE" || !f.isExposedInstance || main?.parent?.name !== "Data/Figure" || main.name.indexOf(`Size=${size}`) < 0) {
      problems.push(`${set.name} / ${variant.name}: ${path.join(" › ")} isn't an exposed ${size} Figure`);
    }
  };
  const linkAt = (variant: ComponentNode, path: string[]) => {
    const l = layerAt(variant, path) as InstanceNode | null;
    const main = l?.type === "INSTANCE" ? mainOf(l) : null;
    if (typeof main === "string") problems.push(`${set.name} / ${variant.name}: ${path.join(" › ")}: ${main}`);
    else if (!l || l.type !== "INSTANCE" || main?.parent?.name !== "Controls/Link" || main.name.indexOf("Size=sm") < 0) {
      problems.push(`${set.name} / ${variant.name}: ${path.join(" › ")} isn't a Link (sm) instance`);
    }
  };
  const shownBy = (variant: ComponentNode, path: string[], prop: string) => {
    const node = layerAt(variant, path);
    if (!node) problems.push(`${set.name} / ${variant.name}: no ${path.join(" › ")}`);
    else if (node.componentPropertyReferences?.visible?.split("#")[0] !== prop) problems.push(`${set.name} / ${variant.name}: ${path.join(" › ")} isn't shown by ${prop}`);
  };
  for (const variant of variantsOf(set)) {
    const type = propsOf(variant)["Account type"];
    const at = `${set.name} / ${variant.name}`;
    const want = BANNER[type];
    const columns = variant.children.filter((n) => n.type === "FRAME") as FrameNode[];
    if (!want) {
      problems.push(`${at}: no columns for Account type ${type}`);
      continue;
    }
    if (columns.map((c) => c.name).join(",") !== want.map(([n]) => n).join(",")) problems.push(`${at}: its columns aren't ${want.map(([n]) => n).join(", ")}`);
    for (const [name, label] of want) {
      const text = layerAt(variant, [name, "Label"]) as TextNode | null;
      if (!text || text.characters !== label) problems.push(`${at}: ${name}'s label isn't "${label}"`);
    }
    if (paintVar(variant.fills) !== color(k, "status/info-surface").id) problems.push(`${at}: its fill isn't status/info-surface`);
    for (const [i, c] of columns.entries()) {
      const divider = paintVar(c.strokes) === color(k, "border/summary").id && c.strokeLeftWeight === 1 && c.strokeTopWeight === 0 && c.strokeRightWeight === 0 && c.strokeBottomWeight === 0;
      if (i === 0 && c.strokes.length) problems.push(`${at}: the first column has a divider`);
      if (i > 0 && !divider) problems.push(`${at}: ${c.name} has no 1px border/summary divider on its left`);
    }
    if (type === "taxable") {
      figureAt(variant, ["Short term gains", "Value", "Figure"], "large");
      figureAt(variant, ["Long term gains", "Value", "Figure"], "large");
      if (layerAt(variant, ["Penalty"])) problems.push(`${at}: a taxable account has no penalty (no Why?)`);
    } else {
      figureAt(variant, ["Gain loss", "Value", "Figure"], "large");
      shownBy(variant, ["Penalty", "Detail", "Trigger"], "Show why");
    }
    figureAt(variant, ["Impact", "Value", "Line 1"], "small");
    figureAt(variant, ["Impact", "Value", "Line 2"], "small");
    linkAt(variant, ["Impact", "Detail", "Link"]);
    if (type !== "Roth IRA") linkAt(variant, ["Tax rate", "Detail", "Link"]);
    shownBy(variant, ["Tax", "Detail", "Trigger"], "Show breakdown");
    if (type === "Roth IRA") {
      if (layerAt(variant, ["Tax rate", "Detail", "Link"])) problems.push(`${at}: a Roth IRA has no Change link`);
    } else shownBy(variant, ["Tax rate", "Detail", "Link"], "Show change");
  }
  return problems;
}

// ---------------------------------------------------------------- 12. Link instances draw no stroke

function linkStrokeProblems(): string[] {
  return PLACED["Controls/Link"]
    .filter(({ instance }) => instance.strokes.some((paint) => paint.visible !== false) && weighted(instance))
    .map(({ where }) => `Controls/Link: ${where} draws a stroke; a link has none`);
}

// ---------------------------------------------------------------- 13. What Radio instances draw

/** The ring's color by Checked and State; focus as default (written here, not read from the spec). */
const RADIO_RING: Record<string, Record<string, string>> = {
  false: { default: "border/strong", hover: "border/strong", focus: "border/strong", disabled: "border/disabled" },
  true: { default: "accent/default", hover: "accent/hover", focus: "accent/default", disabled: "border/disabled" },
};

function radioProblems(): string[] {
  const k = theKit();
  const problems: string[] = [];
  for (const { where, instance, props } of PLACED["Controls/Radio"]) {
    const ring = RADIO_RING[props.Checked]?.[props.State];
    const circle = instance.findChild((n) => n.type === "FRAME" && n.name === "Circle") as FrameNode | null;
    if (!ring || !circle) {
      problems.push(`Controls/Radio: ${where}: no circle to read`);
      continue;
    }
    // The ring's width as its binding says (stroke/2 on every side): a bound width always draws its variable's value.
    const two = ["strokeTopWeight", "strokeRightWeight", "strokeBottomWeight", "strokeLeftWeight"].every((f) => boundId(circle, f) === size(k, "stroke/2").id);
    if (paintVar(circle.strokes) !== color(k, ring).id || !two) problems.push(`Controls/Radio: ${where}: its ring isn't 2px (stroke/2) ${ring}`);
    const dot = circle.findChild((n) => n.type === "FRAME" && n.name === "Dot") as FrameNode | null;
    const shown = !!dot && dot.visible;
    if (props.Checked === "true" && (!dot || !shown || paintVar(dot.fills) !== color(k, ring).id)) problems.push(`Controls/Radio: ${where}: checked, but no ${ring} dot`);
    if (props.Checked !== "true" && shown) problems.push(`Controls/Radio: ${where}: unchecked, but it draws a dot`);
  }
  if (!PLACED["Controls/Radio"].some((r) => r.props.Checked === "true") || !PLACED["Controls/Radio"].some((r) => r.props.Checked === "false")) {
    problems.push("Controls/Radio: no checked and unchecked instances on any page to read");
  }
  return problems;
}

// ---------------------------------------------------------------- 14. What Allocation stacked bar instances draw

/** The segments in order with their colors, current or after and target (written here, not read from the spec). */
const BAR_SEGMENTS: [string, string, string][] = [
  ["Stocks", "chart/equity", "chart/equity-target"],
  ["Bonds", "chart/bonds", "chart/bonds-target"],
  ["Reserves", "chart/reserves", "chart/reserves-target"],
];

function barProblems(): string[] {
  const k = theKit();
  const problems: string[] = [];
  const pictures = allocationPictures() as Record<string, Record<string, { share: number; label: string }>>;
  const seen = new Set<string>();
  for (const { where, instance, props } of PLACED["Data/Allocation stacked bar"]) {
    const at = `Data/Allocation stacked bar: ${where}`;
    const picture = pictures[props.Kind];
    const track = layerAt(instance, ["Row", "Track"]) as FrameNode | null;
    if (!picture || !track || track.type !== "FRAME") {
      problems.push(`${at}: no track to read`);
      continue;
    }
    seen.add(props.Kind);
    if (Math.abs(track.width - 320) > 0.05) problems.push(`${at}: its track is ${track.width} wide, not 320`);
    if (Array.isArray(track.fills) && track.fills.some((f: Paint) => f.visible !== false)) problems.push(`${at}: its track has a fill; the surface shows between the segments`);
    if (boundId(track, "itemSpacing") !== space(k, "space/2").id) problems.push(`${at}: its segments aren't 2px apart (space/2)`);
    const segments = track.children.filter((n) => n.type === "FRAME") as FrameNode[];
    if (segments.map((n) => n.name).join(",") !== BAR_SEGMENTS.map(([n]) => n).join(",")) {
      problems.push(`${at}: its segments aren't Stocks, Bonds, Reserves`);
      continue;
    }
    // Each segment's width: its share of the 316 between the two gaps, to a tenth, the last the rest.
    const room = 320 - 2 * 2;
    const want = BAR_SEGMENTS.slice(0, 2).map(([n]) => Math.round((picture[n].share / 100) * room * 10) / 10);
    want.push(Math.round((room - want[0] - want[1]) * 10) / 10);
    for (const [i, [name, solid, light]] of BAR_SEGMENTS.entries()) {
      const segment = segments[i];
      if (Math.abs(segment.width - want[i]) > 0.05) problems.push(`${at}: ${name} is ${segment.width} wide, not ${want[i]} (its share of the ${props.Kind} mix)`);
      const fill = props.Kind === "target" ? light : solid;
      if (paintVar(segment.fills) !== color(k, fill).id) problems.push(`${at}: ${name} isn't ${fill}`);
      const value = segment.findChild((n) => n.type === "TEXT" && n.name === "Value") as TextNode | null;
      const ink = props.Kind === "target" ? "chart/label-target" : "chart/label";
      if (props.Size === "md" && picture[name].share >= 8) {
        if (!value || value.characters !== picture[name].label) problems.push(`${at}: ${name}'s label isn't ${picture[name].label}`);
        else if (paintVar(value.fills) !== color(k, ink).id) problems.push(`${at}: ${name}'s label isn't ${ink}`);
      } else if (value) problems.push(`${at}: ${name} has a label; ${props.Size === "sm" ? "sm has none" : "it is under 8%"}`);
    }
  }
  for (const kind of ["current", "target", "after"]) if (!seen.has(kind)) problems.push(`Data/Allocation stacked bar: no ${kind} instance on any page to read`);
  return problems;
}

// ---------------------------------------------------------------- 15. What Popover instances draw

type BoundEffect = Effect & { boundVariables?: Record<string, VariableAlias | undefined> };

/** A variable among the build's, by id. */
const varById = (k: Kit, id: string): Variable | undefined => {
  for (const v of k.vars.values()) if (v.id === id) return v;
  return undefined;
};

/** A variable's value in the node's modes (resolvedVariableModes; a collection not listed takes its first mode), aliases
 * followed through the build's variables. */
function valueIn(k: Kit, variable: Variable, modes: Record<string, string>, depth = 0): VariableValue | undefined {
  const mode = modes[variable.variableCollectionId] ?? Object.keys(variable.valuesByMode)[0];
  const value = variable.valuesByMode[mode] ?? Object.values(variable.valuesByMode)[0];
  if (value && typeof value === "object" && "type" in value && value.type === "VARIABLE_ALIAS") {
    const target = depth < 8 ? varById(k, value.id) : undefined;
    return target ? valueIn(k, target, modes, depth + 1) : undefined;
  }
  return value;
}

const near = (a: number, b: number, tolerance = 0.004) => Math.abs(a - b) <= tolerance;

/** What's wrong with a node's shadow: exactly the popover shadow, bound to its three tokens, drawn from them in its modes. */
function shadowProblems(k: Kit, node: SceneNode & BlendMixin): string[] {
  const effects = node.effects.filter((e) => e.visible !== false);
  if (effects.length !== 1 || effects[0].type !== "DROP_SHADOW") return ["it doesn't draw exactly one drop shadow"];
  const e = effects[0] as DropShadowEffect & BoundEffect;
  const problems: string[] = [];
  const want: [string, string][] = [["color", "shadow/popover"], ["offsetY", "elevation/popover-y"], ["radius", "elevation/popover-blur"]];
  for (const [field, token] of want) {
    const variable = field === "color" ? color(k, token) : size(k, token);
    if (e.boundVariables?.[field]?.id !== variable.id) problems.push(`its shadow's ${field} isn't bound to ${token}`);
  }
  if (e.offset.x !== 0 || e.spread !== 0) problems.push("its shadow has a side offset or a spread");
  const modes = ((node as unknown as { resolvedVariableModes?: Record<string, string> }).resolvedVariableModes ?? {}) as Record<string, string>;
  const c = valueIn(k, color(k, "shadow/popover"), modes) as RGBA | undefined;
  if (!c || !near(e.color.r, c.r) || !near(e.color.g, c.g) || !near(e.color.b, c.b) || !near(e.color.a, "a" in c ? c.a : 1)) {
    problems.push("its shadow's color isn't shadow/popover's in its theme");
  }
  if (e.offset.y !== valueIn(k, size(k, "elevation/popover-y"), modes)) problems.push("its shadow's offset isn't elevation/popover-y's");
  if (e.radius !== valueIn(k, size(k, "elevation/popover-blur"), modes)) problems.push("its shadow's blur isn't elevation/popover-blur's");
  return problems;
}

/** A boolean component property's value on an instance, by name ("Show accent"). */
const boolProp = (instance: InstanceNode, name: string): boolean | undefined => {
  const props = instance.componentProperties;
  const key = Object.keys(props).find((k) => k.split("#")[0] === name);
  return key === undefined ? undefined : props[key].value === true;
};

/** Row 15: every Popover instance on any page, nested ones included (the coach mark's tips), draws the surface. */
function popoverProblems(): string[] {
  const k = theKit();
  const problems: string[] = [];
  let withAccent = 0;
  let without = 0;
  for (const { where, instance } of PLACED["Overlay/Popover"]) {
    const at = `Overlay/Popover: ${where}`;
    for (const problem of shadowProblems(k, instance)) problems.push(`${at}: ${problem}`);
    if (paintVar(instance.fills) !== color(k, "surface/raised").id) problems.push(`${at}: its fill isn't surface/raised`);
    const oneEach = STROKE_WIDTHS.every((f) => boundId(instance, f) === size(k, "stroke/1").id);
    if (paintVar(instance.strokes) !== color(k, "border/subtle").id || !oneEach) problems.push(`${at}: its edge isn't a 1px (stroke/1) border/subtle stroke on every side`);
    if (RADII.some((f) => boundId(instance, f) !== space(k, "radius/md").id)) problems.push(`${at}: its corners aren't radius/md`);
    if (boundId(instance, "width") !== size(k, "size/320").id) problems.push(`${at}: its width isn't size/320`);
    if (!instance.findChild((n) => n.name === "Content")) problems.push(`${at}: it has no Content slot`);
    const accent = instance.findChild((n) => n.type === "FRAME" && n.name === "Accent") as FrameNode | null;
    const shown = boolProp(instance, "Show accent");
    if (!accent) problems.push(`${at}: it has no accent bar`);
    else {
      if (accent.visible !== (shown === true)) problems.push(`${at}: its accent bar is ${accent.visible ? "shown" : "hidden"}, but Show accent is ${shown === true ? "on" : "off"}`);
      if (paintVar(accent.strokes) !== color(k, "accent/beacon").id || boundId(accent, "strokeTopWeight") !== size(k, "stroke/accent").id) {
        problems.push(`${at}: its accent bar isn't a stroke/accent accent/beacon line on its top`);
      }
    }
    if (shown) withAccent++;
    else without++;
  }
  if (!withAccent || !without) problems.push("Overlay/Popover: no instance with its accent and one without on any page to read");
  return problems;
}

// ---------------------------------------------------------------- 16. What Coach mark instances draw

/** The tip's place: its right edge on the 24px beacon's, space/8 below it (written here, not read from the spec). */
const TIP_AT = { x: 24 - 320, y: 24 + 8 };

/** Row 16: every Coach mark instance on any page draws its beacon, and its tip exactly when expanded. */
function coachMarkProblems(): string[] {
  const k = theKit();
  const styles = k.styles;
  const problems: string[] = [];
  const seen = new Set<string>();
  for (const { where, instance, props } of PLACED["Feedback/Coach mark"]) {
    const at = `Feedback/Coach mark: ${where}`;
    seen.add(props.Expanded);
    const beacon = instance.findChild((n) => n.type === "FRAME" && n.name === "Beacon") as FrameNode | null;
    const dot = beacon?.findChild((n) => n.type === "FRAME" && n.name === "Dot") as FrameNode | null;
    if (!beacon || !dot) {
      problems.push(`${at}: no beacon to read`);
      continue;
    }
    if (paintVar(dot.fills) !== color(k, "accent/beacon").id || boundId(dot, "width") !== size(k, "size/12").id) problems.push(`${at}: its dot isn't a size/12 accent/beacon dot`);
    if (boundId(beacon, "width") !== size(k, "size/24").id || boundId(beacon, "height") !== size(k, "size/24").id) problems.push(`${at}: its target isn't size/24`);
    const filled = Array.isArray(beacon.fills) && beacon.fills.some((f: Paint) => f.visible !== false);
    if (props.State === "hover" && paintVar(beacon.fills) !== color(k, "surface/hover").id) problems.push(`${at}: hovered, but its target isn't surface/hover`);
    if (props.State !== "hover" && filled) problems.push(`${at}: its target has a fill at rest`);
    if (!!beacon.findChild((n) => n.name === "Focus ring") !== (props.State === "focus")) problems.push(`${at}: its focus ring doesn't follow its State`);
    const tip = instance.findChild((n) => n.type === "INSTANCE" && n.name === "Tip") as InstanceNode | null;
    if (props.Expanded !== "true") {
      if (tip) problems.push(`${at}: closed, but it has a tip`);
      continue;
    }
    if (!tip || !tip.visible) {
      problems.push(`${at}: expanded, but it shows no tip`);
      continue;
    }
    const main = mainOf(tip);
    if (typeof main === "string") problems.push(`${at}: its tip: ${main}`);
    else if (!main || main.name !== "Overlay/Popover" || main.parent?.type === "COMPONENT_SET") problems.push(`${at}: its tip isn't a Popover instance`);
    if (tip.layoutPositioning !== "ABSOLUTE" || tip.x !== TIP_AT.x || tip.y !== TIP_AT.y) {
      problems.push(`${at}: its tip isn't placed below the beacon, right edges aligned (absolute at ${TIP_AT.x}, ${TIP_AT.y})`);
    }
    if (boolProp(tip, "Show accent") !== true) problems.push(`${at}: its tip doesn't show its accent`);
    const slot = tip.findChild((n) => n.name === "Content") as FrameNode | null;
    const words = slot?.findChild((n) => n.type === "TEXT" && n.name === "Tip text") as TextNode | null;
    if (!words || !words.characters) problems.push(`${at}: its tip has no words ("Tip text" in its slot)`);
    else {
      if (words.textStyleId !== styles.get("Body")?.id) problems.push(`${at}: its tip's words don't use the Body text style`);
      if (paintVar(words.fills) !== color(k, "text/primary").id) problems.push(`${at}: its tip's words aren't text/primary`);
    }
    const got = slot?.findChild((n) => n.type === "INSTANCE" && n.name === "Got it") as InstanceNode | null;
    const gotMain = got ? mainOf(got) : null;
    const label = got ? got.componentProperties[Object.keys(got.componentProperties).find((key) => key.split("#")[0] === "Label") ?? ""]?.value : undefined;
    if (!got || typeof gotMain === "string" || gotMain?.parent?.name !== "Controls/Button" || gotMain.name.indexOf("Kind=primary") < 0 || gotMain.name.indexOf("Size=sm") < 0) {
      problems.push(`${at}: its tip's Got it isn't a primary sm Button`);
    } else {
      if (got.layoutSizingHorizontal !== "FILL") problems.push(`${at}: its tip's Got it doesn't fill the tip's width`);
      if (label !== "Got it") problems.push(`${at}: its tip's button doesn't say Got it`);
    }
  }
  if (!seen.has("true") || !seen.has("false")) problems.push("Feedback/Coach mark: no open and closed instances on any page to read");
  return problems;
}

// ---------------------------------------------------------------- The rows

const rows = (component: string): ComponentCheck[] => [
  ...(TEXT_STYLES[component] ? [{ component, problems: textStyleProblems }] : []),
  { component, problems: unboundProblems },
  { component, problems: sizeProblems },
];

export const LIBRARY_CHECKS: LibraryChecks = {
  linkText: [],
  components: [
    { component: "Controls/Button", problems: linkProblems },
    { component: "Controls/Button", problems: buttonStrokeProblems },
    ...rows("Controls/Button"),
    ...rows("Controls/Checkbox"),
    ...rows("Controls/Link"),
    { component: "Controls/Link", problems: linkStrokeProblems },
    ...rows("Controls/Radio"),
    { component: "Controls/Radio", problems: radioProblems },
    ...rows("Input/Text field"),
    ...rows("Input/Amount input"),
    ...rows("Data/Badge"),
    ...rows("Data/Figure"),
    { component: "Data/Figure", problems: figureProblems },
    ...rows("Data/Lot detail header"),
    ...rows("Data/Lot detail row"),
    { component: "Data/Lot detail row", problems: (set) => shownByProblems(set, SHARES_TO_SELL) },
    ...rows("Data/Lot details table"),
    ...rows("Data/Lot detail totals"),
    { component: "Data/Lot detail totals", problems: totalsProblems },
    ...rows("Data/Details row"),
    ...rows("Data/Fund row"),
    { component: "Data/Fund row", problems: (set) => shownByProblems(set, SELL_AMOUNT_ACTIVE, (p) => p.Mode === "active") },
    { component: "Data/Fund row", problems: fundRowFigureProblems },
    ...rows("Data/Fund table header"),
    { component: "Data/Fund table header", problems: headerProblems },
    ...rows("Data/Summary banner"),
    { component: "Data/Summary banner", problems: bannerProblems },
    ...rows("Data/Allocation stacked bar"),
    { component: "Data/Allocation stacked bar", problems: barProblems },
    ...rows("Feedback/Notice"),
    { component: "Feedback/Notice", problems: noticeProblems },
    ...rows("Feedback/Coach mark"),
    { component: "Feedback/Coach mark", problems: coachMarkProblems },
    ...rows("Overlay/Popover"),
    { component: "Overlay/Popover", problems: popoverProblems },
  ],
  linkPages: [],
};
