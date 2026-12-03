// Data/Summary card: Tone (neutral / success), 2 variants, from definitions/components.ts. Properties: Title, Detail and
// Message (text), Show detail and Show message (boolean, both off), Content (a slot). Its sample words are
// definitions/words.ts's.
// A card with a header band over its content: 560 wide (a number, not a width token: it fills the width it's given, so
// an instance is resized, as Notice's), as tall as its content, surface/raised, radius/md, clipping its content to its
// corners, a stroke/1 border/default edge on every side (inside, not counted in the layout, as code's border-box isn't),
// no shadow, its two parts stacked with no gap:
//   • "Header": the band, horizontal, filling the width, its items centered on its height, space/8 between them, space/16
//     at its sides and space/8 above and below, at least row/nested-height tall (48; 40 in Compact), so a title alone
//     (8 + 20 + 8 = 36) makes it 48, or 40 in Compact, and a message grows it (8 + 20 + 4 + 20 + 8 = 60). Neutral: surface/subtle over a stroke/1 border/subtle rule (bottom). Success:
//     status/info-surface over a stroke/1 status/success-border rule, the success notice's surface and edge.
//       – "Heading": vertical, filling the rest, space/4 between: "Title" (Body-strong, text/primary, truncating;
//         referenced by Title), then "Message" (shown by Show message, off: hidden by the plugin), horizontal, filling
//         the width, aligned to the top, space/4 between: in the success tone "Icon", a frame one line tall (space/2
//         above and below its 16px glyph: 20, the text's line) holding the success glyph in status/success-icon, then
//         "Text" (Body, text/primary, filling and wrapping; referenced by Message). The sign and the words say why the
//         band is green, so color is never the only sign; a neutral message has no sign.
//       – "Detail": Body, text/primary, hugging its words, never shortened (referenced by Detail; shown by Show detail,
//         off: hidden by the plugin), such as an account.
//   • "Content": the slot, vertical, filling the width, space/16 inside on every side, space/12 between items, its
//     default content a placeholder text (Body, text/primary). The set has one SLOT property, "Content", which both
//     variants' slots reference; ensureCardContent makes the slots once the set exists, as the Dialog's, and a rebuild
//     restyles them in build().
// Only the band's height follows the Density mode. Every fill, stroke, padding, gap and radius is bound to a variable, as
// the angular/ CSS does.

import { Kit, color, density, space, setNum, configureFrame, truncate, untruncate } from "@mcasey10/foundry/plugin/core/helpers";
import { ComponentSetSpec, Props, combos, ensureFrame, ensureText, prune, defineProp, variantAxes } from "@mcasey10/foundry/plugin/core/ensure";
import { warn } from "@mcasey10/foundry/plugin/core/log";
import { componentDef, defaultText } from "../../../definitions/components";
import { describe } from "../docs";
import { ensureGlyph } from "../glyph";
import { referenceAt } from "../layers";

const NAME = "Data/Summary card";
const SLOT = "Content";

/** The component's width in Figma: a picture's width, not a token (it fills the width it's given). */
export const CARD_WIDTH = 560;

/** Each tone's band: its surface and its rule. The same tokens as angular/src/summary-card/summary-card.css. */
export const CARD_BANDS: Record<string, { fill: string; rule: string }> = {
  neutral: { fill: "surface/subtle", rule: "border/subtle" },
  success: { fill: "status/info-surface", rule: "status/success-border" },
};

/** Where each text property and boolean is referenced, as layer paths (layers.ts). */
export const CARD_PATHS = {
  Title: ["Header", "Heading", "Title"],
  Detail: ["Header", "Detail"],
  "Show detail": ["Header", "Detail"],
  Message: ["Header", "Heading", "Message", "Text"],
  "Show message": ["Header", "Heading", "Message"],
} as const;

/** A slot's own references: Figma's typings don't list slotContentId yet. */
type SlotRefs = { componentPropertyReferences: { slotContentId?: string } | null };

/** A variant's "Content" slot, if it has one. */
export const slotOf = (comp: ComponentNode | InstanceNode) => comp.findChild((n) => n.name === SLOT) as FrameNode | null;

/** Styles a variant's slot in place, puts it at index 1 (under the band) and gives it its placeholder. */
async function styleSlot(kit: Kit, comp: ComponentNode, slot: FrameNode): Promise<FrameNode> {
  configureFrame(slot, { gap: space(kit, "space/12"), padding: space(kit, "space/16"), radius: space(kit, "radius/none"), fillWidth: true });
  if (slot.children.length === 0) await ensureText(kit, slot, "Text", "Card content", "Body", "text/primary", 0);
  if (comp.children.indexOf(slot) !== 1) comp.insertChild(1, slot);
  return slot;
}

/**
 * Makes the slot of every variant that has none, keeping the set's one "Content" property, styles it, and grows the
 * set's frame to its variants. Run once the set exists (its variants are then in the set, so createSlot() adds its
 * property to the set).
 */
