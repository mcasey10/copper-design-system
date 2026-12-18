import { Injectable, computed, effect, signal } from '@angular/core';
import file from '../data/vantage-2026-04.json';
import { fundsWithoutLots, lotsToStartFrom, moveToAccount, sellByHand } from '../engine/manual';
import { orderRecord, portfolioAfter, saleFrom, type Sale, type SaleLine } from '../engine/order';
import { buildPortfolio } from '../engine/portfolio';
import { withTarget } from '../engine/target';
import { TAX_BRACKETS_2026, type FilingStatus } from '../engine/tax-brackets-2026';
import type { CostBasisMethod, Portfolio, TransactionRecord } from '../engine/types';
import {
  HALF_CENT, buildScenario, canStillSell, findAccount, findHolding, fundOver, handFund, lotWords, newDraft, recipeId,
  recommend, recommendedFunds, sameFunds, sameSale, sampleRecipes, viewOf,
  type Draft, type HandFund, type Mode, type Priority, type Rates, type Recipe, type SaleView, type Scenario,
} from './sale';
import { TIPS, money, type TipId } from './words';

export type Screen = 'entry' | 'select' | 'scenarios' | 'review' | 'submitted' | 'history' | 'elsewhere';

export type DialogState =
  | { kind: 'tax' }
  | { kind: 'target' }
  | { kind: 'method'; fundId: string }
  | { kind: 'reset' }
  | { kind: 'switch' }
  | { kind: 'account'; accountId: string }
  | { kind: 'delete'; scenarioId: string }
  | { kind: 'demo' };

export interface Bracket {
  status: FilingStatus;
  row: number;
}

/** The engine's record with the order's lines, for each fund's name and its own tax, which the record leaves out. */
export type Transaction = TransactionRecord & { lines: SaleLine[] };

export interface Submitted {
  transaction: Transaction;
  view: SaleView;
  before: Portfolio;
  after: Portfolio;
}

export type Theme = 'patina' | 'reference';
export type Density = 'default' | 'compact';

/** What the browser keeps between visits. */
interface Kept {
  portfolio: Portfolio;
  history: Transaction[];
  bracket: Bracket | null;
  closedTips: TipId[];
  theme: Theme;
  density: Density;
}

const KEY = 'vantage-demo-1';
const DEFAULT_RATES: Rates = file.about.default_tax_rates;
const FIRST_ACCOUNT = 'taxable';
/** The sample's own date, which every order is placed on. */
export const AS_OF = file.about.as_of_date;
export const MAX_SCENARIOS = 3;

const fresh = (): Kept => ({
  portfolio: buildPortfolio(file), history: [], bracket: null, closedTips: [], theme: 'patina', density: 'default',
});

function readKept(): Kept {
  const start = fresh();
  try {
    const kept = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<Kept> | null;
    if (!kept?.portfolio || !Array.isArray(kept.portfolio.accounts) || !Array.isArray(kept.history)) return start;
    const bracket = kept.bracket && TAX_BRACKETS_2026[kept.bracket.status]?.[kept.bracket.row] ? kept.bracket : null;
    return {
      portfolio: kept.portfolio,
      history: kept.history,
      bracket,
      closedTips: (kept.closedTips ?? []).filter((t) => t in TIPS),
      theme: kept.theme === 'reference' ? 'reference' : 'patina',
      density: kept.density === 'compact' ? 'compact' : 'default',
    };
  } catch {
    return start;
  }
}

/** The app's one state: what the browser keeps, the screen, the sale in progress, the scenarios and the order. */
@Injectable({ providedIn: 'root' })
export class Store {
  private readonly kept = readKept();

  // Kept in the browser
  readonly portfolio = signal<Portfolio>(this.kept.portfolio);
  readonly history = signal<Transaction[]>(this.kept.history);
  readonly bracket = signal<Bracket | null>(this.kept.bracket);
  readonly closedTips = signal<TipId[]>(this.kept.closedTips);
  readonly theme = signal<Theme>(this.kept.theme);
  readonly density = signal<Density>(this.kept.density);

