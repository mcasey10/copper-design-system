/**
 * The target mix: setting a new one, and whether a sale moves the portfolio toward it or away from it.
 */

import type { AllocationImpact, FundHolding, FundSaleResult, Portfolio, TargetAllocation } from './types'

function r2(n: number): number { return Math.round(n * 100) / 100 }

/**
 * The portfolio with a new target, in whole percents that total 100. The stocks' part is split between US and
 * international stocks in the same proportion as the target before it (40 to 15 in the sample).
 */
export function withTarget(portfolio: Portfolio, stocks: number, bonds: number, reserves: number, asOfDate: string): Portfolio {
  const old = portfolio.target_allocation
  const oldStocks = (old?.domestic_equity_pct ?? 40) + (old?.international_equity_pct ?? 15)
  const ratio = oldStocks > 0 ? (old?.domestic_equity_pct ?? 40) / oldStocks : 0.727
  const domestic = Math.round(stocks * ratio * 10) / 10
  const international = Math.round((stocks - domestic) * 10) / 10
  const target: TargetAllocation = {
    allocation_id: old?.allocation_id ?? 'user-set',
    portfolio_id: portfolio.portfolio_id,
    domestic_equity_pct: domestic,
    international_equity_pct: international,
    domestic_bonds_pct: bonds,
    short_term_reserves_pct: reserves,
    fund_level_targets: old?.fund_level_targets ?? null,
    source: 'user_set',
    as_of_date: asOfDate,
  }
  return { ...portfolio, target_allocation: target }
}

// ---------------------------------------------------------------------------
// A sale's effect on the mix
// ---------------------------------------------------------------------------

export type Direction = 'toward' | 'away' | 'neutral'

/** Whether a share of the portfolio ends closer to its target than it was, or further from it. */
export function direction(before: number, after: number, target: number | undefined): Direction {
  if (target === undefined) return 'neutral'
  const was = Math.abs(before - target), is = Math.abs(after - target)
  return is < was ? 'toward' : is > was ? 'away' : 'neutral'
}

export interface MixChange {
  before: number
  after: number
  /** In percentage points: after - before. */
  change: number
  target: number | undefined
  /** What's left to the target: target - after. Below zero when it ends above its target. */
  gap: number | undefined
  direction: Direction
}

const mixChange = (before: number, after: number, target: number | undefined): MixChange => ({
  before: r2(before), after: r2(after), change: r2(after - before), target,
  gap: target === undefined ? undefined : r2(target - r2(after)),
  direction: direction(r2(before), r2(after), target),
})

/** A sale's effect on each part of the mix, all stocks together, as the summary band and a scenario show it. */
export function saleImpact(ai: AllocationImpact, portfolio: Portfolio): { stocks: MixChange; bonds: MixChange; reserves: MixChange } {
  const t = portfolio.target_allocation
  return {
    stocks: mixChange(
      ai.domestic_equity_before + ai.international_equity_before,
      ai.domestic_equity_after + ai.international_equity_after,
      t ? r2(t.domestic_equity_pct + t.international_equity_pct) : undefined),
    bonds: mixChange(ai.domestic_bonds_before, ai.domestic_bonds_after, t?.domestic_bonds_pct),
    reserves: mixChange(ai.short_term_reserves_before, ai.short_term_reserves_after, t?.short_term_reserves_pct),
  }
}

const CLASS_LABELS: Record<FundHolding['asset_class'], string> = {
  domestic_equity: 'US equity',
  international_equity: 'International equity',
  domestic_bonds: 'Bonds',
  short_term_reserves: 'Reserves',
}

/** One fund's effect on its own asset class, as its row shows it: US and international stocks apart. */
export function fundImpact(result: Pick<FundSaleResult, 'impact_pct' | 'impact_asset_class'>, portfolio: Portfolio): MixChange & { label: string } {
  const assetClass = result.impact_asset_class as FundHolding['asset_class']
  const value = portfolio.accounts.flatMap(a => a.holdings).filter(h => h.asset_class === assetClass).reduce((s, h) => s + h.current_balance, 0)
  const before = r2((value / portfolio.total_investable_balance) * 100)
  const t = portfolio.target_allocation
  const target = t ? { domestic_equity: t.domestic_equity_pct, international_equity: t.international_equity_pct, domestic_bonds: t.domestic_bonds_pct, short_term_reserves: t.short_term_reserves_pct }[assetClass] : undefined
  return { ...mixChange(before, before + result.impact_pct, target), change: result.impact_pct, label: CLASS_LABELS[assetClass] ?? assetClass }
}
