/**
 * What the "Breakdown" panel says: each of its lines as text, from the engine's own steps. No markup here: the screen
 * shows the lines this file gives it.
 *
 * The tax lines always use computeNetTaxBreakdown()'s taxableAtST and taxableAtLT, never the raw netSTGain and
 * netLTGain: the two pairs differ when one term's loss is absorbed by the other's gain (see NetTaxBreakdown in
 * index.ts), and only the first always adds up to the total.
 */

import type { NetTaxBreakdown } from './index'
import { formatCurrency } from './format'

export interface FundGainLossEntry {
  est_st_gain_loss: number
  est_lt_gain_loss: number
  sell_amount: number
}

function r2(n: number): number {
  return Math.round(n * 100) / 100
}

function fmtSignedCurrency(n: number): string {
  const rounded = r2(n)
  if (rounded === 0) return formatCurrency(0)
  return (rounded > 0 ? '+' : '−') + formatCurrency(Math.abs(rounded))
}

function fmtPct(rate: number): string {
  return `${Math.round(rate * 100)}%`
}

/**
 * The netting of one term, "$645.81 − $483.69 = +$162.12", from each fund's amount, or null when nothing is netted:
 * fewer than two funds with an amount, or all of them with the same sign. A fund with $0 in this term never appears.
 */
export function formatNettingEquation(amounts: number[]): string | null {
  const nonzero = amounts.filter(a => a !== 0)
  if (nonzero.length <= 1) return null
  const allPositive = nonzero.every(a => a > 0)
  const allNegative = nonzero.every(a => a < 0)
  if (allPositive || allNegative) return null

  const net = r2(nonzero.reduce((s, a) => s + a, 0))
  const terms = nonzero.map((amount, i) => {
    const abs = formatCurrency(Math.abs(amount))
    if (i === 0) return amount < 0 ? `−${abs}` : abs
    return amount < 0 ? `− ${abs}` : `+ ${abs}`
  })
  return `${terms.join(' ')} = ${fmtSignedCurrency(net)}`
}

/**
 * The value of a "Net short-term (or long-term) gain/loss" line: the netting when formatNettingEquation() gives one,
 * otherwise the signed net figure alone.
 */
export function formatNetGainLine(amounts: number[]): string {
  const net = r2(amounts.reduce((s, a) => s + a, 0))
  return formatNettingEquation(amounts) ?? fmtSignedCurrency(net)
}

/** "{taxable amount} × {rate}% = {tax}": the taxable account's two tax lines and the traditional IRA's one. */
export function formatTaxLine(taxableAmount: number, rate: number, tax: number): string {
  return `${formatCurrency(taxableAmount)} × ${fmtPct(rate)} = ${formatCurrency(tax)}`
}

export function formatEffectiveRate(totalTax: number, saleTotal: number): string {
  const rate = saleTotal > 0 ? (totalTax / saleTotal) * 100 : 0
  return `${rate.toFixed(2)}%`
}

/** The taxable account's lines, in the order the panel shows them. */
export interface TaxableBrokerageBreakdownDisplay {
  kind: 'taxable_brokerage'
  netSTLine: string
  netLTLine: string
  netTaxableGainLine: string
  stTaxLine: string
  ltTaxLine: string
  totalLine: string
  effectiveRateLine: string
}

export interface TraditionalIraBreakdownDisplay {
  kind: 'traditional_IRA'
  taxLine: string
  effectiveRateLine: string
}

export interface RothIraBreakdownDisplay {
  kind: 'roth_IRA'
  note: string
}

export type TaxBreakdownDisplay =
  | TaxableBrokerageBreakdownDisplay
  | TraditionalIraBreakdownDisplay
  | RothIraBreakdownDisplay

/**
 * The whole panel. `funds` gives the amounts for the netting lines only; every other number (the net totals, the
 * amounts taxed, the tax) comes from `breakdown`, computeNetTaxBreakdown()'s result, and is never worked out again here.
 */
export function buildTaxBreakdownDisplay(
  accountType: 'taxable_brokerage' | 'traditional_IRA' | 'roth_IRA',
  funds: FundGainLossEntry[],
  breakdown: NetTaxBreakdown,
  taxRates: { st_rate: number; lt_rate: number },
  saleTotal: number,
  rothQualifiedNote: string
): TaxBreakdownDisplay {
  if (accountType === 'roth_IRA') {
    return { kind: 'roth_IRA', note: rothQualifiedNote }
  }
  if (accountType === 'traditional_IRA') {
    return {
      kind: 'traditional_IRA',
      taxLine: formatTaxLine(breakdown.totalWithdrawal, taxRates.st_rate, breakdown.total),
      effectiveRateLine: formatEffectiveRate(breakdown.total, saleTotal),
    }
  }
  return {
    kind: 'taxable_brokerage',
    netSTLine: formatNetGainLine(funds.map(f => f.est_st_gain_loss)),
    netLTLine: formatNetGainLine(funds.map(f => f.est_lt_gain_loss)),
    // The step between the two net figures above and the amounts taxed below:
    // the two terms netted against each other. The figure alone: both terms are
    // in the lines above it. The same figure as a scenario's net_taxable_gain.
    netTaxableGainLine: fmtSignedCurrency(breakdown.netSTGain + breakdown.netLTGain),
    stTaxLine: formatTaxLine(breakdown.taxableAtST, taxRates.st_rate, breakdown.stTax),
    ltTaxLine: formatTaxLine(breakdown.taxableAtLT, taxRates.lt_rate, breakdown.ltTax),
    totalLine: formatCurrency(breakdown.total),
    effectiveRateLine: formatEffectiveRate(breakdown.total, saleTotal),
  }
}
