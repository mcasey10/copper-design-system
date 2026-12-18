import { Component, computed, input, output } from '@angular/core';
import { AllocationStackedBar, ExpandableDetail, Figure, OrderFundRow, directionOf } from 'copper-angular';
import { formatTaxFigure } from '../engine/format';
import { methodLabel } from '../engine/manual';
import type { SaleLine } from '../engine/order';
import { EARLY_WITHDRAWAL_PENALTY_NOTE } from '../engine/plain-summary';
import type { TaxBreakdownDisplay } from '../engine/tax-breakdown-display';
import type { SaleView } from './sale';
import { gainWithTerm, money, percent1, shownDirection, signedMoney, signedPoints } from './words';

/** What Breakdown opens: the engine's steps of the tax. */
@Component({
  selector: 'app-breakdown',
  styles: `
    :host { display: block; }
    dl { display: flex; flex-direction: column; gap: var(--cu-space-8); margin: 0; }
    div { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 0 var(--cu-space-12); }
    .rule { padding-top: var(--cu-space-8); border-top: var(--cu-stroke-1) solid var(--cu-color-border-subtle); }
    dt, dd { margin: 0; }
    dd { margin-inline-start: auto; text-align: end; }
  `,
  template: `
    @let b = breakdown();
    @if (b.kind === 'roth_IRA') {
      <p class="plain cu-text-body">{{ b.note }}</p>
    } @else {
      <dl>
        @for (line of lines(); track line.label) {
          <div [class.rule]="line.rule">
            <dt [class]="line.strong ? 'cu-text-label-strong' : 'cu-text-label muted'">{{ line.label }}</dt>
            <dd [class]="line.strong ? 'cu-text-label-strong-numeric' : 'cu-text-label-numeric'">{{ line.value }}</dd>
          </div>
        }
      </dl>
    }
  `,
})
export class Breakdown {
  readonly breakdown = input.required<TaxBreakdownDisplay>();

  readonly lines = computed(() => {
    const b = this.breakdown();
    const line = (label: string, value: string, strong = false, rule = false) => ({ label, value, strong, rule });
    if (b.kind === 'taxable_brokerage') {
      return [
        line('Net short-term gain/loss', b.netSTLine),
        line('Net long-term gain/loss', b.netLTLine),
        line('Net taxable gain', b.netTaxableGainLine, true),
        line('Short-term tax', b.stTaxLine, false, true),
        line('Long-term tax', b.ltTaxLine),
        line('Total estimated tax', b.totalLine, true, true),
        line('Effective rate (for reference)', b.effectiveRateLine, false, true),
      ];
    }
    if (b.kind === 'traditional_IRA') {
      return [
        line('Ordinary income tax', b.taxLine, true),
        line('Effective rate (for reference)', b.effectiveRateLine, false, true),
      ];
    }
    return [];
  });
}

/** What Why? opens, on an IRA. */
@Component({
  selector: 'app-why',
  styles: ':host { display: block; }',
  template: `<p class="plain cu-text-body">{{ note }}</p>`,
})
export class Why {
  readonly note = EARLY_WITHDRAWAL_PENALTY_NOTE;
}

/**
 * A sale's tax worked out step by step, as Review order, Order submitted and an IRA's scenario show it: the lines of
 * Copper's Scenario card for the taxable account, and an IRA's own.
 */