  // This visit only
  readonly screen = signal<Screen>('entry');
  readonly draft = signal<Draft>(newDraft(FIRST_ACCOUNT));
  readonly dialog = signal<DialogState | null>(null);
  readonly review = signal<{ sale: Sale; from: 'select' | 'scenarios' } | null>(null);
  readonly submitted = signal<Submitted | null>(null);
  /** Duplicate was chosen with three scenarios saved. */
  readonly duplicateRefused = signal(false);
  private readonly recipes = signal<Recipe[]>([]);
  private samplesAdded = false;
  private backTo: Screen = 'entry';
  /** True while a screen is returned to, so it opens where it was left. */
  returning = false;

  readonly rates = computed<Rates>(() => {
    const b = this.bracket();
    if (!b) return DEFAULT_RATES;
    const row = TAX_BRACKETS_2026[b.status][b.row];
    return { st_rate: row.ordinaryRate, lt_rate: row.ltRate };
  });

  // -------------------------------------------------------------------------
  // The sale in progress
  // -------------------------------------------------------------------------

  readonly account = computed(() => findAccount(this.portfolio(), this.draft().accountId));

  /** The amount asked for is more than the active account holds. */
  readonly overBalance = computed(() => (this.draft().amount ?? 0) > this.account().account_balance + HALF_CENT);

  readonly recommendation = computed(() => {
    const d = this.draft();
    if (!d.amount || this.overBalance()) return null;
    return recommend(this.portfolio(), d.accountId, d.amount, d.priority, this.rates());
  });

  /** The funds sold by hand that ask for more than is held. */
  readonly handErrors = computed(() => {
    const account = this.account();
    return this.draft().funds
      .filter((f) => {
        const holding = findHolding(account, f.fund_id);
        return !holding || fundOver(f, holding);
      })
      .map((f) => f.fund_id);
  });

  /** The sale built by hand, from the funds whose amounts can be sold. */
  readonly handResult = computed(() => {
    const errors = this.handErrors();
    const funds = this.draft().funds.filter((f) => !errors.includes(f.fund_id));
    return sellByHand(this.portfolio(), this.draft().accountId, funds, this.rates());
  });

  /** Spec ID funds with no lot chosen yet. */
  readonly withoutLots = computed(() => (this.draft().mode === 'manual' ? fundsWithoutLots(this.draft().funds) : []));

  readonly results = computed(() => (this.draft().mode === 'automated'
    ? (this.recommendation()?.fund_results ?? [])
    : this.handResult().fund_results));

  /** The whole sale, or null while there is none that could be ordered. */
  readonly view = computed<SaleView | null>(() => {
    const d = this.draft();
    const result = d.mode === 'automated' ? this.recommendation() : this.handErrors().length ? null : this.handResult();
    if (!result?.fund_results.length) return null;
    return viewOf(saleFrom(result, d.accountId), this.portfolio(), this.rates());
  });

  readonly hasError = computed(() => (this.draft().mode === 'automated' ? this.overBalance() : this.handErrors().length > 0));
  readonly canGoOn = computed(() => this.view() !== null && this.withoutLots().length === 0);

  /** Whether a sale built by hand differs from the recommendation it started from, or from nothing at all. */
  readonly changedByHand = computed(() => {
    const rec = this.recommendation();
    return this.draft().mode === 'manual' && !sameFunds(rec ? recommendedFunds(rec) : [], this.draft().funds);
  });

  readonly canReset = computed(() => this.changedByHand() && this.recommendation() !== null);

  // -------------------------------------------------------------------------
  // Scenarios
  // -------------------------------------------------------------------------

