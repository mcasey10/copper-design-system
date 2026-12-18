/**
 * The engine's types: the portfolio it reads, what it gives back, and the records an application keeps of both.
 *
 * Field names match the portfolio file (data/vantage-2026-04.json) exactly, since portfolio.ts reads it directly.
 */

// ---------------------------------------------------------------------------
// Tax rates
// ---------------------------------------------------------------------------

export interface TaxAssumptionSet {
  st_rate: number              // short-term capital gains rate, default 0.24
  lt_rate: number              // long-term capital gains rate, default 0.15
  income_bracket_label: string // plain-language income range label
  source: 'default' | 'user_selected'
  selection_timestamp: string  // ISO timestamp
}

// ---------------------------------------------------------------------------
// Gains realized so far this year  (ytd_gains_record in the file)
// ---------------------------------------------------------------------------

export interface YTDGainsRecord {
  ytd_id: string
  portfolio_id: string
  tax_year: number
  st_gains_realized_ytd: number
  lt_gains_realized_ytd: number
  as_of_date: string
  data_completeness_flag: 'complete' | 'partial' | 'unavailable'
  source: string
}

// ---------------------------------------------------------------------------
// Target allocation  (target_allocation in the file)
// ---------------------------------------------------------------------------

export interface TargetAllocation {
  allocation_id: string
  portfolio_id: string
  domestic_equity_pct: number
  international_equity_pct: number
  domestic_bonds_pct: number
  short_term_reserves_pct: number
  fund_level_targets: Record<string, number> | null
  source: 'user_set' | 'allocation_tool' | 'default_50_50'
  as_of_date: string
}

// ---------------------------------------------------------------------------
// What waiting for a lot to become long-term saves  (wait_and_save_detail in the file)
// ---------------------------------------------------------------------------

export interface WaitAndSaveDetail {
  days_until_lt: number
  lt_conversion_date: string
  unrealized_gain: number
  tax_if_sold_now_st_rate_24pct: number
  tax_if_sold_after_conversion_lt_rate_15pct: number
  estimated_tax_savings_by_waiting: number
  note: string
}

// ---------------------------------------------------------------------------
// A loss that can offset gains  (harvestable_loss_detail in the file)
// ---------------------------------------------------------------------------

export interface HarvestableLossDetail {
  unrealized_loss: number
  holding_period: 'LT' | 'ST'
  note: string
}

// ---------------------------------------------------------------------------
// Lot  (lots[] in the file)
// ---------------------------------------------------------------------------

export interface Lot {
  lot_id: string
  acquisition_date: string
  shares: number
  cost_basis_per_share: number
  total_cost_basis: number
  current_nav: number
  current_value: number
  unrealized_gain_loss: number
  holding_period: 'LT' | 'ST'
  days_to_lt_conversion: number | null
  lt_conversion_date: string | null
  wait_and_save_flag?: boolean
  wait_and_save_detail?: WaitAndSaveDetail
  harvestable_loss_flag?: boolean
  harvestable_loss_detail?: HarvestableLossDetail
  note?: string
}

// ---------------------------------------------------------------------------
// Fund held in an account  (holdings[] in the file)
// ---------------------------------------------------------------------------

export type AccountingMethod =
  | 'FIFO'
  | 'average_cost'
  | 'specific_lot_identification'
  | 'HIFO'
  | 'MinTax'

// The cost-basis methods as an application's own state can name them. Not the same as AccountingMethod, which is what
// the engine takes: convert before calling it.
export type CostBasisMethod = 'MinTax' | 'HIFO' | 'FIFO' | 'SpecID' | 'AvgCost'

export interface FundHolding {
  fund_id: string
  fund_name: string
  asset_class: 'domestic_equity' | 'international_equity' | 'domestic_bonds' | 'short_term_reserves'
  total_shares: number
  current_balance: number
  current_allocation_weight_pct: number
  available_accounting_methods: AccountingMethod[]
  unrealized_st_gain_loss: number
  unrealized_lt_gain_loss: number
  total_unrealized_gain_loss: number
  total_cost_basis: number
  lots: Lot[]
}

// ---------------------------------------------------------------------------
// Required minimum distribution  (rmd_records[] in the file)
// ---------------------------------------------------------------------------

export interface RMDRecord {
  rmd_id: string
  account_id: string
  tax_year: number
  account_balance_prior_year_end: number
  irs_life_expectancy_factor: number
  rmd_required_for_year: number
  rmd_distributed_ytd: number
  rmd_remaining: number
  as_of_date: string
  source: string
}

