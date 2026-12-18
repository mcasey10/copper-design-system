import type { Account, AccountType, Portfolio, SavedScenario, TaxFigureOrNA } from './types'

// An account type's display name: the one place it is written, so no screen falls back to the type's own name
// ("roth_IRA").
const ACCOUNT_TYPE_LABELS: Record<AccountType, string> = {
  taxable_brokerage: 'Taxable brokerage',
  traditional_IRA: 'Traditional IRA',
  roth_IRA: 'Roth IRA',
}

export function accountTypeLabel(accountType: AccountType | undefined | null): string {
  return accountType ? ACCOUNT_TYPE_LABELS[accountType] : 'Taxable brokerage'
}

/**
 * The account a saved scenario belongs to. Scenarios can be built for different accounts, so every screen that names
 * one uses this lookup. A scenario without an account_id is the taxable account's.
 */
export function resolveScenarioAccount(
  scenario: Pick<SavedScenario, 'account_id' | 'account_type'>,
  portfolio: Portfolio
): Account | undefined {
  if (scenario.account_id) {
    const found = portfolio.accounts.find(a => a.account_id === scenario.account_id)
    if (found) return found
  }
  return portfolio.accounts.find(a => a.account_type === 'taxable_brokerage') ?? portfolio.accounts[0]
}

// An account's mix, "X% Stocks / Y% Bonds / Z% Reserves", from its holdings.
export function accountAllocStr(account: Account): string {
  const total = account.holdings.reduce((s, h) => s + h.current_balance, 0)
  if (total === 0) return ''
  const stocks  = account.holdings.filter(h => h.asset_class === 'domestic_equity' || h.asset_class === 'international_equity').reduce((s, h) => s + h.current_balance, 0)
  const bonds   = account.holdings.filter(h => h.asset_class === 'domestic_bonds').reduce((s, h) => s + h.current_balance, 0)
  const reserves = account.holdings.filter(h => h.asset_class === 'short_term_reserves').reduce((s, h) => s + h.current_balance, 0)
  return `${Math.round(stocks / total * 100)}% Stocks / ${Math.round(bonds / total * 100)}% Bonds / ${Math.round(reserves / total * 100)}% Reserves`
}

// Currency: a $ sign, commas and 2 decimals
// e.g. 25000.03 → "$25,000.03"
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

// Currency without cents, for round values
// e.g. 25000 → "$25,000"
export function formatCurrencyCompact(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

// Shares: up to 3 decimals, commas, no trailing zeros
// e.g. 1597 → "1,597" | 103.306 → "103.306" | 200.0 → "200"
export function formatShares(shares: number): string {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 3,
  }).format(shares);
}

// A TaxFigureOrNA as a plain number, 'not_applicable' as 0, for sums where the difference doesn't matter. For display,
// use formatTaxFigure() below, which keeps the difference.
export function taxFigureToNumber(v: TaxFigureOrNA): number {
  return v === 'not_applicable' ? 0 : v
}

// A TaxFigureOrNA as a display string: "N/A" where there is no such figure (one fund's tax in an IRA), never "$0.00",
// which would say "calculated, no tax owed."
export function formatTaxFigure(v: TaxFigureOrNA): string {
  return v === 'not_applicable' ? 'N/A' : formatCurrency(v)
}

// Percentage: 1 decimal and a % sign
// e.g. 0.0044 → "0.4%" | 2.77 → "2.8%"
export function formatPercent(value: number, alreadyPercent = false): string {
  const pct = alreadyPercent ? value : value * 100;
  return (
    new Intl.NumberFormat("en-US", {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    }).format(pct) + "%"
  );
}