  readonly scenarios = computed<Scenario[]>(() => this.recipes()
    .map((r) => buildScenario(r, this.portfolio(), this.rates()))
    .filter((s): s is Scenario => s !== null));

  constructor() {
    effect(() => {
      const kept: Kept = {
        portfolio: this.portfolio(), history: this.history(), bracket: this.bracket(),
        closedTips: this.closedTips(), theme: this.theme(), density: this.density(),
      };
      try {
        localStorage.setItem(KEY, JSON.stringify(kept));
      } catch {
        // A browser that keeps nothing: the visit still works
      }
    });
    effect(() => {
      const root = document.documentElement;
      if (this.theme() === 'reference') root.setAttribute('data-theme', 'reference');
      else root.removeAttribute('data-theme');
      root.classList.toggle('cu-density-compact', this.density() === 'compact');
    });
  }

  private patch(part: Partial<Draft>): void {
    this.draft.update((d) => ({ ...d, ...part }));
  }

  // -------------------------------------------------------------------------
  // Getting about
  // -------------------------------------------------------------------------

  private open(screen: Screen, returning = false): void {
    this.returning = returning;
    this.duplicateRefused.set(false);
    this.screen.set(screen);
  }

  /** A new sale, from the beginning. */
  openSell(): void {
    this.draft.set(newDraft(FIRST_ACCOUNT));
    this.open('entry');
  }

  /**
   * The Sell & Rebalance tab and menu item. A new sale, but from "Not in this example" the way back, as its Back link is:
   * to the screen left, or from the history or a submitted order to the sale in progress, if there is one.
   */
  goToSell(): void {
    if (this.screen() !== 'elsewhere') this.openSell();
    else if (this.backTo === 'history' || this.backTo === 'submitted') this.backToFunds();
    else this.back();
  }

  openHistory(): void {
    this.open('history');
  }

  openElsewhere(): void {
    if (this.screen() !== 'elsewhere') this.backTo = this.screen();
    this.open('elsewhere');
  }

  back(): void {
    this.open(this.backTo, true);
  }

  /** Back to choosing funds: the sale in progress, or a new one. */
  backToFunds(): void {
    const d = this.draft();
    this.open(d.mode === 'manual' || d.amount !== null ? 'select' : 'entry', true);
  }

  // -------------------------------------------------------------------------
  // The amount, the mode, the account
  // -------------------------------------------------------------------------

  typeAmount(amount: number | null): void {
    this.patch({ typed: amount });
  }

  leaveAmount(text: string, amount: number | null): void {
    this.patch({ amountText: text, typed: amount });
  }

  /** Only a new amount can be recommended for. */
  readonly canApplyAmount = computed(() => {
    const { typed, amount } = this.draft();
    return typed !== null && typed > 0 && (amount === null || Math.abs(typed - amount) >= HALF_CENT);
  });

  /** Get recommendation, and Recalculate. */
  applyAmount(): void {
    if (!this.canApplyAmount()) return;
    this.patch({ amount: this.draft().typed });
    if (this.screen() === 'entry') this.screen.set('select');
  }

  setPriority(priority: Priority): void {
    this.patch({ priority });
  }

  chooseMode(mode: Mode): void {
    if (mode === this.draft().mode) return;
    if (mode === 'manual') {
      const rec = this.recommendation();
      this.patch({ mode, funds: rec ? recommendedFunds(rec) : [], openFund: null, viewing: [], activeOpen: true });
      this.screen.set('select');
    } else if (this.changedByHand()) {
      this.dialog.set({ kind: 'switch' });
    } else {
      this.switchToAutomated();
    }
  }

  /** With no recommendation to go back to, Automated recommends for the total built by hand. */
  switchToAutomated(): void {
    const total = this.handResult().total_sell_amount;
    const amount = this.draft().amount ?? (total > 0 ? total : null);
    this.patch({
      mode: 'automated', amount, typed: amount, amountText: amount === null ? '' : money(amount),
      funds: [], openFund: null, viewing: [], activeOpen: true,
    });
    this.screen.set(amount === null ? 'entry' : 'select');
    this.dialog.set(null);
  }

