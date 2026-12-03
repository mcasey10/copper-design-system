// Data/Account group: Selected (false / true) × Expanded (false / true) × Read only (false / true) × State (default /
// hover / focus), 24 variants, from definitions/components.ts. Properties: Account name, Account number, Allocation,
// Balance (text), Show badge (off: hidden by the plugin), Show chevron (on) (boolean), Funds (a slot).
// One account in a screen's list of accounts, 1375 wide (a Fund row's width, a number, not a width token), as tall as
// its content, no fill of its own, a stroke/1 border/subtle edge on every side (inside, not counted in the layout, as the
// Summary card's), square corners, its parts stacked with no gap:
//   • "Band": horizontal, filling the width, row/height tall, row/details-padding-x at its sides (both from the Density
//     collection), its two groups at either end (SPACE_BETWEEN), centered on its height, space/16 between them,
//     surface/subtle:
//       – "Identity" (space/8 between): "Radio", a Controls/Radio instance (not exposed: its value is the variant's) with
//         Checked the variant's Selected and State its State when the band selects (hover tints the circle, focus rings
//         it), default when read only, its label hidden; "Account" (space/4 between): "Name" (Body-strong,
//         text/primary; referenced by Account name) and "Number" (Label, text/muted-on-tint; referenced by Account
//         number), neither shortened (Figma shows the wide form; in code the name shortens first and the number never);
//         "Badge", a Data/Badge (warning, the clock, the traditional IRA's remaining RMD), exposed, so a designer sets
//         its words on the group, shown by Show badge (off: hidden by the plugin).
//       – "Summary" (space/16 between): "Allocation" (Label, text/muted-on-tint; referenced by Allocation), then "End"
//         (space/12 between): "Balance" (Body-strong-numeric, text/primary, never shortened; referenced by Balance) and
//         "Chevron", shown by Show chevron: a size/24 round area (radius/pill) centering its "Icon", the chevron glyph in
//         text/primary, turned 180° when Expanded. When read only, hover fills the area with surface/pressed (in Patina
//         surface/hover is the band's own color) and focus adds Foundry's focus ring outside it; when the band selects,
//         the chevron stays at rest in every State (its own hover and focus are drawn in code only, as the Dialog's close).
//   • "Funds" (Expanded only): a slot, vertical, filling the width, no gap or padding, under the band. The set has one SLOT
//     property, "Funds", which every expanded variant's slot references; ensureAccountFunds makes the slots once the set
//     exists, as the Details row's, and a rebuild restyles them in build(). Its default content: a Fund table header,
//     then the taxable account's first two funds as inactive Fund rows, each filling the width (definitions/sample.ts),
//     so an open group reads as one; a screen places its account's rows.
// When open, the funds' header draws the line under the band (its own top rule), so the band has none. Only the band's
// height and sides follow the Density mode. Every fill, stroke, padding, gap and radius is bound to a variable, as the
// angular/ CSS does.

import { Kit, color, density, size, space, configureFrame, untruncate } from "@mcasey10/foundry/plugin/core/helpers";
import {
  ComponentSetSpec, Props, combos, ensureFrame, ensureInstance, ensureText, prune, defineProp, variantAxes, variantOf, setProps,
  ensureFocusRing,
} from "@mcasey10/foundry/plugin/core/ensure";
import { warn } from "@mcasey10/foundry/plugin/core/log";
import { defaultText } from "../../../definitions/components";
import { fundRow } from "../../../definitions/sample";
import { ACCOUNT_BADGE, accountGroups } from "../../../definitions/words";
import { describe } from "../docs";
import { ensureGlyph } from "../glyph";
import { referenceAt } from "../layers";
import { ROW_WIDTH } from "./detailsRow";

const NAME = "Data/Account group";
const SLOT = "Funds";

/** Where each text property and boolean is referenced, as layer paths (layers.ts). */
export const ACCOUNT_PATHS = {
  "Account name": ["Band", "Identity", "Account", "Name"],
  "Account number": ["Band", "Identity", "Account", "Number"],
  Allocation: ["Band", "Summary", "Allocation"],
  Balance: ["Band", "Summary", "End", "Balance"],
  "Show badge": ["Band", "Identity", "Badge"],
  "Show chevron": ["Band", "Summary", "End", "Chevron"],
} as const;

/** The taxable account's first two funds, the slot's default rows (inactive). */
export const DEFAULT_FUNDS = ["growth", "bond"] as const;

/** The sets the group nests. */
export interface AccountGroupDeps {
  radio: ComponentSetNode;
  badge: ComponentSetNode;
  header: ComponentNode;
  fundRow: ComponentSetNode;
}

