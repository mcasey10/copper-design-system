import { Component, computed, inject, input } from '@angular/core';
import { LotDetailHeader, LotDetailRow, LotDetailTotals, LotDetailsTable } from 'copper-angular';
import { gainPerShare, lotTotals } from '../engine/manual';
import type { FundHolding, FundSaleResult, Lot } from '../engine/types';
import { lotOver, waitingSaving, type HandFund } from './sale';
import { AS_OF, Store } from './store';
import { Tip } from './tip';
import { money, parseAmount, shares3, signedMoney, usDate } from './words';

/** Lot detail: a fund's lots by term, the shares to sell from each, and their totals. */
@Component({
  selector: 'app-fund-lots',
  imports: [LotDetailHeader, LotDetailRow, LotDetailTotals, LotDetailsTable, Tip],
  styles: `
    :host { display: block; }
    .average { width: 100%; border-collapse: separate; border-spacing: 0; table-layout: fixed; }
    .average caption span { display: flex; align-items: center; height: var(--cu-row-nested-header-height); }

    /* A row of our own under a lot, for what the lot's row has no place for: a message, a mark on its field, a tip */
    .under tr { position: relative; }
    .under td { padding: 0; }
    .message { padding: var(--cu-space-4) calc(var(--cu-row-padding-x) + var(--cu-row-cell-padding-x)) var(--cu-space-8);
      color: var(--cu-color-status-critical); }
    .mark { position: absolute; box-sizing: border-box; pointer-events: none;
      inset-inline-start: calc(var(--cu-row-padding-x) + var(--cu-row-cell-padding-x));
      width: var(--cu-size-120); height: var(--cu-field-height-sm);
      bottom: calc(100% + (var(--cu-row-nested-height) - var(--cu-field-height-sm)) / 2);
      border: var(--cu-stroke-2) solid var(--cu-color-status-critical); border-radius: var(--cu-radius-sm); }
    .mark.waiting { bottom: calc(100% + var(--cu-row-details-height) + (var(--cu-row-nested-height) - var(--cu-field-height-sm)) / 2); }
    .tip { position: absolute; display: flex; align-items: center; height: var(--cu-row-details-height); bottom: 100%;
      inset-inline-end: calc(var(--cu-row-padding-x) + var(--cu-row-cell-padding-x)); }
  `,
  template: `
    @if (fund().method === 'AvgCost') {
      <table class="average">
        <caption class="cu-text-small-strong"><span>Whole holding, at average cost</span></caption>
        <thead><tr cu-lot-detail-header></tr></thead>
        @if (totals(); as t) {
          <tbody cu-lot-detail-row [showSharesInput]="false" [sharesToSell]="shares3(t.shares)"
            [sharesOwned]="shares3(holding().total_shares)" [totalCost]="money(t.cost)"
            [direction]="t.gain_loss < 0 ? 'loss' : 'gain'" [estGainLoss]="signedMoney(t.gain_loss)"
            [perShare]="signedMoney(t.gain_loss_per_share)" [estProceeds]="money(t.proceeds)"
            dateAcquired="Average cost"></tbody>
        }
      </table>
    } @else {
      @for (group of groups(); track group.term) {
        <table cu-lot-details-table [term]="group.term">
          @for (row of group.rows; track row.id) {
            <tbody cu-lot-detail-row [showSharesInput]="specId()" [sharesToSell]="row.text" [all]="row.all"
              [sharesOwned]="row.owned" [totalCost]="row.cost" [direction]="row.direction" [estGainLoss]="row.gain"
              [perShare]="row.perShare" [estProceeds]="row.proceeds" [dateAcquired]="row.date"
              [notice]="row.waiting ? 'hold-period' : 'none'" [noticeText]="row.waiting ?? ''"
              (sharesToSellInput)="store.typeLot(holding().fund_id, row.id, parse($event))"
              (sharesToSellChange)="onShares(row.lot, $event)" (allChange)="onAll(row.lot, $event)"></tbody>
            @if (row.over || row.tip) {
              <tbody class="under">
                <tr>
                  <td colspan="7">
                    @if (row.tip) {
                      <div class="tip"><app-tip tip="waiting" [days]="row.lot.days_to_lt_conversion ?? 0" /></div>
                    }
                    @if (row.over) {
                      <div class="mark" [class.waiting]="row.waiting !== null"></div>
                      <p class="message plain cu-text-label-strong" role="alert">This lot has {{ row.owned }} shares. Enter that or fewer.</p>
                    }
                  </td>
                </tr>
              </tbody>
            }
          }
        </table>
      }
    }
    @if (totals(); as t) {
      <table cu-lot-detail-totals [direction]="t.gain_loss < 0 ? 'loss' : t.gain_loss > 0 ? 'gain' : 'none'"
        [sharesToSell]="shares3(t.shares)" [totalCost]="money(t.cost)" [estGainLoss]="signedMoney(t.gain_loss)"
        [estProceeds]="money(t.proceeds)" [priceAsOf]="priceAsOf" [pricePerShare]="price()"></table>
    }
  `,
})
export class FundLots {
  readonly store = inject(Store);
  readonly fund = input.required<HandFund>();
  readonly holding = input.required<FundHolding>();
  readonly result = input<FundSaleResult>();

