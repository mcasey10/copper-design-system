// Navigation/App header: a single component, from definitions/components.ts. Properties: Letter, Product name (text),
// Show features, Show top items, Show item 5, Show item 6 (booleans).
// The application's header, 1375 wide (a number: it fills the width it's given, so an instance is resized), vertical, no
// gap, surface/raised, with the header's shadow: a drop shadow whose color and blur are bound to shadow/header and
// elevation/header-blur, its offsets 0 (as a probe in real Figma found: bound in the main, every instance draws it in its theme; the
// offsets stay unbound, as there's no zero elevation token). Its parts, each filling the width:
//   • "Row 1": horizontal, size/64 tall, its two groups at either end (SPACE_BETWEEN), centered, space/32 on the left and
//     space/24 on the right (so the last feature's words end 32 from the edge: each feature has space/8 at its sides):
//     "Identity" (horizontal, centered, space/12 between): "Mark" (size/36 square, radius/sm, accent/default, centering
//     its "Letter", Title in text/on-solid, referenced by Letter), "Divider" (stroke/1 wide, size/24 tall,
//     border/default), "Name" (Small, text/muted, referenced by Product name); then "Features" (horizontal, centered, no
//     gap; shown by Show features): "Feature 1" to "Feature 6", Navigation/Header links (default), exposed, each its icon
//     and words (definitions/words.ts's HEADER_FEATURES).
//   • "Rule": stroke/1 tall, border/subtle (the light line between the rows); shown by Show top items.
//   • "Row 2": horizontal, size/40 tall, space/16 at its sides (so the first item's words start 32 from the edge: each
//     item has space/16 at its sides), no gap; shown by Show top items: "Item 1" to "Item 6", Navigation/Top items
//     (closed, at rest; Item 1 current), exposed, each its words (TOP_ITEMS); Item 5 shown by Show item 5, Item 6 by Show
//     item 6 (hidden in the main, as its default is off).
// Nothing follows the Density mode. Every fill, stroke, padding, gap and radius is bound to a variable.

import { Kit, color, size, space, setNum, configureFrame, untruncate } from "@mcasey10/foundry/plugin/core/helpers";
import { ensureComponent, ensureFrame, ensureInstance, ensureText, prune, defineProp, variantOf, setProps } from "@mcasey10/foundry/plugin/core/ensure";
import { componentDef, defaultText } from "../../../definitions/components";
import { HEADER_FEATURES, TOP_ITEMS } from "../../../definitions/words";
import { describe } from "../docs";
import { referenceAt } from "../layers";

const NAME = "Navigation/App header";

/** The header's width in Figma: a picture's width, not a token (it fills the width it's given). */
export const APP_HEADER_WIDTH = 1375;

/** Where each property is referenced, as layer paths (layers.ts). */
export const APP_HEADER_PATHS: Record<string, readonly (readonly string[])[]> = {
  Letter: [["Row 1", "Identity", "Mark", "Letter"]],
  "Product name": [["Row 1", "Identity", "Name"]],
  "Show features": [["Row 1", "Features"]],
  "Show top items": [["Rule"], ["Row 2"]],
  "Show item 5": [["Row 2", "Item 5"]],
  "Show item 6": [["Row 2", "Item 6"]],
};

/** The sets the header nests. */
export interface AppHeaderDeps {
  headerLink: ComponentSetNode;
  topItem: ComponentSetNode;
}

type BoundEffect = Effect & { boundVariables?: Record<string, VariableAlias | undefined> };

/** The header's shadow: color and blur bound to shadow/header and elevation/header-blur, no offset. */
function headerShadow(kit: Kit): DropShadowEffect {
  let effect: DropShadowEffect = {
    type: "DROP_SHADOW",
    color: { r: 0, g: 0, b: 0, a: 0.06 },
    offset: { x: 0, y: 0 },
    radius: 2,
    spread: 0,
    visible: true,
    blendMode: "NORMAL",
  };
  effect = figma.variables.setBoundVariableForEffect(effect, "color", color(kit, "shadow/header")) as DropShadowEffect;
  effect = figma.variables.setBoundVariableForEffect(effect, "radius", size(kit, "elevation/header-blur")) as DropShadowEffect;
  return effect;
}

/** Whether `node`'s effects are exactly the header's shadow with its two bindings. */
function hasHeaderShadow(kit: Kit, node: BlendMixin): boolean {
  if (node.effects.length !== 1) return false;
  const e = node.effects[0] as BoundEffect;
  const b = e.boundVariables ?? {};
  return (
    e.type === "DROP_SHADOW" && e.visible !== false && e.offset.x === 0 && e.offset.y === 0 && e.spread === 0 &&
    b.color?.id === color(kit, "shadow/header").id && b.radius?.id === size(kit, "elevation/header-blur").id
  );
}

