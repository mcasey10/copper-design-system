// Data/Processing timeline: Progress (1 / 2 / 3 / 4: how many steps are done), 4 variants, from
// definitions/components.ts. No properties: the steps' words (definitions/words.ts) are text layers, edited in place on
// an instance, as the kebab menu's items are.
// What happens to an order after it's placed, as four steps side by side: 800 wide (a number, not a width token: it fills
// the width it's given, so an instance is resized, as Notice's), as tall as its words, no fill (it sits on a card's
// surface/raised), no gap and no padding. Each step, "Step 1" to "Step 4", fills its share of the width (the four share
// it equally), vertical, centering its items, space/8 between its parts:
//   • "Marker": horizontal, filling the step's width, aligned to the top, space/4 between its items:
//       – "Before" and "After": the line that joins the marks, each filling the rest on its side of the mark, size/12
//         tall with a stroke/1 border/default rule on its bottom (inside), so the line runs through the mark's middle; the
//         first step's Before and the last step's After draw nothing (no stroke), keeping every mark centered in its step.
//         Two steps' lines meet at the edge between them. Decorative: the marks carry the state.
//       – "Mark": size/24 × size/24, radius/pill, centering its content. A done step: the status/success-solid fill and
//         "Glyph", the check glyph in text/on-solid (the success badge's pair). A step not done yet: no fill, a stroke/1
//         border/default ring (decorative), and "Number", the step's number in Label-strong text/muted. Fill and shape
//         differ, so the state is never told by color alone.
//   • "Words": vertical, filling the step's width, space/8 at its sides, space/4 between: "Title" (Body-strong,
//     text/primary, centered, wrapping) over "Text" (Label, text/muted, centered, wrapping). Every title is text/primary,
//     done or not: the mark says which.
// Nothing follows the Density mode. Every fill, stroke, padding, gap, radius and mark size is bound to a variable, as the
// angular/ CSS does.

import { Kit, color, size, space, configureFrame } from "@mcasey10/foundry/plugin/core/helpers";
import { ComponentSetSpec, Props, combos, ensureFrame, ensureText, prune, variantAxes } from "@mcasey10/foundry/plugin/core/ensure";
import { processingSteps } from "../../../definitions/words";
import { describe } from "../docs";
import { ensureGlyph } from "../glyph";

const NAME = "Data/Processing timeline";

/** The component's width in Figma: a picture's width, not a token (it fills the width it's given). */
export const TIMELINE_WIDTH = 800;

/** A line beside a mark: size/12 tall, filling its side, its bottom rule drawn or not. */
function ensureLine(kit: Kit, marker: FrameNode, name: string, index: number, drawn: boolean): FrameNode {
  const line = ensureFrame(
    marker,
    name,
    {
      gap: space(kit, "space/0"),
      padding: space(kit, "space/0"),
      radius: space(kit, "radius/none"),
      height: size(kit, "size/12"),
      fillWidth: true,
      ...(drawn ? { stroke: color(kit, "border/default"), strokeSides: { bottom: 1 } } : {}),
    },
    index
  );
  return line;
}

export function processingTimelineSpec(kit: Kit): ComponentSetSpec {
  return {
    name: NAME,
    description: describe(NAME),
    variants: combos(variantAxes(NAME)),
    columnProp: "",

    async build(comp: ComponentNode, p: Props) {
      const zero = space(kit, "space/0");
      const none = space(kit, "radius/none");
      const done = Number(p.Progress);
      configureFrame(comp, { direction: "HORIZONTAL", align: "MIN", gap: zero, padding: zero, radius: none, width: TIMELINE_WIDTH });
      const words = processingSteps();
      const steps: SceneNode[] = [];
      for (const [i, step] of words.entries()) {
        const n = i + 1;
        const frame = ensureFrame(comp, `Step ${n}`, { align: "CENTER", gap: space(kit, "space/8"), padding: zero, radius: none, fillWidth: true }, i);

        const marker = ensureFrame(frame, "Marker", { direction: "HORIZONTAL", align: "MIN", gap: space(kit, "space/4"), padding: zero, radius: none, fillWidth: true }, 0);
        const before = ensureLine(kit, marker, "Before", 0, n > 1);
        const isDone = n <= done;
        const mark = ensureFrame(
          marker,
          "Mark",
          {
            direction: "HORIZONTAL",
            align: "CENTER",
            justify: "CENTER",
            gap: zero,
            padding: zero,
            radius: space(kit, "radius/pill"),
            width: size(kit, "size/24"),
            height: size(kit, "size/24"),
            ...(isDone ? { fill: color(kit, "status/success-solid") } : { stroke: color(kit, "border/default"), strokeSides: { top: 1, right: 1, bottom: 1, left: 1 } }),
          },
          1
        );
        if (isDone) {
          const glyph = ensureGlyph(kit, mark, "Glyph", "check", "text/on-solid", 0);
          prune(mark, [glyph]);
        } else {
          const number = await ensureText(kit, mark, "Number", String(n), "Label-strong", "text/muted", 0);
          if (number.characters !== String(n)) number.characters = String(n);
          prune(mark, [number]);
        }
        const after = ensureLine(kit, marker, "After", 2, n < words.length);
        prune(marker, [before, mark, after]);

        const text = ensureFrame(frame, "Words", { gap: space(kit, "space/4"), padding: { x: space(kit, "space/8"), y: zero }, radius: none, fillWidth: true }, 1);
        const title = await ensureText(kit, text, "Title", step.title, "Body-strong", "text/primary", 0);
        const line = await ensureText(kit, text, "Text", step.line, "Label", "text/muted", 1);
        for (const t of [title, line]) {
          if (t.layoutSizingHorizontal !== "FILL") t.layoutSizingHorizontal = "FILL";
          if (t.textAutoResize !== "HEIGHT") t.textAutoResize = "HEIGHT";
          if (t.textAlignHorizontal !== "CENTER") t.textAlignHorizontal = "CENTER";
        }
        prune(text, [title, line]);
        prune(frame, [marker, text]);
        steps.push(frame);
      }
      prune(comp, steps);
    },
  };
}
