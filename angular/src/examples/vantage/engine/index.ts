/**
 * Vantage's tax engine: the product's own calculation. It chooses the funds and lots to sell and works out the gains,
 * the tax and the change in the portfolio's mix. Screens call it and show its results; they never compute a tax figure
 * themselves.
 *
 * Primary export: runOptimization(params) → OptimizationResult
 *
 * No UI dependencies: everything it needs is in OptimizationParams.
 *
 * Its rules:
 * 1. Withdrawal priority: taxable account → traditional IRA → Roth IRA. The caller chooses the active account; the
 *    engine sells from that account only.
 * 2. Traditional IRA: the whole withdrawal is ordinary income, never capital gains. Roth IRA: tax-free. Capital gains
 *    apply only in the taxable account.
 * 3. One fund's tax (before netting) is not the sale's tax (gains and losses netted across its funds).
 * 4. Choosing lots by hand (specific lot identification) is for manual mode only.
 * 5. In automated mode, a lot worth waiting for is reported in a notice but still sold.
 * 6. State tax isn't included.
 *
 * Cost basis is split in proportion to the shares sold:
 *   partial_cost = (shares_sold / total_shares) × total_cost_basis
 *   gain = proceeds - partial_cost
 * not shares_sold × cost_per_share, which adds rounding differences.
 */

import type {
  Portfolio,
  Account,
  AccountType,
  FundHolding,
  Lot,
  AccountingMethod,
  Recommendation,
  ManualConfiguration,
  FundSaleResult,
  LotSaleDetail,
  WaitAndSaveNotice,
  AllocationImpact,
  TaxAssumptionSet,
  TaxFigureOrNA,
} from './types'

// ---------------------------------------------------------------------------
// Public types
// ---------------------------------------------------------------------------

export interface ManualLotOverride {
  lot_id: string
  shares: number
}

export interface ManualFundSelection {
  fund_id: string
  accounting_method: AccountingMethod
  sell_amount?: number                  // dollars; if omitted falls back to targetSaleAmount ÷ n
  lot_overrides?: ManualLotOverride[]   // required when method = specific_lot_identification
}

export interface ManualSelections {
  fund_selections: ManualFundSelection[]
}

export interface OptimizationParams {
  portfolio: Portfolio
  targetSaleAmount: number
  activeAccountId: string
  mode: 'automated' | 'manual'
  optimizationPriority: 'tax-first' | 'balance-first'
  activeTaxRates: { st_rate: number; lt_rate: number }
  manualSelections?: ManualSelections
}

export type OptimizationResult = Recommendation | ManualConfiguration

// ---------------------------------------------------------------------------
// KNOWN_ROUNDING_ARTIFACTS: where the engine's result differs by cents from the
// worked example it was first checked against, and why.
// ---------------------------------------------------------------------------

export const KNOWN_ROUNDING_ARTIFACTS = {
  // The worked example was built backwards from a rounded gain per share
  // (+$14.67 as displayed) rather than forward from the lot. The engine splits
  // the cost in proportion; the example's $13,484.18 cost implies
  // $130.5266 a share, which isn't the lot's $130.53.
  SGF01_T09_PARTIAL_SALE: {
    description: 'T-SGF01-09 partial sale (103.306/172 shares)',
    engine_gain: 1515.50,         // (103.306/172) × 22451.16 → proceeds 15000.03 - cost 13484.53
    example_stated_gain: 1515.85, // the example: $15,000.03 - $13,484.18 (backwards from the $14.67 displayed)
    delta: 0.35,
    net_tax_engine: 111.21,       // ($1515.50 - $1052.12) × 24% = $463.38 × 24% [SBF02 at $10.36]
    net_tax_example: 111.30,      // ($1515.85 - $1052.12) × 24% = $463.73 × 24%
    net_tax_delta: 0.09,
  },
} as const

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

/** Round to 2 decimal places (cents) */
function r2(n: number): number { return Math.round(n * 100) / 100 }

/**
 * An asset class's short display label, for the impact figures.
 * Both domestic_equity and international_equity are "Stocks".
 */
export function shortAssetClass(assetClass: string): string {
  if (assetClass === 'domestic_equity' || assetClass === 'international_equity') return 'Stocks'
  if (assetClass === 'domestic_bonds') return 'Bonds'
  if (assetClass === 'short_term_reserves') return 'Reserves'
  return assetClass
}

/** An asset class's words inside a sentence. US stocks are "US equity" there, as in a fund's row. */
export function assetClassWords(assetClass: string): string {
  return assetClass === 'domestic_equity' ? 'US equity' : assetClass.replace(/_/g, ' ')
}

