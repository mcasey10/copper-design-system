/**
 * Turns the engine's results into saved scenarios, for "Go to Scenario Analysis".
 *
 * Every value comes from the engine's own results.
 */

import type {
  Account,
  AllocationImpact,
  SavedScenario,
  Recommendation,
  FundSaleResult,
  Portfolio,
  TaxAssumptionSet,
} from './types'
import { formatCurrency } from './format'
import { computeNetTax } from './index'
import { direction } from './target'

// ---------------------------------------------------------------------------
// A duplicate: the same priority, funds, amounts (within 1 cent) and
// accounting methods
// ---------------------------------------------------------------------------

export function isDuplicateScenario(
  candidate: SavedScenario,
  existing: SavedScenario[]
): boolean {
  return existing.some(s => {
    if (s.optimization_priority !== candidate.optimization_priority) return false
    if (s.fund_selections.length !== candidate.fund_selections.length) return false
    const sortedExisting  = [...s.fund_selections].sort((a, b) => a.fund_id.localeCompare(b.fund_id))
    const sortedCandidate = [...candidate.fund_selections].sort((a, b) => a.fund_id.localeCompare(b.fund_id))
    return sortedExisting.every((fs, i) => {
      const cf = sortedCandidate[i]
      return fs.fund_id === cf?.fund_id
        && Math.abs(fs.sell_amount - (cf?.sell_amount ?? 0)) < 0.01
        && fs.accounting_method === cf?.accounting_method
    })
  })
}

// ---------------------------------------------------------------------------
// The summary: the net tax; what the losses offset, in the taxable account
// only; and the class that ends furthest from its target (the first of a tie),
// how far above or below, and whether that is closer to it than now
// ---------------------------------------------------------------------------

function generateTradeoffSummary(
  est_net_tax: number,
  gains: number,
  losses_harvested: number,
  accountType: Account['account_type'] | undefined,
  ai: AllocationImpact | null,
  target: { stocks: number; bonds: number; reserves: number }
): string {
  const parts = [`Net tax ${formatCurrency(est_net_tax)}.`]

  // In an IRA gains and losses aren't taxed, so nothing is offset
  if (accountType === 'taxable_brokerage') {
    const losses = formatCurrency(Math.abs(losses_harvested))
    if (losses_harvested >= 0) parts.push('No losses offset the gains.')
    else if (gains <= 0) parts.push(`${losses} of harvested losses, with no gains to offset.`)
    else parts.push(`${losses} of harvested losses offset ${gains + losses_harvested > 0 ? 'part' : 'all'} of the gains.`)
  }

  if (ai) {
    const r1 = (n: number) => Math.round(n * 10) / 10
    const r2 = (n: number) => Math.round(n * 100) / 100
    const furthest = [
      { name: 'Stocks', before: r2(ai.domestic_equity_before + ai.international_equity_before), after: r2(ai.domestic_equity_after + ai.international_equity_after), target: target.stocks },
      { name: 'Bonds', before: ai.domestic_bonds_before, after: ai.domestic_bonds_after, target: target.bonds },
      { name: 'Reserves', before: ai.short_term_reserves_before, after: ai.short_term_reserves_after, target: target.reserves },
    ].reduce((a, b) => (Math.abs(b.after - b.target) > Math.abs(a.after - a.target) ? b : a))
    const gap = r1(furthest.after - furthest.target)
    const moved = direction(furthest.before, furthest.after, furthest.target)
    const trend = moved === 'toward' ? ', closer to it than now' : moved === 'away' ? ', further from it than now' : ''
    parts.push(gap === 0
      ? 'Every class ends on its target.'
      : `${furthest.name} end ${Math.abs(gap).toFixed(1)}% ${gap > 0 ? 'above' : 'below'} the ${furthest.target.toFixed(0)}% target${trend}.`)
  }

  return parts.join(' ')
}

// ---------------------------------------------------------------------------
// From a recommendation (automated mode)
// ---------------------------------------------------------------------------

