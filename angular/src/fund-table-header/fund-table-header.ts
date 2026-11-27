// Data/Fund table header: the column headings of a fund list, from definitions/components.ts (no variants, no
// properties). A native row (tr[cu-fund-table-header]) in the list's thead, at the Fund row's column widths
// (fund-table-header.css): Fund and Position are column headers (th with scope col), each aligned as its column; the
// other columns are labeled inside their cells, so their cells here are empty (td, not unnamed headers). A border/default
// line on its top and bottom; the list's table collapses its borders, so the bottom line is also the first Fund row's
// top edge. Its height and side paddings follow the Density mode.
import { ChangeDetectionStrategy, Component, ViewEncapsulation } from "@angular/core";

@Component({
  selector: "tr[cu-fund-table-header]",
  templateUrl: "./fund-table-header.html",
  styleUrl: "./fund-table-header.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
})
export class FundTableHeader {}
