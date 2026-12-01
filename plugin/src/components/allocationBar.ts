// Data/Allocation stacked bar: Kind (current / target / after) × Size (md / sm), 6 variants, from
// definitions/components.ts. Properties: Show label, Show legend, Show stocks, Show bonds, Show reserves (boolean).
// Each variant is one fixed picture: the sample's mix of its kind (definitions/sample.ts, allocationPictures),
// widths and percentages written in, so every main component shows its own figures; an instance sets which labels and
// segments show, not widths (code draws the real widths from the data). The variant stacks, space/4 apart:
//   • "Legend" (shown by Show legend, off by default): one item per segment, space/16 apart, each its "Dot" (size/8,
//     radius/pill, the segment's color) and its class name (Caption, text/muted-on-tint), space/4 apart;
//   • "Row": the "Row label" (size/64 wide, shown by Show label) holding the kind's words (Label, text/muted-on-tint),
//     then, space/8 away, the "Track": size/320 wide and size/24 (md) or size/12 (sm) tall, no fill, its segments
//     "Stocks", "Bonds" and "Reserves" space/2 apart (the surface shows between them; neighbouring segments can be
//     below 3:1 by design, the figures carrying the meaning), each as tall as the track, in its chart color
//     (chart/*-target in the target, lighter), shown by Show stocks / bonds / reserves. At md each segment of 8% or more
//     holds its whole percent, "Value" (Caption, chart/label, or chart/label-target in the target), centered; sm has none.
// A segment's width is its share of the track less its two gaps (316), the last taking the rest, to a tenth of a pixel.
// Nothing follows the Density mode. Every fill, padding, gap and radius is bound to a variable, as the angular/ CSS does.

import { Kit, color, size, space, configureFrame } from "@mcasey10/foundry/plugin/core/helpers";
import { ComponentSetSpec, Props, combos, ensureFrame, ensureText, prune, defineProp, variantAxes } from "@mcasey10/foundry/plugin/core/ensure";
import { componentDef } from "../../../definitions/components";
import { ALLOCATION_ROW_LABELS, ALLOCATION_SEGMENTS, LABEL_MIN_SHARE, labelColor } from "../../../definitions/allocation";
import { allocationPictures } from "../../../definitions/sample";
import { describe } from "../docs";
import { referenceAt } from "../layers";

const NAME = "Data/Allocation stacked bar";

/** The track's width (size/320's value) and the gap between segments (space/2's); the segments share the rest. */
const TRACK = 320;
const GAP = 2;

type Kind = keyof typeof ALLOCATION_ROW_LABELS;

/** Each segment's width on the track, by kind: its share of 316, a tenth of a pixel, the last taking the rest. */
export function segmentWidths(kind: Kind): number[] {
  const picture = allocationPictures()[kind];
  const room = TRACK - GAP * (ALLOCATION_SEGMENTS.length - 1);
  const widths = ALLOCATION_SEGMENTS.slice(0, -1).map((s) => Math.round((picture[s.key].share / 100) * room * 10) / 10);
  widths.push(Math.round((room - widths.reduce((a, b) => a + b, 0)) * 10) / 10);
  return widths;
}

/** Each boolean's layer path. */
const SHOWS: Record<string, string[]> = {
  "Show label": ["Row", "Row label"],
  "Show legend": ["Legend"],
  "Show stocks": ["Row", "Track", "Stocks"],
  "Show bonds": ["Row", "Track", "Bonds"],
  "Show reserves": ["Row", "Track", "Reserves"],
};

export function allocationBarSpec(kit: Kit): ComponentSetSpec {
  return {
    name: NAME,
    description: describe(NAME),
    variants: combos(variantAxes(NAME)),
    columnProp: "Size",

    async build(comp: ComponentNode, p: Props) {
      const kind = p.Kind as Kind;
      const md = p.Size === "md";
      const zero = space(kit, "space/0");
      const none = space(kit, "radius/none");
      const pill = space(kit, "radius/pill");
      const height = size(kit, md ? "size/24" : "size/12");
      const picture = allocationPictures()[kind];
      const fillOf = (i: number) => (kind === "target" ? ALLOCATION_SEGMENTS[i].targetColor : ALLOCATION_SEGMENTS[i].color);
      configureFrame(comp, { gap: space(kit, "space/4"), padding: zero, radius: none });

      const legend = ensureFrame(comp, "Legend", { direction: "HORIZONTAL", align: "CENTER", gap: space(kit, "space/16"), padding: zero, radius: none }, 0);
      const items: SceneNode[] = [];
      for (const [i, s] of ALLOCATION_SEGMENTS.entries()) {
        const item = ensureFrame(legend, s.key, { direction: "HORIZONTAL", align: "CENTER", gap: space(kit, "space/4"), padding: zero, radius: none }, i);
        const dot = ensureFrame(item, "Dot", { gap: zero, padding: zero, width: size(kit, "size/8"), height: size(kit, "size/8"), radius: pill, fill: color(kit, fillOf(i)) }, 0);
        const name = await ensureText(kit, item, "Label", s.key, "Caption", "text/muted-on-tint", 1);
        prune(item, [dot, name]);
        items.push(item);
      }
      prune(legend, items);
      // Hidden by default, as Show legend's default is off; an instance shows it through the property.
      if (legend.visible) legend.visible = false;

      const row = ensureFrame(comp, "Row", { direction: "HORIZONTAL", align: "CENTER", gap: space(kit, "space/8"), padding: zero, radius: none }, 1);
      const rowLabel = ensureFrame(row, "Row label", { direction: "HORIZONTAL", align: "CENTER", gap: zero, padding: zero, radius: none, width: size(kit, "size/64") }, 0);
      const words = await ensureText(kit, rowLabel, "Label", ALLOCATION_ROW_LABELS[kind], "Label", "text/muted-on-tint", 0);
      prune(rowLabel, [words]);
      const track = ensureFrame(
        row,
        "Track",
        { direction: "HORIZONTAL", align: "CENTER", gap: space(kit, "space/2"), padding: zero, radius: none, width: size(kit, "size/320"), height },
        1
      );
      const widths = segmentWidths(kind);
      const segments: SceneNode[] = [];
      for (const [i, s] of ALLOCATION_SEGMENTS.entries()) {
        const segment = ensureFrame(
          track,
          s.key,
          { direction: "HORIZONTAL", align: "CENTER", justify: "CENTER", gap: zero, padding: zero, radius: none, width: widths[i], height, fill: color(kit, fillOf(i)) },
          i
        );
        const value =
          md && picture[s.key].share >= LABEL_MIN_SHARE
            ? await ensureText(kit, segment, "Value", picture[s.key].label, "Caption", labelColor(kind), 0)
            : null;
        prune(segment, value ? [value] : []);
        segments.push(segment);
      }
      prune(track, segments);
      prune(row, [rowLabel, track]);
      prune(comp, [legend, row]);
    },

    wire(set: ComponentSetNode, variants: ComponentNode[]) {
      const keys = new Map<string, string>();
      for (const prop of componentDef(NAME).properties) keys.set(prop.name, defineProp(set, prop.name));
      for (const comp of variants) for (const [name, path] of Object.entries(SHOWS)) referenceAt(comp, path, "visible", keys.get(name)!);
    },
  };
}
