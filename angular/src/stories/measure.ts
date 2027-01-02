// Helpers for the stories' tests and "All variants" grids.
//
// inkOf() measures where a text's glyphs are drawn, so a test can check that words sit centered in their box (a badge's
// label, a bar's figure), after the font has loaded: a box can be centered while its glyphs aren't, so the boxes alone
// don't show it. The line's place comes from the browser (the text's own line box), and the glyphs' height from the
// loaded font's measures at 100 times the size, so rounding doesn't hide a part of a pixel.
//
// withContent() puts content inside every element of a component in a variantsTemplate grid (Foundry's grid binds
// inputs only: a slot, such as what a popover or an expandable detail shows, stays empty without it). withExtraRows()
// adds a second grid's rows under the first, for an "All variants" story that also shows a property that isn't a
// variant (Show legend, Show icon) or a density.
import type { VariantGrid, VariantsTemplate } from "@mcasey10/foundry/targets/angular/stories";

/** How much larger the font is measured than it is drawn. */
const SCALE = 100;

/** The vertical extent of an element's first line of glyphs, in page pixels: its top, bottom and middle. */
export interface Ink {
  top: number;
  bottom: number;
  middle: number;
}

/**
 * Where the glyphs of `element`'s first line are drawn. Waits for the element's font and fails if it isn't loaded, so a
 * test never measures a fallback font's glyphs.
 */
export async function inkOf(element: Element): Promise<Ink> {
  const style = getComputedStyle(element);
  const size = parseFloat(style.fontSize);
  const family = style.fontFamily;
  const font = `${style.fontStyle} ${style.fontWeight} ${size}px ${family}`;
  await document.fonts.ready;
  await document.fonts.load(font);
  if (!document.fonts.check(font)) throw new Error(`font not loaded: ${font}`);
  const range = document.createRange();
  range.selectNodeContents(element);
  const line = range.getClientRects()[0];
  if (!line) throw new Error(`no text in ${element.className}`);
  const text = style.textTransform === "uppercase" ? (element.textContent ?? "").toUpperCase() : element.textContent ?? "";
  const context = document.createElement("canvas").getContext("2d") as CanvasRenderingContext2D;
  context.font = `${style.fontStyle} ${style.fontWeight} ${size * SCALE}px ${family}`;
  const m = context.measureText(text.trim());
  const ascent = m.fontBoundingBoxAscent / SCALE;
  const descent = m.fontBoundingBoxDescent / SCALE;
  // The line box holds the font's ascent and descent; the baseline is the ascent below its top.
  const baseline = line.top + (line.height - (ascent + descent)) / 2 + ascent;
  const top = baseline - m.actualBoundingBoxAscent / SCALE;
  const bottom = baseline + m.actualBoundingBoxDescent / SCALE;
  return { top, bottom, middle: (top + bottom) / 2 };
}

/** The vertical middle of an element's box, in page pixels. */
export const middleOf = (element: Element): number => {
  const r = element.getBoundingClientRect();
  return (r.top + r.bottom) / 2;
};

/**
 * Every style rule on the page, those inside a condition too: a hover rule sits inside the one for a pointer that can
 * hover, so a test that reads hover's rules reads them here.
 */
export function styleRules(): CSSStyleRule[] {
  const within = (rules: CSSRuleList): CSSStyleRule[] =>
    [...rules].flatMap((rule) => (rule instanceof CSSStyleRule ? [rule] : rule instanceof CSSGroupingRule ? within(rule.cssRules) : []));
  return [...document.styleSheets].flatMap((sheet) => {
    try {
      return within(sheet.cssRules);
    } catch {
      return []; // A sheet from another origin can't be read; the components' styles are the page's own.
    }
  });
}

/** `grid` with `content` inside every `tag` element (each cell's component), so its slot shows what a use places. */
export function withContent(grid: VariantsTemplate, tag: string, content: string): VariantsTemplate {
  return { ...grid, template: grid.template.split(`></${tag}>`).join(`>${content}</${tag}>`) };
}

/**
 * `first` with `extra`'s rows added under it, in one table, the extra rows' props bound from their own array. `rowClass`
 * gives a row's class from its label (a density class for a Compact row). Both grids must be drawn with the same table
 * class and caption class, and `extra` must have as many columns as `first`.
 */
export function withExtraRows(first: VariantsTemplate, extra: VariantsTemplate, rowClass: (label: string) => string = () => ""): VariantsTemplate {
  const rows = (t: string) => t.slice(t.indexOf("<tbody>") + "<tbody>".length, t.indexOf("</tbody>"));
  const added = rows(extra.template.split("variants[").join("extraVariants["))
    .split("<tr>")
    .map((row) => {
      const label = /<th scope="row"[^>]*>([^<]*)<\/th>/.exec(row)?.[1] ?? "";
      const cls = rowClass(label);
      return row && cls ? `<tr class="${cls}">${row}` : row ? `<tr>${row}` : row;
    })
    .join("");
  const end = first.template.indexOf("</tbody>");
  return {
    template: first.template.slice(0, end) + added + first.template.slice(end),
    props: { ...first.props, extraVariants: extra.props.variants } as VariantsTemplate["props"],
  };
}

/** A grid of one row per entry, each with the given cells, under `columns`. */
export function rowsGrid(columns: readonly string[], rows: { label: string; cells: Record<string, unknown>[] }[]): VariantGrid {
  return { columns, labelled: true, rows: rows.map((r) => ({ label: r.label, cells: r.cells.map((props, i) => ({ column: columns[i], props })) })) };
}
