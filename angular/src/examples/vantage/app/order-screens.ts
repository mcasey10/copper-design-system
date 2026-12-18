import { Component, computed, inject } from '@angular/core';
import {
  Badge, Button, Link, Notice, OrderEntry, OrderFundRow, PageTitle, ProcessingTimeline, SummaryCard,
} from 'copper-angular';
import { taxOnRecord } from '../engine/order';
import { plainSummary } from '../engine/plain-summary';
import { saleImpact } from '../engine/target';
import { Mix, ORDER_COLUMNS, OrderFunds, TaxLines, orderRow } from './parts';
import { viewOf } from './sale';
import { AS_OF, Store } from './store';
import { Tip } from './tip';
import { SETTLEMENT, accountName, money, percent2, ratesText, signedMoney, usDate } from './words';

const TAX_YEAR = AS_OF.slice(0, 4);

/** Review order: the sale as it will be placed. */
@Component({
  selector: 'app-review',
  imports: [Button, OrderFunds, PageTitle, SummaryCard, TaxLines],
  styles: `
    :host { display: flex; flex-direction: column; gap: var(--cu-space-24); }
    .total { display: flex; align-items: baseline; justify-content: space-between; gap: var(--cu-space-16); }
    .pair { display: grid; grid-template-columns: 2fr 1fr; align-items: start; gap: var(--cu-space-24); }
    dl, dt, dd { margin: 0; }
    .proceeds div { display: flex; align-items: center; justify-content: space-between; min-height: var(--cu-row-details-height); }
    .proceeds .rule { border-top: var(--cu-stroke-1) solid var(--cu-color-border-subtle); }
    .facts { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--cu-space-24); }
    .facts div { display: flex; flex-direction: column; gap: var(--cu-space-4); }
    .actions { display: flex; align-items: center; gap: var(--cu-space-12); }
  `,
  template: `
    <cu-page-title title="Review order" [showModeToggle]="false" />
    @if (view(); as v) {
      @let f = v.figures;
      <cu-summary-card title="Order summary" [detail]="account()" [showDetail]="true">
        <p class="plain total">
          <span class="cu-text-body">Total sale amount</span>
          <span class="cu-text-title">{{ money(f.total_sale_amount) }}</span>
        </p>
        <p class="plain cu-text-body">{{ sentence() }}</p>
        <app-order-funds caption="Funds to be sold" [lines]="f.lines" [total]="money(f.total_sale_amount)" (fundPress)="store.openElsewhere()" />
      </cu-summary-card>
      <div class="pair">
        <cu-summary-card title="Estimated tax"><app-tax-lines [view]="v" /></cu-summary-card>
        <cu-summary-card title="Estimated proceeds">
          <dl class="proceeds">
            <div><dt class="cu-text-body">Gross proceeds</dt><dd class="cu-text-body-numeric">{{ money(f.total_sale_amount) }}</dd></div>
            <div><dt class="cu-text-body">{{ taxLabel() }}</dt><dd class="cu-text-body-numeric">{{ taxTaken() }}</dd></div>
            <div class="rule"><dt class="cu-text-body-strong">Est. net proceeds</dt><dd class="cu-text-body-strong-numeric">{{ money(f.est_net_proceeds) }}</dd></div>
          </dl>
        </cu-summary-card>
      </div>
      <cu-summary-card title="Settlement">
        <dl class="facts">
          <div><dt class="cu-text-eyebrow muted">Destination</dt><dd class="cu-text-body">{{ account() }} settlement fund</dd></div>
          <div><dt class="cu-text-eyebrow muted">Estimated settlement</dt><dd class="cu-text-body">{{ settlement }}</dd></div>
          <div><dt class="cu-text-eyebrow muted">Tax year</dt><dd class="cu-text-body">{{ year }}</dd></div>
        </dl>
      </cu-summary-card>
      <p class="plain cu-text-small muted">All tax figures above are estimates based on federal rates only. State taxes are
        not included. For complex tax situations, a tax professional can help you evaluate these figures before executing.</p>
      <div class="actions">
        <cu-button kind="primary" label="Submit order" (press)="store.submitOrder()" />
        <cu-button kind="secondary" label="Cancel" (press)="store.cancelReview()" />
      </div>
    }
  `,
})
export class Review {
  readonly store = inject(Store);
  readonly money = money;
  readonly settlement = SETTLEMENT;
  readonly year = TAX_YEAR;