/** A slot's own references: Figma's typings don't list slotContentId yet. */
type SlotRefs = { componentPropertyReferences: { slotContentId?: string } | null };

/** A variant's (or an instance's) "Funds" slot, if it has one. */
export const slotOf = (node: ComponentNode | InstanceNode) => node.findChild((n) => n.name === SLOT) as FrameNode | null;

/**
 * Places the default funds in `slot`: a Fund table header, then the taxable account's first two funds as inactive Fund
 * rows, matched by name ("Header", "Fund 1", "Fund 2"), each filling the slot; removes anything else.
 */
export async function placeAccountFunds(header: ComponentNode, row: ComponentSetNode, slot: FrameNode): Promise<InstanceNode[]> {
  const placed: InstanceNode[] = [await ensureInstance(slot, "Header", header, 0)];
  for (const [i, fund] of DEFAULT_FUNDS.entries()) {
    const r = fundRow(fund);
    const inst = await ensureInstance(slot, `Fund ${i + 1}`, variantOf(row, { Mode: "inactive" }), i + 1);
    setProps(inst, { "Fund name": r.fundName, Symbol: r.symbol, Shares: r.shares, Balance: r.balance });
    placed.push(inst);
  }
  for (const inst of placed) if (inst.layoutSizingHorizontal !== "FILL") inst.layoutSizingHorizontal = "FILL";
  prune(slot, placed);
  return placed;
}

/** Styles a variant's slot in place, puts it at index 1 (under the band) and fills its default content. */
async function styleSlot(kit: Kit, comp: ComponentNode, slot: FrameNode, deps: AccountGroupDeps): Promise<FrameNode> {
  const zero = space(kit, "space/0");
  configureFrame(slot, { gap: zero, padding: zero, radius: space(kit, "radius/none"), fillWidth: true });
  await placeAccountFunds(deps.header, deps.fundRow, slot);
  if (comp.children.indexOf(slot) !== 1) comp.insertChild(1, slot);
  return slot;
}

/**
 * Makes the slot of every expanded variant that has none, keeping the set's one "Funds" property, styles it, and grows
 * the set's frame to its variants. Run once the set exists (its variants are then in the set, so createSlot() adds its
 * property to the set).
 */
export async function ensureAccountFunds(kit: Kit, set: ComponentSetNode, deps: AccountGroupDeps): Promise<void> {
  const slotKey = () =>
    Object.entries(set.componentPropertyDefinitions).find(([k, d]) => d.type === "SLOT" && k.split("#")[0] === SLOT)?.[0];
  let made = 0;
  for (const comp of set.children as ComponentNode[]) {
    if (comp.variantProperties?.Expanded !== "true" || slotOf(comp)) continue;
    try {
      const key = slotKey();
      const slot = comp.createSlot();
      if (slot.parent !== comp) comp.appendChild(slot);
      const own = (slot as unknown as SlotRefs).componentPropertyReferences?.slotContentId;
      if (key && own && own !== key) {
        (slot as unknown as SlotRefs).componentPropertyReferences = { slotContentId: key };
        set.deleteComponentProperty(own);
      }
      slot.name = SLOT;
      await styleSlot(kit, comp, slot as unknown as FrameNode, deps);
      made++;
    } catch (e) {
      warn(`${NAME} / ${comp.name}: the Funds slot couldn't be made (${(e as Error).message}).`);
    }
  }
  if (!made) return;
  // The set was laid out before its slots existed: grow its frame to its variants (16 below them, as Foundry pads it).
  const bottom = Math.max(...set.children.map((c) => c.y + c.height)) + 16;
  if (set.height < bottom) set.resizeWithoutConstraints(set.width, bottom);
}