/** A partial sale's cost basis: the lot's cost, in proportion to the shares sold */
function partialCost(sharesSold: number, totalShares: number, totalCostBasis: number): number {
  return (sharesSold / totalShares) * totalCostBasis
}

/** The tax rate for a lot, from its holding period and the account's type */
function taxRate(
  holdingPeriod: 'LT' | 'ST',
  accountType: Account['account_type'],
  rates: { st_rate: number; lt_rate: number }
): number {
  if (accountType === 'traditional_IRA') return rates.st_rate  // ordinary income rate (approx)
  if (accountType === 'roth_IRA') return 0                      // tax-free
  return holdingPeriod === 'LT' ? rates.lt_rate : rates.st_rate
}

// ---------------------------------------------------------------------------
// Lot selection per accounting method
// ---------------------------------------------------------------------------

interface LotSale {
  lot: Lot
  shares: number
  proceeds: number
  gain: number
  tax: number
}

function selectLots(
  holding: FundHolding,
  targetAmount: number,
  method: AccountingMethod,
  accountType: Account['account_type'],
  rates: { st_rate: number; lt_rate: number },
  lotOverrides?: ManualLotOverride[]
): LotSale[] {
  const nav = holding.lots[0]?.current_nav ?? 0
  const lots = [...holding.lots]
  const result: LotSale[] = []
  let remaining = targetAmount

  if (method === 'specific_lot_identification') {
    // The caller names the exact lots
    for (const override of (lotOverrides ?? [])) {
      const lot = lots.find(l => l.lot_id === override.lot_id)
      if (!lot || override.shares <= 0) continue
      const sharesToSell = Math.min(override.shares, lot.shares)
      const proceeds = r2(sharesToSell * lot.current_nav)
      const cost = partialCost(sharesToSell, lot.shares, lot.total_cost_basis)
      const gain = r2(proceeds - cost)
      const tax = gain > 0 ? r2(gain * taxRate(lot.holding_period, accountType, rates)) : 0
      result.push({ lot, shares: sharesToSell, proceeds, gain, tax })
    }
    return result
  }

  if (method === 'average_cost') {
    // Average cost: every lot has the same cost per share
    const totalShares = lots.reduce((s, l) => s + l.shares, 0)
    const totalCost = lots.reduce((s, l) => s + l.total_cost_basis, 0)
    const avgCostPerShare = totalShares > 0 ? totalCost / totalShares : 0
    const sharesToSell = Math.min(remaining / nav, totalShares)
    const proceeds = r2(sharesToSell * nav)
    const cost = r2(sharesToSell * avgCostPerShare)
    const gain = r2(proceeds - cost)
    // One stand-in lot for the whole holding
    const syntheticLot: Lot = {
      lot_id: `${holding.fund_id}-avgcost`,
      acquisition_date: lots[0]?.acquisition_date ?? '',
      shares: totalShares,
      cost_basis_per_share: avgCostPerShare,
      total_cost_basis: totalCost,
      current_nav: nav,
      current_value: totalShares * nav,
      unrealized_gain_loss: gain,
      holding_period: 'LT', // a simplification: average cost doesn't split the gain by term
      days_to_lt_conversion: null,
      lt_conversion_date: null,
    }
    const tax = gain > 0 ? r2(gain * taxRate('LT', accountType, rates)) : 0
    return [{ lot: syntheticLot, shares: sharesToSell, proceeds, gain, tax }]
  }

  // Sort lots per method
  let sorted: Lot[]
  if (method === 'FIFO') {
    sorted = lots.sort((a, b) => a.acquisition_date.localeCompare(b.acquisition_date))
  } else if (method === 'HIFO') {
    sorted = lots.sort((a, b) => b.cost_basis_per_share - a.cost_basis_per_share)
  } else {
    // MinTax: by tax per dollar of proceeds, lowest first
    // Loss lots: (nav - basis) < 0 → a negative taxImpact → first
    // Gain lots: (nav - basis) > 0 → a positive taxImpact → the lowest gain first
    // Long-term before short-term at an equal taxImpact
    sorted = lots.sort((a, b) => {
      const taxImpactA = (a.current_nav - a.cost_basis_per_share) / a.current_nav * taxRate(a.holding_period, accountType, rates)
      const taxImpactB = (b.current_nav - b.cost_basis_per_share) / b.current_nav * taxRate(b.holding_period, accountType, rates)
      if (Math.abs(taxImpactA - taxImpactB) > 0.0001) return taxImpactA - taxImpactB
      if (a.holding_period !== b.holding_period) return a.holding_period === 'LT' ? -1 : 1
      return 0
    })
  }

  // Fill the target amount from the sorted lots, each whole until the last
  for (const lot of sorted) {
    if (remaining <= 0.005) break
    const maxShares = lot.shares
    const maxProceeds = maxShares * lot.current_nav
    const sharesToSell = maxProceeds <= remaining
      ? maxShares
      : remaining / lot.current_nav

    const actualShares = Math.min(sharesToSell, maxShares)
    const proceeds = r2(actualShares * lot.current_nav)
    const cost = partialCost(actualShares, lot.shares, lot.total_cost_basis)
    const gain = r2(proceeds - cost)
    const tax = gain > 0 ? r2(gain * taxRate(lot.holding_period, accountType, rates)) : 0

    result.push({ lot, shares: actualShares, proceeds, gain, tax })
    remaining = r2(remaining - proceeds)
  }

  return result
}