@Component({
  selector: 'app-tax-lines',
  imports: [Breakdown, ExpandableDetail, Figure, Why],
  styles: `
    :host { display: block; }
    dl { margin: 0; }
    .line { display: flex; align-items: center; justify-content: space-between; gap: var(--cu-space-8);
      min-height: var(--cu-row-details-height); }
    .rule { border-top: var(--cu-stroke-1) solid var(--cu-color-border-subtle); }
    .more { display: flex; justify-content: flex-end; padding-bottom: var(--cu-space-8); }
    dt, dd { margin: 0; white-space: nowrap; }
  `,
  template: `
    <dl>
      @for (line of lines(); track line.label) {
        <div class="line" [class.rule]="line.rule">
          <dt [class]="(line.strong ? 'cu-text-body-strong' : 'cu-text-body') + (line.muted ? ' muted' : '')">{{ line.label }}</dt>
          <dd [class]="(line.strong ? 'cu-text-body-strong-numeric' : 'cu-text-body-numeric') + (line.muted ? ' muted' : '')">
            @if (line.signed) {
              <cu-figure size="medium" [direction]="directionOf(line.value)" [value]="line.value" />
            } @else {
              {{ line.value }}
            }
          </dd>
        </div>
        @if (line.more) {
          <div class="more">
            <dt class="sr-only">{{ line.more }}</dt>
            <dd>
              <cu-expandable-detail [label]="line.more">
                @if (line.more === 'Why?') {
                  <app-why />
                } @else {
                  <app-breakdown [breakdown]="view().breakdown" />
                }
              </cu-expandable-detail>
            </dd>
          </div>
        }
      }
    </dl>
  `,
})
export class TaxLines {
  readonly view = input.required<SaleView>();
  /** The words for a sale already made. */
  readonly realized = input(false);

  readonly directionOf = directionOf;

  readonly lines = computed(() => {
    const { figures: f } = this.view();
    const past = this.realized() ? ' realized' : '';
    interface Line { label: string; value: string; signed?: boolean; strong?: boolean; muted?: boolean; rule?: boolean; more?: string }
    const state: Line = { label: 'State tax', value: 'Not included', muted: true };
    const penalty: Line = { label: 'Early withdrawal penalty', value: 'N/A', muted: true, rule: true, more: 'Why?' };
    const gain: Line = { label: 'Est. gain/loss (no tax impact)', value: signedMoney(f.net_taxable_gain), signed: true };
    const tax = money(f.est_net_tax);
    const lines: Record<typeof f.account.account_type, Line[]> = {
      taxable_brokerage: [
        { label: `ST capital gains${past}`, value: signedMoney(f.st_capital_gains), signed: true },
        { label: `LT capital gains${past}`, value: signedMoney(f.lt_capital_gains), signed: true },
        { label: 'Losses harvested', value: signedMoney(f.losses_harvested), signed: true },
        { label: 'Net taxable gain', value: signedMoney(f.net_taxable_gain), strong: true, rule: true },
        { label: 'Federal tax (estimated)', value: tax },
        state,
        { label: 'Est. total tax', value: tax, strong: true, rule: true, more: 'Breakdown' },
      ],
      traditional_IRA: [
        gain,
        { label: 'Ordinary income tax (estimated)', value: tax },
        state,
        { label: 'Est. ordinary income tax', value: tax, strong: true, rule: true, more: 'Breakdown' },
        penalty,
      ],
      roth_IRA: [
        gain,
        { label: 'Federal tax (estimated)', value: tax },
        state,
        { label: 'Est. total tax', value: tax, strong: true, rule: true, more: 'Breakdown' },
        penalty,
      ],
    };
    return lines[f.account.account_type];
  });
}

type MixRow = 'current' | 'target' | 'after';

/** The mix of stocks, bonds and reserves as bars and as figures. */
@Component({
  selector: 'app-mix',
  imports: [AllocationStackedBar, Figure],
  styles: `
    :host { display: flex; flex-direction: column; gap: var(--cu-space-8); }
    table { width: 100%; border-collapse: collapse; }
    thead tr, tbody tr { height: var(--cu-row-details-height); }
    tbody tr { border-top: var(--cu-stroke-1) solid var(--cu-color-border-subtle); }
    th, td { padding: 0; text-align: end; }
    tbody th { width: var(--cu-size-160); text-align: start; }
    .gap { background: var(--cu-color-surface-muted); }
  `,
  template: `
    @for (row of rows(); track row; let first = $first) {
      <cu-allocation-stacked-bar
        [kind]="row" [showLegend]="first"
        [stocks]="value(row, 'stocks')" [bonds]="value(row, 'bonds')" [reserves]="value(row, 'reserves')" />
    }
    <table>
      <caption class="sr-only">Asset mix: current, after the sale and at target</caption>
      <thead>
        <tr>
          <td></td>
          @for (c of classes; track c.key) {
            <th scope="col" class="cu-text-eyebrow">{{ c.label }}</th>
          }
        </tr>
      </thead>
      <tbody>
        @for (row of rows(); track row) {
          <tr>
            <th scope="row" class="cu-text-label muted">{{ labels[row] }}</th>
            @for (c of classes; track c.key) {
              <td class="cu-text-label-numeric">{{ percent(value(row, c.key)) }}</td>
            }
          </tr>
        }
        @if (showGap()) {
          <tr class="gap">
            <th scope="row" class="cu-text-label muted-on-tint">Gap to target</th>
            @for (c of classes; track c.key) {
              @let gap = signedPoints(impact()[c.key].gap ?? 0);
              <td><cu-figure size="small" [direction]="gap === '0.0%' ? 'none' : 'away'" [value]="gap" /></td>
            }
          </tr>
        }
      </tbody>
    </table>
  `,
})
export class Mix {
  readonly impact = input.required<SaleView['impact']>();
  readonly rows = input<MixRow[]>(['current', 'target', 'after']);
  readonly showGap = input(false);