export function accountGroupSpec(kit: Kit, deps: AccountGroupDeps): ComponentSetSpec {
  return {
    name: NAME,
    description: describe(NAME),
    variants: combos(variantAxes(NAME)),
    columnProp: "State",

    async build(comp: ComponentNode, p: Props) {
      const zero = space(kit, "space/0");
      const none = space(kit, "radius/none");
      const pill = space(kit, "radius/pill");
      const expanded = p.Expanded === "true";
      const readOnly = p["Read only"] === "true";
      configureFrame(comp, {
        gap: zero,
        padding: zero,
        radius: none,
        width: ROW_WIDTH,
        stroke: color(kit, "border/subtle"),
        strokeSides: { top: 1, right: 1, bottom: 1, left: 1 },
      });
      if (comp.strokesIncludedInLayout) comp.strokesIncludedInLayout = false;

      // The band: the radio, the account and the badge at the left; the mix, the balance and the chevron at the right.
      const band = ensureFrame(
        comp,
        "Band",
        {
          direction: "HORIZONTAL",
          align: "CENTER",
          justify: "SPACE_BETWEEN",
          gap: space(kit, "space/16"),
          padding: { x: density(kit, "row/details-padding-x"), y: zero },
          height: density(kit, "row/height"),
          radius: none,
          fill: color(kit, "surface/subtle"),
        },
        0
      );
      if (band.layoutSizingHorizontal !== "FILL") band.layoutSizingHorizontal = "FILL";

      const identity = ensureFrame(band, "Identity", { direction: "HORIZONTAL", align: "CENTER", gap: space(kit, "space/8"), padding: zero, radius: none }, 0);
      const radio = await ensureInstance(identity, "Radio", variantOf(deps.radio, { Checked: p.Selected, State: readOnly ? "default" : p.State }), 0);
      setProps(radio, { "Show label": false });
      const account = ensureFrame(identity, "Account", { direction: "HORIZONTAL", align: "CENTER", gap: space(kit, "space/4"), padding: zero, radius: none }, 1);
      const name = await ensureText(kit, account, "Name", defaultText(NAME, "Account name"), "Body-strong", "text/primary", 0);
      const number = await ensureText(kit, account, "Number", defaultText(NAME, "Account number"), "Label", "text/muted-on-tint", 1);
      untruncate(name);
      untruncate(number);
      prune(account, [name, number]);
      const rmd = accountGroups().find((a) => a.badge)?.badge ?? "Badge";
      const badge = await ensureInstance(identity, "Badge", variantOf(deps.badge, { Tone: ACCOUNT_BADGE.tone, Icon: ACCOUNT_BADGE.icon }), 2);
      if (!badge.isExposedInstance) badge.isExposedInstance = true;
      setProps(badge, { Label: rmd, "Show icon": true });
      // Show badge is off by default: the plugin hides the layer, so the default instance has no badge.
      if (badge.visible) badge.visible = false;
      prune(identity, [radio, account, badge]);

      const summary = ensureFrame(band, "Summary", { direction: "HORIZONTAL", align: "CENTER", gap: space(kit, "space/16"), padding: zero, radius: none }, 1);
      const allocation = await ensureText(kit, summary, "Allocation", defaultText(NAME, "Allocation"), "Label", "text/muted-on-tint", 0);
      untruncate(allocation);
      const end = ensureFrame(summary, "End", { direction: "HORIZONTAL", align: "CENTER", gap: space(kit, "space/12"), padding: zero, radius: none }, 1);
      const balance = await ensureText(kit, end, "Balance", defaultText(NAME, "Balance"), "Body-strong-numeric", "text/primary", 0);
      untruncate(balance);
      const chevron = ensureFrame(
        end,
        "Chevron",
        {
          direction: "HORIZONTAL",
          align: "CENTER",
          justify: "CENTER",
          gap: zero,
          padding: zero,
          width: size(kit, "size/24"),
          height: size(kit, "size/24"),
          radius: pill,
          fill: readOnly && p.State === "hover" ? color(kit, "surface/pressed") : undefined,
        },
        1
      );
      const icon = ensureGlyph(kit, chevron, "Icon", "chevron", "text/primary", 0);
      const turn = expanded ? 180 : 0;
      if (icon.rotation !== turn) icon.rotation = turn;
      const ring = ensureFocusRing(kit, chevron, readOnly && p.State === "focus", pill);
      prune(chevron, ring ? [icon, ring] : [icon]);
      prune(end, [balance, chevron]);
      prune(summary, [allocation, end]);
      prune(band, [identity, summary]);

      // The slot is made by ensureAccountFunds; a rebuild restyles it here.
      const slot = expanded ? slotOf(comp) : null;
      prune(comp, slot ? [band, await styleSlot(kit, comp, slot, deps)] : [band]);
    },

    wire(set: ComponentSetNode, variants: ComponentNode[]) {
      // The text and boolean properties, in the definition's order: Funds is the slot, which ensureAccountFunds makes (a
      // slot's property comes with it).
      const keys = new Map<string, string>();
      for (const name of Object.keys(ACCOUNT_PATHS)) keys.set(name, defineProp(set, name));
      for (const comp of variants) {
        for (const [name, path] of Object.entries(ACCOUNT_PATHS)) {
          referenceAt(comp, path, name.startsWith("Show ") ? "visible" : "characters", keys.get(name)!);
        }
      }
    },
  };
}
