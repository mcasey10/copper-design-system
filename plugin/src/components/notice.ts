// Feedback/Notice: Tone (warning / neutral), 2 variants, from definitions/components.ts. Properties: Title and Body (text),
// Show title and Show action (boolean).
// A message about the page or the task, 1375 wide (a fund list's width; instances fill the width they're given), with
// space/16 inside on every side and space/12 between its parts, aligned to the top:
//   • "Icon": a frame one line tall (space/2 above and below the 16px glyph: 20, the title's line), so the icon sits on the
//     first line: the title's, or the body's without a title. Warning: the "warning" glyph in status/warning-icon;
//     neutral: "info" in status/neutral-icon.
//   • "Text": filling the rest, no gap: "Title" (Body-strong, text/primary), shown by Show title; "Body" (Small,
//     text/primary), which wraps.
//   • "Action": a vertical frame filling the height the icon and the text give, centering a "Line" frame that is 0 tall
//     and hugs its width, which centers its "Button", a Controls/Button (link, sm), exposed, so its Label is set on the
//     notice; Show action shows the frame. The link (24 tall) overflows the 0-tall line, so it never makes the notice
//     taller than its text (a notice without a title stays 52), and it keeps its width in the row, so it never overlaps
//     the text: as angular/'s action has no height of its own. (A probe in real Figma: a link in the filling frame
//     itself made a notice without a title 56.)
// Warning: status/warning-surface and an "Accent" bar down the left edge, an absolutely positioned layer (it never moves
// the content) whose left stroke is stroke/accent wide in status/warning-accent. Neutral: status/neutral-surface and a
// stroke/1 border/subtle stroke on every side (inside), not counted in the layout (counted, real Figma made a neutral
// notice 2 taller). With a title a notice is 16 + 20 + 20 + 16 = 72 tall, in both tones. Nothing
// follows the Density mode. Every fill, stroke, padding, gap and radius is bound to a variable, as the angular/ CSS does.

import { Kit, color, space, bindStroke, bindRadius, configureFrame, pluginKey } from "@mcasey10/foundry/plugin/core/helpers";
import {
  ComponentSetSpec, Props, combos, ensureFrame, ensureInstance, ensureText, prune, defineProp, variantAxes, variantOf, setProps,
} from "@mcasey10/foundry/plugin/core/ensure";
import { componentDef, defaultText } from "../../../definitions/components";
import type { GlyphName } from "../../../definitions/glyphs";
import { describe } from "../docs";
import { ensureGlyph } from "../glyph";
import { referenceAt } from "../layers";
import { ROW_WIDTH } from "./detailsRow";

const NAME = "Feedback/Notice";

interface ToneLook {
  fill: string;
  glyph: GlyphName;
  ink: string;
}

/** Each tone's surface and icon. The same tokens and glyphs as angular/src/notice/notice.ts and notice.css. */
export const NOTICE_TONES: Record<string, ToneLook> = {
  warning: { fill: "status/warning-surface", glyph: "warning", ink: "status/warning-icon" },
  neutral: { fill: "status/neutral-surface", glyph: "info", ink: "status/neutral-icon" },
};

/** Where each text property and boolean is referenced, as layer paths (layers.ts). */
export const NOTICE_PATHS = {
  Title: ["Text", "Title"],
  Body: ["Text", "Body"],
  "Show title": ["Text", "Title"],
  "Show action": ["Action"],
} as const;

/** The sets the notice nests. */
export interface NoticeDeps {
  button: ComponentSetNode;
}

/** The warning bar: absolutely positioned on the notice's left edge, full height, its left stroke stroke/accent wide. */
function ensureAccent(kit: Kit, comp: ComponentNode): FrameNode {
  let bar = comp.findChild((n) => n.name === "Accent" && n.type === "FRAME") as FrameNode | null;
  if (!bar) {
    bar = figma.createFrame();
    bar.name = "Accent";
    comp.appendChild(bar);
  }
  if (bar.getPluginData(pluginKey()) !== "generated") bar.setPluginData(pluginKey(), "generated");
  if (bar.layoutPositioning !== "ABSOLUTE") bar.layoutPositioning = "ABSOLUTE";
  if (!Array.isArray(bar.fills) || bar.fills.length) bar.fills = [];
  // The stroke scale binds the 4px left side to stroke/accent (by value).
  bindStroke(bar, color(kit, "status/warning-accent"), { left: 4 });
  bindRadius(bar, space(kit, "radius/none"));
  if (bar.width !== 4 || bar.height !== comp.height) bar.resize(4, comp.height);
  if (bar.x !== 0) bar.x = 0;
  if (bar.y !== 0) bar.y = 0;
  if (bar.constraints.horizontal !== "MIN" || bar.constraints.vertical !== "STRETCH") bar.constraints = { horizontal: "MIN", vertical: "STRETCH" };
  if (comp.children.indexOf(bar) !== comp.children.length - 1) comp.appendChild(bar);
  return bar;
}