// ---------------------------------------------------------------------------
// Allocation impact
// ---------------------------------------------------------------------------

function computeAllocationImpact(
  portfolio: Portfolio,
  fundResults: FundSaleResult[]
): AllocationImpact {
  const soldByFund: Record<string, number> = {}
  for (const fr of fundResults) soldByFund[fr.fund_id] = fr.sell_amount

  const totalSold = Object.values(soldByFund).reduce((s, v) => s + v, 0)
  const newPortfolioTotal = portfolio.total_investable_balance - totalSold

  // Each asset class's value now, across all accounts
  const classValues: Record<string, number> = {
    domestic_equity: 0, international_equity: 0,
    domestic_bonds: 0, short_term_reserves: 0,
  }
  for (const acct of portfolio.accounts) {
    for (const h of acct.holdings) {
      classValues[h.asset_class] = (classValues[h.asset_class] ?? 0) + h.current_balance
    }
  }

  const totalBalance = portfolio.total_investable_balance
  const pctBefore = (v: number) => totalBalance > 0 ? r2((v / totalBalance) * 100) : 0
  const before = {
    domestic_equity:      pctBefore(classValues['domestic_equity']      ?? 0),
    international_equity: pctBefore(classValues['international_equity'] ?? 0),
    domestic_bonds:       pctBefore(classValues['domestic_bonds']       ?? 0),
    short_term_reserves:  pctBefore(classValues['short_term_reserves']  ?? 0),
  }

  // After the sale: the amounts sold come out of their own asset classes
  const assetClassMap: Record<string, string> = {}
  for (const acct of portfolio.accounts) {
    for (const h of acct.holdings) {
      assetClassMap[h.fund_id] = h.asset_class
    }
  }

  const afterValues = { ...classValues }
  for (const [fundId, sold] of Object.entries(soldByFund)) {
    const assetClass = assetClassMap[fundId]
    if (assetClass) afterValues[assetClass] = (afterValues[assetClass] ?? 0) - sold
  }

  const pct = (v: number) => newPortfolioTotal > 0 ? r2((v / newPortfolioTotal) * 100) : 0

  return {
    domestic_equity_before: before.domestic_equity,
    international_equity_before: before.international_equity,
    domestic_bonds_before: before.domestic_bonds,
    short_term_reserves_before: before.short_term_reserves,
    domestic_equity_after: pct(afterValues['domestic_equity'] ?? 0),
    international_equity_after: pct(afterValues['international_equity'] ?? 0),
    domestic_bonds_after: pct(afterValues['domestic_bonds'] ?? 0),
    short_term_reserves_after: pct(afterValues['short_term_reserves'] ?? 0),
  }
}

// ---------------------------------------------------------------------------
// One fund's result
// ---------------------------------------------------------------------------

