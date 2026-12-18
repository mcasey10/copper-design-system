/**
 * A sale built by hand: the funds, amounts, cost basis methods and lots the investor chose in Manual mode, turned into
 * the engine's own call, the totals Lot detail shows, and what waiting for a lot would save. Every gain and tax comes from
 * runOptimization().
 */

import type {
  AccountingMethod, AccountType, CostBasisMethod, FundHolding, FundSaleResult, Lot, ManualConfiguration, Portfolio, Recommendation,
  TaxAssumptionSet,
} from './types'
import { runOptimization } from './index'

type Rates = Pick<TaxAssumptionSet, 'st_rate' | 'lt_rate'>

function r2(n: number): number { return Math.round(n * 100) / 100 }

// ---------------------------------------------------------------------------
// The cost basis methods: an application's name for each, and the engine's
// ---------------------------------------------------------------------------

const TO_ACCOUNTING: Record<CostBasisMethod, AccountingMethod> = {
  SpecID: 'specific_lot_identification',
  AvgCost: 'average_cost',
  MinTax: 'MinTax',
  HIFO: 'HIFO',
  FIFO: 'FIFO',
}

const FROM_ACCOUNTING: Record<AccountingMethod, CostBasisMethod> = {
  specific_lot_identification: 'SpecID',
  average_cost: 'AvgCost',
  MinTax: 'MinTax',
  HIFO: 'HIFO',
  FIFO: 'FIFO',
}

export function toAccountingMethod(m: CostBasisMethod): AccountingMethod {
  return TO_ACCOUNTING[m]
}

export function fromAccountingMethod(m: AccountingMethod): CostBasisMethod {
  return FROM_ACCOUNTING[m] ?? 'MinTax'
}

/** A method's short name, as a fund's row, a scenario and an order show it. */
export function methodLabel(m: AccountingMethod): string {
  if (m === 'specific_lot_identification') return 'Spec ID'
  if (m === 'average_cost') return 'Avg Cost'
  return m
}

/** Whether a fund's lots can be chosen by hand: not in a traditional IRA. */
export function canChooseLots(holding: FundHolding): boolean {
  return holding.available_accounting_methods.includes('specific_lot_identification')
}

// ---------------------------------------------------------------------------
// The sale
// ---------------------------------------------------------------------------

/** One fund the investor is selling from. */
export interface FundByHand {
  fund_id: string
  method: CostBasisMethod
  /** Dollars to sell. Not read for SpecID: there the lots give the amount. */
  sell_amount: number
  /** SpecID only: the shares to sell from each lot, by lot_id. */
  lots?: Record<string, number>
}

const chosenLots = (f: FundByHand) =>
  Object.entries(f.lots ?? {}).filter(([, shares]) => shares > 0).map(([lot_id, shares]) => ({ lot_id, shares }))

/** Whether a fund has something to sell: an amount, or for SpecID at least one lot with shares. */
const hasSale = (f: FundByHand) => (f.method === 'SpecID' ? chosenLots(f).length > 0 : f.sell_amount > 0)

/**
 * The sale's results. Funds with nothing to sell yet are left out; with none left, fund_results is empty and the screen
 * shows dashes. The sale's tax is computeNetTax(result.fund_results, …), as everywhere.
 */
export function sellByHand(
  portfolio: Portfolio,
  activeAccountId: string,
  funds: FundByHand[],
  activeTaxRates: Rates
): ManualConfiguration {
  const fund_selections = funds.filter(hasSale).map(f => ({
    fund_id: f.fund_id,
    accounting_method: toAccountingMethod(f.method),
    sell_amount: r2(f.sell_amount),
    ...(f.method === 'SpecID' ? { lot_overrides: chosenLots(f) } : {}),
  }))
  return runOptimization({
    portfolio,
    targetSaleAmount: r2(fund_selections.reduce((s, f) => s + f.sell_amount, 0)),
    activeAccountId,
    mode: 'manual',
    optimizationPriority: 'tax-first',
    activeTaxRates,
    manualSelections: { fund_selections },
  }) as ManualConfiguration
}

/** The recommendation's funds and amounts, as Manual mode starts from them: each by MinTax. */
export function startFromRecommendation(rec: Recommendation): FundByHand[] {
  return rec.fund_results.map(fr => ({ fund_id: fr.fund_id, method: 'MinTax', sell_amount: fr.sell_amount }))
}

