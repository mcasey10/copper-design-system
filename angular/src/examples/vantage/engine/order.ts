/**
 * The order: a sale's figures as Review order shows them, what it saved against selling the oldest lots first, the record
 * the transaction history keeps, and the portfolio it leaves for the next sale.
 */

import type {
  Account, AccountType, AllocationImpact, FundSaleResult, ManualConfiguration, Portfolio, Recommendation, SavedScenario,
  TaxAssumptionSet, TransactionRecord,
} from './types'
import { computeNetTax } from './index'

type Rates = Pick<TaxAssumptionSet, 'st_rate' | 'lt_rate'>

function r2(n: number): number { return Math.round(n * 100) / 100 }

// ---------------------------------------------------------------------------
// The sale an order is made from: the recommendation, a sale built by hand, or
// a saved scenario
// ---------------------------------------------------------------------------

export type SaleLine = Pick<FundSaleResult, 'fund_id' | 'fund_name' | 'sell_amount' | 'accounting_method' | 'lots_sold' | 'est_st_gain_loss' | 'est_lt_gain_loss' | 'est_tax_gross'>

export interface Sale {
  account_id: string
  lines: SaleLine[]
  allocation_impact: AllocationImpact
  optimization_priority: 'tax-first' | 'balance-first'
}

export function saleFrom(result: Recommendation | ManualConfiguration, account_id: string): Sale {
  return {
    account_id,
    lines: result.fund_results,
    allocation_impact: result.allocation_impact,
    optimization_priority: result.mode === 'automated' ? result.optimization_priority : 'tax-first',
  }
}

export function saleFromScenario(scenario: SavedScenario, portfolio: Portfolio): Sale {
  return {
    account_id: scenario.account_id ?? portfolio.accounts.find(a => a.account_type === 'taxable_brokerage')!.account_id,
    lines: scenario.fund_selections.map(fs => ({
      fund_id: fs.fund_id,
      fund_name: fs.fund_name ?? fs.fund_id,
      sell_amount: fs.sell_amount,
      accounting_method: fs.accounting_method,
      lots_sold: fs.lots_selected,
      est_st_gain_loss: fs.st_gain_loss ?? 0,
      est_lt_gain_loss: fs.lt_gain_loss ?? 0,
      est_tax_gross: fs.est_tax_gross ?? 0,
    })),
    allocation_impact: scenario.allocation_impact,
    optimization_priority: scenario.optimization_priority ?? 'tax-first',
  }
}

// ---------------------------------------------------------------------------
// The order's figures
// ---------------------------------------------------------------------------

export interface OrderFigures {
  account: Account
  lines: SaleLine[]
  total_sale_amount: number
  /** The amount as a percentage of the whole portfolio: 2.87 is 2.87%. */
  share_of_portfolio: number
  /** Gains of each term, the funds with a gain only. */
  st_capital_gains: number
  lt_capital_gains: number
  /** The funds' losses, of either term: zero or negative. */
  losses_harvested: number
  /** All of them together. In an IRA, where they aren't taxed, the one gain or loss the screens show. */
  net_taxable_gain: number
  est_net_tax: number
  /** The tax as a percentage of the amount sold: 0.26 is 0.26%. */
  effective_rate: number
  /** The amount sold, less the tax. */
  est_net_proceeds: number
}

export function orderFigures(sale: Sale, portfolio: Portfolio, rates: Rates): OrderFigures {
  const account = portfolio.accounts.find(a => a.account_id === sale.account_id)
  if (!account) throw new Error(`Account ${sale.account_id} not found in portfolio`)
  const total_sale_amount = r2(sale.lines.reduce((s, f) => s + f.sell_amount, 0))
  const st_capital_gains = r2(sale.lines.reduce((s, f) => s + Math.max(0, f.est_st_gain_loss), 0))
  const lt_capital_gains = r2(sale.lines.reduce((s, f) => s + Math.max(0, f.est_lt_gain_loss), 0))
  const losses_harvested = r2(sale.lines.reduce((s, f) => s + Math.min(0, f.est_st_gain_loss) + Math.min(0, f.est_lt_gain_loss), 0))
  const est_net_tax = computeNetTax(sale.lines, account.account_type, rates)
  return {
    account,
    lines: sale.lines,
    total_sale_amount,
    share_of_portfolio: r2((total_sale_amount / portfolio.total_investable_balance) * 100),
    st_capital_gains,
    lt_capital_gains,
    losses_harvested,
    net_taxable_gain: r2(st_capital_gains + lt_capital_gains + losses_harvested),
    est_net_tax,
    effective_rate: total_sale_amount > 0 ? r2((est_net_tax / total_sale_amount) * 100) : 0,
    est_net_proceeds: r2(total_sale_amount - est_net_tax),
  }
}