export async function ensureCardContent(kit: Kit, set: ComponentSetNode): Promise<void> {
  const slotKey = () =>
    Object.entries(set.componentPropertyDefinitions).find(([k, d]) => d.type === "SLOT" && k.split("#")[0] === SLOT)?.[0];
  let made = 0;
  for (const comp of set.children as ComponentNode[]) {
    if (slotOf(comp)) continue;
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
  if (!made) return;
  // The set was laid out before its slots existed: grow its frame to its variants (16 below them, as Foundry pads it).
  const bottom = Math.max(...set.children.map((c) => c.y + c.height)) + 16;
  if (set.height < bottom) set.resizeWithoutConstraints(set.width, bottom);
}

export function summaryCardSpec(kit: Kit): ComponentSetSpec {
  return {
    name: NAME,
    description: describe(NAME),
    variants: combos(variantAxes(NAME)),
    columnProp: "Tone",

    async build(comp: ComponentNode, p: Props) {
      const zero = space(kit, "space/0");
      const none = space(kit, "radius/none");
      const band = CARD_BANDS[p.Tone];
      const success = p.Tone === "success";
      configureFrame(comp, {
        gap: zero,
        padding: zero,
        radius: space(kit, "radius/md"),
        width: CARD_WIDTH,
        fill: color(kit, "surface/raised"),
        stroke: color(kit, "border/default"),
        strokeSides: { top: 1, right: 1, bottom: 1, left: 1 },
        clip: true,
      });
      if (comp.strokesIncludedInLayout) comp.strokesIncludedInLayout = false;
      if (comp.effects.length) comp.effects = [];

      // The band: the heading (the title, then the message) and the detail at its right.
      const header = ensureFrame(
        comp,
        "Header",
        {
          direction: "HORIZONTAL",
          align: "CENTER",
          gap: space(kit, "space/8"),
          padding: { x: space(kit, "space/16"), y: space(kit, "space/8") },
          radius: none,
          fillWidth: true,
          fill: color(kit, band.fill),
          stroke: color(kit, band.rule),
          strokeSides: { bottom: 1 },
        },
        0
      );
      setNum(header, "minHeight", density(kit, "row/nested-height"));

      const heading = ensureFrame(header, "Heading", { gap: space(kit, "space/4"), padding: zero, radius: none, fillWidth: true }, 0);
      const title = await ensureText(kit, heading, "Title", defaultText(NAME, "Title"), "Body-strong", "text/primary", 0);
      truncate(title, { fill: true });
      const message = ensureFrame(heading, "Message", { direction: "HORIZONTAL", align: "MIN", gap: space(kit, "space/4"), padding: zero, radius: none, fillWidth: true }, 1);
      const parts: SceneNode[] = [];
      if (success) {
        const icon = ensureFrame(message, "Icon", { direction: "HORIZONTAL", align: "CENTER", gap: zero, padding: { x: zero, y: space(kit, "space/2") }, radius: none }, 0);
        const glyph = ensureGlyph(kit, icon, "Glyph", "success", "status/success-icon", 0);
        prune(icon, [glyph]);
        parts.push(icon);
      }
      const text = await ensureText(kit, message, "Text", defaultText(NAME, "Message"), "Body", "text/primary", parts.length);
      if (text.layoutSizingHorizontal !== "FILL") text.layoutSizingHorizontal = "FILL";
      if (text.textAutoResize !== "HEIGHT") text.textAutoResize = "HEIGHT";
      parts.push(text);
      prune(message, parts);
      // Show message is off by default: the plugin hides the layer, so the default instance has no message.
      if (message.visible) message.visible = false;
      prune(heading, [title, message]);

      const detail = await ensureText(kit, header, "Detail", defaultText(NAME, "Detail"), "Body", "text/primary", 1);
      untruncate(detail);
      // Show detail is off by default: hidden by the plugin.
      if (detail.visible) detail.visible = false;
      prune(header, [heading, detail]);

      // The slot is made by ensureCardContent; a rebuild restyles it here.
      const slot = slotOf(comp);
      prune(comp, slot ? [header, await styleSlot(kit, comp, slot)] : [header]);
    },

    wire(set: ComponentSetNode, variants: ComponentNode[]) {
      // Title, Detail, Show detail, Message and Show message, in the definition's order: Content is the slot, which
      // ensureCardContent makes (a slot's property comes with it).
      const keys = new Map<string, string>();
      for (const { name, type } of componentDef(NAME).properties) if (type !== "SLOT") keys.set(name, defineProp(set, name));
      for (const comp of variants) {
        for (const [name, path] of Object.entries(CARD_PATHS)) {
          referenceAt(comp, path, name.startsWith("Show ") ? "visible" : "characters", keys.get(name)!);
        }
      }
    },
  };
}