  readonly view = computed(() => {
    const review = this.store.review();
    return review ? viewOf(review.sale, this.store.portfolio(), this.store.rates()) : null;
  });
  readonly account = computed(() => {
    const v = this.view();
    return v ? accountName(v.figures.account) : '';
  });
  readonly sentence = computed(() => {
    const f = this.view()?.figures;
    return f ? plainSummary(f.lines, {
      portfolio: this.store.portfolio(), accountType: f.account.account_type, estNetTax: f.est_net_tax,
    }) : '';
  });
  readonly taxLabel = computed(() =>
    (this.view()?.figures.account.account_type === 'traditional_IRA' ? 'Est. ordinary income tax' : 'Est. federal tax'));
  readonly taxTaken = computed(() => {
    const tax = this.view()?.figures.est_net_tax ?? 0;
    return tax > 0 ? `−${money(tax)}` : money(0);
  });
}

/** Order submitted: what was sold, its tax, the mix it leaves, and what happens next. */
@Component({
  selector: 'app-submitted',
  imports: [Button, Link, Mix, Notice, OrderFunds, PageTitle, ProcessingTimeline, SummaryCard, TaxLines, Tip],
  styles: `
    :host { display: flex; flex-direction: column; gap: var(--cu-space-24); }
    .pair { display: grid; grid-template-columns: 1fr 1fr; align-items: start; gap: var(--cu-space-24); }
    .value { display: flex; align-items: baseline; justify-content: space-between; }
    .ytd { padding-top: var(--cu-space-12); border-top: var(--cu-stroke-1) solid var(--cu-color-border-subtle); }
    .actions { display: flex; align-items: center; gap: var(--cu-space-12); }
    .history { display: flex; align-items: center; gap: var(--cu-space-4); }
  `,
  template: `
    @if (store.submitted(); as s) {
      @let f = s.view.figures;
      @let t = s.transaction;
      <cu-page-title title="Order submitted" [showModeToggle]="false" />
      <cu-summary-card tone="success" title="Order submitted successfully" [showMessage]="true"
        [message]="'Your sell order has been placed and is being processed. Order number ' + t.transaction_id">
        <p class="plain cu-text-body">Estimated settlement: {{ settlement }} · Proceeds to {{ account() }} settlement fund</p>
        <p class="plain cu-text-body">{{ sentence() }}</p>
      </cu-summary-card>
      <cu-summary-card title="Order summary" [detail]="account()" [showDetail]="true">
        <app-order-funds caption="Funds sold" [lines]="f.lines" [total]="money(f.total_sale_amount)" [showTax]="false" (fundPress)="store.openElsewhere()" />
      </cu-summary-card>
      <div class="pair">
        <cu-summary-card title="Tax summary">
          @if (t.tax_savings_vs_fifo; as saved) {
            <cu-notice tone="success" [showTitle]="false"
              [body]="'You saved an estimated ' + money(saved) + ' against selling the oldest lots first.'" />
          }
          <app-tax-lines [view]="s.view" [realized]="true" />
          @if (taxable()) {
            <p class="plain ytd cu-text-label muted">Realized this year, with this sale: ST {{ money(t.cumulative_ytd_st_gains) }} · LT {{ money(t.cumulative_ytd_lt_gains) }}</p>
          }
        </cu-summary-card>
        <cu-summary-card title="Portfolio rebalancing impact">
          <p class="plain value">
            <span class="cu-text-body">Portfolio value after sale</span>
            <span class="cu-text-body-strong-numeric">{{ money(s.after.total_investable_balance) }}</span>
          </p>
          <app-mix [impact]="impact()!" [rows]="['current', 'after', 'target']" />
        </cu-summary-card>
      </div>
      <cu-summary-card title="What happens next"><cu-processing-timeline progress="1" [taxYear]="year" /></cu-summary-card>
      <div class="actions">
        <cu-button kind="primary" label="Start a new sale" (press)="store.openSell()" />
        <span class="history"><cu-link label="View transaction history" (press)="store.openHistory()" /><app-tip tip="history" /></span>
      </div>
    }
  `,
})
export class SubmittedScreen {
  readonly store = inject(Store);
  readonly money = money;
  readonly settlement = SETTLEMENT;
  readonly year = TAX_YEAR;

  readonly account = computed(() => {
    const s = this.store.submitted();
    return s ? accountName(s.view.figures.account) : '';
  });
  readonly taxable = computed(() => this.store.submitted()?.view.figures.account.account_type === 'taxable_brokerage');
  readonly impact = computed(() => {
    const s = this.store.submitted();
    return s ? saleImpact(s.view.sale.allocation_impact, s.before) : null;
  });
  readonly sentence = computed(() => {
    const s = this.store.submitted();
    return s ? plainSummary(s.view.figures.lines, {
      portfolio: s.before, accountType: s.view.figures.account.account_type, estNetTax: s.view.figures.est_net_tax, past: true,
    }) : '';
  });
}

