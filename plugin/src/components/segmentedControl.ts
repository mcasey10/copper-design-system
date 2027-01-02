// Controls/Segmented control: Size (md / sm / lg) × Selected (first / second) × State (default / hover / focus), 18 variants,
// from definitions/components.ts. Properties: Label 1, Label 2 (text) and Show icons (boolean).
// Two options side by side in a pill: a surface/raised frame, radius/pill, with a border/strong border (1.5px at md,
// bound to stroke/control; 1px at sm, stroke/1) counted in the layout, so the space/2 padding sits inside it, as code's
// border and padding do (md 1.5 + 2 + 32 + 2 + 1.5 = 39 tall, sm 1 + 2 + 28 + 2 + 1 = 34). In it, two segments, layers
// "Segment 1" and "Segment 2" (not components): each radius/pill, size/32 (md) or size/28 (sm) tall, space/16 (md) or
// space/12 (sm) at its sides, holding at md its "Icon" (the automated or the manual glyph) space/6 before its "Label"
// (Body-strong), at sm the Label alone. lg, the mode toggle's touch size, has md's border and icons, drawn size/320 wide
// (it fills its container: an instance is set to fill), its two segments equal, size/48 tall, space/8 at their sides
// (1.5 + 2 + 48 + 2 + 1.5 = 55 tall). The selected segment is accent/default with text/on-solid; the other has no fill
// and text/primary, and takes surface/hover in the hover variants (the pointer on the unselected segment). Focus keeps
// the default look and adds Foundry's focus ring outside the whole control, round (the selected segment holds the
// keyboard focus). Show icons shows both icons (sm has none, so it does nothing there). Nothing follows the Density
// mode. Every fill, stroke, padding, gap and radius is bound to a variable, as the angular/ CSS does.

import { Kit, color, size, space, configureFrame } from "@mcasey10/foundry/plugin/core/helpers";
import {
  ComponentSetSpec, Props, combos, ensureFrame, ensureText, prune, ensureFocusRing, defineProp, variantAxes,
} from "@mcasey10/foundry/plugin/core/ensure";
import { componentDef, defaultText } from "../../../definitions/components";
import type { GlyphName } from "../../../definitions/glyphs";
import { describe } from "../docs";
import { ensureGlyph } from "../glyph";
import { referenceAt } from "../layers";

const NAME = "Controls/Segmented control";

/** Each size's border (by value: the stroke scale binds 1.5 to stroke/control, 1 to stroke/1), segment height and sides. */
export const SEGMENT_SIZES: Record<string, { border: number; height: string; padding: string; icons: boolean }> = {
  md: { border: 1.5, height: "size/32", padding: "space/16", icons: true },
  sm: { border: 1, height: "size/28", padding: "space/12", icons: false },
  lg: { border: 1.5, height: "size/48", padding: "space/8", icons: true },
};

/** The md and lg segments' icons, in order: the automated mode (a lightning bolt), then the manual mode (a pencil). */
export const SEGMENT_ICONS: readonly GlyphName[] = ["automated", "manual"];

/** Where each property is referenced, as layer paths (layers.ts). */
export const SEGMENT_PATHS = {
  "Label 1": [["Segment 1", "Label"]],
  "Label 2": [["Segment 2", "Label"]],
  "Show icons": [["Segment 1", "Icon"], ["Segment 2", "Icon"]],
} as const;

/** A segment's fill and ink: selected, hovered (unselected, in the hover variants) or at rest. */
export function segmentLook(selected: boolean, hovered: boolean): { fill?: string; ink: string } {
  if (selected) return { fill: "accent/default", ink: "text/on-solid" };
  return hovered ? { fill: "surface/hover", ink: "text/primary" } : { ink: "text/primary" };
}

export function segmentedControlSpec(kit: Kit): ComponentSetSpec {
  return {
    name: NAME,
    description: describe(NAME),
    variants: combos(variantAxes(NAME)),
    columnProp: "State",

    async build(comp: ComponentNode, p: Props) {
      const lg = p.Size === "lg";
      const sz = SEGMENT_SIZES[p.Size];
      const pill = space(kit, "radius/pill");
      configureFrame(comp, {
        direction: "HORIZONTAL",
        align: "CENTER",
        gap: space(kit, "space/0"),
        padding: space(kit, "space/2"),
        radius: pill,
        width: lg ? size(kit, "size/320") : undefined,
        fill: color(kit, "surface/raised"),
        stroke: color(kit, "border/strong"),
        strokeSides: { top: sz.border, right: sz.border, bottom: sz.border, left: sz.border },
      });
      // The border counts in the layout, as code's border does: the padding sits inside it.
      if (!comp.strokesIncludedInLayout) comp.strokesIncludedInLayout = true;

      const keep: SceneNode[] = [];
      for (const i of [0, 1]) {
        const selected = (p.Selected === "first") === (i === 0);
        const look = segmentLook(selected, p.State === "hover");
        const segment = ensureFrame(
          comp,
          `Segment ${i + 1}`,
          {
            direction: "HORIZONTAL",
            align: "CENTER",
            justify: "CENTER",
            gap: space(kit, "space/6"),
            padding: { x: space(kit, sz.padding), y: space(kit, "space/0") },
            height: size(kit, sz.height),
            fillWidth: lg,
            radius: pill,
            fill: look.fill ? color(kit, look.fill) : undefined,
          },
          i
        );
        const parts: SceneNode[] = [];
        if (sz.icons) parts.push(ensureGlyph(kit, segment, "Icon", SEGMENT_ICONS[i], look.ink, 0));
        parts.push(await ensureText(kit, segment, "Label", defaultText(NAME, `Label ${i + 1}`), "Body-strong", look.ink, parts.length));
        prune(segment, parts);
        keep.push(segment);
      }
      const ring = ensureFocusRing(kit, comp, p.State === "focus", pill);
      if (ring) keep.push(ring);
      prune(comp, keep);
    },

    wire(set: ComponentSetNode, variants: ComponentNode[]) {
      // In the definitions' order, so Figma's properties panel lists them as the definitions do.
      const keys = new Map<string, string>();
      for (const { name } of componentDef(NAME).properties) keys.set(name, defineProp(set, name));
      for (const comp of variants) {
        for (const [name, paths] of Object.entries(SEGMENT_PATHS)) {
          for (const path of paths) referenceAt(comp, path, name.startsWith("Show ") ? "visible" : "characters", keys.get(name)!);
        }
      }
    },
  };
}
