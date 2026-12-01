// The coded table: every defined component (definitions/components.ts) → its Angular class and its source file,
// relative to angular/. `foundry check:parity` reads each component's declarations from its source and fails if a
// defined component is missing here. Plain data: nothing here imports Angular.
export const CODED = {
  "Controls/Button": { component: "Button", source: "src/button/button.ts" },
  "Controls/Checkbox": { component: "Checkbox", source: "src/checkbox/checkbox.ts" },
  "Controls/Link": { component: "Link", source: "src/link/link.ts" },
  "Controls/Radio": { component: "Radio", source: "src/radio/radio.ts" },
  "Input/Text field": { component: "TextField", source: "src/text-field/text-field.ts" },
  "Input/Amount input": { component: "AmountInput", source: "src/amount-input/amount-input.ts" },
  "Data/Badge": { component: "Badge", source: "src/badge/badge.ts" },
  "Data/Figure": { component: "Figure", source: "src/figure/figure.ts" },
  "Data/Lot detail header": { component: "LotDetailHeader", source: "src/lot-detail-header/lot-detail-header.ts" },
  "Data/Lot detail row": { component: "LotDetailRow", source: "src/lot-detail-row/lot-detail-row.ts" },
  "Data/Lot details table": { component: "LotDetailsTable", source: "src/lot-details-table/lot-details-table.ts" },
  "Data/Lot detail totals": { component: "LotDetailTotals", source: "src/lot-detail-totals/lot-detail-totals.ts" },
  "Data/Details row": { component: "DetailsRow", source: "src/details-row/details-row.ts" },
  "Data/Fund table header": { component: "FundTableHeader", source: "src/fund-table-header/fund-table-header.ts" },
  "Data/Fund row": { component: "FundRow", source: "src/fund-row/fund-row.ts" },
  "Data/Summary banner": { component: "SummaryBanner", source: "src/summary-banner/summary-banner.ts" },
  "Data/Allocation stacked bar": { component: "AllocationStackedBar", source: "src/allocation-stacked-bar/allocation-stacked-bar.ts" },
  "Feedback/Notice": { component: "Notice", source: "src/notice/notice.ts" },
};