/** The same total from another account: that account's own recommendation, as Manual mode starts from it. */
export function moveToAccount(
  portfolio: Portfolio,
  newAccountId: string,
  total: number,
  optimizationPriority: 'tax-first' | 'balance-first',
  activeTaxRates: Rates
): FundByHand[] {
  if (total <= 0) return []
  return startFromRecommendation(runOptimization({
    portfolio, targetSaleAmount: r2(total), activeAccountId: newAccountId, mode: 'automated', optimizationPriority, activeTaxRates,
  }) as Recommendation)
}

/** The lots a fund's last method chose, as SpecID starts from them: the shares to sell, by lot_id. */
export function lotsToStartFrom(result: FundSaleResult | undefined): Record<string, number> {
  return Object.fromEntries((result?.lots_sold ?? []).map(l => [l.lot_id, l.shares_to_sell]))
}

/** The funds sold by SpecID with no lot chosen yet: until there are none, the order can't be reviewed or compared. */
export function fundsWithoutLots(funds: FundByHand[]): string[] {
  return funds.filter(f => f.method === 'SpecID' && !hasSale(f)).map(f => f.fund_id)
}

// ---------------------------------------------------------------------------
// Lot detail's figures
// ---------------------------------------------------------------------------

/** A lot's gain or loss per share. */
export function gainPerShare(lot: Pick<Lot, 'current_nav' | 'cost_basis_per_share'>): number {
  return r2(lot.current_nav - lot.cost_basis_per_share)
}

export interface LotTotals {
  shares: number
  cost: number
  gain_loss: number
  /** For average cost's one line. */
  gain_loss_per_share: number
  proceeds: number
}

/** The totals of the lots a fund sells from. */
export function lotTotals(result: FundSaleResult): LotTotals {
  const shares = result.lots_sold.reduce((s, l) => s + l.shares_to_sell, 0)
  const gain_loss = r2(result.est_st_gain_loss + result.est_lt_gain_loss)
  return {
    shares,
    cost: r2(result.lots_sold.reduce((s, l) => s + l.cost_basis, 0)),
    gain_loss,
    gain_loss_per_share: shares > 0 ? r2(gain_loss / shares) : 0,
    proceeds: result.sell_amount,
  }
}

// ---------------------------------------------------------------------------
// What waiting would save
// ---------------------------------------------------------------------------

export interface SavingByWaiting {
  /** The fund's badge: what waiting would save on all the lots below. */
  total: number
  /** Each lot's notice: what waiting would save on the shares sold from it, and the days until it is long-term. */
  lots: { lot_id: string; days: number; saving: number }[]
}

/**
 * What waiting would save on one fund's sale: for each lot it takes shares from that the portfolio file marks as worth
 * waiting for (wait_and_save_flag), those shares × the gain per share × (short-term rate − long-term rate), at the rates
 * in use, rounded once, at the end. No lots and 0 when there is nothing to say: no share of a marked lot is sold, the lot
 * has no gain, the account is an IRA, or the method is average cost, which chooses no lots.
 *
 * For a sale built by hand. A recommendation's own notices (wait_and_save_notices) keep their rule: any lot sold that is
 * within a month of its long-term date.
 */
export function savingByWaiting(
  result: Pick<FundSaleResult, 'lots_sold'>,
  holding: Pick<FundHolding, 'lots'>,
  accountType: AccountType,
  activeTaxRates: Rates
): SavingByWaiting {
  const lots: SavingByWaiting['lots'] = []
  if (accountType === 'taxable_brokerage') {
    for (const sold of result.lots_sold) {
      const lot = holding.lots.find(l => l.lot_id === sold.lot_id)
      if (!lot?.wait_and_save_flag || lot.holding_period !== 'ST' || lot.days_to_lt_conversion === null) continue
      const saving = r2(sold.shares_to_sell * (lot.current_nav - lot.cost_basis_per_share) * (activeTaxRates.st_rate - activeTaxRates.lt_rate))
      if (saving > 0) lots.push({ lot_id: lot.lot_id, days: lot.days_to_lt_conversion, saving })
    }
  }
  return { total: r2(lots.reduce((s, l) => s + l.saving, 0)), lots }
}
