// Data/Fund table header: a single component (no variants, no properties), from definitions/components.ts. The column
// headings of a fund list, 1375 wide (as the Fund row): row/header-height tall (36 / 32), surface/subtle (table header
// rows), a 1px border/default line on its top and bottom (stroke/1), row/padding-x at its sides; one cell per Fund row
// column (fundRow.ts's COLUMNS, so each cell has its column's width), each with row/cell-padding-x at its sides (the sell
// amount space/4, as the row) and filling the header's height. Only Fund and Position have a heading, a "Label" in
// Label-strong, text/primary, aligned as its column (Position right): the other columns are labeled inside their cells.
// In a fund list the header's bottom line is the first Fund row's top edge (the row has no top line), so the two never
// double. Every fill, stroke, padding, gap and radius is bound to a variable, as the angular/ CSS does.

import { Kit, Num, color, density, space, configureFrame, untruncate } from "@mcasey10/foundry/plugin/core/helpers";
import { ensureComponent, ensureFrame, ensureText, prune } from "@mcasey10/foundry/plugin/core/ensure";
import { describe } from "../docs";
import { ROW_WIDTH } from "./detailsRow";
import { COLUMNS } from "./fundRow";

const NAME = "Data/Fund table header";

/** The headings, by column: Fund and Position only. The same words as angular/src/fund-table-header/fund-table-header.html. */
export const FUND_HEADINGS: Record<string, string> = { Fund: "Fund", Position: "Position" };

/** Builds the header in place at `index` in `parent` and returns it. */
export async function ensureFundTableHeader(kit: Kit, page: PageNode, parent: FrameNode, index: number): Promise<ComponentNode> {
  const comp = ensureComponent(page, parent, index, NAME, describe(NAME));
  const zero = space(kit, "space/0");
  const none = space(kit, "radius/none");
  configureFrame(comp, {
    direction: "HORIZONTAL",
    align: "CENTER",
    gap: zero,
    padding: { x: density(kit, "row/padding-x"), y: zero },
    height: density(kit, "row/header-height"),
    width: ROW_WIDTH,
    fill: color(kit, "surface/subtle"),
    stroke: color(kit, "border/default"),
    strokeSides: { top: 1, bottom: 1 },
    radius: none,
  });
  const cells: FrameNode[] = [];
  for (const [i, col] of COLUMNS.entries()) {
    const padding: Num = col.tight ? space(kit, "space/4") : density(kit, "row/cell-padding-x");
    const cell = ensureFrame(
      comp,
      col.name,
      {
        direction: "HORIZONTAL",
        align: "CENTER",
        justify: col.align,
        gap: zero,
        padding: { x: padding, y: zero },
        radius: none,
        ...(col.width ? { width: col.width } : { fillWidth: true }),
      },
      i
    );
    if (cell.layoutSizingVertical !== "FILL") cell.layoutSizingVertical = "FILL";
    const heading = FUND_HEADINGS[col.name];
    if (heading) {
      const label = await ensureText(kit, cell, "Label", heading, "Label-strong", "text/primary", 0);
      untruncate(label);
      if (col.align === "MAX" && label.textAlignHorizontal !== "RIGHT") label.textAlignHorizontal = "RIGHT";
      prune(cell, [label]);
    } else {
      prune(cell, []);
    }
    cells.push(cell);
  }
  prune(comp, cells);
  return comp;
}