function buildFundResult(
  holding: FundHolding,
  account: Account,
  lotSales: LotSale[],
  method: AccountingMethod,
  portfolio: Portfolio
): FundSaleResult {
  const sellAmount = r2(lotSales.reduce((s, ls) => s + ls.proceeds, 0))
  const lotDetails: LotSaleDetail[] = lotSales.map(ls => ({
    lot_id: ls.lot.lot_id,
    shares_to_sell: ls.shares,
    proceeds: ls.proceeds,
    cost_basis: r2(partialCost(ls.shares, ls.lot.shares, ls.lot.total_cost_basis)),
    realized_gain_loss: ls.gain,
    holding_period: ls.lot.holding_period,
  }))

  const estSTGain = r2(lotSales.filter(ls => ls.lot.holding_period === 'ST').reduce((s, ls) => s + ls.gain, 0))
  const estLTGain = r2(lotSales.filter(ls => ls.lot.holding_period === 'LT').reduce((s, ls) => s + ls.gain, 0))

  // This fund's own tax, before netting with the others. In an IRA there is no
  // such figure, on purpose: a traditional IRA's income tax is worked out once,
  // on the whole amount withdrawn, and isn't a property of any one fund's gain
  // or loss; a Roth IRA's withdrawals are tax-free. 'not_applicable', not 0,
  // says so: $0 would read as "calculated, no tax owed." Don't add a per-fund
  // calculation for either IRA here.
  let estTaxGross: TaxFigureOrNA = 'not_applicable'
  if (account.account_type === 'taxable_brokerage') {
    const stGain = Math.max(0, estSTGain)
    const ltGain = Math.max(0, estLTGain)
    estTaxGross = r2(stGain * 0.24 + ltGain * 0.15)  // the default rates; the caller applies the active ones
  }

  // This fund's effect on its asset class
  const totalSold = sellAmount
  const newTotal = portfolio.total_investable_balance - totalSold
  const fundAssetClass = holding.asset_class
  const classCurrentValue = portfolio.accounts
    .flatMap(a => a.holdings)
    .filter(h => h.asset_class === fundAssetClass)
    .reduce((s, h) => s + h.current_balance, 0)
  const classAfterValue = classCurrentValue - totalSold
  const afterPct = newTotal > 0 ? r2((classAfterValue / newTotal) * 100) : 0

  // The change, in percentage points
  const beforePct = r2((classCurrentValue / portfolio.total_investable_balance) * 100)
  const impactDelta = r2(afterPct - beforePct)

  const rationale = buildRationale(holding, lotSales, method, impactDelta)

  return {
    fund_id: holding.fund_id,
    fund_name: holding.fund_name,
    sell_amount: sellAmount,
    accounting_method: method,
    lots_sold: lotDetails,
    est_st_gain_loss: estSTGain,
    est_lt_gain_loss: estLTGain,
    est_tax_gross: estTaxGross,
    impact_pct: impactDelta,
    impact_asset_class: fundAssetClass,
    rationale,
  }
}

// ---------------------------------------------------------------------------
// The reason for each fund, in a sentence
// ---------------------------------------------------------------------------

function buildRationale(
  holding: FundHolding,
  lotSales: LotSale[],
  method: AccountingMethod,
  impactDelta: number
): string {
  const hasLoss = lotSales.some(ls => ls.gain < 0)
  const totalGain = r2(lotSales.reduce((s, ls) => s + ls.gain, 0))
  const assetClass = assetClassWords(holding.asset_class)
  const lotDesc = lotSales.length === 1
    ? `lot acquired ${lotSales[0].lot.acquisition_date.substring(0, 7).replace('-', ' ')}`
    : `${lotSales.length} lots`

  if (hasLoss && totalGain < 0) {
    // A loss: say what it does for the tax, without the word "harvesting"
    const lossAmt = Math.abs(totalGain).toFixed(2)
    const holdingPeriod = lotSales[0].lot.holding_period === 'LT' ? 'long-term' : 'short-term'
    return `Selling this ${holdingPeriod} ${assetClass} position at a loss of $${lossAmt} offsets realized gains elsewhere and reduces your estimated net tax.`
  }

  const directionText = impactDelta < 0 ? 'reduces' : 'increases'
  const overweightText = impactDelta < 0 ? 'overweight' : 'underweight'

  if (method === 'specific_lot_identification') {
    // Lots chosen by hand: name the lot and its gain
    return `Selling the selected ${lotDesc} realizes a gain of $${Math.abs(totalGain).toFixed(2)} and moves ${assetClass} allocation closer to target.`
  }

  // A gain: the direction of the allocation and the gain
  return `Selling this ${assetClass} position ${directionText} its ${overweightText} allocation and realizes a gain of $${Math.abs(totalGain).toFixed(2)}.`
}

// ---------------------------------------------------------------------------
// Lots worth waiting for
// ---------------------------------------------------------------------------

function detectWaitAndSave(
  fundResults: FundSaleResult[],
  account: Account,
  rates: { st_rate: number; lt_rate: number }
): WaitAndSaveNotice[] {
  const notices: WaitAndSaveNotice[] = []

  for (const fr of fundResults) {
    const holding = account.holdings.find(h => h.fund_id === fr.fund_id)
    if (!holding) continue

    for (const lotDetail of fr.lots_sold) {
      const lot = holding.lots.find(l => l.lot_id === lotDetail.lot_id)
      if (!lot) continue
      if (lot.days_to_lt_conversion === null) continue
      if (lot.days_to_lt_conversion > 30) continue  // a notice only within a month of becoming long-term

      // What waiting saves: the gain taxed at the long-term rate instead of the short-term one
      // (rounded once, at the end, so a whole lot's saving is the one the data file gives)
      const savings = r2((rates.st_rate - rates.lt_rate) * (lot.current_nav - lot.cost_basis_per_share) * lotDetail.shares_to_sell)

      notices.push({
        lot_id: lot.lot_id,
        fund_id: fr.fund_id,
        days_until_lt: lot.days_to_lt_conversion,
        lt_conversion_date: lot.lt_conversion_date ?? '',
        tax_savings_by_waiting: Math.max(0, savings),
      })
    }
  }

  return notices
}

