// A glyph inside a component (definitions/glyphs.ts): a 16px frame, its size bound to size/16 and its corners to
// radius/none, holding the glyph's shape, named "Glyph", filled with a color variable and never stroked, so Copper's
// check rows find nothing unbound. The shape comes from figma.createNodeFromSvg, as Foundry's icon components do. It is
// drawn once and redrawn only when the glyph's path changes (the SVG is kept in the frame's plugin data), so node IDs
// stay stable across builds and instance overrides survive. A frame under a previous name is renamed in place.

import { Kit, color, size, space, setSize, bindRadius, bindFill, pluginKey } from "@mcasey10/foundry/plugin/core/helpers";
import { GLYPHS, type GlyphName } from "../../definitions/glyphs";

/** The SVG Figma reads: the path on the 16 × 16 grid, filled (the fill is replaced by a bound color). */
const svgFor = (glyph: GlyphName) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path fill-rule="evenodd" d="${GLYPHS[glyph]}" fill="#000"/></svg>`;

/** The frame `name` at `index` in `parent`, drawing `glyph` in the color variable `ink`; a frame still named one of
 *  `previousNames` is renamed in place (it keeps its ID, so instances keep their overrides). */
export function ensureGlyph(
  kit: Kit,
  parent: FrameNode | ComponentNode,
  name: string,
  glyph: GlyphName,
  ink: string,
  index: number,
  previousNames: readonly string[] = []
): FrameNode {
  const svg = svgFor(glyph);
  const frameNamed = (n: string) => parent.children.find((c) => c.type === "FRAME" && c.name === n) as FrameNode | undefined;
  let frame = frameNamed(name);
  if (!frame) {
    for (const old of previousNames) {
      frame = frameNamed(old);
      if (frame) {
        frame.name = name;
        break;
      }
    }
  }
  if (!frame) {
    frame = figma.createNodeFromSvg(svg);
    frame.name = name;
    parent.appendChild(frame);
    frame.setPluginData("svg", svg);
  } else if (frame.getPluginData("svg") !== svg) {
    // The path changed: draw the new shape at the frame's origin, then move it into the frame, which keeps its ID.
    const fresh = figma.createNodeFromSvg(svg);
    for (const c of [...frame.children]) c.remove();
    frame.appendChild(fresh);
    fresh.x = 0;
    fresh.y = 0;
    for (const shape of [...fresh.children]) frame.appendChild(shape);
    fresh.remove();
    frame.setPluginData("svg", svg);
  }
  if (frame.getPluginData(pluginKey()) !== "generated") frame.setPluginData(pluginKey(), "generated");
  setSize(frame, size(kit, "size/16"), size(kit, "size/16"));
  bindRadius(frame, space(kit, "radius/none"));
  bindFill(frame, null);
  if (frame.strokes.length) frame.strokes = [];
  const variable = color(kit, ink);
  for (const shape of frame.children) {
    if (shape.name !== "Glyph") shape.name = "Glyph";
    const s = shape as VectorNode;
    if (s.strokes.length) s.strokes = [];
    bindFill(s, variable);
  }
  if (parent.children.indexOf(frame) !== index) parent.insertChild(Math.min(index, parent.children.length - 1), frame);
  return frame;
}