// ---------------------------------------------------------------------------
// Account  (accounts[] in the file)
// ---------------------------------------------------------------------------

export type AccountType = 'taxable_brokerage' | 'traditional_IRA' | 'roth_IRA'

export interface Account {
  account_id: string
  portfolio_id: string
  account_type: AccountType
  account_balance: number
  rmd_applicable: boolean
  settlement_account_id: string
  masked_number: string         // display suffix: three dots and the last four digits
  holdings: FundHolding[]
  rmd_record?: RMDRecord       // from rmd_records[], where account_id matches
}

// ---------------------------------------------------------------------------
// Portfolio  (portfolio, target_allocation and accounts in the file)
// ---------------------------------------------------------------------------

export interface Portfolio {
  portfolio_id: string
  user_id: string
  total_investable_balance: number
  current_allocation: {
    domestic_equity_pct: number
    international_equity_pct: number
    domestic_bonds_pct: number
    short_term_reserves_pct: number
  }
  target_allocation: TargetAllocation | null
  accounts: Account[]
  ytd_gains_record: YTDGainsRecord | null
}

// ---------------------------------------------------------------------------
// The investor  (user in the file)
// ---------------------------------------------------------------------------

export interface PriorSession {
  session_id: string
  session_status: 'completed' | 'incomplete'
  session_duration_minutes: number
  scenario_saved: boolean
}

export interface User {
  user_id: string
  display_name: string
  age: number
  birth_year: number
  first_session_completed: boolean
  prior_session: PriorSession | null
}

// ---------------------------------------------------------------------------
// A sale in progress
// ---------------------------------------------------------------------------

export interface SaleSession {
  session_id: string
  target_sale_amount: number | null
  active_account_id: string
  session_state: 'active' | 'incomplete' | 'complete'
  session_start_time: string
  tax_assumption_set: TaxAssumptionSet
}

// ---------------------------------------------------------------------------
// What the engine gives back
// ---------------------------------------------------------------------------

export interface LotSaleDetail {
  lot_id: string
  shares_to_sell: number
  proceeds: number
  cost_basis: number
  realized_gain_loss: number
  holding_period: 'LT' | 'ST'
}

// A tax figure that may not exist at the level shown. 0 means "calculated, none owed"; 'not_applicable' means "this
// isn't calculated here": one fund's tax in an IRA, where income tax belongs to the whole withdrawal. Use
// taxFigureToNumber() or formatTaxFigure() (format.ts) wherever a plain number or a display string is needed.
export type TaxFigureOrNA = number | 'not_applicable'

export interface FundSaleResult {
  fund_id: string
  fund_name: string
  sell_amount: number
  accounting_method: AccountingMethod
  lots_sold: LotSaleDetail[]
  est_st_gain_loss: number
  est_lt_gain_loss: number
  est_tax_gross: TaxFigureOrNA   // this fund's own tax, before netting with the others; 'not_applicable' in an IRA, not $0
  impact_pct: number      // signed change in the asset class's share of the portfolio
  impact_asset_class: string
  rationale: string
}

export interface WaitAndSaveNotice {
  lot_id: string
  fund_id: string
  days_until_lt: number
  lt_conversion_date: string
  tax_savings_by_waiting: number
}

export interface AllocationImpact {
  domestic_equity_before: number
  international_equity_before: number
  domestic_bonds_before: number
  short_term_reserves_before: number
  domestic_equity_after: number
  international_equity_after: number
  domestic_bonds_after: number
  short_term_reserves_after: number
}

// The recommendation: automated mode's result
export interface Recommendation {
  recommendation_id: string
  mode: 'automated'
  optimization_priority: 'tax-first' | 'balance-first'
  fund_results: FundSaleResult[]
  est_net_tax: number          // the sale's tax, gains and losses netted across its funds
  // The 10% penalty on withdrawals before age 59½. No penalty is calculated: always 'not_applicable' for the sample
  // investor, who is 73. It belongs to the withdrawal, not to a fund, so it is here and not on FundSaleResult; a manual
  // configuration has no such field, as it has no tax for the whole sale.
  est_early_withdrawal_penalty: TaxFigureOrNA
  effective_rate: number
  allocation_impact: AllocationImpact
  plain_language_rationale: string
  wait_and_save_notices: WaitAndSaveNotice[]
  tax_assumption_set: TaxAssumptionSet
  timestamp: string
}

