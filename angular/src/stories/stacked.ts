// Stacked variant grids for wide components' "All variants" stories. Foundry's variantGrid lays the variants out like
// the Figma variant set (a column per State, or per value of the first variant property), which makes a component as
// wide as a fund list scroll sideways in Storybook. stacked() keeps the same variants and props, one per row, each row
// headed by its values, under one column heading; variantsTemplate draws it as before. Figma's layout doesn't change.
import type { VariantGrid } from "@mcasey10/foundry/targets/angular/stories";

/** The grid's variants one per row, in the grid's order (row by row, then column by column), under `heading`. */
export function stacked(grid: VariantGrid, heading: string): VariantGrid {
  return {
    columns: [heading],
    labelled: true,
    rows: grid.rows.flatMap((row) =>
      row.cells.map((cell) => ({
        label: grid.labelled ? `${row.label} · ${cell.column}` : cell.column,
        cells: [{ column: heading, props: cell.props }],
      }))
    ),
  };
}
