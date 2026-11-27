// Data/Lot detail header: the column headings of a lot table, from definitions/components.ts (no variants, no
// properties). A native row of column headers (tr[cu-lot-detail-header], each a th with scope col), which the Lot details
// table places in its thead: Shares to sell, Shares owned, Total cost, Est. gain/loss, Per share, Est. available proceeds
// and Date acquired, figure columns right-aligned, at the Lot detail row's column widths (lot-detail-header.css). No sort
// controls: the columns can't be sorted. Its height and side paddings follow the Density mode.
import { ChangeDetectionStrategy, Component, ViewEncapsulation } from "@angular/core";

@Component({
  selector: "tr[cu-lot-detail-header]",
  templateUrl: "./lot-detail-header.html",
  styleUrl: "./lot-detail-header.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
})
export class LotDetailHeader {}
