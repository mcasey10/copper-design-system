import { computeNetTaxBreakdown, runOptimization, type NetTaxBreakdown } from '../engine/index';
import { fromAccountingMethod, sellByHand, startFromRecommendation, type FundByHand } from '../engine/manual';
import { orderFigures, saleFrom, type OrderFigures, type Sale } from '../engine/order';
import { ROTH_QUALIFIED_DISTRIBUTION_NOTE } from '../engine/plain-summary';
import { sampleScenarios } from '../engine/sample-scenarios';
import {
  buildScenarioFromFundResults, buildScenarioFromRecommendation, isDuplicateScenario,
} from '../engine/scenario-builder';
import { saleImpact } from '../engine/target';
import { buildTaxBreakdownDisplay, type TaxBreakdownDisplay } from '../engine/tax-breakdown-display';
import type { Account, FundHolding, Lot, Portfolio, Recommendation, SavedScenario } from '../engine/types';
import { money, shares3 } from './words';

/** What the screens keep of a sale, and the engine's calls that turn it into figures. No figure is worked out here. */

export type Mode = 'automated' | 'manual';
export type Priority = 'tax-first' | 'balance-first';
export interface Rates {
  st_rate: number;
  lt_rate: number;
}

/** A fund sold by hand, with the words its fields show once left. */
export interface HandFund extends FundByHand {
  lots: Record<string, number>;
  text: string;
  lotText: Record<string, string>;
}

/** The sale in progress. */
export interface Draft {
  mode: Mode;
  accountId: string;
  priority: Priority;
  /** The amount the recommendation is for; null when there is none. */
  amount: number | null;
  /** The amount field: what it shows once left, and what is typed in it now. */
  amountText: string;
  typed: number | null;
  funds: HandFund[];
  /** The fund opened to its lots: Lot detail. */
  openFund: string | null;
  /** Whether the active account's funds are listed. */
  activeOpen: boolean;
  /** Lot detail: the other accounts opened to look at. */
  viewing: string[];
  /** The scenario being edited. */
  scenarioId: string | null;
}

export function newDraft(accountId: string): Draft {
  return {
    mode: 'automated', accountId, priority: 'tax-first', amount: null, amountText: '', typed: null,
    funds: [], openFund: null, activeOpen: true, viewing: [], scenarioId: null,
  };
}

export function handFund(f: FundByHand): HandFund {
  const lots = f.lots ?? {};
  return {
    ...f,
    lots,
    text: f.sell_amount > 0 ? money(f.sell_amount) : '',
    lotText: lotWords(lots),
  };
}

export const lotWords = (lots: Record<string, number>): Record<string, string> =>
  Object.fromEntries(Object.entries(lots).map(([id, n]) => [id, shares3(n)]));

// Two amounts, or two numbers of shares, closer than this are the same one
export const HALF_CENT = 0.005;
const HALF_SHARE_STEP = 0.0005;

export const findAccount = (p: Portfolio, id: string): Account =>
  p.accounts.find((a) => a.account_id === id) ?? p.accounts[0];

export const findHolding = (a: Account, fundId: string): FundHolding | undefined =>
  a.holdings.find((h) => h.fund_id === fundId);

export const lotOver = (lot: Lot, shares: number) => shares > lot.shares + HALF_SHARE_STEP;

/** Whether a fund asks for more than is held: its amount, or a lot's shares. */
export function fundOver(f: FundByHand, holding: FundHolding): boolean {
  return f.method === 'SpecID'
    ? holding.lots.some((l) => lotOver(l, f.lots?.[l.lot_id] ?? 0))
    : f.sell_amount > holding.current_balance + HALF_CENT;
}

export function recommend(p: Portfolio, accountId: string, amount: number, priority: Priority, rates: Rates): Recommendation {
  return runOptimization({
    portfolio: p, targetSaleAmount: amount, activeAccountId: accountId, mode: 'automated',
    optimizationPriority: priority, activeTaxRates: rates,
  }) as Recommendation;
}

function sameLots(a: Record<string, number> = {}, b: Record<string, number> = {}): boolean {
  return [...new Set([...Object.keys(a), ...Object.keys(b)])]
    .every((id) => Math.abs((a[id] ?? 0) - (b[id] ?? 0)) < HALF_SHARE_STEP);
}

export function sameFunds(a: FundByHand[], b: FundByHand[]): boolean {
  return a.length === b.length && a.every((f) => {
    const g = b.find((x) => x.fund_id === f.fund_id);
    if (!g || g.method !== f.method) return false;
    return f.method === 'SpecID' ? sameLots(f.lots, g.lots) : Math.abs(f.sell_amount - g.sell_amount) < HALF_CENT;
  });
}

export const recommendedFunds = (rec: Recommendation): HandFund[] => startFromRecommendation(rec).map(handFund);

// ---------------------------------------------------------------------------
// A sale with everything the screens show of it
// ---------------------------------------------------------------------------

export interface SaleView {
  sale: Sale;
  figures: OrderFigures;
  net: NetTaxBreakdown;
  breakdown: TaxBreakdownDisplay;
  impact: ReturnType<typeof saleImpact>;
}