// A saved scenario
export interface ScenarioFundSelection {
  fund_id: string
  fund_name?: string               // display name, set when the scenario is saved
  sell_amount: number
  accounting_method: AccountingMethod
  lots_selected: LotSaleDetail[]  // empty unless the lots were chosen by hand
  st_gain_loss?: number            // this fund's net short-term gain (+) or loss (−); set on save
  lt_gain_loss?: number            // this fund's net long-term gain (+) or loss (−); set on save
  est_tax_gross?: TaxFigureOrNA    // this fund's own tax, before netting; set on save; 'not_applicable' in an IRA, not $0
}

export interface SavedScenario {
  scenario_id: string
  scenario_name: string
  source_mode: 'automated' | 'manual'
  optimization_priority?: 'tax-first' | 'balance-first'  // automated scenarios only
  // True when an assistant built or changed the scenario, whatever its source_mode.
  ai_assisted?: boolean
  // The account the scenario was built for. Optional: without it, read the scenario as the taxable account's.
  account_id?: string
  account_type?: AccountType
  fund_selections: ScenarioFundSelection[]
  total_sell_amount: number        // sum of the funds' sell_amounts
  projected_st_gains: number       // short-term gains, positive only
  projected_lt_gains: number       // long-term gains, positive only
  losses_harvested: number         // sum of the losses (a negative value)
  net_taxable_gain: number         // projected_st_gains + projected_lt_gains + losses_harvested
  est_net_tax: number
  effective_rate: number
  allocation_impact: AllocationImpact
  tradeoff_summary: string         // written by scenario-builder.ts, in plain words
  tax_assumption_set: TaxAssumptionSet
  created_at: string
}

// Manual mode's result, not yet saved as a scenario
export interface ManualConfiguration {
  mode: 'manual'
  active_fund_ids: string[]
  fund_selections: ScenarioFundSelection[]
  fund_results: FundSaleResult[]           // each fund's results, for display (gains, tax, impact)
  allocation_impact: AllocationImpact      // the portfolio's mix before and after
  applied_amounts: Record<string, number>  // fund_id → the amount sold
  total_sell_amount: number
}

// ---------------------------------------------------------------------------
// The portfolio as an application can keep it between visits
// ---------------------------------------------------------------------------

export interface PortfolioState {
  state_version: number
  base_dataset_version: string
  last_updated: string
  portfolio: Portfolio
  transaction_history: TransactionRecord[]
}

// ---------------------------------------------------------------------------
// A transaction in the history
// ---------------------------------------------------------------------------

export interface TransactionFundRecord {
  fund_id: string
  lots_sold: LotSaleDetail[]
  accounting_method: AccountingMethod
  sell_amount: number
  st_gain_loss: number   // net short-term gain (positive) or loss (negative) for this fund
  lt_gain_loss: number   // net long-term gain (positive) or loss (negative) for this fund
}

export interface TransactionRecord {
  transaction_id: string
  committed_timestamp: string
  // The account the sale was made from. Optional, as on SavedScenario.
  account_id?: string
  account_type?: AccountType
  target_sale_amount: number
  actual_sale_proceeds: number
  funds_sold: TransactionFundRecord[]
  realized_st_gains: number    // positive short-term gains only
  realized_lt_gains: number    // positive long-term gains only
  losses_harvested: number     // sum of the losses (a negative value)
  net_taxable_gain: number     // realized_st_gains + realized_lt_gains + losses_harvested
  est_tax_at_active_rate: number
  effective_rate: number       // est_tax / target_sale_amount
  // The rates in use when the order was submitted, so a breakdown shown later uses the rates that gave
  // est_tax_at_active_rate, not the ones chosen since. Optional: without them, the default rates (24%/15%).
  st_rate?: number
  lt_rate?: number
  cumulative_ytd_st_gains: number
  cumulative_ytd_lt_gains: number
  optimization_mode: 'tax-first' | 'balance-first'
  accounting_method: AccountingMethod
  resulting_portfolio_state_version: number
  // The mix before and after, for the execution summary
  stocks_before_pct: number
  bonds_before_pct: number
  reserves_before_pct: number
  stocks_after_pct: number
  bonds_after_pct: number
  reserves_after_pct: number
  tax_savings_vs_fifo?: number  // this sale's tax against selling the same funds and amounts oldest lots first
}

// ---------------------------------------------------------------------------
// The active account
// ---------------------------------------------------------------------------

export interface ActiveAccountDesignation {
  active_account_id: string
  selection_source: 'system_default' | 'user_selected'
}
