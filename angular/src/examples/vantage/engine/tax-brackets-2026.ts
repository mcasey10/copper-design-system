/**
 * The 2026 federal tax brackets (public tax tables), for the "Change" tax bracket dialog: each income range with both of
 * its rates.
 *
 * There are two tables, and their ranges do NOT start and end at the same incomes:
 *   - ordinary income (st_rate: short-term gains are taxed at these rates by law);
 *   - long-term capital gains (lt_rate).
 * So an ordinary income bracket doesn't give the long-term rate, or the other way round: a single filer's 12% bracket
 * ($12,401–$50,400) crosses the 0%/15% long-term boundary at $49,000, and the 35% bracket crosses the 15%/20% one.
 *
 * TAX_BRACKETS_2026 splits the income at both tables' boundaries, for each filing status: in every row both rates are
 * constant, so choosing a row always gives both. Never work out one rate from a choice in the other table.
 *
 * Married Filing Separately is left out on purpose: its 2026 long-term brackets weren't available from a source, and
 * tax data is never guessed.
 */

export type FilingStatus = 'single' | 'married_filing_jointly' | 'head_of_household'

export const FILING_STATUS_LABELS: Record<FilingStatus, string> = {
  single: 'Single',
  married_filing_jointly: 'Married Filing Jointly',
  head_of_household: 'Head of Household',
}

export interface TaxBracketRow {
  /** Inclusive lower bound of this income range. */
  minIncome: number
  /** Inclusive upper bound; null = no upper bound (the top bracket). */
  maxIncome: number | null
  /** The federal ordinary income rate for this range: st_rate. */
  ordinaryRate: number
  /** The long-term capital gains rate for this range: lt_rate. */
  ltRate: number
}

// ---------------------------------------------------------------------------
// Single
// ---------------------------------------------------------------------------
// Ordinary: 10% $0–12,400 / 12% 12,401–50,400 / 22% 50,401–105,700 /
//           24% 105,701–201,775 / 32% 201,776–256,225 / 35% 256,226–640,600 /
//           37% over 640,600
// LT:       0% up to 49,000 / 15% 49,001–541,350 / 20% over 541,350
// The 12% bracket crosses the 0%/15% LT boundary at 49,000: two rows. The 35%
// bracket crosses the 15%/20% LT boundary at 541,350: two rows.
const SINGLE: TaxBracketRow[] = [
  { minIncome: 0,       maxIncome: 12400,  ordinaryRate: 0.10, ltRate: 0.00 },
  { minIncome: 12401,   maxIncome: 49000,  ordinaryRate: 0.12, ltRate: 0.00 },
  { minIncome: 49001,   maxIncome: 50400,  ordinaryRate: 0.12, ltRate: 0.15 },
  { minIncome: 50401,   maxIncome: 105700, ordinaryRate: 0.22, ltRate: 0.15 },
  { minIncome: 105701,  maxIncome: 201775, ordinaryRate: 0.24, ltRate: 0.15 },
  { minIncome: 201776,  maxIncome: 256225, ordinaryRate: 0.32, ltRate: 0.15 },
  { minIncome: 256226,  maxIncome: 541350, ordinaryRate: 0.35, ltRate: 0.15 },
  { minIncome: 541351,  maxIncome: 640600, ordinaryRate: 0.35, ltRate: 0.20 },
  { minIncome: 640601,  maxIncome: null,   ordinaryRate: 0.37, ltRate: 0.20 },
]

// ---------------------------------------------------------------------------
// Married Filing Jointly
// ---------------------------------------------------------------------------
// Ordinary: 10% $0–24,800 / 12% 24,801–100,800 / 22% 100,801–211,400 /
//           24% 211,401–403,550 / 32% 403,551–512,450 / 35% 512,451–768,700 /
//           37% over 768,700
// LT:       0% up to 98,000 / 15% 98,001–609,050 / 20% over 609,050
// The 12% bracket crosses the 0%/15% LT boundary at 98,000; the 35% bracket
// crosses the 15%/20% LT boundary at 609,050.
const MARRIED_FILING_JOINTLY: TaxBracketRow[] = [
  { minIncome: 0,       maxIncome: 24800,  ordinaryRate: 0.10, ltRate: 0.00 },
  { minIncome: 24801,   maxIncome: 98000,  ordinaryRate: 0.12, ltRate: 0.00 },
  { minIncome: 98001,   maxIncome: 100800, ordinaryRate: 0.12, ltRate: 0.15 },
  { minIncome: 100801,  maxIncome: 211400, ordinaryRate: 0.22, ltRate: 0.15 },
  { minIncome: 211401,  maxIncome: 403550, ordinaryRate: 0.24, ltRate: 0.15 },
  { minIncome: 403551,  maxIncome: 512450, ordinaryRate: 0.32, ltRate: 0.15 },
  { minIncome: 512451,  maxIncome: 609050, ordinaryRate: 0.35, ltRate: 0.15 },
  { minIncome: 609051,  maxIncome: 768700, ordinaryRate: 0.35, ltRate: 0.20 },
  { minIncome: 768701,  maxIncome: null,   ordinaryRate: 0.37, ltRate: 0.20 },
]