// ---------------------------------------------------------------------------
// Automated fund selection
//
// One combined score per lot can't give the right mix of funds: a loss lot in a
// class that is near its target always outscores a gain lot in an overweight
// class, whatever the weight given to tax. So the funds are chosen in phases:
//
//   Phase 1 (allocation): sell from overweight asset classes, the most
//     overweight first. Budget = targetAmount × allocFraction.
//   Phase 2 (losses): sell from funds with an unrealized loss, the largest loss
//     first. Budget = the rest of the target.
//   Phase 3 (gap): if the target isn't met, fill it from the remaining funds.
//   Phase 4 (top up): if it still isn't, take more from the funds already chosen.
//
// Within each fund, lots are chosen by MinTax. The budgets:
//   tax-first:     allocFraction = 0.60 (60% overweight classes, 40% losses)
//   balance-first: allocFraction = 0.70 (70% overweight classes, 30% losses)
//
// A $25,000 tax-first sale from the taxable account:
//   Phase 1: $15,000 from SGF01 (US equity, the most overweight class)
//   Phase 2: $10,000 from SBF02 (the largest unrealized loss in the account)
// ---------------------------------------------------------------------------

function selectFundsAutomated(
  account: Account,
  targetAmount: number,
  optimizationPriority: 'tax-first' | 'balance-first',
  rates: { st_rate: number; lt_rate: number },
  portfolio: Portfolio
): Map<string, LotSale[]> {

  // Each asset class's distance from its target (positive = overweight = sell first)
  const ta = portfolio.target_allocation
  const drift: Record<string, number> = {
    domestic_equity:      portfolio.current_allocation.domestic_equity_pct      - (ta?.domestic_equity_pct      ?? 0),
    international_equity: portfolio.current_allocation.international_equity_pct - (ta?.international_equity_pct ?? 0),
    domestic_bonds:       portfolio.current_allocation.domestic_bonds_pct       - (ta?.domestic_bonds_pct       ?? 0),
    short_term_reserves:  portfolio.current_allocation.short_term_reserves_pct  - (ta?.short_term_reserves_pct  ?? 0),
  }

  // The budget split between allocation and losses
  const allocFraction = optimizationPriority === 'tax-first' ? 0.60 : 0.70
  let allocBudget = r2(targetAmount * allocFraction)
  let lossBudget  = r2(targetAmount - allocBudget)

  const fundSales = new Map<string, LotSale[]>()

  // ── PHASE 1: sell from overweight asset classes, the most overweight first ──
  const overweightHoldings = account.holdings
    .filter(h => (drift[h.asset_class] ?? 0) > 0)
    .sort((a, b) => (drift[b.asset_class] ?? 0) - (drift[a.asset_class] ?? 0))

  for (const holding of overweightHoldings) {
    if (allocBudget <= 0.005) break
    const toFill = Math.min(allocBudget, holding.current_balance)
    const lotSales = selectLots(holding, toFill, 'MinTax', account.account_type, rates)
    if (lotSales.length === 0) continue
    const proceeds = r2(lotSales.reduce((s, ls) => s + ls.proceeds, 0))
    fundSales.set(holding.fund_id, lotSales)
    allocBudget = r2(allocBudget - proceeds)
  }

  // ── PHASE 2: sell from funds with an unrealized loss, the largest first ─────
  // Their losses offset realized gains. Funds already chosen in phase 1 are skipped.
  const lossHoldings = account.holdings
    .filter(h => h.total_unrealized_gain_loss < 0 && !fundSales.has(h.fund_id))
    .sort((a, b) => a.total_unrealized_gain_loss - b.total_unrealized_gain_loss)

  for (const holding of lossHoldings) {
    if (lossBudget <= 0.005) break
    const toFill = Math.min(lossBudget, holding.current_balance)
    const lotSales = selectLots(holding, toFill, 'MinTax', account.account_type, rates)
    if (lotSales.length === 0) continue
    const proceeds = r2(lotSales.reduce((s, ls) => s + ls.proceeds, 0))
    fundSales.set(holding.fund_id, lotSales)
    lossBudget = r2(lossBudget - proceeds)
  }

  // ── PHASE 3: if the target isn't met, fill it from the remaining funds ──────
  // Losses first, then the smallest gains.
  const totalSoFar = r2([...fundSales.values()].flat().reduce((s, ls) => s + ls.proceeds, 0))
  let remaining = r2(targetAmount - totalSoFar)

  if (remaining > 0.005) {
    const remainingHoldings = account.holdings
      .filter(h => !fundSales.has(h.fund_id))
      .sort((a, b) => a.total_unrealized_gain_loss - b.total_unrealized_gain_loss)

    for (const holding of remainingHoldings) {
      if (remaining <= 0.005) break
      const lotSales = selectLots(holding, Math.min(remaining, holding.current_balance), 'MinTax', account.account_type, rates)
      if (lotSales.length === 0) continue
      const proceeds = r2(lotSales.reduce((s, ls) => s + ls.proceeds, 0))
      fundSales.set(holding.fund_id, lotSales)
      remaining = r2(remaining - proceeds)
    }
  }

  // ── PHASE 4: top up ─────────────────────────────────────────────────────────
  // If every fund in the account is already chosen and the target still isn't
  // met, take more from them. Phases 1 and 2 stop at their own budgets, which is
  // fine when other funds can fill the rest in phase 3; an account with one fund
  // would otherwise sell only its 60% or 70% while the screen shows the whole
  // amount. The lots are chosen again for the fund's new total, not added to:
  // selectLots depends only on the holding and the amount.
  if (remaining > 0.005) {
    const toppableHoldings = [...fundSales.keys()]
      .map(fundId => account.holdings.find(h => h.fund_id === fundId))
      .filter((h): h is FundHolding => h !== undefined)
      .sort((a, b) => a.total_unrealized_gain_loss - b.total_unrealized_gain_loss)

    for (const holding of toppableHoldings) {
      if (remaining <= 0.005) break
      const existingLots = fundSales.get(holding.fund_id)!
      const alreadySold = r2(existingLots.reduce((s, ls) => s + ls.proceeds, 0))
      const capacity = r2(holding.current_balance - alreadySold)
      if (capacity <= 0.005) continue
      const newTarget = r2(alreadySold + Math.min(remaining, capacity))
      const lotSales = selectLots(holding, newTarget, 'MinTax', account.account_type, rates)
      if (lotSales.length === 0) continue
      const newProceeds = r2(lotSales.reduce((s, ls) => s + ls.proceeds, 0))
      fundSales.set(holding.fund_id, lotSales)
      remaining = r2(remaining - (newProceeds - alreadySold))
    }
  }

  return fundSales
}

