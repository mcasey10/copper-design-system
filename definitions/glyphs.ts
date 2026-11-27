// Glyphs: the small shapes Copper's components draw (a checkbox's check mark, a badge's or notice's warning sign, a
// badge's clock, a disclosure's chevron, a lot's gain or loss arrow, a notice's information sign), as SVG path data on a 16 × 16 grid. Plain data, shared by the two builds: the Figma plugin draws
// each into a 16px frame whose shape it binds to a color variable, and the Angular components draw the same path in an
// inline SVG. Each path is filled (no stroke) with the even-odd rule, so a cut-out (the warning sign's exclamation
// mark) is a hole. Original shapes: straight segments only, so both builds draw exactly the same outline (the clock's
// round ring is a 24-sided polygon).

export const GLYPHS = {
  /** A check mark, 2px thick, centered: a checked checkbox. */
  check: "M3.7 6.7L6.5 9.5L12.3 3.7L13.7 5.1L6.5 12.3L2.3 8.1Z",
  /** A solid triangle with an exclamation mark cut out: a badge's warning icon. */
  warning: "M8 1.5L15 14L1 14Z M7.1 5.5L8.9 5.5L8.9 10L7.1 10Z M7.1 11L8.9 11L8.9 12.6L7.1 12.6Z",
  /** A clock, a 1.5px ring with its hands at three o'clock (filled again inside the ring's hole): a holding period. */
  clock: "M8 1L9.81 1.24L11.5 1.94L12.95 3.05L14.06 4.5L14.76 6.19L15 8L14.76 9.81L14.06 11.5L12.95 12.95L11.5 14.06L9.81 14.76L8 15L6.19 14.76L4.5 14.06L3.05 12.95L1.94 11.5L1.24 9.81L1 8L1.24 6.19L1.94 4.5L3.05 3.05L4.5 1.94L6.19 1.24Z M8 2.5L9.42 2.69L10.75 3.24L11.89 4.11L12.76 5.25L13.31 6.58L13.5 8L13.31 9.42L12.76 10.75L11.89 11.89L10.75 12.76L9.42 13.31L8 13.5L6.58 13.31L5.25 12.76L4.11 11.89L3.24 10.75L2.69 9.42L2.5 8L2.69 6.58L3.24 5.25L4.11 4.11L5.25 3.24L6.58 2.69Z M7.25 4L8.75 4L8.75 7.25L11 7.25L11 8.75L7.25 8.75Z",
  /** A chevron pointing down, 2px thick: a disclosure trigger, collapsed (turned 180° when expanded). */
  chevron: "M3.4 4.3L8 8.9L12.6 4.3L14 5.7L8 11.7L2 5.7Z",
  /** An arrow pointing up, 10 tall with a 2px shaft, centered: a gain, always beside its signed figure. */
  "arrow-up": "M8 3L12.7 7.7L11.3 9.1L9 6.8L9 13L7 13L7 6.8L4.7 9.1L3.3 7.7Z",
  /** The same arrow pointing down: a loss, always beside its signed figure. */
  "arrow-down": "M8 13L12.7 8.3L11.3 6.9L9 9.2L9 3L7 3L7 9.2L4.7 6.9L3.3 8.3Z",
  /** The clock's ring with a 1.5px stem and a dot (filled again inside the ring's hole): a neutral notice's icon. */
  info: "M8 1L9.81 1.24L11.5 1.94L12.95 3.05L14.06 4.5L14.76 6.19L15 8L14.76 9.81L14.06 11.5L12.95 12.95L11.5 14.06L9.81 14.76L8 15L6.19 14.76L4.5 14.06L3.05 12.95L1.94 11.5L1.24 9.81L1 8L1.24 6.19L1.94 4.5L3.05 3.05L4.5 1.94L6.19 1.24Z M8 2.5L9.42 2.69L10.75 3.24L11.89 4.11L12.76 5.25L13.31 6.58L13.5 8L13.31 9.42L12.76 10.75L11.89 11.89L10.75 12.76L9.42 13.31L8 13.5L6.58 13.31L5.25 12.76L4.11 11.89L3.24 10.75L2.69 9.42L2.5 8L2.69 6.58L3.24 5.25L4.11 4.11L5.25 3.24L6.58 2.69Z M7.25 7L8.75 7L8.75 11.75L7.25 11.75Z M7.25 4.25L8.75 4.25L8.75 5.75L7.25 5.75Z",
} as const;

/** A glyph's name: "check" | "warning" | "clock" | "chevron" | "arrow-up" | "arrow-down" | "info". */
export type GlyphName = keyof typeof GLYPHS;
