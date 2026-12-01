// Overlay/Popover: a single component (no variants), from definitions/components.ts. Properties: Show accent (boolean,
// off) and Content (a slot).
// The one surface that pops up from a control (the coach mark's tip; in later sessions what a trigger or a menu opens):
// size/320 wide and as tall as its content, surface/raised, radius/md, space/16 inside and space/12 between items, a
// stroke/1 border/subtle edge on every side (inside, not counted in the layout, as code's border isn't: box-sizing keeps
// it inside the 320), and the popover shadow: a drop shadow whose color, offset y and blur are bound to shadow/popover,
// elevation/popover-y and elevation/popover-blur, in the main component only. (Real Figma, a probe: every instance
// and nested instance draws the shadow from its variables in its own theme, and follows a rebuild; the main itself reads
// its color as written after a rewrite, so the library check reads instances.) It clips its content to its corners, so
// the accent bar follows them; the shadow is outside and isn't clipped.
//   • "Content": the slot, vertical, filling the width, space/12 between items, its default content a placeholder text
//     (Body, text/primary). The component has one SLOT property, "Content": createSlot() adds it, named after the slot.
//     Real Figma, a probe: a single component takes a slot (Copper's first; Sterling's plugin made them the same
//     way), and a component that nests a Popover can place content in the nested instance's slot inside its own main.
//   • "Accent": a bar in accent/beacon across the top, an absolutely positioned layer (it never moves the content) whose
//     top stroke is stroke/accent (4) wide, shown by Show accent and hidden by default (the plugin hides it: Figma doesn't
//     hide a layer because its boolean defaults off). Decorative: no contrast pair, as the warning bar.
// Nothing follows the Density mode. Every fill, stroke, padding, gap and radius is bound to a variable, as the angular/
// CSS does.

import { Kit, color, size, space, bindStroke, bindRadius, configureFrame, pluginKey } from "@mcasey10/foundry/plugin/core/helpers";
import { ensureComponent, ensureText, prune, defineProp, reference } from "@mcasey10/foundry/plugin/core/ensure";
import { warn } from "@mcasey10/foundry/plugin/core/log";
import { describe } from "../docs";

const NAME = "Overlay/Popover";
const SLOT = "Content";

/** The popover's width (size/320's value), for the coach mark's tip placement. */
export const POPOVER_WIDTH = 320;

/** A slot's own references: Figma's typings don't list slotContentId yet. */
type SlotRefs = { componentPropertyReferences: { slotContentId?: string } | null };

/** The popover's "Content" slot, if it has one (a slot, or a frame of that name on a file that had none). */
export const slotOf = (node: ComponentNode | InstanceNode) => node.findChild((n) => n.name === SLOT && (n.type === "SLOT" || n.type === "FRAME")) as FrameNode | null;

/** The shadow, its color, offset y and blur bound to the popover's tokens (the calls a probe proved in real Figma). */
function popoverShadow(kit: Kit): DropShadowEffect {
  let effect: DropShadowEffect = {
    type: "DROP_SHADOW",
    color: { r: 0, g: 0, b: 0, a: 0.15 },
    offset: { x: 0, y: 8 },
    radius: 24,
    spread: 0,
    visible: true,
    blendMode: "NORMAL",
  };
  effect = figma.variables.setBoundVariableForEffect(effect, "color", color(kit, "shadow/popover")) as DropShadowEffect;
  effect = figma.variables.setBoundVariableForEffect(effect, "offsetY", size(kit, "elevation/popover-y")) as DropShadowEffect;
  effect = figma.variables.setBoundVariableForEffect(effect, "radius", size(kit, "elevation/popover-blur")) as DropShadowEffect;
  return effect;
}

type BoundEffect = Effect & { boundVariables?: Record<string, VariableAlias | undefined> };

/** Whether `node`'s effects are exactly the popover shadow with its three bindings. */
function hasShadow(kit: Kit, node: BlendMixin): boolean {
  if (node.effects.length !== 1) return false;
  const e = node.effects[0] as BoundEffect;
  const b = e.boundVariables ?? {};
  return (
    e.type === "DROP_SHADOW" && e.visible !== false && e.offset.x === 0 && e.spread === 0 &&
    b.color?.id === color(kit, "shadow/popover").id && b.offsetY?.id === size(kit, "elevation/popover-y").id &&
    b.radius?.id === size(kit, "elevation/popover-blur").id
  );
}

