// Glyphs: the small shapes Copper's components draw (a checkbox's check mark, a badge's warning sign), as SVG path
// data on a 16 × 16 grid. Plain data, shared by the two builds: the Figma plugin draws each into a 16px frame whose
// shape it binds to a color variable, and the Angular components draw the same path in an inline SVG. Each path is
// filled (no stroke) with the even-odd rule, so a cut-out (the warning sign's exclamation mark) is a hole. Original
// shapes: straight segments only, so both builds draw exactly the same outline.

export const GLYPHS = {
  /** A check mark, 2px thick, centered: a checked checkbox. */
  check: "M3.7 6.7L6.5 9.5L12.3 3.7L13.7 5.1L6.5 12.3L2.3 8.1Z",
  /** A solid triangle with an exclamation mark cut out: the warning tone. */
  warning: "M8 1.5L15 14L1 14Z M7.1 5.5L8.9 5.5L8.9 10L7.1 10Z M7.1 11L8.9 11L8.9 12.6L7.1 12.6Z",
} as const;

/** A glyph's name: "check" | "warning". */
export type GlyphName = keyof typeof GLYPHS;
