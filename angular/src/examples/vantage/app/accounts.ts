import { Component, ElementRef, computed, inject } from '@angular/core';
import { AccountGroup, Badge, DetailsRow, Figure, FundRow, FundTableHeader, Link } from 'copper-angular';
import { accountAllocStr, accountTypeLabel, formatTaxFigure } from '../engine/format';
import { assetClassWords } from '../engine/index';
import { fromAccountingMethod, lotTotals, methodLabel, savingByWaiting, toAccountingMethod } from '../engine/manual';
import { plainSummary } from '../engine/plain-summary';
import { fundImpact } from '../engine/target';
import type { Account, FundHolding, FundSaleResult, Portfolio } from '../engine/types';
import { FundLots } from './lots';
import { fundOver, type HandFund } from './sale';
import { Store } from './store';
import { Tip } from './tip';
import { DASH, money, parseAmount, shares3, shownDirection, signedMoney, signedPoints, type TipId } from './words';

/** Whether the portfolio holds more of a fund's class than its target. */
function overTarget(p: Portfolio, h: FundHolding): boolean {
  const key = `${h.asset_class}_pct` as const;
  return p.target_allocation !== null && p.current_allocation[key] > p.target_allocation[key];
}

/** The three accounts, the active one with its funds: the recommended ones, or in Manual every one. */
@Component({
  selector: 'app-accounts',
  imports: [AccountGroup, Badge, DetailsRow, Figure, FundLots, FundRow, FundTableHeader, Link, Tip],
  styles: `
    :host { display: block; }
    .sentence { padding: 0 var(--cu-row-details-padding-x) var(--cu-space-8); }
    .direction { margin-inline-start: var(--cu-space-8); }
    .message { color: var(--cu-color-status-critical); }
    .nothing { padding: var(--cu-space-16) var(--cu-row-details-padding-x); }

    /* What Copper's fund row has no place for lies over it, placed from the whole fund's top left corner. Never from the
       details row: a positioned row is drawn over the one above it, and would cut the sell amount's focus ring, which
       reaches into it in Compact. The row's height and its columns' widths are the ones Copper gives it. A column starts
       after the row's side padding and the columns before it, in steps of 8: the sell amount 47, the method 79, the
       impact 141. Only the beacons take the pointer. */
    .fund { position: relative; }
    .over { position: absolute; pointer-events: none; display: flex; align-items: center; gap: var(--cu-space-2);
      height: var(--cu-size-16); top: var(--cu-row-padding-top);
      padding: 0 var(--cu-row-cell-padding-x); white-space: nowrap; }
    .over app-tip { pointer-events: auto; }
    .ghost { visibility: hidden; }
    .method { inset-inline-start: calc(var(--cu-row-padding-x) + var(--cu-space-8) * 79); }
    .impact { box-sizing: border-box; inset-inline-start: calc(var(--cu-row-padding-x) + var(--cu-space-8) * 141);
      display: grid; min-width: calc(var(--cu-space-8) * 14); }
    .impact .label { display: flex; align-items: center; justify-content: flex-end; height: var(--cu-size-16); }
    .impact cu-figure { height: 0; overflow: hidden; }
    /* No top of its own: it takes the middle of the row, which grows when the sentence wraps */
    .lots { inset-inline-end: var(--cu-row-details-padding-x); top: auto; align-self: center; padding: 0; }
    .lots .chevron { width: calc(var(--cu-size-16) + var(--cu-space-2)); }
    .mark { position: absolute; box-sizing: border-box; pointer-events: none;
      inset-inline-start: calc(var(--cu-row-padding-x) + var(--cu-space-8) * 47 + var(--cu-space-4));
      top: calc(var(--cu-row-height) - var(--cu-row-padding-bottom) - var(--cu-field-height-sm));
      width: var(--cu-size-120); height: var(--cu-field-height-sm);
      border: var(--cu-stroke-2) solid var(--cu-color-status-critical); border-radius: var(--cu-radius-sm); }

    /* Another account's funds, read-only */
    .held td, .held th { box-sizing: border-box; height: var(--cu-row-height); padding: 0 var(--cu-row-cell-padding-x);
      background: var(--cu-color-surface-raised); text-align: start;
      border-bottom: var(--cu-stroke-1) solid var(--cu-color-border-subtle); }
    .held th { font-weight: inherit; padding-inline-start: calc(var(--cu-row-padding-x) + var(--cu-row-cell-padding-x)); }
    .held td:last-child { padding-inline-end: calc(var(--cu-row-padding-x) + var(--cu-row-cell-padding-x)); }
    .held .figure { text-align: end; }
    .held .name { display: block; }
  `,
  template: `
    @for (a of accounts(); track a.id) {
      <cu-account-group name="active-account" [selected]="a.selected ? 'true' : 'false'" [expanded]="a.expanded ? 'true' : 'false'"
        [readOnly]="a.readOnly ? 'true' : 'false'" [showChevron]="a.chevron"
        [accountName]="a.name" [accountNumber]="a.number" [allocation]="a.mix" [balance]="a.balance"
        (selectedChange)="onSelected(a.id, $event)" (expandedChange)="onExpanded(a.id, $event)">
        @if (a.rmd) {
          <cu-badge badge tone="warning" icon="clock" [label]="a.rmd" />
        }
        @if (a.active && automated() && !rows().length) {
          <tbody><tr><td class="nothing cu-text-body muted">No recommendation: this account holds less than the amount.</td></tr></tbody>
        } @else if (a.active) {
          <thead><tr cu-fund-table-header></tr></thead>
          @for (row of rows(); track row.id) {
            <tbody cu-fund-row class="fund" tabindex="-1" [id]="'fund-' + row.id" [attr.aria-label]="row.name"
              [mode]="row.mode" [fundName]="row.name" [symbol]="row.id" [shares]="row.shares" [balance]="row.balance"
              [sellAmount]="row.amount" [showSellAmountInput]="!row.specId" [sellAll]="row.all" [method]="row.method"
              [estShortTermGains]="row.st" [estLongTermGains]="row.lt" [estTax]="row.tax"
              [impact]="row.impact" [impactStatus]="row.impactStatus"
              (sellAmountInput)="store.typeFundAmount(row.id, parse($event))"
              (sellAmountChange)="store.leaveFundAmount(row.id, $event, parse($event))"
              (sellAllChange)="store.sellAll(row.id, $event)"
              (sell)="sell(row.id)" (cancel)="cancel(row.id)"
              (editMethod)="store.dialog.set({ kind: 'method', fundId: row.id })" (fundPress)="store.openElsewhere()">
              @if (row.mode === 'automated') {
                <tr details>
                  <td colspan="10" class="sentence">
                    <span class="cu-text-small-italic muted">{{ row.sentence }}</span>
                    @if (row.direction) { <span class="direction cu-text-label muted">{{ row.direction }}</span> }
                  </td>
                </tr>
              } @else if (row.mode === 'active') {
                <tr cu-details-row details [columns]="10" [detailsText]="row.sentence"
                  [showDetailsText]="!!row.sentence && !row.error" [disabled]="!row.canOpen"
                  [expanded]="row.open ? 'true' : 'false'" (expandedChange)="store.toggleLots(row.id, $event === 'true')">
                  <ng-container badge>
                    @if (row.error) {
                      <span class="message cu-text-label-strong" role="alert">{{ row.error }}</span>
                    }
                    @if (row.direction) { <span class="direction cu-text-label muted">{{ row.direction }}</span> }
                    @if (row.saving) { <cu-badge tone="warning" icon="clock" [label]="row.saving" /> }
                    @if (row.tips.loss) { <app-tip tip="loss" /> }
                    @if (row.mark) { <span class="mark"></span> }
                    @if (row.tips.method) {
                      <span class="over method"><span class="ghost cu-text-eyebrow" aria-hidden="true">Cost basis method</span><app-tip tip="method" /></span>
                    }
                    @if (row.tips.impact) {
                      <span class="over impact">
                        <span class="label"><app-tip tip="impact" /><span class="ghost cu-text-eyebrow" aria-hidden="true">Impact</span></span>
                        <cu-figure class="ghost" aria-hidden="true" size="small" [value]="row.impact" />
                      </span>
                    }
                    @if (row.tips.lots) {
                      <span class="over lots"><app-tip tip="lots" /><span class="ghost cu-text-label" aria-hidden="true">Lot details</span><span class="chevron"></span></span>
                    }
                  </ng-container>
                  @if (row.open && row.fund) {
                    <app-fund-lots [fund]="row.fund" [holding]="row.holding" [result]="row.result" />
                  }
                </tr>
              }
            </tbody>
          }
        } @else if (a.expanded) {
          <thead class="sr-only"><tr><th scope="col">Fund</th><th scope="col">Shares</th><th scope="col">Class</th><th scope="col">Balance</th></tr></thead>
          <tbody class="held">
            @for (h of a.held; track h.symbol) {
              <tr>
                <th scope="row">
                  <span class="name cu-text-label muted">{{ h.name }}</span>
                  <cu-link size="md" [label]="h.symbol" (press)="store.openElsewhere()" />
                </th>
                <td class="figure cu-text-label-numeric muted">{{ h.shares }}</td>
                <td class="figure cu-text-label muted">{{ h.class }}</td>
                <td class="figure cu-text-body-strong-numeric">{{ h.balance }}</td>
              </tr>
            }
          </tbody>
        }
      </cu-account-group>
    }
  `,
})
export class Accounts {
  readonly store = inject(Store);
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  readonly parse = parseAmount;