// ---------------------------------------------------------------------------
// The sale's tax: one calculation, used by runOptimization() in automated mode
// and by scenario-builder.ts for a scenario saved from manual mode, so the two
// can't disagree.
// ---------------------------------------------------------------------------

/**
 * Every step of the sale's tax, for the "Breakdown" panel: the steps the engine took, not a second calculation of them.
 * `taxableAtST` and `taxableAtLT` are NOT `netSTGain` and `netLTGain` when one is a loss that the other's gain absorbs:
 * the net taxable amount goes to the short-term rate first (up to the short-term gain), then what remains to the
 * long-term rate. Showing `netSTGain * st_rate` and `netLTGain * lt_rate` as the two tax lines would not add up to
 * `total` in that case; a test covers it.
 */
export interface NetTaxBreakdown {
  /** Net gain or loss in each term, summed across the funds: a gain, not a tax. The same for every account type. */
  netSTGain: number
  netLTGain: number
  /** The amounts taxed at each rate (taxable account only), always >= 0. Equal to netSTGain and netLTGain when neither
   *  is negative. */
  taxableAtST: number
  taxableAtLT: number
  /** The tax on each (taxable account only); 0 in an IRA, which doesn't tax short- and long-term gains. */
  stTax: number
  ltTax: number
  /** Sum of the funds' sell_amount: what a traditional IRA's income tax is worked out on. */
  totalWithdrawal: number
  /** Traditional IRA only: totalWithdrawal * st_rate. 0 for every other account type. */
  ordinaryIncomeTax: number
  /** The sale's tax: what computeNetTax() returns. */
  total: number
}

