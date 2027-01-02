// Controls/Radio: Size (md / lg) × Checked (false / true) × State (default / hover / focus / disabled), 16 variants, from
// definitions/components.ts. Properties: Label (text), Show label (boolean), Description (text), Show description
// (boolean, off) and Content (a slot). Description, Show description and Content are lg's: md has no layer for them.
// Size is newer than the set: each variant made before it ("Checked=false, State=default") is the md one, renamed in place
// (legacyVariantName), so its ID and its key stay and every instance keeps its link.
// md: a 16px "Circle" (size/16, radius/pill, a 2px stroke/2 ring, inside) and the Label beside it (Body-medium,
// text/primary, space/8 away). Unchecked is surface/raised with a border/strong ring; checked is an accent/default ring
// with an accent/default "Dot" (size/8, radius/pill) in its center, so a selected radio is never told by its fill alone
// and its center is never empty. Hover takes surface/hover inside, and accent/hover for a checked ring and dot.
// Disabled is border/disabled for the ring and the dot (exempt from contrast, as every disabled control), the label
// text/disabled. Focus keeps the default look and adds Foundry's focus ring outside the circle.
// lg, the touch size: a card, drawn size/320 wide (it fills its container: an instance is set to fill), space/16 inside,
// radius/md, its parts space/6 apart:
//   • "Header": the Circle (size/24, its Dot size/12) and, space/12 away, "Text": the Label (Heading) over the
//     Description (Body; hidden by the plugin, as Show description is off), both filling the width and wrapping.
//   • "Content": the slot, its left padding size/36 (the circle and its gap), so what it holds lines up with the text. It
//     is a direct child of the card, as every Copper slot is of its component; ensureRadioContent makes it once the set
//     exists, and a rebuild restyles it in build().
// The card is surface/raised with a stroke/1 border/strong edge, surface/hover on hover; checked, surface/selected with a
// stroke/2 accent/default edge. The edge is inside and not counted in the layout, so a thicker one moves nothing. Focus
// rings the card, not the circle.
// Nothing follows the Density mode, as in code. Every fill, stroke, padding, gap and radius is bound to a variable, as the
// angular/ CSS does.

import { Kit, color, space, size, setNum, configureFrame } from "@mcasey10/foundry/plugin/core/helpers";
import {
  ComponentSetSpec, Props, combos, ensureFrame, ensureText, prune, ensureFocusRing, defineProp, variantAxes, variantName,
} from "@mcasey10/foundry/plugin/core/ensure";
import { warn } from "@mcasey10/foundry/plugin/core/log";
import { defaultText } from "../../../definitions/components";
import { describe } from "../docs";
import { layerAt, referenceAt } from "../layers";

const NAME = "Controls/Radio";
const SLOT = "Content";

interface CircleLook {
  fill: string;
  ring: string;
}

/** The Circle's colors by State; the Dot takes the ring's color. Focus uses default. The same as radio.css. */
const LOOKS: Record<string, Record<string, CircleLook>> = {
  false: {
    default: { fill: "surface/raised", ring: "border/strong" },
    hover: { fill: "surface/hover", ring: "border/strong" },
    disabled: { fill: "surface/raised", ring: "border/disabled" },
  },
  true: {
    default: { fill: "surface/raised", ring: "accent/default" },
    hover: { fill: "surface/hover", ring: "accent/hover" },
    disabled: { fill: "surface/raised", ring: "border/disabled" },
  },
};

/** lg's card: its fill and its edge, by Checked and State. Focus uses default. The same as radio.css. */
const CARDS: Record<string, Record<string, { fill: string; edge: string; width: number }>> = {
  false: {
    default: { fill: "surface/raised", edge: "border/strong", width: 1 },
    hover: { fill: "surface/hover", edge: "border/strong", width: 1 },
    disabled: { fill: "surface/raised", edge: "border/disabled", width: 1 },
  },
  true: {
    default: { fill: "surface/selected", edge: "accent/default", width: 2 },
    hover: { fill: "surface/selected", edge: "accent/default", width: 2 },
    disabled: { fill: "surface/raised", edge: "border/disabled", width: 2 },
  },
};

/** The ring: 2px, which the stroke scale binds to stroke/2. */
const RING = 2;

/** A variant's text layers, as layer paths, by Size. */
export const radioPaths = (lg: boolean) => ({
  Circle: lg ? ["Header", "Circle"] : ["Circle"],
  Label: lg ? ["Header", "Text", "Label"] : ["Label"],
  Description: ["Header", "Text", "Description"],
});

/** A slot's own references: Figma's typings don't list slotContentId yet. */
type SlotRefs = { componentPropertyReferences: { slotContentId?: string } | null };

const slotOf = (comp: ComponentNode) => layerAt(comp, [SLOT]) as FrameNode | null;

/** Text that fills the width it's given and wraps. */
function wrap(text: TextNode): void {
  if (text.layoutSizingHorizontal !== "FILL") text.layoutSizingHorizontal = "FILL";
  if (text.textAutoResize !== "HEIGHT") text.textAutoResize = "HEIGHT";
}

/** Styles an lg variant's slot in place, puts it under the header and gives it its placeholder. */
async function styleSlot(kit: Kit, comp: ComponentNode, slot: FrameNode): Promise<FrameNode> {
  configureFrame(slot, { gap: space(kit, "space/6"), padding: space(kit, "space/0"), radius: space(kit, "radius/none"), fillWidth: true });
  setNum(slot, "paddingLeft", size(kit, "size/36"));
  if (slot.children.length === 0) wrap(await ensureText(kit, slot, "Text", "What the choice changes", "Body", "text/muted-on-tint", 0));
  if (comp.children.indexOf(slot) !== 1) comp.insertChild(1, slot);
  return slot;
}