/** Transaction history: the year so far, and every order placed. */
@Component({
  selector: 'app-history',
  imports: [Badge, Link, OrderEntry, OrderFundRow, PageTitle, SummaryCard],
  styles: `
    :host { display: flex; flex-direction: column; gap: var(--cu-space-24); }
    dl { display: flex; gap: var(--cu-space-40); margin: 0; }
    dl div { display: flex; flex-direction: column; gap: var(--cu-space-4); }
    dt, dd { margin: 0; }
    cu-order-entry + cu-order-entry { padding-top: var(--cu-space-16); border-top: var(--cu-stroke-1) solid var(--cu-color-border-default); }
    ${ORDER_COLUMNS}
  `,
  template: `
    <cu-page-title title="Transaction history" [showModeToggle]="false" />
    <cu-summary-card title="Year to date" [detail]="yearDetail()" [showDetail]="true">
      <dl>
        <div><dt class="cu-text-eyebrow muted">YTD ST realized</dt><dd class="cu-text-heading">{{ st() }}</dd></div>
        <div><dt class="cu-text-eyebrow muted">YTD LT realized</dt><dd class="cu-text-heading">{{ lt() }}</dd></div>
        <div><dt class="cu-text-eyebrow muted">Est. total tax YTD</dt><dd class="cu-text-heading">{{ tax() }}</dd></div>
      </dl>
    </cu-summary-card>
    <cu-summary-card title="Transactions" [detail]="count()" [showDetail]="entries().length > 0">
      @for (t of entries(); track t.number) {
        <cu-order-entry [date]="t.date" [orderNumber]="t.number" [totalSold]="t.total" [netTaxableGain]="t.gain"
          [estNetTax]="t.tax" [effectiveRate]="t.rate" [settlement]="t.settlement">
          <cu-badge status tone="success" icon="check" label="Executed" />
          <colgroup><col /><col class="method" /><col class="amount" /><col class="gain" /><col class="tax" /></colgroup>
          <thead><tr cu-order-fund-row kind="header"></tr></thead>
          <tbody>
            @for (f of t.funds; track f.symbol) {
              <tr cu-order-fund-row kind="row" [symbol]="f.symbol" [fundName]="f.name" [method]="f.method" [amount]="f.amount"
                [gainLoss]="f.gain" [estTax]="f.tax" (fundPress)="store.openElsewhere()"></tr>
            }
          </tbody>
        </cu-order-entry>
      } @empty {
        <p class="plain cu-text-body muted">No transactions yet</p>
      }
    </cu-summary-card>
    <div><cu-link label="Back to Fund Selection" (press)="store.backToFunds()" /></div>
  `,
})
export class History {
  readonly store = inject(Store);

  readonly yearDetail = computed(() => `Tax year ${TAX_YEAR} · ${ratesText(this.store.rates())}`);
  readonly st = computed(() => money(this.store.portfolio().ytd_gains_record?.st_gains_realized_ytd ?? 0));
  readonly lt = computed(() => money(this.store.portfolio().ytd_gains_record?.lt_gains_realized_ytd ?? 0));
  readonly tax = computed(() => money(taxOnRecord(this.store.history())));
  readonly count = computed(() => {
    const n = this.store.history().length;
    return n === 1 ? '1 transaction' : `${n} transactions`;
  });

  readonly entries = computed(() => [...this.store.history()].reverse().map((t) => {
    const account = this.store.portfolio().accounts.find((a) => a.account_id === t.account_id);
    return {
      number: t.transaction_id,
      date: usDate(t.committed_timestamp),
      funds: t.lines.map(orderRow),
      total: money(t.target_sale_amount),
      // Nothing an IRA sells makes a taxable gain
      gain: t.account_type === 'taxable_brokerage' ? signedMoney(t.net_taxable_gain) : 'N/A',
      tax: money(t.est_tax_at_active_rate),
      rate: percent2(t.effective_rate),
      settlement: `Proceeds settled to ${account ? accountName(account) : ''} settlement fund · ${SETTLEMENT}`,
    };
  }));
}

/** Where every link this example doesn't build goes. */
@Component({
  selector: 'app-elsewhere',
  imports: [Link, PageTitle],
  styles: ':host { display: flex; flex-direction: column; align-items: flex-start; gap: var(--cu-space-16); }',
  template: `
    <cu-page-title title="Not in this example" [showModeToggle]="false" />
    <p class="plain cu-text-body">This example covers Sell & Rebalance. The rest of the site isn't built.</p>
    <cu-link label="Back" (press)="store.back()" />
  `,
})
export class Elsewhere {
  readonly store = inject(Store);
}