export function buildScenarioFromRecommendation(
  rec: Recommendation,
  portfolio: Portfolio | null,
  activeTaxRates: Pick<TaxAssumptionSet, 'st_rate' | 'lt_rate'>,
  activeAccountId?: string
): SavedScenario {
  const r2 = (n: number) => Math.round(n * 100) / 100

  const fundSelections = rec.fund_results.map(fr => ({
    fund_id: fr.fund_id,
    fund_name: fr.fund_name,
    sell_amount: fr.sell_amount,
    accounting_method: fr.accounting_method,
    lots_selected: fr.lots_sold,
    st_gain_loss: fr.est_st_gain_loss,
    lt_gain_loss: fr.est_lt_gain_loss,
    est_tax_gross: fr.est_tax_gross,
  }))

  const total_sell_amount = r2(fundSelections.reduce((s, f) => s + f.sell_amount, 0))

  const projected_st_gains = r2(rec.fund_results.reduce((s, fr) => s + Math.max(0, fr.est_st_gain_loss), 0))
  const projected_lt_gains = r2(rec.fund_results.reduce((s, fr) => s + Math.max(0, fr.est_lt_gain_loss), 0))
  const losses_harvested   = r2(rec.fund_results.reduce((s, fr) => s + Math.min(0, fr.est_st_gain_loss) + Math.min(0, fr.est_lt_gain_loss), 0))
  const net_taxable_gain   = r2(projected_st_gains + projected_lt_gains + losses_harvested)

  const account = portfolio?.accounts.find(a => a.account_id === activeAccountId)

  const ta = portfolio?.target_allocation
  const targetStocks = ta ? r2(ta.domestic_equity_pct + (ta.international_equity_pct ?? 0)) : 55
  const targetBonds  = ta ? r2(ta.domestic_bonds_pct) : 35
  const targetRes    = ta ? r2(ta.short_term_reserves_pct) : 10

  const tradeoff_summary = generateTradeoffSummary(
    rec.est_net_tax, r2(projected_st_gains + projected_lt_gains), losses_harvested, account?.account_type,
    rec.allocation_impact, { stocks: targetStocks, bonds: targetBonds, reserves: targetRes }
  )

  const taxSet: TaxAssumptionSet = rec.tax_assumption_set ?? {
    st_rate: activeTaxRates.st_rate,
    lt_rate: activeTaxRates.lt_rate,
    income_bracket_label: `${Math.round(activeTaxRates.st_rate * 100)}% / ${Math.round(activeTaxRates.lt_rate * 100)}%`,
    source: 'default',
    selection_timestamp: new Date().toISOString(),
  }

  return {
    scenario_id: `sc-auto-${Date.now()}`,
    scenario_name: 'Scenario',
    source_mode: 'automated',
    optimization_priority: rec.optimization_priority,
    account_id: account?.account_id,
    account_type: account?.account_type,
    fund_selections: fundSelections,
    total_sell_amount,
    projected_st_gains,
    projected_lt_gains,
    losses_harvested,
    net_taxable_gain,
    est_net_tax: r2(rec.est_net_tax),
    effective_rate: rec.effective_rate,
    allocation_impact: rec.allocation_impact,
    tradeoff_summary,
    tax_assumption_set: taxSet,
    created_at: new Date().toISOString(),
  }
}

// ---------------------------------------------------------------------------
// From the funds' results (manual mode)
// ---------------------------------------------------------------------------

