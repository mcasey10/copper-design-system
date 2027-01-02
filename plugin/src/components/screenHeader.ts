// Navigation/Screen header: Kind (main / detail), 2 variants, from definitions/components.ts. Properties: Title, Subtitle,
// Letter, Message count (text); Show subtitle, Show messages, Show message count (booleans).
// The bar at the top of a narrow screen: horizontal, drawn size/320 wide (it fills its container: an instance is set to
// fill), at least size/64 tall, space/8 above and below, centered on its height, accent/default, everything on it
// text/on-solid:
//   • main: space/16 on the left, space/8 on the right, space/12 between: "Mark" (size/32 square, radius/sm, a
//     stroke/control line, holding "Letter", Heading), "Words", then "Messages" (size/48 square: "Icon", the header's
//     messages icon, and "Count", a pill over its corner, at least size/16 wide, text/on-solid, its "Number" Label-strong
//     in accent/default).
//   • detail: space/4 on the left, space/16 on the right, space/4 between: "Back" (size/48 square: "Icon", the chevron at
//     size/24, turned to point left), then "Words".
// "Words" fills the rest: "Title" (Title) and, in detail, "Subtitle" (Body), each on as many lines as it needs, so the bar
// grows. The buttons are layers: their hover, pressed and focus looks are code's, where the ring is white. Nothing follows
// the Density mode. Every fill, stroke, padding, gap and radius is bound to a variable, as the angular/ CSS does.

import { Kit, color, size, space, setNum, configureFrame, untruncate } from "@mcasey10/foundry/plugin/core/helpers";
import { ComponentSetSpec, Props, combos, ensureFrame, ensureText, prune, defineProp, variantAxes } from "@mcasey10/foundry/plugin/core/ensure";
import { componentDef, defaultText } from "../../../definitions/components";
import { describe } from "../docs";
import { ensureHeaderIcon, ensureLargeGlyph } from "../glyph";
import { referenceAt } from "../layers";
import { wrap } from "./disclosure";

const NAME = "Navigation/Screen header";

/** The mark's line: 1.5px, which the stroke scale binds to stroke/control. */
const BORDER = 1.5;

/** Where the count sits in its button: a picture's place, not a token (its left over the envelope's corner). */
export const COUNT_X = 28;
export const COUNT_Y = 4;

/** Where each property is referenced, by Kind, as layer paths (layers.ts): [path, whether it sets the words or shows the layer]. */
const PATHS: Record<string, Record<string, [readonly string[], "characters" | "visible"]>> = {
  main: {
    Title: [["Words", "Title"], "characters"],
    Letter: [["Mark", "Letter"], "characters"],
    "Message count": [["Messages", "Count", "Number"], "characters"],
    "Show messages": [["Messages"], "visible"],
    "Show message count": [["Messages", "Count"], "visible"],
  },
  detail: {
    Title: [["Words", "Title"], "characters"],
    Subtitle: [["Words", "Subtitle"], "characters"],
    "Show subtitle": [["Words", "Subtitle"], "visible"],
  },
};

export function screenHeaderSpec(kit: Kit): ComponentSetSpec {
  return {
    name: NAME,
    description: describe(NAME),
    variants: combos(variantAxes(NAME)),
    columnProp: "Kind",

    async build(comp: ComponentNode, p: Props) {
      const zero = space(kit, "space/0");
      const none = space(kit, "radius/none");
      const ink = "text/on-solid";
      const main = p.Kind === "main";
      configureFrame(comp, {
        direction: "HORIZONTAL",
        align: "CENTER",
        gap: space(kit, main ? "space/12" : "space/4"),
        padding: { x: space(kit, main ? "space/16" : "space/4"), y: space(kit, "space/8") },
        radius: none,
        width: size(kit, "size/320"),
        fill: color(kit, "accent/default"),
      });
      // Unequal sides: what follows the words sits closer to the edge, or further, than what comes before them.
      setNum(comp, "paddingRight", space(kit, main ? "space/8" : "space/16"));
      setNum(comp, "minHeight", size(kit, "size/64"));

      const button = (name: string, index: number) =>
        ensureFrame(comp, name, {
          direction: "HORIZONTAL", align: "CENTER", justify: "CENTER", gap: zero, padding: zero, radius: space(kit, "radius/sm"),
          width: size(kit, "size/48"), height: size(kit, "size/48"),
        }, index);

      let before: SceneNode;
      const after: SceneNode[] = [];
      if (main) {
        const mark = ensureFrame(comp, "Mark", {
          direction: "HORIZONTAL", align: "CENTER", justify: "CENTER", gap: zero, padding: zero, radius: space(kit, "radius/sm"),
          stroke: color(kit, ink), strokeSides: { top: BORDER, right: BORDER, bottom: BORDER, left: BORDER },
          width: size(kit, "size/32"), height: size(kit, "size/32"),
        }, 0);
        const letter = await ensureText(kit, mark, "Letter", defaultText(NAME, "Letter"), "Heading", ink, 0);
        untruncate(letter);
        prune(mark, [letter]);
        before = mark;
      } else {
        const back = button("Back", 0);
        const chevron = ensureLargeGlyph(kit, back, "Icon", "chevron", ink, 0);
        if (chevron.rotation !== -90) chevron.rotation = -90;
        prune(back, [chevron]);
        before = back;
      }

      const words = ensureFrame(comp, "Words", { gap: zero, padding: zero, radius: none, fillWidth: true }, 1);
      const title = await ensureText(kit, words, "Title", defaultText(NAME, "Title"), "Title", ink, 0);
      wrap(title);
      if (main) prune(words, [title]);
      else {
        const subtitle = await ensureText(kit, words, "Subtitle", defaultText(NAME, "Subtitle"), "Body", ink, 1);
        wrap(subtitle);
        prune(words, [title, subtitle]);
      }

      if (main) {
        const messages = button("Messages", 2);
        const icon = ensureHeaderIcon(kit, messages, "Icon", "messages", ink, 0);
        const count = ensureFrame(messages, "Count", {
          direction: "HORIZONTAL", align: "CENTER", justify: "CENTER", gap: zero, padding: { x: space(kit, "space/4"), y: zero },
          radius: space(kit, "radius/pill"), fill: color(kit, ink),
        }, 1);
        setNum(count, "minWidth", size(kit, "size/16"));
        const number = await ensureText(kit, count, "Number", defaultText(NAME, "Message count"), "Label-strong", "accent/default", 0);
        untruncate(number);
        prune(count, [number]);
        if (count.layoutPositioning !== "ABSOLUTE") count.layoutPositioning = "ABSOLUTE";
        if (count.x !== COUNT_X) count.x = COUNT_X;
        if (count.y !== COUNT_Y) count.y = COUNT_Y;
        prune(messages, [icon, count]);
        after.push(messages);
      }
      prune(comp, [before, words, ...after]);
    },

    wire(set: ComponentSetNode, variants: ComponentNode[]) {
      const keys = new Map<string, string>();
      for (const { name } of componentDef(NAME).properties) keys.set(name, defineProp(set, name));
      for (const comp of variants) {
        for (const [name, [path, field]] of Object.entries(PATHS[comp.variantProperties!.Kind])) referenceAt(comp, path, field, keys.get(name)!);
      }
    },
  };
}