// ---------------------------------------------------------------------------
// What the sale saved
// ---------------------------------------------------------------------------

/** Each fund's gains if the same amounts were sold oldest lots first. */
export function oldestFirstGains(order: Pick<OrderFigures, 'account' | 'lines'>): Array<{ est_st_gain_loss: number; est_lt_gain_loss: number; sell_amount: number }> {
  return order.lines.flatMap(f => {
    const holding = order.account.holdings.find(h => h.fund_id === f.fund_id)
    if (!holding) return []
    const lots = [...holding.lots].sort((a, b) => a.acquisition_date.localeCompare(b.acquisition_date))
    let remaining = f.sell_amount
    let st = 0
    let lt = 0
    for (const lot of lots) {
      if (remaining <= 0) break
      const lotValue = lot.shares * lot.current_nav
      const part = Math.min(remaining, lotValue) / lotValue
      const proceeds = part * lotValue
      const gain = proceeds - part * lot.total_cost_basis
      if (lot.holding_period === 'ST') st += gain
      else lt += gain
      remaining -= proceeds
    }
    return [{ est_st_gain_loss: st, est_lt_gain_loss: lt, sell_amount: f.sell_amount }]
  })
}

/**
 * The tax this sale saves against selling the same amounts of the same funds oldest lots first, both netted the same way.
 * Undefined when there is nothing to say: no saving, or an IRA, where the lots chosen don't change the tax.
 */
export function savingAgainstOldestFirst(order: OrderFigures, rates: Rates): number | undefined {
  if (order.account.account_type !== 'taxable_brokerage') return undefined
  const saving = r2(computeNetTax(oldestFirstGains(order), order.account.account_type, rates) - order.est_net_tax)
  return saving > 0 ? saving : undefined
}

// ---------------------------------------------------------------------------
// The portfolio after the sale
// ---------------------------------------------------------------------------

/**
 * The portfolio the next sale starts from: the lots sold taken out, the balances, the mix and the year's realized gains
 * brought up to date. A new object; the one given isn't changed.
 */
export function portfolioAfter(portfolio: Portfolio, order: OrderFigures): Portfolio {
  const p = structuredClone(portfolio)
  const acct = p.accounts.find(a => a.account_id === order.account.account_id)
  if (!acct) return p

  for (const sold of order.lines) {
    const holding = acct.holdings.find(h => h.fund_id === sold.fund_id)
    if (!holding || holding.current_balance === 0) continue

    // Average cost sells from the whole holding, not from lots of its own: every lot gives its part
    if (sold.accounting_method !== 'average_cost' && sold.lots_sold.length > 0) {
      for (const ls of sold.lots_sold) {
        const lot = holding.lots.find(l => l.lot_id === ls.lot_id)
        if (!lot) continue
        lot.shares = r2(lot.shares - ls.shares_to_sell)
        lot.total_cost_basis = r2(lot.total_cost_basis - ls.cost_basis)
        lot.current_value = r2(lot.current_value - ls.proceeds)
        lot.unrealized_gain_loss = r2(lot.current_value - lot.total_cost_basis)
      }
      holding.lots = holding.lots.filter(l => l.shares > 0.0001)
    } else {
      const ratio = Math.max(0, 1 - sold.sell_amount / holding.current_balance)
      holding.lots = holding.lots.map(l => ({
        ...l,
        shares: r2(l.shares * ratio),
        total_cost_basis: r2(l.total_cost_basis * ratio),
        current_value: r2(l.current_value * ratio),
        unrealized_gain_loss: r2(l.unrealized_gain_loss * ratio),
      })).filter(l => l.shares > 0.0001)
    }

    holding.total_shares = r2(holding.lots.reduce((s, l) => s + l.shares, 0))
    holding.total_cost_basis = r2(holding.lots.reduce((s, l) => s + l.total_cost_basis, 0))
    holding.current_balance = r2(holding.current_balance - sold.sell_amount)
    holding.unrealized_st_gain_loss = r2(holding.lots.filter(l => l.holding_period === 'ST').reduce((s, l) => s + l.unrealized_gain_loss, 0))
    holding.unrealized_lt_gain_loss = r2(holding.lots.filter(l => l.holding_period === 'LT').reduce((s, l) => s + l.unrealized_gain_loss, 0))
    holding.total_unrealized_gain_loss = r2(holding.unrealized_st_gain_loss + holding.unrealized_lt_gain_loss)
  }

  acct.account_balance = r2(acct.holdings.reduce((s, h) => s + h.current_balance, 0))
  if (acct.account_balance > 0) {
    for (const h of acct.holdings) h.current_allocation_weight_pct = r2(h.current_balance / acct.account_balance * 100)
  }

  p.total_investable_balance = r2(p.total_investable_balance - order.total_sale_amount)
  const holdings = p.accounts.flatMap(a => a.holdings)
  const total = p.total_investable_balance
  if (total > 0) {
    const share = (assetClass: string) => r2(holdings.filter(h => h.asset_class === assetClass).reduce((s, h) => s + h.current_balance, 0) / total * 100)
    p.current_allocation = {
      domestic_equity_pct: share('domestic_equity'),
      international_equity_pct: share('international_equity'),
      domestic_bonds_pct: share('domestic_bonds'),
      short_term_reserves_pct: share('short_term_reserves'),
    }
  }

  if (p.ytd_gains_record) p.ytd_gains_record = { ...p.ytd_gains_record, ...yearsGainsAfter(portfolio, order) }
  return p
}