  readonly money = money;
  readonly signedMoney = signedMoney;
  readonly shares3 = shares3;
  readonly parse = parseAmount;
  readonly priceAsOf = `Price as of ${usDate(AS_OF)}`;

  readonly specId = computed(() => this.fund().method === 'SpecID');
  readonly totals = computed(() => {
    const result = this.result();
    return result ? lotTotals(result) : null;
  });
  readonly price = computed(() => `${money(this.holding().lots[0]?.current_nav ?? 0)} per share`);

  readonly groups = computed(() => {
    const sold = new Map((this.result()?.lots_sold ?? []).map((l) => [l.lot_id, l.shares_to_sell]));
    const fund = this.fund();
    let tipGiven = false;
    return (['long-term', 'short-term'] as const).map((term) => ({
      term,
      rows: this.holding().lots.filter((l) => (l.holding_period === 'LT') === (term === 'long-term')).map((lot) => {
        const waits = waitingSaving(this.store.portfolio(), this.store.account(), this.holding(), lot, this.store.rates());
        const tip = waits !== null && !tipGiven;
        tipGiven ||= tip;
        const chosen = fund.lots[lot.lot_id] ?? 0;
        return {
          id: lot.lot_id,
          lot,
          text: this.specId() ? (fund.lotText[lot.lot_id] ?? shares3(0)) : shares3(sold.get(lot.lot_id) ?? 0),
          all: chosen > 0 && chosen === lot.shares,
          over: this.specId() && lotOver(lot, chosen),
          owned: shares3(lot.shares),
          cost: money(lot.total_cost_basis),
          direction: lot.unrealized_gain_loss < 0 ? 'loss' as const : 'gain' as const,
          gain: signedMoney(lot.unrealized_gain_loss),
          perShare: signedMoney(gainPerShare(lot)),
          proceeds: money(lot.current_value),
          date: usDate(lot.acquisition_date),
          waiting: waits === null ? null
            : `Your estimated tax goes down by ${money(waits)} if you wait until this lot becomes long-term, in ${lot.days_to_lt_conversion} days.`,
          tip,
        };
      }),
    })).filter((g) => g.rows.length > 0);
  });

  onShares(lot: Lot, text: string): void {
    this.store.leaveLot(this.holding().fund_id, lot.lot_id, text, parseAmount(text));
  }

  onAll(lot: Lot, all: boolean): void {
    const shares = all ? lot.shares : 0;
    this.store.leaveLot(this.holding().fund_id, lot.lot_id, shares3(shares), shares);
  }
}