  readonly automated = computed(() => this.store.draft().mode === 'automated');

  /** The account asked about, while the dialog asks: it looks chosen, and looks unchosen again if the answer is no. */
  private readonly asked = computed(() => {
    const d = this.store.dialog();
    return d?.kind === 'account' ? d.accountId : null;
  });

  readonly accounts = computed(() => {
    const d = this.store.draft();
    const asked = this.asked();
    const lotsOpen = d.openFund !== null;
    return this.store.portfolio().accounts.map((a) => {
      const active = a.account_id === d.accountId;
      const selected = a.account_id === (asked ?? d.accountId);
      return {
        id: a.account_id,
        active,
        selected,
        expanded: asked ? selected : active ? d.activeOpen : lotsOpen && d.viewing.includes(a.account_id),
        readOnly: lotsOpen && !active,
        chevron: d.mode === 'manual' && (active || lotsOpen),
        name: accountTypeLabel(a.account_type),
        number: a.masked_number,
        mix: accountAllocStr(a),
        balance: money(a.account_balance),
        rmd: a.rmd_record ? `Remaining ${a.rmd_record.tax_year} RMD: ${money(a.rmd_record.rmd_remaining)}` : null,
        held: a.holdings.filter((h) => h.current_balance > 0).map((h) => ({
          symbol: h.fund_id, name: h.fund_name, shares: `${shares3(h.total_shares)} shares`,
          class: assetClassWords(h.asset_class), balance: money(h.current_balance),
        })),
      };
    });
  });

