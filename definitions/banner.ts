// The Summary banner's columns by account type: plain data read by the Figma plugin and the Angular component, so both
// show the same columns, in the same order, with the same labels. Labels are written in sentence case; the Eyebrow
// text style shows them uppercase. This file imports nothing.

export type BannerAccount = "taxable" | "traditional IRA" | "Roth IRA";

/** A column: its layer name in Figma (and its key in code), and its label. */
export interface BannerColumn {
  key: "Sale total" | "Tax rate" | "YTD realized" | "Short term gains" | "Long term gains" | "Gain loss" | "Tax" | "Penalty" | "Impact";
  label: string;
}

/** Each account type's columns, left to right. */
export const BANNER_COLUMNS: Record<BannerAccount, readonly BannerColumn[]> = {
  taxable: [
    { key: "Sale total", label: "Sale total" },
    { key: "Tax rate", label: "Tax bracket" },
    { key: "YTD realized", label: "YTD realized" },
    { key: "Short term gains", label: "Est. ST gains" },
    { key: "Long term gains", label: "Est. LT gains" },
    { key: "Tax", label: "Est. net tax" },
    { key: "Impact", label: "Impact" },
  ],
  "traditional IRA": [
    { key: "Sale total", label: "Sale total" },
    { key: "Tax rate", label: "Ordinary income rate" },
    { key: "Gain loss", label: "Est. gain/loss (no tax impact)" },
    { key: "Tax", label: "Est. ordinary income tax" },
    { key: "Penalty", label: "Early withdrawal penalty" },
    { key: "Impact", label: "Impact" },
  ],
  "Roth IRA": [
    { key: "Sale total", label: "Sale total" },
    { key: "Tax rate", label: "Tax status" },
    { key: "Gain loss", label: "Est. gain/loss (no tax impact)" },
    { key: "Tax", label: "Est. net tax" },
    { key: "Penalty", label: "Early withdrawal penalty" },
    { key: "Impact", label: "Impact" },
  ],
};

/** A Roth IRA's tax status: fixed, since it is what the account type means. */
export const ROTH_TAX_STATUS = "Tax-free (qualified)";
