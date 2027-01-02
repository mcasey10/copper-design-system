// A glyph inside a component (definitions/glyphs.ts): a 16px frame, its size bound to size/16 and its corners to
// radius/none, holding the glyph's shape, named "Glyph", filled with a color variable and never stroked, so Copper's
// check rows find nothing unbound. The shape comes from figma.createNodeFromSvg, as Foundry's icon components do. It is
// drawn once and redrawn only when the glyph's path changes (the SVG is kept in the frame's plugin data), so node IDs
// stay stable across builds and instance overrides survive. A frame under a previous name is renamed in place.
// The header's icons (HEADER_ICONS, a Header link's) are drawn the same way from their 24 grid, at 24, one to one, the
// frame bound to size/24 (a probe in real Figma: it keeps the 24-grid paths exactly, even-odd holes included, and the
// redraw in place keeps the frame's id).

import { Kit, color, size, space, setSize, bindRadius, bindFill, pluginKey } from "@mcasey10/foundry/plugin/core/helpers";
import { GLYPHS, HEADER_ICONS, type GlyphName, type HeaderIconName } from "../../definitions/glyphs";

/** The SVG Figma reads: the path on its `grid` × `grid` square, drawn `side` wide, filled (the fill is replaced by a bound color). */
const svgOf = (path: string, grid: number, side = grid) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${side}" height="${side}" viewBox="0 0 ${grid} ${grid}"><path fill-rule="evenodd" d="${path}" fill="#000"/></svg>`;

/** The SVG of a 16-grid glyph, as the frame's plugin data keeps it (the check rows read it). */
export const glyphSvg = (glyph: GlyphName) => svgOf(GLYPHS[glyph], 16);
/** The SVG of a 24-grid header icon. */
export const headerIconSvg = (icon: HeaderIconName) => svgOf(HEADER_ICONS[icon], 24);

/** The frame `name` at `index` in `parent`, drawing `svg` at the size token's size in the color variable `ink`. */
function ensureShape(
  kit: Kit,
  parent: FrameNode | ComponentNode,
  name: string,
  svg: string,
  sizeToken: string,
  ink: string,
  index: number,
  previousNames: readonly string[]
): FrameNode {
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
  setSize(frame, size(kit, sizeToken), size(kit, sizeToken));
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
  return ensureShape(kit, parent, name, glyphSvg(glyph), "size/16", ink, index, previousNames);
}

/** The same glyph drawn half as large again, in a 24px frame bound to size/24: the touch size's check mark. */
export function ensureLargeGlyph(kit: Kit, parent: FrameNode | ComponentNode, name: string, glyph: GlyphName, ink: string, index: number): FrameNode {
  return ensureShape(kit, parent, name, svgOf(GLYPHS[glyph], 16, 24), "size/24", ink, index, []);
}

/** The same for a header icon: a 24px frame bound to size/24, drawing `icon` from its 24 grid. */
export function ensureHeaderIcon(kit: Kit, parent: FrameNode | ComponentNode, name: string, icon: HeaderIconName, ink: string, index: number): FrameNode {
  return ensureShape(kit, parent, name, headerIconSvg(icon), "size/24", ink, index, []);
}
