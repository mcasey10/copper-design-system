// Data/Account card: State (default / hover / focus), 3 variants, from definitions/components.ts. Properties: Account
// name, Account number, Balance, Allocation (text); Show badge (boolean).
// One account in a list on a narrow screen: horizontal, drawn size/320 wide (it fills its container: an instance is set to
// fill), space/16 inside, space/8 between, centered on its height; surface/raised, surface/hover under the pointer; a
// stroke/1 border/default edge that takes its width in the layout, as the CSS border does, radius/md:
//   • "Texts": vertical, filling the rest, space/8 between its parts:
//       – "Words": vertical, space/4 between: "Line" (horizontal, space/16 between, both parts from its top, so the balance
//         is level with the name's first line: "Name", filling the rest on as many lines as it needs, and "Balance", both
//         Heading, text/primary), then "Details" (vertical: "Number" and "Allocation", Body, text/muted-on-tint; the mix
//         wraps).
//       – "Badge": a nested Data/Badge (a warning with the clock), exposed, so its words are set on the card's instance;
//         hidden in the main and shown by Show badge.
//   • "Chevron": the chevron glyph, size/16, text/muted-on-tint, turned to point right.
// Focus adds Foundry's ring outside the card. A balance that doesn't fit beside its name goes under it in code; Figma can't
// draw that, so there the name wraps. Nothing follows the Density mode. Every fill, stroke, padding, gap and radius is
// bound to a variable, as the angular/ CSS does.

import { Kit, color, size, space, configureFrame, untruncate } from "@mcasey10/foundry/plugin/core/helpers";
import {
  ComponentSetSpec, Props, combos, ensureFrame, ensureInstance, ensureText, prune, ensureFocusRing, defineProp, setProps, variantAxes, variantOf,
} from "@mcasey10/foundry/plugin/core/ensure";
import { componentDef, defaultText } from "../../../definitions/components";
import { ACCOUNT_BADGE, accountCards } from "../../../definitions/words";
import { describe } from "../docs";
import { ensureGlyph } from "../glyph";
import { referenceAt } from "../layers";
import { wrap } from "./disclosure";

const NAME = "Data/Account card";

/** Where each property is referenced, as layer paths (layers.ts): [path, whether it sets the words or shows the layer]. */
const PATHS: Record<string, [readonly string[], "characters" | "visible"]> = {
  "Account name": [["Texts", "Words", "Line", "Name"], "characters"],
  Balance: [["Texts", "Words", "Line", "Balance"], "characters"],
  "Account number": [["Texts", "Words", "Details", "Number"], "characters"],
  Allocation: [["Texts", "Words", "Details", "Allocation"], "characters"],
  "Show badge": [["Texts", "Badge"], "visible"],
};

/** The set the card nests. */
export interface AccountCardDeps {
  badge: ComponentSetNode;
}

export function accountCardSpec(kit: Kit, deps: AccountCardDeps): ComponentSetSpec {
  return {
    name: NAME,
    description: describe(NAME),
    variants: combos(variantAxes(NAME)),
    columnProp: "State",

    async build(comp: ComponentNode, p: Props) {
      const zero = space(kit, "space/0");
      const none = space(kit, "radius/none");
      const plain = { gap: zero, padding: zero, radius: none, fillWidth: true };
      configureFrame(comp, {
        direction: "HORIZONTAL", align: "CENTER", gap: space(kit, "space/8"), padding: space(kit, "space/16"), radius: space(kit, "radius/md"),
        width: size(kit, "size/320"), fill: color(kit, p.State === "hover" ? "surface/hover" : "surface/raised"),
        stroke: color(kit, "border/default"), strokeSides: { top: 1, right: 1, bottom: 1, left: 1 },
      });
      if (!comp.strokesIncludedInLayout) comp.strokesIncludedInLayout = true;

      const texts = ensureFrame(comp, "Texts", { ...plain, gap: space(kit, "space/8") }, 0);
      const words = ensureFrame(texts, "Words", { ...plain, gap: space(kit, "space/4") }, 0);
      const line = ensureFrame(words, "Line", { ...plain, direction: "HORIZONTAL", gap: space(kit, "space/16") }, 0);
      const name = await ensureText(kit, line, "Name", defaultText(NAME, "Account name"), "Heading", "text/primary", 0);
      wrap(name);
      const balance = await ensureText(kit, line, "Balance", defaultText(NAME, "Balance"), "Heading", "text/primary", 1);
      untruncate(balance);
      prune(line, [name, balance]);
      const details = ensureFrame(words, "Details", plain, 1);
      const number = await ensureText(kit, details, "Number", defaultText(NAME, "Account number"), "Body", "text/muted-on-tint", 0);
      untruncate(number);
      const allocation = await ensureText(kit, details, "Allocation", defaultText(NAME, "Allocation"), "Body", "text/muted-on-tint", 1);
      wrap(allocation);
      prune(details, [number, allocation]);
      prune(words, [line, details]);

      const badge = await ensureInstance(texts, "Badge", variantOf(deps.badge, { Tone: ACCOUNT_BADGE.tone, Icon: ACCOUNT_BADGE.icon }), 1);
      if (!badge.isExposedInstance) badge.isExposedInstance = true;
      setProps(badge, { Label: accountCards().find((a) => a.badge)?.badge ?? "Badge", "Show icon": true });
      // Show badge is off by default: the layer is hidden in the main, so the default instance has no badge.
      if (badge.visible) badge.visible = false;
      prune(texts, [words, badge]);

      const chevron = ensureGlyph(kit, comp, "Chevron", "chevron", "text/muted-on-tint", 1);
      if (chevron.rotation !== 90) chevron.rotation = 90;
      const ring = ensureFocusRing(kit, comp, p.State === "focus", space(kit, "radius/md"));
      prune(comp, ring ? [texts, chevron, ring] : [texts, chevron]);
    },

    wire(set: ComponentSetNode, variants: ComponentNode[]) {
      const keys = new Map<string, string>();
      for (const { name } of componentDef(NAME).properties) keys.set(name, defineProp(set, name));
      for (const comp of variants) for (const [name, [path, field]] of Object.entries(PATHS)) referenceAt(comp, path, field, keys.get(name)!);
    },
  };
}