  saveAndSwitch(): void {
    this.saveSale();
    this.patch({ scenarioId: null });
    this.switchToAutomated();
  }

  chooseAccount(accountId: string): void {
    const d = this.draft();
    if (accountId === d.accountId) return;
    if (d.mode === 'automated') this.patch({ accountId });
    else if (this.changedByHand()) this.dialog.set({ kind: 'account', accountId });
    else this.moveTo(accountId);
  }

  /** Manual: the same total, from another account's recommendation. None when that account holds less. */
  moveTo(accountId: string): void {
    const total = this.handResult().total_sell_amount || (this.draft().amount ?? 0);
    const fits = total <= findAccount(this.portfolio(), accountId).account_balance + HALF_CENT;
    const funds = fits
      ? moveToAccount(this.portfolio(), accountId, total, this.draft().priority, this.rates()).map(handFund)
      : [];
    this.patch({ accountId, amount: total > 0 ? total : null, funds, openFund: null, viewing: [], activeOpen: true });
    this.dialog.set(null);
  }

  setActiveOpen(open: boolean): void {
    this.patch({ activeOpen: open });
  }

  setViewing(accountId: string, open: boolean): void {
    const others = this.draft().viewing.filter((id) => id !== accountId);
    this.patch({ viewing: open ? [...others, accountId] : others });
  }

  // -------------------------------------------------------------------------
  // Funds by hand
  // -------------------------------------------------------------------------

  private patchFund(fundId: string, change: (f: HandFund) => Partial<HandFund>): void {
    this.patch({ funds: this.draft().funds.map((f) => (f.fund_id === fundId ? { ...f, ...change(f) } : f)) });
  }

  sellFund(fundId: string): void {
    if (this.draft().funds.some((f) => f.fund_id === fundId)) return;
    const funds = [...this.draft().funds, handFund({ fund_id: fundId, method: 'MinTax', sell_amount: 0 })];
    const place = (f: HandFund) => this.account().holdings.findIndex((h) => h.fund_id === f.fund_id);
    this.patch({ funds: funds.sort((a, b) => place(a) - place(b)) });
  }

  cancelFund(fundId: string): void {
    if (this.draft().openFund === fundId) this.toggleLots(fundId, false);
    this.patch({ funds: this.draft().funds.filter((f) => f.fund_id !== fundId) });
  }

  typeFundAmount(fundId: string, amount: number | null): void {
    this.patchFund(fundId, () => ({ sell_amount: amount ?? 0 }));
  }

  leaveFundAmount(fundId: string, text: string, amount: number | null): void {
    this.patchFund(fundId, () => ({ text, sell_amount: amount ?? 0 }));
    this.closeLotsWithNothing(fundId);
  }

  sellAll(fundId: string, all: boolean): void {
    const holding = findHolding(this.account(), fundId);
    if (!holding) return;
    this.patchFund(fundId, (f) => {
      if (f.method === 'SpecID') {
        const lots = Object.fromEntries(holding.lots.map((l) => [l.lot_id, all ? l.shares : 0]));
        return { lots, lotText: lotWords(lots) };
      }
      return all ? { sell_amount: holding.current_balance, text: money(holding.current_balance) } : { sell_amount: 0, text: '' };
    });
    this.closeLotsWithNothing(fundId);
  }

  /** Lots are open only for a fund with an amount, or one sold by Spec ID. */
  private closeLotsWithNothing(fundId: string): void {
    const f = this.draft().funds.find((x) => x.fund_id === fundId);
    if (this.draft().openFund === fundId && f?.method !== 'SpecID' && !f?.sell_amount) this.toggleLots(fundId, false);
  }