export function viewOf(sale: Sale, p: Portfolio, rates: Rates): SaleView {
  const figures = orderFigures(sale, p, rates);
  const type = figures.account.account_type;
  const net = computeNetTaxBreakdown(sale.lines, type, rates);
  return {
    sale,
    figures,
    net,
    breakdown: buildTaxBreakdownDisplay(
      type, sale.lines, net, rates, figures.total_sale_amount, ROTH_QUALIFIED_DISTRIBUTION_NOTE),
    impact: saleImpact(sale.allocation_impact, p),
  };
}

// ---------------------------------------------------------------------------
// Scenarios: each is kept as what the investor chose, and worked out again by
// the engine whenever the rates, the target or the portfolio change
// ---------------------------------------------------------------------------

export interface Recipe {
  id: string;
  /** False for the engine's samples until the investor edits them. */
  own: boolean;
  mode: Mode;
  accountId: string;
  priority: Priority;
  amount: number | null;
  funds: FundByHand[];
}

export interface Scenario {
  recipe: Recipe;
  saved: SavedScenario;
  view: SaleView;
}

let nextId = 1;
export const recipeId = () => `scenario-${nextId++}`;

export function buildScenario(recipe: Recipe, p: Portfolio, rates: Rates): Scenario | null {
  if (recipe.mode === 'automated') {
    if (!recipe.amount) return null;
    const rec = recommend(p, recipe.accountId, recipe.amount, recipe.priority, rates);
    if (!rec.fund_results.length) return null;
    return {
      recipe,
      saved: buildScenarioFromRecommendation(rec, p, rates, recipe.accountId),
      view: viewOf(saleFrom(rec, recipe.accountId), p, rates),
    };
  }
  const result = sellByHand(p, recipe.accountId, recipe.funds, rates);
  const saved = buildScenarioFromFundResults(
    result.fund_results, p, rates, result.allocation_impact, recipe.accountId);
  return saved && { recipe, saved, view: viewOf(saleFrom(result, recipe.accountId), p, rates) };
}

/** Whether the portfolio still holds everything a scenario sells. */
export function canStillSell(recipe: Recipe, p: Portfolio): boolean {
  const account = findAccount(p, recipe.accountId);
  if (recipe.mode === 'automated') return (recipe.amount ?? 0) <= account.account_balance + HALF_CENT;
  return recipe.funds.every((f) => {
    const holding = findHolding(account, f.fund_id);
    if (!holding || fundOver(f, holding)) return false;
    return f.method !== 'SpecID' || Object.entries(f.lots ?? {})
      .every(([id, shares]) => shares <= 0 || holding.lots.some((l) => l.lot_id === id));
  });
}

/** The engine's own comparison, which leaves out the account and the lots, and then those two. */
export function sameSale(a: Scenario, b: Scenario): boolean {
  if (a.recipe.accountId !== b.recipe.accountId || !isDuplicateScenario(a.saved, [b.saved])) return false;
  const lots = (s: SavedScenario, fundId: string) => Object.fromEntries(
    (s.fund_selections.find((f) => f.fund_id === fundId)?.lots_selected ?? []).map((l) => [l.lot_id, l.shares_to_sell]));
  return a.saved.fund_selections
    .filter((f) => f.accounting_method === 'specific_lot_identification')
    .every((f) => sameLots(lots(a.saved, f.fund_id), lots(b.saved, f.fund_id)));
}

export function sampleRecipes(p: Portfolio, rates: Rates): Recipe[] {
  return sampleScenarios(p, rates).map((s) => {
    const automated = s.source_mode === 'automated';
    return {
      id: recipeId(),
      own: false,
      mode: s.source_mode,
      accountId: s.account_id ?? p.accounts[0].account_id,
      priority: s.optimization_priority ?? 'tax-first',
      amount: automated ? s.total_sell_amount : null,
      funds: automated ? [] : s.fund_selections.map((f) => {
        const method = fromAccountingMethod(f.accounting_method);
        const lots = Object.fromEntries(f.lots_selected.map((l) => [l.lot_id, l.shares_to_sell]));
        return { fund_id: f.fund_id, method, sell_amount: f.sell_amount, ...(method === 'SpecID' ? { lots } : {}) };
      }),
    };
  });
}

/**
 * What waiting for a lot's long-term date saves, at the rates in use. The engine reports it for lots within a month of
 * that date only; the data file marks others too, with the saving at the default rates. So the lot is given to the
 * engine alone, as if within the month, and the saving is the engine's. Null when waiting saves nothing.
 */
export function waitingSaving(p: Portfolio, account: Account, holding: FundHolding, lot: Lot, rates: Rates): number | null {
  if (!lot.wait_and_save_flag || account.account_type !== 'taxable_brokerage') return null;
  const alone: Portfolio = {
    ...p,
    accounts: [{
      ...account,
      account_balance: lot.current_value,
      holdings: [{
        ...holding, total_shares: lot.shares, current_balance: lot.current_value,
        lots: [{ ...lot, days_to_lt_conversion: 1 }],
      }],
    }],
  };
  const notice = recommend(alone, account.account_id, lot.current_value, 'tax-first', rates).wait_and_save_notices[0];
  return notice && notice.tax_savings_by_waiting > 0 ? notice.tax_savings_by_waiting : null;
}