// ---------------------------------------------------------------------------
// Head of Household
// ---------------------------------------------------------------------------
// Ordinary: 10% $0–17,700 / 12% 17,701–67,450 / 22% 67,451–105,700 /
//           24% 105,701–201,750 / 32% 201,751–256,200 / 35% 256,201–640,600 /
//           37% over 640,600
// LT:       0% up to 65,650 / 15% 65,651–575,150 / 20% over 575,150
// The 12% bracket crosses the 0%/15% LT boundary at 65,650; the 35% bracket
// crosses the 15%/20% LT boundary at 575,150.
const HEAD_OF_HOUSEHOLD: TaxBracketRow[] = [
  { minIncome: 0,       maxIncome: 17700,  ordinaryRate: 0.10, ltRate: 0.00 },
  { minIncome: 17701,   maxIncome: 65650,  ordinaryRate: 0.12, ltRate: 0.00 },
  { minIncome: 65651,   maxIncome: 67450,  ordinaryRate: 0.12, ltRate: 0.15 },
  { minIncome: 67451,   maxIncome: 105700, ordinaryRate: 0.22, ltRate: 0.15 },
  { minIncome: 105701,  maxIncome: 201750, ordinaryRate: 0.24, ltRate: 0.15 },
  { minIncome: 201751,  maxIncome: 256200, ordinaryRate: 0.32, ltRate: 0.15 },
  { minIncome: 256201,  maxIncome: 575150, ordinaryRate: 0.35, ltRate: 0.15 },
  { minIncome: 575151,  maxIncome: 640600, ordinaryRate: 0.35, ltRate: 0.20 },
  { minIncome: 640601,  maxIncome: null,   ordinaryRate: 0.37, ltRate: 0.20 },
]

export const TAX_BRACKETS_2026: Record<FilingStatus, TaxBracketRow[]> = {
  single: SINGLE,
  married_filing_jointly: MARRIED_FILING_JOINTLY,
  head_of_household: HEAD_OF_HOUSEHOLD,
}

/**
 * Checks a table: its rows in order with no gap or overlap, starting at 0, the last one open-ended, every rate between
 * 0 and 1. Every table above is checked when this file loads (below), so a wrong one fails at once.
 */
export function validateTaxBracketTable(rows: TaxBracketRow[]): void {
  if (rows.length === 0) throw new Error('Tax bracket table is empty')
  if (rows[0].minIncome !== 0) throw new Error('Tax bracket table must start at $0')
  const last = rows[rows.length - 1]
  if (last.maxIncome !== null) throw new Error('Tax bracket table\'s top row must have maxIncome: null (open-ended)')

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i]
    if (!Number.isFinite(row.ordinaryRate) || row.ordinaryRate < 0 || row.ordinaryRate > 1) {
      throw new Error(`Row ${i}: ordinaryRate ${row.ordinaryRate} is not a valid rate in [0, 1]`)
    }
    if (!Number.isFinite(row.ltRate) || row.ltRate < 0 || row.ltRate > 1) {
      throw new Error(`Row ${i}: ltRate ${row.ltRate} is not a valid rate in [0, 1]`)
    }
    if (row.maxIncome !== null && row.maxIncome <= row.minIncome) {
      throw new Error(`Row ${i}: maxIncome ${row.maxIncome} must be greater than minIncome ${row.minIncome}`)
    }
    if (i > 0) {
      const prev = rows[i - 1]
      if (prev.maxIncome === null) throw new Error(`Row ${i - 1} is not the last row but has an open-ended maxIncome`)
      if (row.minIncome !== prev.maxIncome + 1) {
        throw new Error(`Row ${i}'s minIncome (${row.minIncome}) does not immediately follow row ${i - 1}'s maxIncome (${prev.maxIncome}) — gap or overlap`)
      }
    }
  }
}

for (const [status, rows] of Object.entries(TAX_BRACKETS_2026)) {
  try {
    validateTaxBracketTable(rows)
  } catch (err) {
    throw new Error(`Invalid tax bracket table for "${status}": ${(err as Error).message}`)
  }
}

/** A row's range as words, e.g. "$105,701–$201,775" or "Over $640,600". */
export function formatIncomeRange(row: TaxBracketRow): string {
  const fmt = (n: number) => `$${n.toLocaleString('en-US')}`
  return row.maxIncome === null ? `Over ${fmt(row.minIncome - 1)}` : `${fmt(row.minIncome)}–${fmt(row.maxIncome)}`
}
