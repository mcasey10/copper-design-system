// Glyphs: the small shapes Copper's components draw (a checkbox's check mark, a badge's or notice's warning sign, a
// badge's clock, a disclosure's chevron, a lot's gain or loss arrow, a notice's information and success signs, a kebab
// menu's three dots, a segmented control's automated and manual icons, a dialog's close mark), as SVG path data on a 16 × 16 grid. Plain data, shared by the two builds: the Figma plugin draws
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
  /** The information sign's ring with a check mark inside it (filled again inside the ring's hole): a success notice's icon. */
  success: "M8 1L9.81 1.24L11.5 1.94L12.95 3.05L14.06 4.5L14.76 6.19L15 8L14.76 9.81L14.06 11.5L12.95 12.95L11.5 14.06L9.81 14.76L8 15L6.19 14.76L4.5 14.06L3.05 12.95L1.94 11.5L1.24 9.81L1 8L1.24 6.19L1.94 4.5L3.05 3.05L4.5 1.94L6.19 1.24Z M8 2.5L9.42 2.69L10.75 3.24L11.89 4.11L12.76 5.25L13.31 6.58L13.5 8L13.31 9.42L12.76 10.75L11.89 11.89L10.75 12.76L9.42 13.31L8 13.5L6.58 13.31L5.25 12.76L4.11 11.89L3.24 10.75L2.69 9.42L2.5 8L2.69 6.58L3.24 5.25L4.11 4.11L5.25 3.24L6.58 2.69Z M4.6 7.9L7 10.3L11.3 6L12.4 7.1L7 12.5L3.5 9Z",
  /** Three dots in a column, each an octagon 3.3 across: a kebab menu's button. */
  kebab: "M8.69 1.34L9.66 2.31L9.66 3.69L8.69 4.66L7.31 4.66L6.34 3.69L6.34 2.31L7.31 1.34Z M8.69 6.34L9.66 7.31L9.66 8.69L8.69 9.66L7.31 9.66L6.34 8.69L6.34 7.31L7.31 6.34Z M8.69 11.34L9.66 12.31L9.66 13.69L8.69 14.66L7.31 14.66L6.34 13.69L6.34 12.31L7.31 11.34Z",
  /** A lightning bolt: a segmented control's Automated (the system makes the sale). */
  automated: "M9.5 1L3 9.2L7.4 9.2L6.5 15L13 6.8L8.6 6.8Z",
  /** A pencil, its point to the lower left with the lead cut out: a segmented control's Manual (you choose the sale). */
  manual: "M11.4 1.6L14.4 4.6L5.4 13.6L1.6 14.4L2.4 10.6Z M3.6 11.1L3.2 12.8L4.9 12.4Z",
  /** An ×, two strokes about 1.5px thick crossing at the center, 10 across: a dialog's close button. */
  close: "M4.1 3L8 6.9L11.9 3L13 4.1L9.1 8L13 11.9L11.9 13L8 9.1L4.1 13L3 11.9L6.9 8L3 4.1Z",
} as const;

/**
 * A glyph's name: "check" | "warning" | "clock" | "chevron" | "arrow-up" | "arrow-down" | "info" | "success" | "kebab" |
 * "automated" | "manual" | "close".
 */
export type GlyphName = keyof typeof GLYPHS;

