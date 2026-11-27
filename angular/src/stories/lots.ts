// Fictional lots for the stories of the lot table and the Details row: Lot detail rows (tbody[cu-lot-detail-row]) by
// holding period, as templates. The Figma previews show the same lots (plugin/src/components/lotDetailsTable.ts and
// plugin/src/pages/components.ts).

/** Long-term holdings: a gain and a loss. */
export const LONG_TERM_LOTS =
  `<tbody cu-lot-detail-row sharesOwned="200.000" totalCost="$6,820.00" estGainLoss="+$18,460.00" perShare="+$92.30" estProceeds="$25,280.00" dateAcquired="04/12/2011"></tbody>` +
  `<tbody cu-lot-detail-row direction="loss" sharesOwned="85.000" totalCost="$12,410.00" estGainLoss="−$1,662.60" perShare="−$19.56" estProceeds="$10,747.40" dateAcquired="02/03/2022"></tbody>`;

/** Short-term holdings: a gain and a lot that becomes long-term soon. */
export const SHORT_TERM_LOTS =
  `<tbody cu-lot-detail-row sharesOwned="150.000" totalCost="$18,240.00" estGainLoss="+$1,840.50" perShare="+$12.27" estProceeds="$20,080.50" dateAcquired="08/15/2025"></tbody>` +
  `<tbody cu-lot-detail-row notice="hold-period" sharesOwned="172.000" totalCost="$20,915.20" estGainLoss="+$964.92" perShare="+$5.61" estProceeds="$21,880.12" dateAcquired="11/20/2025" noticeText="Your estimated tax goes down by $37.03 if you wait until this lot becomes long-term, in 223 days."></tbody>`;

/** Both holding periods, one Lot details table each, as a Details row holds them. */
export const BOTH_TABLES =
  `<table cu-lot-details-table>${LONG_TERM_LOTS}</table><table cu-lot-details-table term="short-term">${SHORT_TERM_LOTS}</table>`;