  setMethod(fundId: string, method: CostBasisMethod): void {
    const result = this.handResult().fund_results.find((r) => r.fund_id === fundId);
    const holding = findHolding(this.account(), fundId);
    this.patchFund(fundId, (f) => {
      if (f.method === method) return {};
      if (method === 'SpecID') {
        // Average cost chooses no lots, so from it there are none to start from
        const lots = Object.fromEntries(Object.entries(lotsToStartFrom(result))
          .filter(([id]) => holding?.lots.some((l) => l.lot_id === id)));
        return { method, lots, lotText: lotWords(lots) };
      }
      if (f.method === 'SpecID') {
        const amount = result?.sell_amount ?? 0;
        return { method, lots: {}, lotText: {}, sell_amount: amount, text: amount > 0 ? money(amount) : '' };
      }
      return { method };
    });
    this.closeLotsWithNothing(fundId);
    this.dialog.set(null);
  }

  toggleLots(fundId: string, open: boolean): void {
    this.patch({ openFund: open ? fundId : null, viewing: open ? this.draft().viewing : [] });
  }

  typeLot(fundId: string, lotId: string, shares: number | null): void {
    this.patchFund(fundId, (f) => ({ lots: { ...f.lots, [lotId]: shares ?? 0 } }));
  }

  leaveLot(fundId: string, lotId: string, text: string, shares: number | null): void {
    this.patchFund(fundId, (f) => ({
      lots: { ...f.lots, [lotId]: shares ?? 0 },
      lotText: { ...f.lotText, [lotId]: text },
    }));
  }

  resetToRecommendation(): void {
    const rec = this.recommendation();
    if (rec) this.patch({ funds: recommendedFunds(rec), openFund: null, viewing: [], activeOpen: true });
    this.dialog.set(null);
  }

  // -------------------------------------------------------------------------
  // The tax rate and the target. A sale by hand that is still the
  // recommendation stays the recommendation; any other keeps its funds.
  // -------------------------------------------------------------------------

  private change(apply: () => void): void {
    const follows = this.draft().mode === 'manual' && this.recommendation() !== null && !this.changedByHand();
    apply();
    const rec = this.recommendation();
    if (follows && rec) this.patch({ funds: recommendedFunds(rec) });
    this.dialog.set(null);
  }

  setBracket(bracket: Bracket): void {
    this.change(() => this.bracket.set(bracket));
  }

  setTarget(stocks: number, bonds: number, reserves: number): void {
    this.change(() => this.portfolio.update((p) => withTarget(p, stocks, bonds, reserves, AS_OF)));
  }

  // -------------------------------------------------------------------------
  // Scenarios
  // -------------------------------------------------------------------------

  private saveSale(): void {
    if (!this.canGoOn()) return;
    const d = this.draft();
    const funds = d.mode === 'manual'
      ? d.funds.map(({ fund_id, method, sell_amount, lots }) => ({ fund_id, method, sell_amount, lots }))
      : [];
    const built = buildScenario({
      id: recipeId(), own: true, mode: d.mode, accountId: d.accountId, priority: d.priority, amount: d.amount, funds,
    }, this.portfolio(), this.rates());
    if (!built) return;

    const edited = this.scenarios().find((s) => s.recipe.id === d.scenarioId);
    if (edited) {
      if (sameSale(edited, built)) return;
      const id = edited.recipe.id;
      this.recipes.update((list) => [{ ...built.recipe, id }, ...list.filter((r) => r.id !== id)]);
      return;
    }
    if (this.scenarios().some((s) => sameSale(s, built))) return;
    this.recipes.update((list) => [built.recipe, ...(list.length >= MAX_SCENARIOS ? withoutOldest(list) : list)]);
  }