  readonly rows = computed(() => {
    const account = this.store.account();
    const results = new Map(this.store.results().map((r) => [r.fund_id, r]));
    // A fund's sentence is about that fund: the whole sale's tax is in the band
    const context = { portfolio: this.store.portfolio(), accountType: account.account_type };
    const given = new Set<TipId>();
    const first = (tip: TipId, applies: boolean) => {
      if (!applies || given.has(tip)) return false;
      given.add(tip);
      return true;
    };
    const chosen = this.automated()
      ? account.holdings.filter((h) => results.has(h.fund_id)).map((h) => ({ holding: h, fund: undefined }))
      : this.bySelling(account);

    return chosen.map(({ holding, fund }) => {
      const result = results.get(holding.fund_id);
      const base = this.figures(holding, result, context);
      const mode: 'automated' | 'active' | 'inactive' = this.automated() ? 'automated' : fund ? 'active' : 'inactive';
      const active = mode === 'active';
      const open = active && this.store.draft().openFund === holding.fund_id;
      const specId = fund?.method === 'SpecID';
      const over = fund !== undefined && fundOver(fund, holding);
      return {
        ...base,
        id: holding.fund_id,
        name: holding.fund_name,
        shares: `${shares3(holding.total_shares)} shares`,
        balance: money(holding.current_balance),
        holding,
        result,
        fund,
        mode,
        specId,
        open,
        amount: !fund ? money(result?.sell_amount ?? 0) : specId ? money(result?.sell_amount ?? 0) : fund.text,
        all: fund !== undefined && (specId
          ? holding.lots.every((l) => fund.lots[l.lot_id] === l.shares)
          : fund.sell_amount > 0 && fund.sell_amount === holding.current_balance),
        method: fund ? methodLabel(toAccountingMethod(fund.method))
          : methodLabel(toAccountingMethod(fromAccountingMethod(result?.accounting_method ?? 'MinTax'))),
        canOpen: active && (specId || fund!.sell_amount > 0),
        mark: over && !specId,
        error: !over ? null : specId
          ? 'Enter no more shares than each lot has.'
          : `You hold ${money(holding.current_balance)} of this fund. Enter that or less.`,
        saving: active ? this.saving(account, holding, result) : null,
        tips: {
          method: first('method', active),
          impact: first('impact', active && overTarget(this.store.portfolio(), holding)),
          loss: first('loss', active && result !== undefined && lotTotals(result).gain_loss < 0),
          lots: first('lots', active),
        },
      };
    });
  });