export function computeNetTaxBreakdown(
  fundResults: Pick<FundSaleResult, 'est_st_gain_loss' | 'est_lt_gain_loss' | 'sell_amount'>[],
  accountType: AccountType | undefined,
  taxRates: Pick<TaxAssumptionSet, 'st_rate' | 'lt_rate'>
): NetTaxBreakdown {
  const netSTGain = r2(fundResults.reduce((s, fr) => s + fr.est_st_gain_loss, 0))
  const netLTGain = r2(fundResults.reduce((s, fr) => s + fr.est_lt_gain_loss, 0))
  const netGain = r2(netSTGain + netLTGain)
  // All gains net against all losses; a net loss is taxed $0
  const netTaxable = Math.max(0, netGain)
  // What's left is taxed at the short-term rate first, up to the short-term gain
  const taxableAtST = Math.min(netTaxable, Math.max(0, netSTGain))
  const taxableAtLT = Math.max(0, netTaxable - taxableAtST)
  const totalWithdrawal = r2(fundResults.reduce((s, fr) => s + fr.sell_amount, 0))

  let stTax = 0
  let ltTax = 0
  let ordinaryIncomeTax = 0
  let total = 0

  // Three account types, three calculations
  if (accountType === 'taxable_brokerage') {
    // Capital gains, netted across the funds. `total` is rounded once, from the
    // two unrounded products. stTax is rounded on its own, and ltTax is the
    // remainder (total - stTax), so stTax + ltTax === total exactly, always.
    const rawStTax = taxableAtST * taxRates.st_rate
    const rawLtTax = taxableAtLT * taxRates.lt_rate
    total = r2(rawStTax + rawLtTax)
    stTax = r2(rawStTax)
    ltTax = r2(total - stTax)
  } else if (accountType === 'traditional_IRA') {
    // Ordinary income on the FULL amount withdrawn, whatever the lots' gains or
    // losses. st_rate is the right rate: short-term gains are taxed at the
    // ordinary income rate by law, so st_rate is this investor's income rate.
    ordinaryIncomeTax = r2(totalWithdrawal * taxRates.st_rate)
    total = ordinaryIncomeTax
  } else {
    // Roth IRA (qualified withdrawals are tax-free), or an account that wasn't
    // found (accountType undefined)
    total = 0
  }

  return { netSTGain, netLTGain, taxableAtST, taxableAtLT, stTax, ltTax, totalWithdrawal, ordinaryIncomeTax, total }
}

/** The sale's tax alone: computeNetTaxBreakdown()'s total. */
export function computeNetTax(
  fundResults: Pick<FundSaleResult, 'est_st_gain_loss' | 'est_lt_gain_loss' | 'sell_amount'>[],
  accountType: AccountType | undefined,
  taxRates: Pick<TaxAssumptionSet, 'st_rate' | 'lt_rate'>
): number {
  return computeNetTaxBreakdown(fundResults, accountType, taxRates).total
}

// ---------------------------------------------------------------------------
// Main export
// ---------------------------------------------------------------------------