// The header's icons: larger, thin-line shapes for the App header's global features (a Header link's icon above its
// label), the Screen header's Messages and the Bottom navigation's places (portfolio, transact, resources, and profile),
// on a 24 × 24 grid and drawn at 24, one to one. The same format as the glyphs above: SVG path data, filled with
// the even-odd rule, straight segments only (rings are 32-sided polygons), so both builds draw exactly the same outline;
// each line is 1.25 thick, drawn as a filled outline. Original shapes. A shape inside a ring (the question mark, the head)
// is a further contour, filled again inside the ring's hole.
export const HEADER_ICONS = {
  /** A magnifying glass: a ring and a handle at 45°, the handle just clear of the ring. */
  search:
    "M10 2.62L11.44 2.77L12.82 3.19L14.10 3.87L15.21 4.79L16.13 5.90L16.81 7.18L17.23 8.56L17.38 10L17.23 11.44L16.81 12.82L16.13 14.10L15.21 15.21L14.10 16.13L12.82 16.81L11.44 17.23L10 17.38L8.56 17.23L7.18 16.81L5.90 16.13L4.79 15.21L3.87 14.10L3.19 12.82L2.77 11.44L2.62 10L2.77 8.56L3.19 7.18L3.87 5.90L4.79 4.79L5.90 3.87L7.18 3.19L8.56 2.77Z M10 3.88L11.19 3.99L12.34 4.34L13.40 4.91L14.33 5.67L15.09 6.60L15.66 7.66L16.01 8.81L16.12 10L16.01 11.19L15.66 12.34L15.09 13.40L14.33 14.33L13.40 15.09L12.34 15.66L11.19 16.01L10 16.12L8.81 16.01L7.66 15.66L6.60 15.09L5.67 14.33L4.91 13.40L4.34 12.34L3.99 11.19L3.88 10L3.99 8.81L4.34 7.66L4.91 6.60L5.67 5.67L6.60 4.91L7.66 4.34L8.81 3.99Z M14.88 15.76L20.06 20.94L20.94 20.06L15.76 14.88Z",
  /** A question mark inside a ring: help. */
  help:
    "M12 2.38L13.88 2.56L15.68 3.11L17.35 4L18.81 5.19L20 6.65L20.89 8.32L21.44 10.12L21.62 12L21.44 13.88L20.89 15.68L20 17.35L18.81 18.81L17.35 20L15.68 20.89L13.88 21.44L12 21.62L10.12 21.44L8.32 20.89L6.65 20L5.19 18.81L4 17.35L3.11 15.68L2.56 13.88L2.38 12L2.56 10.12L3.11 8.32L4 6.65L5.19 5.19L6.65 4L8.32 3.11L10.12 2.56Z M12 3.62L13.63 3.79L15.20 4.26L16.65 5.04L17.92 6.08L18.96 7.35L19.74 8.80L20.21 10.37L20.38 12L20.21 13.63L19.74 15.20L18.96 16.65L17.92 17.92L16.65 18.96L15.20 19.74L13.63 20.21L12 20.38L10.37 20.21L8.80 19.74L7.35 18.96L6.08 17.92L5.04 16.65L4.26 15.20L3.79 13.63L3.62 12L3.79 10.37L4.26 8.80L5.04 7.35L6.08 6.08L7.35 5.04L8.80 4.26L10.37 3.79Z M10.06 10.03L10.05 9.37L10.20 8.81L10.50 8.33L10.93 7.95L11.46 7.71L12.02 7.63L12.59 7.72L13.11 7.97L13.53 8.36L13.82 8.86L13.96 9.42L13.93 9.99L13.73 10.53L13.37 11.02L11.38 12.82L11.38 14.40L12.62 14.40L12.62 13.38L14.30 11.86L14.85 11.13L15.17 10.24L15.22 9.30L14.99 8.38L14.51 7.57L13.82 6.93L12.97 6.52L12.04 6.37L11.11 6.49L10.25 6.89L9.54 7.51L9.04 8.31L8.79 9.22L8.81 10.07Z M11.38 16.10L12.62 16.10L12.62 17.35L11.38 17.35Z",
  /** An envelope and its flap: messages. */
  messages:
    "M3.62 6.12L20.38 6.12L20.38 17.88L3.62 17.88Z M2.38 4.88L21.62 4.88L21.62 19.12L2.38 19.12Z M4.62 8.09L12 13.79L19.38 8.09L18.62 7.11L12 12.21L5.38 7.11Z",
  /** A page with its corner cut and three lines of text: documents. */
  documents:
    "M6.12 3.38L14.24 3.38L17.88 7.01L17.88 20.62L6.12 20.62Z M4.88 2.12L14.76 2.12L19.12 6.49L19.12 21.88L4.88 21.88Z M8.50 9.88L15.50 9.88L15.50 11.12L8.50 11.12Z M8.50 12.88L15.50 12.88L15.50 14.12L8.50 14.12Z M8.50 15.88L15.50 15.88L15.50 17.12L8.50 17.12Z",
  /** A head and shoulders inside a ring: the profile. */
  profile:
    "M12 2.38L13.88 2.56L15.68 3.11L17.35 4L18.81 5.19L20 6.65L20.89 8.32L21.44 10.12L21.62 12L21.44 13.88L20.89 15.68L20 17.35L18.81 18.81L17.35 20L15.68 20.89L13.88 21.44L12 21.62L10.12 21.44L8.32 20.89L6.65 20L5.19 18.81L4 17.35L3.11 15.68L2.56 13.88L2.38 12L2.56 10.12L3.11 8.32L4 6.65L5.19 5.19L6.65 4L8.32 3.11L10.12 2.56Z M12 3.62L13.63 3.79L15.20 4.26L16.65 5.04L17.92 6.08L18.96 7.35L19.74 8.80L20.21 10.37L20.38 12L20.21 13.63L19.74 15.20L18.96 16.65L17.92 17.92L16.65 18.96L15.20 19.74L13.63 20.21L12 20.38L10.37 20.21L8.80 19.74L7.35 18.96L6.08 17.92L5.04 16.65L4.26 15.20L3.79 13.63L3.62 12L3.79 10.37L4.26 8.80L5.04 7.35L6.08 6.08L7.35 5.04L8.80 4.26L10.37 3.79Z M12 5.78L12.71 5.84L13.39 6.05L14.01 6.39L14.56 6.84L15.01 7.39L15.35 8.01L15.56 8.69L15.62 9.40L15.56 10.11L15.35 10.79L15.01 11.41L14.56 11.96L14.01 12.41L13.39 12.75L12.71 12.96L12 13.03L11.29 12.96L10.61 12.75L9.99 12.41L9.44 11.96L8.99 11.41L8.65 10.79L8.44 10.11L8.38 9.40L8.44 8.69L8.65 8.01L8.99 7.39L9.44 6.84L9.99 6.39L10.61 6.05L11.29 5.84Z M12 7.03L12.46 7.07L12.91 7.21L13.32 7.43L13.68 7.72L13.97 8.08L14.19 8.49L14.33 8.94L14.38 9.40L14.33 9.86L14.19 10.31L13.97 10.72L13.68 11.08L13.32 11.37L12.91 11.59L12.46 11.73L12 11.78L11.54 11.73L11.09 11.59L10.68 11.37L10.32 11.08L10.03 10.72L9.81 10.31L9.67 9.86L9.62 9.40L9.67 8.94L9.81 8.49L10.03 8.08L10.32 7.72L10.68 7.43L11.09 7.21L11.54 7.07Z M7.84 17.66L8.36 16.96L8.96 16.40L9.64 15.94L10.39 15.60L11.18 15.40L12 15.33L12.82 15.40L13.61 15.60L14.36 15.94L15.04 16.40L15.64 16.96L16.16 17.66L17.16 16.91L16.58 16.13L15.83 15.42L14.97 14.84L14.03 14.42L13.03 14.16L12 14.07L10.97 14.16L9.97 14.42L9.03 14.84L8.17 15.42L7.42 16.13L6.84 16.91Z",
  /** A door's frame and an arrow leaving it: sign out. */
  "sign-out":
    "M11 2.88L3.87 2.88L3.88 21.12L11 21.12L11 19.88L5.12 19.88L5.12 4.12L11 4.12Z M9 11.38L18.49 11.38L16.06 8.94L16.94 8.06L20.88 12L16.94 15.94L16.06 15.06L18.49 12.62L9 12.62Z",
  /** A pie, its top right quarter moved out: the portfolio. */
  portfolio:
    "M11.2 12.8L20.02 12.8L19.85 14.52L19.35 16.18L18.53 17.7L17.44 19.04L16.1 20.13L14.58 20.95L12.92 21.45L11.2 21.62L9.48 21.45L7.82 20.95L6.3 20.13L4.96 19.04L3.87 17.7L3.05 16.18L2.55 14.52L2.38 12.8L2.55 11.08L3.05 9.42L3.87 7.9L4.96 6.56L6.3 5.47L7.82 4.65L9.48 4.15L11.2 3.98Z M9.95 14.05L18.67 14.05L18.19 15.7L17.49 17.01L16.55 18.15L15.41 19.09L14.1 19.79L12.68 20.22L11.2 20.37L9.72 20.22L8.3 19.79L6.99 19.09L5.85 18.15L4.91 17.01L4.21 15.7L3.78 14.28L3.63 12.8L3.78 11.32L4.21 9.9L4.91 8.59L5.85 7.45L6.99 6.51L8.3 5.81L9.95 5.33Z M13.5 10.5L13.5 2.38L15.08 2.54L16.61 3L18.01 3.75L19.24 4.76L20.25 5.99L21 7.39L21.46 8.92L21.62 10.5Z M14.75 9.25L14.75 3.74L16.13 4.15L17.32 4.79L18.36 5.64L19.21 6.68L19.85 7.87L20.26 9.25Z",
  /** An arrow to the right over an arrow to the left: to transact. */
  transact:
    "M2.6 7.13L19.01 7.13L16.82 4.93L17.7 4.05L21.4 7.75L17.7 11.45L16.82 10.57L19.01 8.37L2.6 8.37Z M21.4 15.63L4.99 15.63L7.18 13.43L6.3 12.55L2.6 16.25L6.3 19.95L7.18 19.07L4.99 16.87L21.4 16.87Z",
  /** An open book: resources. */
  resources:
    "M2.38 4.5L4.5 4.5L6 4.58L7.5 4.84L9 5.26L10.5 5.84L12 6.6L13.5 5.84L15 5.26L16.5 4.84L18 4.58L19.5 4.5L21.62 4.5L21.62 18.2L19.5 18.2L18 18.28L16.5 18.54L15 18.96L13.5 19.54L12 20.3L10.5 19.54L9 18.96L7.5 18.54L6 18.28L4.5 18.2L2.38 18.2Z M3.63 5.75L4.5 5.75L6 5.84L7.5 6.12L9 6.57L10.5 7.21L11.38 7.67L11.38 18.56L10.5 18.17L9 17.64L7.5 17.26L6 17.03L4.5 16.95L3.63 16.95Z M20.37 5.75L19.5 5.75L18 5.84L16.5 6.12L15 6.57L13.5 7.21L12.63 7.67L12.63 18.56L13.5 18.17L15 17.64L16.5 17.26L18 17.03L19.5 16.95L20.37 16.95Z",
} as const;

/**
 * A header icon's name: "search" | "help" | "messages" | "documents" | "profile" | "sign-out" | "portfolio" | "transact" |
 * "resources".
 */
export type HeaderIconName = keyof typeof HEADER_ICONS;