  readonly classes = [
    { key: 'stocks', label: 'Stocks' }, { key: 'bonds', label: 'Bonds' }, { key: 'reserves', label: 'Reserves' },
  ] as const;
  readonly labels: Record<MixRow, string> = { current: 'Current', target: 'Target', after: 'After sale' };
  readonly percent = percent1;
  readonly signedPoints = signedPoints;

  value(row: MixRow, key: 'stocks' | 'bonds' | 'reserves'): number {
    const m = this.impact()[key];
    return row === 'current' ? m.before : row === 'after' ? m.after : (m.target ?? 0);
  }
}

/** The widths of an order's columns: the gain or loss has room for both terms. */
export const ORDER_COLUMNS = `
  .method { width: calc(var(--cu-space-8) * 15); }
  .amount { width: calc(var(--cu-space-8) * 18); }
  .gain { width: calc(var(--cu-space-8) * 34); }
  .tax { width: calc(var(--cu-space-8) * 16); }
`;

/** An order's funds and their total: Copper's Order review table. */
@Component({
  selector: 'app-order-funds',
  imports: [OrderFundRow],
  styles: `:host { display: block; } table { width: 100%; border-collapse: separate; border-spacing: 0; table-layout: fixed; }
    ${ORDER_COLUMNS}`,
  template: `
    <table>
      <caption class="sr-only">{{ caption() }}</caption>
      <colgroup>
        <col /><col class="method" /><col class="amount" /><col class="gain" />
        @if (showTax()) { <col class="tax" /> }
      </colgroup>
      <thead><tr cu-order-fund-row kind="header" [showEstTax]="showTax()"></tr></thead>
      <tbody>
        @for (line of rows(); track line.symbol) {
          <tr cu-order-fund-row kind="row" [symbol]="line.symbol" [fundName]="line.name" [method]="line.method"
            [amount]="line.amount" [gainLoss]="line.gain" [estTax]="line.tax" [showEstTax]="showTax()"
            (fundPress)="fundPress.emit()"></tr>
        }
        <tr cu-order-fund-row kind="total" [amount]="total()" [showEstTax]="showTax()"></tr>
      </tbody>
    </table>
  `,
})
export class OrderFunds {
  readonly lines = input.required<SaleLine[]>();
  readonly total = input.required<string>();
  readonly caption = input.required<string>();
  readonly showTax = input(true);
  readonly fundPress = output<void>();

  readonly rows = computed(() => this.lines().map(orderRow));
}

export const orderRow = (l: SaleLine) => ({
  symbol: l.fund_id,
  name: l.fund_name,
  method: methodLabel(l.accounting_method),
  amount: money(l.sell_amount),
  gain: gainWithTerm(l.est_st_gain_loss, l.est_lt_gain_loss),
  tax: formatTaxFigure(l.est_tax_gross),
});

/** The band's two lines of impact, each with its direction in words as well as its color. */
export function impactLine(view: SaleView, key: 'stocks' | 'bonds', label: string): { text: string; status: 'toward' | 'away' | 'neutral' } {
  const change = view.impact[key];
  const status = shownDirection(change);
  return { text: `${signedPoints(change.change)} ${label}${status === 'neutral' ? '' : `, ${status}`}`, status };
}