export function runOptimization(params: OptimizationParams): OptimizationResult {
  const {
    portfolio, targetSaleAmount, activeAccountId, mode,
    optimizationPriority, activeTaxRates, manualSelections,
  } = params

  // The active account: the caller chooses it (taxable, then traditional IRA, then Roth IRA); the engine sells from it only
  const account = portfolio.accounts.find(a => a.account_id === activeAccountId)
  if (!account) throw new Error(`Account ${activeAccountId} not found in portfolio`)

  const taxSet: TaxAssumptionSet = {
    st_rate: activeTaxRates.st_rate,
    lt_rate: activeTaxRates.lt_rate,
    income_bracket_label: `${(activeTaxRates.st_rate * 100).toFixed(0)}% ST / ${(activeTaxRates.lt_rate * 100).toFixed(0)}% LT`,
    source: 'default',
    selection_timestamp: new Date().toISOString(),
  }

  const fundResults: FundSaleResult[] = []

  if (mode === 'automated') {
    const fundSales = selectFundsAutomated(
      account, targetSaleAmount, optimizationPriority, activeTaxRates, portfolio
    )

    for (const [fundId, lotSales] of fundSales) {
      const holding = account.holdings.find(h => h.fund_id === fundId)
      if (!holding || lotSales.length === 0) continue
      // Automated mode sells by MinTax
      const method: AccountingMethod = 'MinTax'
      const fr = buildFundResult(holding, account, lotSales, method, portfolio)
      // The active rates (buildFundResult uses the default 24%/15%)
      const estSTGain = Math.max(0, fr.est_st_gain_loss)
      const estLTGain = Math.max(0, fr.est_lt_gain_loss)
      if (account.account_type === 'taxable_brokerage') {
        fr.est_tax_gross = r2(estSTGain * activeTaxRates.st_rate + estLTGain * activeTaxRates.lt_rate)
      }
      // Either IRA: left 'not_applicable', as buildFundResult() set it, on
      // purpose. Its income tax is worked out below, on the whole withdrawal.
      fundResults.push(fr)
    }

    // The sale's tax, and the amount sold for the effective rate below
    const totalSaleAmount = r2(fundResults.reduce((s, fr) => s + fr.sell_amount, 0))
    const estNetTax = computeNetTax(fundResults, account.account_type, activeTaxRates)
    const effectiveRate = totalSaleAmount > 0 ? r2((estNetTax / totalSaleAmount) * 100) / 100 : 0

    const allocationImpact = computeAllocationImpact(portfolio, fundResults)
    const waitAndSave = detectWaitAndSave(fundResults, account, activeTaxRates)

    const allFundRationale = fundResults.length === 1
      ? fundResults[0].rationale
      : `This recommendation minimizes your estimated tax impact (${estNetTax.toFixed(2)} net) while moving your portfolio toward its target allocation.`

    const rec: Recommendation = {
      recommendation_id: `rec-${Date.now()}`,
      mode: 'automated',
      optimization_priority: optimizationPriority,
      fund_results: fundResults,
      est_net_tax: estNetTax,
      // No penalty is calculated: it doesn't apply to the sample investor
      // (age 73), whatever the account (see the field's comment in types.ts).
      est_early_withdrawal_penalty: 'not_applicable',
      effective_rate: effectiveRate,
      allocation_impact: allocationImpact,
      plain_language_rationale: allFundRationale,
      wait_and_save_notices: waitAndSave,
      tax_assumption_set: taxSet,
      timestamp: new Date().toISOString(),
    }
    return rec

  } else {
    // Manual mode
    const emptyAllocation: AllocationImpact = {
      domestic_equity_before:      portfolio.current_allocation.domestic_equity_pct,
      international_equity_before: portfolio.current_allocation.international_equity_pct,
      domestic_bonds_before:       portfolio.current_allocation.domestic_bonds_pct,
      short_term_reserves_before:  portfolio.current_allocation.short_term_reserves_pct,
      domestic_equity_after:       portfolio.current_allocation.domestic_equity_pct,
      international_equity_after:  portfolio.current_allocation.international_equity_pct,
      domestic_bonds_after:        portfolio.current_allocation.domestic_bonds_pct,
      short_term_reserves_after:   portfolio.current_allocation.short_term_reserves_pct,
    }
    if (!manualSelections || manualSelections.fund_selections.length === 0) {
      return {
        mode: 'manual',
        active_fund_ids: [],
        fund_selections: [],
        fund_results: [],
        allocation_impact: emptyAllocation,
        applied_amounts: {},
        total_sell_amount: 0,
      }
    }

    for (const sel of manualSelections.fund_selections) {
      const holding = account.holdings.find(h => h.fund_id === sel.fund_id)
      if (!holding) continue

      // How much to sell: the fund's own amount first, then the chosen lots,
      // then an equal share of the target
      let sellAmount = sel.sell_amount ?? (targetSaleAmount / manualSelections.fund_selections.length)
      if (sel.lot_overrides && sel.lot_overrides.length > 0) {
        sellAmount = r2(sel.lot_overrides.reduce((s, o) => {
          const lot = holding.lots.find(l => l.lot_id === o.lot_id)
          return s + (lot ? o.shares * lot.current_nav : 0)
        }, 0))
      }

      const lotSales = selectLots(
        holding, sellAmount, sel.accounting_method, account.account_type,
        activeTaxRates, sel.lot_overrides
      )

      if (lotSales.length === 0) continue
      const fr = buildFundResult(holding, account, lotSales, sel.accounting_method, portfolio)
      const estSTGain = Math.max(0, fr.est_st_gain_loss)
      const estLTGain = Math.max(0, fr.est_lt_gain_loss)
      if (account.account_type === 'taxable_brokerage') {
        fr.est_tax_gross = r2(estSTGain * activeTaxRates.st_rate + estLTGain * activeTaxRates.lt_rate)
      }
      // Either IRA: left 'not_applicable', as in automated mode above. Manual
      // mode gives no tax for the whole sale; computeNetTax() does.
      fundResults.push(fr)
    }

    const totalSTGain = r2(fundResults.reduce((s, fr) => s + fr.est_st_gain_loss, 0))
    const totalLTGain = r2(fundResults.reduce((s, fr) => s + fr.est_lt_gain_loss, 0))
    const netGain = r2(totalSTGain + totalLTGain)
    const totalSaleAmount = r2(fundResults.reduce((s, fr) => s + fr.sell_amount, 0))
    void netGain // callers that need the net tax take it from fund_results

    const config: ManualConfiguration = {
      mode: 'manual',
      active_fund_ids: fundResults.map(fr => fr.fund_id),
      fund_selections: fundResults.map(fr => ({
        fund_id: fr.fund_id,
        sell_amount: fr.sell_amount,
        accounting_method: fr.accounting_method,
        lots_selected: fr.lots_sold,
      })),
      fund_results: fundResults,
      allocation_impact: computeAllocationImpact(portfolio, fundResults),
      applied_amounts: Object.fromEntries(fundResults.map(fr => [fr.fund_id, fr.sell_amount])),
      total_sell_amount: totalSaleAmount,
    }
    return config
  }
}

/**
 * The sale's tax from either result.
 * Null for a ManualConfiguration, which has no tax for the whole sale.
 */
export function getNetTaxFromResult(result: OptimizationResult): number | null {
  if (result.mode === 'automated') return (result as Recommendation).est_net_tax
  return null
}