export function buildScenarioFromFundResults(
  fundResults: FundSaleResult[],
  portfolio: Portfolio | null,
  activeTaxRates: Pick<TaxAssumptionSet, 'st_rate' | 'lt_rate'>,
  allocationImpact: NonNullable<Recommendation['allocation_impact']> | null,
  activeAccountId?: string
): SavedScenario | null {
  if (fundResults.length === 0) return null

  const r2 = (n: number) => Math.round(n * 100) / 100

  // The account, needed first for its tax: a Roth IRA's scenario owes none
  const account = portfolio?.accounts.find(a => a.account_id === activeAccountId)

  const fundSelections = fundResults.map(fr => ({
    fund_id: fr.fund_id,
    fund_name: fr.fund_name,
    sell_amount: fr.sell_amount,
    accounting_method: fr.accounting_method,
    lots_selected: fr.lots_sold,
    st_gain_loss: fr.est_st_gain_loss,
    lt_gain_loss: fr.est_lt_gain_loss,
    est_tax_gross: fr.est_tax_gross,
  }))

  const total_sell_amount = r2(fundSelections.reduce((s, f) => s + f.sell_amount, 0))
  if (total_sell_amount <= 0) return null

  const projected_st_gains = r2(fundResults.reduce((s, fr) => s + Math.max(0, fr.est_st_gain_loss), 0))
  const projected_lt_gains = r2(fundResults.reduce((s, fr) => s + Math.max(0, fr.est_lt_gain_loss), 0))
  const losses_harvested   = r2(fundResults.reduce((s, fr) => s + Math.min(0, fr.est_st_gain_loss) + Math.min(0, fr.est_lt_gain_loss), 0))
  const net_taxable_gain   = r2(projected_st_gains + projected_lt_gains + losses_harvested)

  // The sale's tax, from the engine's own calculation for the account's type.
  // An account that wasn't found is taxed $0, as a Roth IRA is: no tax is ever
  // shown for an account that isn't known.
  const est_net_tax = computeNetTax(fundResults, account?.account_type, activeTaxRates)
  const effective_rate = total_sell_amount > 0 ? est_net_tax / total_sell_amount : 0

  // The allocation impact given, or worked out from the portfolio
  const ai = allocationImpact ?? deriveAllocationImpact(fundResults, portfolio)

  const ta = portfolio?.target_allocation
  const targetStocks = ta ? r2(ta.domestic_equity_pct + (ta.international_equity_pct ?? 0)) : 55
  const targetBonds  = ta ? r2(ta.domestic_bonds_pct) : 35
  const targetRes    = ta ? r2(ta.short_term_reserves_pct) : 10

  const tradeoff_summary = generateTradeoffSummary(
    est_net_tax, r2(projected_st_gains + projected_lt_gains), losses_harvested, account?.account_type,
    ai, { stocks: targetStocks, bonds: targetBonds, reserves: targetRes }
  )

  const taxSet: TaxAssumptionSet = {
    st_rate: activeTaxRates.st_rate,
    lt_rate: activeTaxRates.lt_rate,
    income_bracket_label: `${Math.round(activeTaxRates.st_rate * 100)}% / ${Math.round(activeTaxRates.lt_rate * 100)}%`,
    source: 'default',
    selection_timestamp: new Date().toISOString(),
  }

  return {
    scenario_id: `sc-manual-${Date.now()}`,
    scenario_name: 'Scenario',
    source_mode: 'manual',
    account_id: account?.account_id,
    account_type: account?.account_type,
    fund_selections: fundSelections,
    total_sell_amount,
    projected_st_gains,
    projected_lt_gains,
    losses_harvested,
    net_taxable_gain,
    est_net_tax,
    effective_rate,
    allocation_impact: ai ?? {
      domestic_equity_before: 0, international_equity_before: 0,
      domestic_bonds_before: 0,  short_term_reserves_before: 0,
      domestic_equity_after: 0,  international_equity_after: 0,
      domestic_bonds_after: 0,   short_term_reserves_after: 0,
    },
    tradeoff_summary,
    tax_assumption_set: taxSet,
    created_at: new Date().toISOString(),
  }
}

// ---------------------------------------------------------------------------
// The allocation impact, from the portfolio, when the engine's isn't given
// ---------------------------------------------------------------------------

function deriveAllocationImpact(
  fundResults: FundSaleResult[],
  portfolio: Portfolio | null
): Recommendation['allocation_impact'] | null {
  if (!portfolio) return null

  const ca = portfolio.current_allocation
  const totalBefore = portfolio.total_investable_balance
  const totalSold   = fundResults.reduce((s, f) => s + f.sell_amount, 0)
  const totalAfter  = totalBefore - totalSold
  if (totalAfter <= 0) return null

  // Each asset class's value now
  const accounts = portfolio.accounts
  let stocksVal = 0, bondsVal = 0, resVal = 0

  accounts.forEach(acct => {
    acct.holdings.forEach(h => {
      const val = h.current_balance
      if (h.asset_class === 'domestic_equity' || h.asset_class === 'international_equity') {
        stocksVal += val
      } else if (h.asset_class === 'domestic_bonds') {
        bondsVal += val
      } else {
        resVal += val
      }
    })
  })

  // Less the amounts sold
  const holding = (fundId: string) =>
    accounts.flatMap(a => a.holdings).find(h => h.fund_id === fundId)

  fundResults.forEach(fr => {
    const h = holding(fr.fund_id)
    if (!h) return
    if (h.asset_class === 'domestic_equity' || h.asset_class === 'international_equity') {
      stocksVal -= fr.sell_amount
    } else if (h.asset_class === 'domestic_bonds') {
      bondsVal -= fr.sell_amount
    } else {
      resVal -= fr.sell_amount
    }
  })

  const r2 = (n: number) => Math.round(n * 100) / 100
  return {
    domestic_equity_before: r2(ca.domestic_equity_pct),
    international_equity_before: r2(ca.international_equity_pct),
    domestic_bonds_before: r2(ca.domestic_bonds_pct),
    short_term_reserves_before: r2(ca.short_term_reserves_pct),
    domestic_equity_after:  r2((stocksVal * 0.7 / totalAfter) * 100),  // an approximate split
    international_equity_after: r2((stocksVal * 0.3 / totalAfter) * 100),
    domestic_bonds_after:   r2((bondsVal / totalAfter) * 100),
    short_term_reserves_after: r2((resVal / totalAfter) * 100),
  }
}