/**
 * Makes the slot of every lg variant that has none, keeping the set's one "Content" property, and styles it; returns how
 * many it made, so the caller lays the variants out again. Run once the set exists (its variants are then in the set, so
 * createSlot() adds its property to the set).
 */
export async function ensureRadioContent(kit: Kit, set: ComponentSetNode): Promise<number> {
  const slotKey = () =>
    Object.entries(set.componentPropertyDefinitions).find(([k, d]) => d.type === "SLOT" && k.split("#")[0] === SLOT)?.[0];
  let made = 0;
  for (const comp of set.children as ComponentNode[]) {
    if (comp.variantProperties?.Size !== "lg" || slotOf(comp)) continue;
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
      await styleSlot(kit, comp, slot as unknown as FrameNode);
      made++;
    } catch (e) {
      warn(`${NAME} / ${comp.name}: the Content slot couldn't be made (${(e as Error).message}).`);
    }
  }
  return made;
}

export function radioSpec(kit: Kit): ComponentSetSpec {
  return {
    name: NAME,
    description: describe(NAME),
    variants: combos(variantAxes(NAME)),
    // Before Size: eight variants, all of them what md is now.
    legacyVariantName: ({ Size, ...rest }: Props) => (Size === "md" ? variantName(rest) : undefined),
    columnProp: "State",

    async build(comp: ComponentNode, p: Props) {
      const lg = p.Size === "lg";
      const state = p.State === "focus" ? "default" : p.State;
      const look = LOOKS[p.Checked][state];
      const ink = p.State === "disabled" ? "text/disabled" : "text/primary";
      const zero = space(kit, "space/0");
      const none = space(kit, "radius/none");
      const pill = space(kit, "radius/pill");

      let row: ComponentNode | FrameNode = comp;
      if (lg) {
        const card = CARDS[p.Checked][state];
        configureFrame(comp, {
          gap: space(kit, "space/6"),
          padding: space(kit, "space/16"),
          radius: space(kit, "radius/md"),
          width: size(kit, "size/320"),
          fill: color(kit, card.fill),
          stroke: color(kit, card.edge),
          strokeSides: { top: card.width, right: card.width, bottom: card.width, left: card.width },
        });
        if (comp.strokesIncludedInLayout) comp.strokesIncludedInLayout = false;
        row = ensureFrame(comp, "Header", { direction: "HORIZONTAL", align: "MIN", gap: space(kit, "space/12"), padding: zero, radius: none, fillWidth: true }, 0);
      } else {
        configureFrame(comp, { direction: "HORIZONTAL", align: "CENTER", gap: space(kit, "space/8"), padding: zero, radius: none });
      }

      const side = size(kit, lg ? "size/24" : "size/16");
      const dotSide = size(kit, lg ? "size/12" : "size/8");
      const circle = ensureFrame(
        row,
        "Circle",
        {
          direction: "HORIZONTAL",
          align: "CENTER",
          justify: "CENTER",
          gap: zero,
          padding: zero,
          width: side,
          height: side,
          radius: pill,
          fill: color(kit, look.fill),
          stroke: color(kit, look.ring),
          strokeSides: { top: RING, right: RING, bottom: RING, left: RING },
        },
        0
      );
      const dot =
        p.Checked === "true"
          ? ensureFrame(circle, "Dot", { gap: zero, padding: zero, width: dotSide, height: dotSide, radius: pill, fill: color(kit, look.ring) }, 0)
          : null;
      const ring = ensureFocusRing(kit, circle, !lg && p.State === "focus", pill);
      prune(circle, [dot, ring].filter((n): n is FrameNode => !!n));

      if (!lg) {
        const label = await ensureText(kit, comp, "Label", defaultText(NAME, "Label"), "Body-medium", ink, 1);
        prune(comp, [circle, label]);
        return;
      }

      const text = ensureFrame(row, "Text", { gap: space(kit, "space/6"), padding: zero, radius: none, fillWidth: true }, 1);
      const label = await ensureText(kit, text, "Label", defaultText(NAME, "Label"), "Heading", ink, 0);
      const description = await ensureText(kit, text, "Description", defaultText(NAME, "Description"), "Body", ink, 1);
      wrap(label);
      wrap(description);
      // Show description is off by default: the plugin hides the layer, so the default instance has no description.
      if (description.visible) description.visible = false;
      prune(text, [label, description]);
      prune(row, [circle, text]);
      // The slot is made by ensureRadioContent; a rebuild restyles it here. The focus ring last, over the finished card.
      const slot = slotOf(comp);
      const keep: SceneNode[] = slot ? [row as FrameNode, await styleSlot(kit, comp, slot)] : [row as FrameNode];
      const cardRing = ensureFocusRing(kit, comp, p.State === "focus", space(kit, "radius/md"));
      prune(comp, cardRing ? [...keep, cardRing] : keep);
    },

    wire(set: ComponentSetNode, variants: ComponentNode[]) {
      // In the definition's order; Content is the slot, which ensureRadioContent makes (its property comes with it).
      const labelKey = defineProp(set, "Label");
      const showLabelKey = defineProp(set, "Show label");
      const descriptionKey = defineProp(set, "Description");
      const showDescriptionKey = defineProp(set, "Show description");
      for (const comp of variants) {
        const lg = comp.variantProperties?.Size === "lg";
        const paths = radioPaths(lg);
        referenceAt(comp, paths.Label, "characters", labelKey);
        referenceAt(comp, paths.Label, "visible", showLabelKey);
        if (!lg) continue;
        referenceAt(comp, paths.Description, "characters", descriptionKey);
        referenceAt(comp, paths.Description, "visible", showDescriptionKey);
      }
    },
  };
}
