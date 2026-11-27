// Data/Lot details table: one holding period's tax lots, from definitions/components.ts and definitions/contract.ts. A
// native table (table[cu-lot-details-table]) whose caption is the heading, "Long-term holdings" or "Short-term
// holdings" by Term; its thead holds the Lot detail header; the application places one Lot detail row (a
// tbody[cu-lot-detail-row]) per lot in the default slot. It fills its container (a Details row's lot details) and lays
// out its columns at fixed widths (table-layout: fixed), the header's and the rows' (lot-details-table.css). No sort
// controls and no definitions link: the columns can't be sorted.
import { ChangeDetectionStrategy, Component, computed, input, ViewEncapsulation } from "@angular/core";
import type { VariantValue } from "../../../definitions/components";
import { LotDetailHeader } from "../lot-detail-header/lot-detail-header";

/** The heading's words by Term. The same words as the Figma component's (plugin/src/components/lotDetailsTable.ts). */
const HEADINGS: Record<VariantValue<"Data/Lot details table", "Term">, string> = {
  "long-term": "Long-term holdings",
  "short-term": "Short-term holdings",
};

@Component({
  selector: "table[cu-lot-details-table]",
  imports: [LotDetailHeader],
  templateUrl: "./lot-details-table.html",
  styleUrl: "./lot-details-table.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
})
export class LotDetailsTable {
  /** Term: long-term | short-term. Sets the heading. */
  readonly term = input<VariantValue<"Data/Lot details table", "Term">>("long-term");

  protected readonly heading = computed(() => HEADINGS[this.term()]);
}