export function noticeSpec(kit: Kit, deps: NoticeDeps): ComponentSetSpec {
  return {
    name: NAME,
    description: describe(NAME),
    variants: combos(variantAxes(NAME)),
    columnProp: "Tone",

    async build(comp: ComponentNode, p: Props) {
      const zero = space(kit, "space/0");
      const none = space(kit, "radius/none");
      const tone = NOTICE_TONES[p.Tone];
      const warning = p.Tone === "warning";
      configureFrame(comp, {
        direction: "HORIZONTAL",
        align: "MIN",
        gap: space(kit, "space/12"),
        padding: space(kit, "space/16"),
        radius: none,
        width: ROW_WIDTH,
        fill: color(kit, tone.fill),
        ...(warning ? {} : { stroke: color(kit, "border/subtle"), strokeSides: { top: 1, right: 1, bottom: 1, left: 1 } }),
      });
      if (comp.strokesIncludedInLayout) comp.strokesIncludedInLayout = false;

      const icon = ensureFrame(comp, "Icon", { direction: "HORIZONTAL", align: "CENTER", gap: zero, padding: { x: zero, y: space(kit, "space/2") }, radius: none }, 0);
      const glyph = ensureGlyph(kit, icon, "Glyph", tone.glyph, tone.ink, 0);
      prune(icon, [glyph]);

      const text = ensureFrame(comp, "Text", { gap: zero, padding: zero, radius: none, fillWidth: true }, 1);
      const title = await ensureText(kit, text, "Title", defaultText(NAME, "Title"), "Body-strong", "text/primary", 0);
      const body = await ensureText(kit, text, "Body", defaultText(NAME, "Body"), "Small", "text/primary", 1);
      for (const t of [title, body]) {
        if (t.layoutSizingHorizontal !== "FILL") t.layoutSizingHorizontal = "FILL";
        if (t.textAutoResize !== "HEIGHT") t.textAutoResize = "HEIGHT";
      }
      prune(text, [title, body]);

      // The action: centered top to bottom in a frame as tall as the notice's content, on a 0-tall line it overflows.
      const action = ensureFrame(comp, "Action", { justify: "CENTER", align: "CENTER", gap: zero, padding: zero, radius: none }, 2);
      if (action.layoutSizingVertical !== "FILL") action.layoutSizingVertical = "FILL";
      if (action.layoutSizingHorizontal !== "HUG") action.layoutSizingHorizontal = "HUG";
      const line = ensureFrame(action, "Line", { direction: "HORIZONTAL", align: "CENTER", gap: zero, padding: zero, radius: none }, 0);
      // A file built before has the Button straight in the Action frame: move it (its id, and the previews' overrides on
      // it, stay).
      const earlier = action.findChild((n) => n.type === "INSTANCE" && n.name === "Button");
      if (earlier) line.appendChild(earlier);
      const button = await ensureInstance(line, "Button", variantOf(deps.button, { Kind: "link", Size: "sm", State: "default" }), 0);
      setProps(button, { Label: "Action" });
      if (!button.isExposedInstance) button.isExposedInstance = true;
      prune(line, [button]);
      // Figma can't make a dimension 0: resize(width, 0) leaves the line at its least height (0.0001). So a line under
      // 0.01 tall counts as flat, and only a taller one is resized (else every run would resize it again).
      if (line.height >= 0.01) line.resize(line.width, 0);
      if (line.layoutSizingVertical !== "FIXED") line.layoutSizingVertical = "FIXED";
      if (line.layoutSizingHorizontal !== "HUG") line.layoutSizingHorizontal = "HUG";
      prune(action, [line]);

      const keep: SceneNode[] = [icon, text, action];
      if (warning) keep.push(ensureAccent(kit, comp));
      prune(comp, keep);
    },

    wire(set: ComponentSetNode, variants: ComponentNode[]) {
      // In the definitions' order, so Figma's properties panel lists them as the definitions do.
      const keys = new Map<string, string>();
      for (const { name } of componentDef(NAME).properties) keys.set(name, defineProp(set, name));
      for (const comp of variants) {
        for (const [name, path] of Object.entries(NOTICE_PATHS)) {
          referenceAt(comp, path, name.startsWith("Show ") ? "visible" : "characters", keys.get(name)!);
        }
      }
    },
  };
}
