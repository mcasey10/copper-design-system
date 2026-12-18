/**
 * The sentences the screens show about a sale, written by rule from the engine's own figures, and the two notes that say
 * why an IRA has no penalty or no tax. No AI writes any of them.
 */

import type { AccountType, AccountingMethod, Portfolio } from './types'
import type { SaleLine } from './order'
import { assetClassWords } from './index'

function money(n: number): string {
  const abs = Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  return `${n < 0 ? '-' : ''}$${abs}`
}

function r2(n: number): number { return Math.round(n * 100) / 100 }

function methodWords(m: AccountingMethod): string {
  switch (m) {
    case 'specific_lot_identification': return 'specific lot identification'
    case 'average_cost': return 'average cost'
    default: return m
  }
}

function assetClassOf(portfolio: Portfolio, fundId: string): string {
  return portfolio.accounts.flatMap(a => a.holdings).find(h => h.fund_id === fundId)?.asset_class ?? ''
}

/**
 * One sentence for each fund sold, then the sale's tax when it is given. `past` once the order is submitted ("Sold"),
 * otherwise not ("Selling"). For one fund's row, give that fund alone, without the tax, which is the whole sale's.
 */
export function plainSummary(
  lines: Pick<SaleLine, 'fund_id' | 'fund_name' | 'sell_amount' | 'accounting_method' | 'est_st_gain_loss' | 'est_lt_gain_loss'>[],
  sale: { portfolio: Portfolio; accountType: AccountType; estNetTax?: number; past?: boolean }
): string {
  const sentences = lines.map(f => {
    const assetClass = assetClassWords(assetClassOf(sale.portfolio, f.fund_id))
    const total = r2(f.est_st_gain_loss + f.est_lt_gain_loss)
    const ira = sale.accountType === 'traditional_IRA' ? ' Traditional IRA withdrawals are taxed as ordinary income regardless of this gain/loss figure.' : ''
    return `${sale.past ? 'Sold' : 'Selling'} ${money(f.sell_amount)} of ${f.fund_name} (${assetClass}) via ${methodWords(f.accounting_method)}, realizing ${total < 0 ? 'a loss of' : 'a gain of'} ${money(Math.abs(total))}.${ira}`
  })
  if (sale.estNetTax !== undefined) sentences.push(`Estimated net tax across this transaction: ${money(sale.estNetTax)}.`)
  return sentences.join(' ')
}

/** Why the early withdrawal penalty doesn't apply: an IRA's "Why?". */
export const EARLY_WITHDRAWAL_PENALTY_NOTE =
  'Investor is 73 — past the age 59½ threshold where this penalty could apply.'

/** Why a Roth IRA's tax is $0.00: its "Breakdown" (buildTaxBreakdownDisplay()'s rothQualifiedNote). */
export const ROTH_QUALIFIED_DISTRIBUTION_NOTE =
  'Investor is 73 — well past the 59½ age and 5-year holding requirements for a qualified Roth distribution, so this withdrawal is entirely tax-free.'