  goToScenarios(): void {
    if (!this.canGoOn()) return;
    this.saveSale();
    if (!this.samplesAdded) {
      this.samplesAdded = true;
      const own = this.scenarios();
      const samples = sampleRecipes(this.portfolio(), this.rates()).filter((r) => {
        const sample = buildScenario(r, this.portfolio(), this.rates());
        return sample !== null && !own.some((o) => sameSale(o, sample));
      });
      this.recipes.update((list) => [...list, ...samples].slice(0, MAX_SCENARIOS));
    }
    this.open('scenarios');
  }

  addScenario(): void {
    this.draft.set(newDraft(this.draft().accountId));
    this.open('entry');
  }

  editScenario(id: string): void {
    const r = this.recipes().find((x) => x.id === id);
    if (!r) return;
    this.draft.set({
      ...newDraft(r.accountId), mode: r.mode, priority: r.priority, amount: r.amount, typed: r.amount,
      amountText: r.amount === null ? '' : money(r.amount), funds: r.funds.map(handFund), scenarioId: r.id,
    });
    this.open('select');
  }

  duplicateScenario(id: string): void {
    const r = this.recipes().find((x) => x.id === id);
    if (!r) return;
    if (this.recipes().length >= MAX_SCENARIOS) this.duplicateRefused.set(true);
    else this.recipes.update((list) => [{ ...r, id: recipeId(), own: true }, ...list]);
  }

  deleteScenario(id: string): void {
    this.recipes.update((list) => list.filter((r) => r.id !== id));
    this.duplicateRefused.set(false);
    this.dialog.set(null);
  }

  // -------------------------------------------------------------------------
  // The order
  // -------------------------------------------------------------------------

  reviewSale(): void {
    const view = this.view();
    if (!view || !this.canGoOn()) return;
    this.review.set({ sale: view.sale, from: 'select' });
    this.open('review');
  }

  reviewScenario(id: string): void {
    const s = this.scenarios().find((x) => x.recipe.id === id);
    if (!s) return;
    this.review.set({ sale: s.view.sale, from: 'scenarios' });
    this.open('review');
  }

  cancelReview(): void {
    this.open(this.review()?.from ?? 'select', true);
    this.review.set(null);
  }

  submitOrder(): void {
    const review = this.review();
    if (!review) return; // Already placed
    this.review.set(null);
    const before = this.portfolio();
    const rates = this.rates();
    const view = viewOf(review.sale, before, rates);
    const record = orderRecord(view.figures, review.sale, before, rates, this.history(), AS_OF);
    const transaction: Transaction = { ...record, lines: review.sale.lines };
    const after = portfolioAfter(before, view.figures);
    this.submitted.set({ transaction, view, before, after });
    this.portfolio.set(after);
    this.history.update((h) => [...h, transaction]);
    this.recipes.update((list) => list.filter((r) => canStillSell(r, after)));
    this.draft.set(newDraft(FIRST_ACCOUNT));
    this.open('submitted');
  }

  // -------------------------------------------------------------------------
  // Tips and Demo settings
  // -------------------------------------------------------------------------

  closeTip(tip: TipId): void {
    this.closedTips.update((t) => (t.includes(tip) ? t : [...t, tip]));
  }

  closeAllTips(): void {
    this.closedTips.set(Object.keys(TIPS) as TipId[]);
  }

  resetDemo(): void {
    const start = fresh();
    this.portfolio.set(start.portfolio);
    this.history.set(start.history);
    this.bracket.set(start.bracket);
    this.closedTips.set(start.closedTips);
    this.theme.set(start.theme);
    this.density.set(start.density);
    this.recipes.set([]);
    this.samplesAdded = false;
    this.review.set(null);
    this.submitted.set(null);
    this.dialog.set(null);
    this.openSell();
  }
}

/** Three are saved and a new sale arrives: a sample goes before one of the investor's own, the last in the row first. */
function withoutOldest(list: Recipe[]): Recipe[] {
  const samples = list.filter((r) => !r.own);
  const oldest = (samples.length ? samples : list).at(-1);
  return list.filter((r) => r !== oldest);
}
