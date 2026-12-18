/**
 * Reads the portfolio file (data/vantage-2026-04.json) into the Portfolio the engine takes: buildPortfolio(file), where
 * `file` is the parsed JSON. Plain data in, plain data out.
 */

import type {
  Account, AccountingMethod, FundHolding, HarvestableLossDetail, Portfolio, RMDRecord, TargetAllocation,
  WaitAndSaveDetail, YTDGainsRecord,
} from './types'

/** The portfolio file, as JSON gives it: its closed sets of words ('LT', 'taxable_brokerage') are plain strings. */
export interface PortfolioFile {
  portfolio: Pick<Portfolio, 'portfolio_id' | 'user_id' | 'total_investable_balance' | 'current_allocation'>
  target_allocation: (Omit<TargetAllocation, 'source'> & { source: string }) | null
  accounts: Array<{
    account_id: string
    portfolio_id: string
    account_type: string
    account_balance: number
    rmd_applicable: boolean
    settlement_account_id: string
    masked_number?: string
    holdings: Array<Omit<FundHolding, 'asset_class' | 'available_accounting_methods' | 'lots'> & {
      asset_class: string
      available_accounting_methods: string[]
      lots: Array<{
        lot_id: string
        acquisition_date: string
        shares: number
        cost_basis_per_share: number
        total_cost_basis: number
        current_nav: number
        current_value: number
        unrealized_gain_loss: number
        holding_period: string
        days_to_lt_conversion?: number | null
        lt_conversion_date?: string | null
        wait_and_save_flag?: boolean
        wait_and_save_detail?: WaitAndSaveDetail
        harvestable_loss_flag?: boolean
        harvestable_loss_detail?: Omit<HarvestableLossDetail, 'holding_period'> & { holding_period: string }
        note?: string
      }>
    }>
  }>
  rmd_records: RMDRecord[]
  ytd_gains_record: (Omit<YTDGainsRecord, 'data_completeness_flag'> & { data_completeness_flag: string }) | null
}

export function buildPortfolio(raw: PortfolioFile): Portfolio {
  // Each required minimum distribution goes on its own account
  const rmdByAccount: Record<string, RMDRecord> = {}
  for (const rmd of raw.rmd_records) {
    rmdByAccount[rmd.account_id] = rmd as RMDRecord
  }

  const accounts: Account[] = raw.accounts.map(acct => ({
    account_id: acct.account_id,
    portfolio_id: acct.portfolio_id,
    account_type: acct.account_type as Account['account_type'],
    account_balance: acct.account_balance,
    rmd_applicable: acct.rmd_applicable,
    settlement_account_id: acct.settlement_account_id,
    masked_number: acct.masked_number ?? '',
    holdings: acct.holdings.map(h => ({
      fund_id: h.fund_id,
      fund_name: h.fund_name,
      asset_class: h.asset_class as FundHolding['asset_class'],
      total_shares: h.total_shares,
      current_balance: h.current_balance,
      current_allocation_weight_pct: h.current_allocation_weight_pct,
      available_accounting_methods: h.available_accounting_methods as AccountingMethod[],
      unrealized_st_gain_loss: h.unrealized_st_gain_loss,
      unrealized_lt_gain_loss: h.unrealized_lt_gain_loss,
      total_unrealized_gain_loss: h.total_unrealized_gain_loss,
      total_cost_basis: h.total_cost_basis,
      lots: h.lots.map(l => ({
        lot_id: l.lot_id,
        acquisition_date: l.acquisition_date,
        shares: l.shares,
        cost_basis_per_share: l.cost_basis_per_share,
        total_cost_basis: l.total_cost_basis,
        current_nav: l.current_nav,
        current_value: l.current_value,
        unrealized_gain_loss: l.unrealized_gain_loss,
        holding_period: l.holding_period as 'LT' | 'ST',
        days_to_lt_conversion: l.days_to_lt_conversion ?? null,
        lt_conversion_date: l.lt_conversion_date ?? null,
        wait_and_save_flag: l.wait_and_save_flag,
        wait_and_save_detail: l.wait_and_save_detail,
        harvestable_loss_flag: l.harvestable_loss_flag,
        harvestable_loss_detail: l.harvestable_loss_detail as HarvestableLossDetail | undefined,
        note: l.note,
      })),
    })),
    rmd_record: rmdByAccount[acct.account_id],
  }))

  const ta = raw.target_allocation
  const ytd = raw.ytd_gains_record

  return {
    portfolio_id: raw.portfolio.portfolio_id,
    user_id: raw.portfolio.user_id,
    total_investable_balance: raw.portfolio.total_investable_balance,
    current_allocation: {
      domestic_equity_pct: raw.portfolio.current_allocation.domestic_equity_pct,
      international_equity_pct: raw.portfolio.current_allocation.international_equity_pct,
      domestic_bonds_pct: raw.portfolio.current_allocation.domestic_bonds_pct,
      short_term_reserves_pct: raw.portfolio.current_allocation.short_term_reserves_pct,
    },
    target_allocation: ta ? {
      allocation_id: ta.allocation_id,
      portfolio_id: ta.portfolio_id,
      domestic_equity_pct: ta.domestic_equity_pct,
      international_equity_pct: ta.international_equity_pct,
      domestic_bonds_pct: ta.domestic_bonds_pct,
      short_term_reserves_pct: ta.short_term_reserves_pct,
      fund_level_targets: ta.fund_level_targets as Record<string, number> | null,
      source: ta.source as TargetAllocation['source'],
      as_of_date: ta.as_of_date,
    } : null,
    accounts,
    ytd_gains_record: ytd ? {
      ytd_id: ytd.ytd_id,
      portfolio_id: ytd.portfolio_id,
      tax_year: ytd.tax_year,
      st_gains_realized_ytd: ytd.st_gains_realized_ytd,
      lt_gains_realized_ytd: ytd.lt_gains_realized_ytd,
      as_of_date: ytd.as_of_date,
      data_completeness_flag: ytd.data_completeness_flag as YTDGainsRecord['data_completeness_flag'],
      source: ytd.source,
    } : null,
  }
}