/** Builds the header in place at `index` in `parent` and returns it. */
export async function ensureAppHeader(kit: Kit, page: PageNode, parent: FrameNode, index: number, deps: AppHeaderDeps): Promise<ComponentNode> {
  const comp = ensureComponent(page, parent, index, NAME, describe(NAME));
  const zero = space(kit, "space/0");
  const none = space(kit, "radius/none");
  configureFrame(comp, { gap: zero, padding: zero, radius: none, fill: color(kit, "surface/raised"), width: APP_HEADER_WIDTH });
  if (!hasHeaderShadow(kit, comp)) comp.effects = [headerShadow(kit)];

  const keys = new Map<string, string>();
  for (const { name } of componentDef(NAME).properties) keys.set(name, defineProp(comp, name));

  // Row 1: the identity at the left, the global features at the right.
  const row1 = ensureFrame(
    comp,
    "Row 1",
    { direction: "HORIZONTAL", align: "CENTER", justify: "SPACE_BETWEEN", gap: zero, padding: { x: space(kit, "space/24"), y: zero }, radius: none, height: size(kit, "size/64"), fillWidth: true },
    0
  );
  // Unequal sides: space/32 on the left (configureFrame gave both sides space/24).
  setNum(row1, "paddingLeft", space(kit, "space/32"));
  const identity = ensureFrame(row1, "Identity", { direction: "HORIZONTAL", align: "CENTER", gap: space(kit, "space/12"), padding: zero, radius: none }, 0);
  const mark = ensureFrame(
    identity,
    "Mark",
    { direction: "HORIZONTAL", align: "CENTER", justify: "CENTER", gap: zero, padding: zero, radius: space(kit, "radius/sm"), fill: color(kit, "accent/default"), width: size(kit, "size/36"), height: size(kit, "size/36") },
    0
  );
  const letter = await ensureText(kit, mark, "Letter", defaultText(NAME, "Letter"), "Title", "text/on-solid", 0);
  untruncate(letter);
  prune(mark, [letter]);
  const divider = ensureFrame(identity, "Divider", { gap: zero, padding: zero, radius: none, fill: color(kit, "border/default"), width: size(kit, "stroke/1"), height: size(kit, "size/24") }, 1);
  const name = await ensureText(kit, identity, "Name", defaultText(NAME, "Product name"), "Small", "text/muted", 2);
  untruncate(name);
  prune(identity, [mark, divider, name]);
  const features = ensureFrame(row1, "Features", { direction: "HORIZONTAL", align: "CENTER", gap: zero, padding: zero, radius: none }, 1);
  const placedFeatures: InstanceNode[] = [];
  for (const [i, f] of HEADER_FEATURES.entries()) {
    const inst = await ensureInstance(features, `Feature ${i + 1}`, variantOf(deps.headerLink, { Icon: f.icon, State: "default" }), i);
    if (!inst.isExposedInstance) inst.isExposedInstance = true;
    setProps(inst, { Label: f.label });
    placedFeatures.push(inst);
  }
  prune(features, placedFeatures);
  prune(row1, [identity, features]);

  // The light line between the rows, then row 2: the top items.
  const rule = ensureFrame(comp, "Rule", { gap: zero, padding: zero, radius: none, fill: color(kit, "border/subtle"), height: size(kit, "stroke/1"), fillWidth: true }, 1);
  const row2 = ensureFrame(
    comp,
    "Row 2",
    { direction: "HORIZONTAL", align: "MIN", gap: zero, padding: { x: space(kit, "space/16"), y: zero }, radius: none, height: size(kit, "size/40"), fillWidth: true },
    2
  );
  const placedItems: InstanceNode[] = [];
  for (const [i, words] of TOP_ITEMS.entries()) {
    const inst = await ensureInstance(row2, `Item ${i + 1}`, variantOf(deps.topItem, { Current: i === 0 ? "true" : "false", Expanded: "false", State: "default" }), i);
    if (!inst.isExposedInstance) inst.isExposedInstance = true;
    setProps(inst, { Label: words });
    placedItems.push(inst);
  }
  prune(row2, placedItems);
  prune(comp, [row1, rule, row2]);

  for (const [prop, paths] of Object.entries(APP_HEADER_PATHS)) {
    for (const path of paths) referenceAt(comp, path, prop.startsWith("Show ") ? "visible" : "characters", keys.get(prop)!);
  }
  // A boolean that's off by default hides its layer in the main (Figma doesn't apply a default on its own).
  const item6 = placedItems[5];
  if (item6 && item6.visible) item6.visible = false;
  return comp;
}