/** The year's realized gains with this sale added. Only the taxable account's count: an IRA's sale leaves them as they are. */
function yearsGainsAfter(portfolio: Portfolio, order: OrderFigures): { st_gains_realized_ytd: number; lt_gains_realized_ytd: number } {
  const st = portfolio.ytd_gains_record?.st_gains_realized_ytd ?? 0
  const lt = portfolio.ytd_gains_record?.lt_gains_realized_ytd ?? 0
  if (order.account.account_type !== 'taxable_brokerage') return { st_gains_realized_ytd: st, lt_gains_realized_ytd: lt }
  return { st_gains_realized_ytd: r2(st + order.st_capital_gains), lt_gains_realized_ytd: r2(lt + order.lt_capital_gains + order.losses_harvested) }
}

// ---------------------------------------------------------------------------
// The record in the transaction history
// ---------------------------------------------------------------------------

/** The next order's number: ORD- and six digits, the first ORD-000123, one more for each order placed. */
export function nextOrderNumber(history: TransactionRecord[]): string {
  return `ORD-${String(123 + history.length).padStart(6, '0')}`
}

/** The estimated tax on every transaction listed: the history's "Est. total tax YTD". */
export function taxOnRecord(history: TransactionRecord[]): number {
  return r2(history.reduce((s, t) => s + t.est_tax_at_active_rate, 0))
}

/**
 * The order as the history keeps it. `portfolio` is the one before the sale; `placedOn` is the day, YYYY-MM-DD (the
 * sample's own date, about.as_of_date in the data file). The rates are kept with it, so its Breakdown never changes.
 */
export function orderRecord(
  order: OrderFigures, sale: Sale, portfolio: Portfolio, rates: Rates, history: TransactionRecord[], placedOn: string
): TransactionRecord {
  const ai = sale.allocation_impact
  const year = yearsGainsAfter(portfolio, order)
  return {
    transaction_id: nextOrderNumber(history),
    committed_timestamp: placedOn,
    account_id: order.account.account_id,
    account_type: order.account.account_type as AccountType,
    target_sale_amount: order.total_sale_amount,
    actual_sale_proceeds: order.est_net_proceeds,
    funds_sold: order.lines.map(f => ({
      fund_id: f.fund_id,
      sell_amount: f.sell_amount,
      accounting_method: f.accounting_method,
      lots_sold: f.lots_sold,
      st_gain_loss: f.est_st_gain_loss,
      lt_gain_loss: f.est_lt_gain_loss,
    })),
    realized_st_gains: order.st_capital_gains,
    realized_lt_gains: order.lt_capital_gains,
    losses_harvested: order.losses_harvested,
    net_taxable_gain: order.net_taxable_gain,
    est_tax_at_active_rate: order.est_net_tax,
    effective_rate: order.effective_rate,
    st_rate: rates.st_rate,
    lt_rate: rates.lt_rate,
    cumulative_ytd_st_gains: year.st_gains_realized_ytd,
    cumulative_ytd_lt_gains: year.lt_gains_realized_ytd,
    optimization_mode: sale.optimization_priority,
    accounting_method: order.lines[0]?.accounting_method ?? 'MinTax',
    resulting_portfolio_state_version: history.length + 1,
    stocks_before_pct: r2(ai.domestic_equity_before + ai.international_equity_before),
    bonds_before_pct: r2(ai.domestic_bonds_before),
    reserves_before_pct: r2(ai.short_term_reserves_before),
    stocks_after_pct: r2(ai.domestic_equity_after + ai.international_equity_after),
    bonds_after_pct: r2(ai.domestic_bonds_after),
    reserves_after_pct: r2(ai.short_term_reserves_after),
    tax_savings_vs_fifo: savingAgainstOldestFirst(order, rates),
  }
}