  /** Every fund the account still holds, the ones being sold first, each part in the data file's order. */
  private bySelling(account: Account): { holding: FundHolding; fund: HandFund | undefined }[] {
    const all = account.holdings
      .filter((h) => h.current_balance > 0)
      .map((holding) => ({ holding, fund: this.store.draft().funds.find((f) => f.fund_id === holding.fund_id) }));
    return [...all.filter((x) => x.fund), ...all.filter((x) => !x.fund)];
  }

  private figures(holding: FundHolding, result: FundSaleResult | undefined, context: Parameters<typeof plainSummary>[1]) {
    if (!result) {
      return { st: DASH, lt: DASH, tax: DASH, impact: DASH, impactStatus: 'neutral' as const, direction: null, sentence: '' };
    }
    const impact = fundImpact(result, this.store.portfolio());
    const impactStatus = shownDirection(impact);
    return {
      st: signedMoney(result.est_st_gain_loss),
      lt: signedMoney(result.est_lt_gain_loss),
      tax: formatTaxFigure(result.est_tax_gross),
      impact: `${signedPoints(impact.change)} ${impact.label}`,
      impactStatus,
      direction: impactStatus === 'neutral' ? null : `Impact: ${impactStatus === 'toward' ? 'toward' : 'away from'} target`,
      sentence: plainSummary([result], context),
    };
  }

  /** The "Wait & save" badge's words, when a fund sold by hand sells shares from a lot worth waiting for, its lots open or not. */
  private saving(account: Account, holding: FundHolding, result: FundSaleResult | undefined): string | null {
    const saving = result ? savingByWaiting(result, holding, account.account_type, this.store.rates()).total : 0;
    return saving > 0 ? `Wait & save ${money(saving)}` : null;
  }

  onSelected(id: string, selected: 'true' | 'false'): void {
    if (selected === 'true') this.store.chooseAccount(id);
  }

  onExpanded(id: string, expanded: 'true' | 'false'): void {
    if (this.asked()) return;
    if (id === this.store.draft().accountId) this.store.setActiveOpen(expanded === 'true');
    else this.store.setViewing(id, expanded === 'true');
  }

  sell(id: string): void {
    this.store.sellFund(id);
    this.focusRow(id);
  }

  cancel(id: string): void {
    this.store.cancelFund(id);
    this.focusRow(id);
  }

  /** The row changes places and its button goes, so the focus goes to the row. */
  private focusRow(id: string): void {
    setTimeout(() => this.host.querySelector<HTMLElement>(`#fund-${id}`)?.focus());
  }
}