/** The accent bar: absolutely positioned across the top, its top stroke stroke/accent wide in accent/beacon. */
function ensureAccent(kit: Kit, comp: ComponentNode): FrameNode {
  let bar = comp.findChild((n) => n.name === "Accent" && n.type === "FRAME") as FrameNode | null;
  if (!bar) {
    bar = figma.createFrame();
    bar.name = "Accent";
    comp.appendChild(bar);
  }
  // Hidden in the main, as Show accent's default is: Figma doesn't hide a layer because its boolean defaults off.
  if (bar.visible) bar.visible = false;
  if (bar.getPluginData(pluginKey()) !== "generated") bar.setPluginData(pluginKey(), "generated");
  if (bar.layoutPositioning !== "ABSOLUTE") bar.layoutPositioning = "ABSOLUTE";
  if (!Array.isArray(bar.fills) || bar.fills.length) bar.fills = [];
  // The stroke scale binds the 4px top side to stroke/accent (by value).
  bindStroke(bar, color(kit, "accent/beacon"), { top: 4 });
  bindRadius(bar, space(kit, "radius/none"));
  if (bar.width !== comp.width || bar.height !== 4) bar.resize(comp.width, 4);
  if (bar.x !== 0) bar.x = 0;
  if (bar.y !== 0) bar.y = 0;
  if (bar.constraints.horizontal !== "STRETCH" || bar.constraints.vertical !== "MIN") bar.constraints = { horizontal: "STRETCH", vertical: "MIN" };
  if (comp.children.indexOf(bar) !== comp.children.length - 1) comp.appendChild(bar);
  return bar;
}

/** Styles the slot in place and puts it first. */
async function styleSlot(kit: Kit, comp: ComponentNode, slot: FrameNode): Promise<FrameNode> {
  configureFrame(slot, { gap: space(kit, "space/12"), padding: space(kit, "space/0"), radius: space(kit, "radius/none"), fillWidth: true });
  if (slot.children.length === 0) await ensureText(kit, slot, "Text", "Popover content", "Body", "text/primary", 0);
  if (comp.children.indexOf(slot) !== 0) comp.insertChild(0, slot);
  return slot;
}

/** Builds the popover in place at `index` in `parent` and returns it. */
export async function ensurePopover(kit: Kit, page: PageNode, parent: FrameNode, index: number): Promise<ComponentNode> {
  const comp = ensureComponent(page, parent, index, NAME, describe(NAME));
  configureFrame(comp, {
    gap: space(kit, "space/12"),
    padding: space(kit, "space/16"),
    radius: space(kit, "radius/md"),
    width: size(kit, "size/320"),
    fill: color(kit, "surface/raised"),
    stroke: color(kit, "border/subtle"),
    strokeSides: { top: 1, right: 1, bottom: 1, left: 1 },
    clip: true,
  });
  if (comp.strokesIncludedInLayout) comp.strokesIncludedInLayout = false;
  if (!hasShadow(kit, comp)) comp.effects = [popoverShadow(kit)];

  // Show accent first, then the slot's property, in the definitions' order (Figma lists properties as they're made).
  const accentKey = defineProp(comp, "Show accent");
  let slot = slotOf(comp);
  if (!slot) {
    try {
      const made = comp.createSlot();
      if (made.parent !== comp) comp.appendChild(made);
      made.name = SLOT;
      slot = made as unknown as FrameNode;
    } catch (e) {
      warn(`${NAME}: the Content slot couldn't be made (${(e as Error).message}).`);
    }
  }
  const keep: SceneNode[] = [];
  if (slot) keep.push(await styleSlot(kit, comp, slot));
  // The slot's property is named after it; a file whose slot was renamed keeps its key (Figma renames the property).
  const own = slot ? (slot as unknown as SlotRefs).componentPropertyReferences?.slotContentId : undefined;
  if (slot && !own) warn(`${NAME}: the Content slot has no SLOT property.`);

  const accent = ensureAccent(kit, comp);
  keep.push(accent);
  prune(comp, keep);
  reference(comp, "Accent", "visible", accentKey);
  // The accent spans the popover's width once the frame has it.
  if (accent.width !== comp.width) accent.resize(comp.width, 4);
  return comp;
}
