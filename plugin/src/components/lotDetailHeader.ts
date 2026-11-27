// Data/Lot detail header: a single component (no variants, no properties), from definitions/components.ts. The column
// headings of a lot table, 1342 wide (as the Lot detail row): row/nested-header-height tall (36 / 32), surface/inset-strong
// (the header row inside an inset panel), row/padding-x at its sides; one cell per column (lotDetailRow.ts's LOT_COLUMNS,
// so each heading sits over its values), each with row/cell-padding-x at its sides and its "Label" in Label-strong,
// text/muted-on-tint, aligned as its column (figures right). No sort arrows: the columns can't be sorted. Every fill,
// padding, gap and radius is bound to a variable, as the angular/ CSS does.

import { Kit, color, density, space, configureFrame, untruncate } from "@mcasey10/foundry/plugin/core/helpers";
import { ensureComponent, ensureFrame, ensureText, prune } from "@mcasey10/foundry/plugin/core/ensure";
import { describe } from "../docs";
import { LOT_COLUMNS, LOT_WIDTH } from "./lotDetailRow";

const NAME = "Data/Lot detail header";

/** Builds the header in place at `index` in `parent` and returns it. */
export async function ensureLotDetailHeader(kit: Kit, page: PageNode, parent: FrameNode, index: number): Promise<ComponentNode> {
  const comp = ensureComponent(page, parent, index, NAME, describe(NAME));
  const zero = space(kit, "space/0");
  const none = space(kit, "radius/none");
  configureFrame(comp, {
    direction: "HORIZONTAL",
    align: "CENTER",
    gap: zero,
    padding: { x: density(kit, "row/padding-x"), y: zero },
    height: density(kit, "row/nested-header-height"),
    width: LOT_WIDTH,
    fill: color(kit, "surface/inset-strong"),
    radius: none,
  });
  const cells: FrameNode[] = [];
  for (const [i, col] of LOT_COLUMNS.entries()) {
    const cell = ensureFrame(
      comp,
      col.name,
      {
        direction: "HORIZONTAL",
        align: "CENTER",
        justify: col.align,
        gap: zero,
        padding: { x: density(kit, "row/cell-padding-x"), y: zero },
        radius: none,
        ...(col.width ? { width: col.width } : { fillWidth: true }),
      },
      i
    );
    const label = await ensureText(kit, cell, "Label", col.heading, "Label-strong", "text/muted-on-tint", 0);
    untruncate(label);
    if (col.align === "MAX" && label.textAlignHorizontal !== "RIGHT") label.textAlignHorizontal = "RIGHT";
    prune(cell, [label]);
    cells.push(cell);
  }
  prune(comp, cells);
  return comp;
}
