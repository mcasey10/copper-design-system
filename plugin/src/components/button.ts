// Controls/Button: Kind (primary / secondary / link) × Size (md / sm / lg) × State (default / hover / pressed / focus /
// disabled), 45 variants, from definitions/components.ts. Property: Label (text).
// Primary and secondary are pills; their height and side padding come from the Density collection (control/height and
// control/padding-x, or the -sm forms), so a frame's Density mode resizes them. lg is the touch size: at least size/48
// tall in both densities, space/28 at its sides, drawn size/320 wide (the narrowest phone); an instance is set to fill its
// container, as the code does. The link kind is text only: it hugs its label at md and sm (at least size/24 tall, as in
// code), looks the same at both, and is underlined in every state through its text style, Body-link. Focus keeps the default look and adds Foundry's focus ring outside the control. Every fill,
// stroke, padding, gap and radius is bound to a variable (zeros to space/0 and radius/none), as the angular/ CSS does.
// Every kind has a 1.5px stroke (stroke/control) included in the layout, as code's border is, so each button is as wide
// as in code (label + 2 × side padding + 2 × 1.5): secondary's is border/strong (border/disabled when disabled); primary's
// and the link kind's are border/transparent, as code's are. (A paint's own opacity doesn't reach instances: Figma draws
// a bound paint with its variable's color and alpha, so the transparency must be the variable's. A hidden paint would
// leave the layout. Both found by a probe in real Figma.)

import { Kit, color, density, space, size, configureFrame, setNum } from "@mcasey10/foundry/plugin/core/helpers";
import {
  ComponentSetSpec, Props, combos, ensureText, prune, reference, ensureFocusRing, defineProp, variantAxes,
} from "@mcasey10/foundry/plugin/core/ensure";
import { defaultText } from "../../../definitions/components";
import { describe } from "../docs";

const NAME = "Controls/Button";

interface Look {
  fill?: string;
  stroke: string;
  text: string;
}

/** Each kind's colors by State; focus uses default. The same tokens as angular/src/button/button.css. */
const LOOKS: Record<string, Record<string, Look>> = {
  primary: {
    default: { fill: "accent/default", stroke: "border/transparent", text: "text/on-solid" },
    hover: { fill: "accent/hover", stroke: "border/transparent", text: "text/on-solid" },
    pressed: { fill: "accent/pressed", stroke: "border/transparent", text: "text/on-solid" },
    disabled: { fill: "surface/disabled", stroke: "border/transparent", text: "text/on-solid" },
  },
  secondary: {
    default: { fill: "surface/raised", stroke: "border/strong", text: "text/primary" },
    hover: { fill: "surface/hover", stroke: "border/strong", text: "text/primary" },
    pressed: { fill: "surface/pressed", stroke: "border/strong", text: "text/primary" },
    disabled: { fill: "surface/raised", stroke: "border/disabled", text: "text/disabled" },
  },
  link: {
    default: { stroke: "border/transparent", text: "text/link" },
    hover: { stroke: "border/transparent", text: "text/link-hover" },
    pressed: { stroke: "border/transparent", text: "text/link-hover" },
    disabled: { stroke: "border/transparent", text: "text/disabled" },
  },
};

/** Every kind's border: 1.5px, which the stroke scale binds to stroke/control. */
const BORDER = 1.5;

/** The text style of a kind's label: the link kind's is underlined. Check row 1 (checks.ts) holds the same rule. */
const labelStyle = (kind: string) => (kind === "link" ? "Body-link" : "Body-strong");

export function buttonSpec(kit: Kit): ComponentSetSpec {
  return {
    name: NAME,
    description: describe(NAME),
    variants: combos(variantAxes(NAME)),
    columnProp: "State",

    async build(comp: ComponentNode, p: Props) {
      const link = p.Kind === "link";
      const md = p.Size === "md";
      const lg = p.Size === "lg";
      const look = LOOKS[p.Kind][p.State === "focus" ? "default" : p.State];
      const zero = space(kit, "space/0");
      const radius = space(kit, link ? "radius/sm" : "radius/pill");
      configureFrame(comp, {
        direction: "HORIZONTAL",
        align: "CENTER",
        justify: "CENTER",
        gap: zero,
        padding: link
          ? zero
          : lg
            ? { x: space(kit, "space/28"), y: space(kit, "space/12") }
            : { x: density(kit, md ? "control/padding-x" : "control/padding-x-sm"), y: zero },
        width: lg ? size(kit, "size/320") : undefined,
        height: link || lg ? undefined : density(kit, md ? "control/height" : "control/height-sm"),
        radius,
        fill: look.fill ? color(kit, look.fill) : undefined,
        stroke: color(kit, look.stroke),
        strokeSides: { top: BORDER, right: BORDER, bottom: BORDER, left: BORDER },
      });
      // The stroke takes space, as code's border does (box-sizing: border-box).
      if (!comp.strokesIncludedInLayout) comp.strokesIncludedInLayout = true;
      // The link kind hugs its label but keeps a 24px target, and every lg button a 48px one, as min-height does in code.
      if (link || lg) setNum(comp, "minHeight", size(kit, lg ? "size/48" : "size/24"));
      const label = await ensureText(kit, comp, "Label", defaultText(NAME, "Label"), labelStyle(p.Kind), look.text, 0);
      // At lg the label fills the button, centered, so a long one wraps and the button grows.
      if (lg) {
        if (label.layoutSizingHorizontal !== "FILL") label.layoutSizingHorizontal = "FILL";
        if (label.textAlignHorizontal !== "CENTER") label.textAlignHorizontal = "CENTER";
      }
      const ring = ensureFocusRing(kit, comp, p.State === "focus", radius);
      prune(comp, ring ? [label, ring] : [label]);
    },

    wire(set: ComponentSetNode, variants: ComponentNode[]) {
      const labelKey = defineProp(set, "Label");
      for (const comp of variants) reference(comp, "Label", "characters", labelKey);
    },
  };
}
