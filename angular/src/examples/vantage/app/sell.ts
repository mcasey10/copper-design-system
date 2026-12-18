import { Component, ElementRef, computed, effect, inject, signal, untracked, viewChild } from '@angular/core';
import { AmountInput, Button, Link, Notice, PageTitle, SegmentedControl, SummaryBanner } from 'copper-angular';
import { Accounts } from './accounts';
import { Breakdown, Why, impactLine } from './parts';
import { Store } from './store';
import { Tip } from './tip';
import { DASH, accountInSentence, money, parseAmount, percent1, ratesText, signedMoney, wholeRate, type TipId } from './words';

/** Where funds are chosen: Entry, Automated, Manual and Lot detail. */
@Component({
  selector: 'app-sell',
  imports: [Accounts, AmountInput, Breakdown, Button, Link, Notice, PageTitle, SegmentedControl, SummaryBanner, Tip, Why],
  styles: `
    :host { display: flex; flex-direction: column; gap: var(--cu-space-24); }
    .title, .row, .actions, .field, .priority .label { display: flex; align-items: center; }
    .title { gap: var(--cu-space-4); }
    .title cu-page-title { flex: 1; }
    .row { align-items: flex-start; justify-content: space-between; gap: var(--cu-space-24); }
    /* The button sits beside the field itself, under the line of the label */
    .field { align-items: flex-start; gap: var(--cu-space-12); }
    .field .button { display: flex; padding-top: calc(var(--cu-size-16) + var(--cu-field-gap)); }
    .priority { display: flex; flex-direction: column; align-items: flex-start; gap: var(--cu-field-gap); }
    .priority .label { height: var(--cu-size-16); gap: var(--cu-space-4); }
    .band { position: relative; }
    /* The band has no place for a beacon: this lies over it, its columns and its paddings the band's own */
    .beacons { position: absolute; inset: 0; box-sizing: border-box; display: flex; align-items: flex-start;
      padding: var(--cu-space-16) var(--cu-space-24); pointer-events: none; }
    .beacons > span { display: flex; align-items: center; gap: var(--cu-space-4); flex: 1 1 0; min-width: 0;
      height: var(--cu-size-16); padding: 0 var(--cu-space-12); white-space: nowrap; }
    .beacons app-tip { pointer-events: auto; }
    .ghost { visibility: hidden; }
    .actions { gap: var(--cu-space-12); min-height: var(--cu-control-height); }
    .actions .ways { display: flex; align-items: center; gap: var(--cu-space-12); margin-inline-start: auto; }
  `,
  template: `
    <div class="title">
      <cu-page-title title="Sell & Rebalance" [showCoachMark]="false" [mode]="mode()" (modeChange)="onMode($event)" />
      <app-tip tip="modes" />
    </div>

    @if (draft().mode === 'automated') {
      <div class="row">
        <div #amountRow class="field" role="group" [attr.aria-label]="entry() ? 'Amount to sell' : 'Total sell amount'"
          (keydown.enter)="onEnter($event)">
          <cu-amount-input unit="dollars" [label]="entry() ? 'How much would you like to sell?' : 'Total sell amount'"
            [showHelper]="amountError() !== null" [invalid]="amountError() !== null" [helper]="amountError() ?? ''"
            [value]="draft().amountText" (valueInput)="store.typeAmount(parse($event))" (valueChange)="store.leaveAmount($event, parse($event))" />
          <span class="button">
            <cu-button [kind]="entry() ? 'primary' : 'secondary'" [label]="entry() ? 'Get recommendation' : 'Recalculate'"
              [disabled]="!store.canApplyAmount()" (press)="apply()" />
          </span>
        </div>
        @if (!entry()) {
          <div class="priority">
            <span class="label"><span class="cu-text-label" aria-hidden="true">Optimization priority</span><app-tip tip="priority" /></span>
            <cu-segmented-control size="sm" label="Optimization priority" label1="Tax-first" label2="Balance-first"
              [selected]="draft().priority === 'tax-first' ? 'first' : 'second'"
              (selectedChange)="store.setPriority($event === 'first' ? 'tax-first' : 'balance-first')" />
          </div>
        }
      </div>
    }

    @if (entry()) {
      <p class="plain cu-text-body muted">Enter the amount you'd like to raise from your portfolio. We'll generate a fund sell
        recommendation that minimizes your tax impact while keeping your portfolio on target.</p>
    } @else {
      @let b = band();
      <div class="band">
        <cu-summary-banner [accountType]="b.type" [saleTotal]="b.total" [saleShare]="b.share" [taxBracket]="b.bracket"
          [incomeTaxRate]="b.incomeRate" [ytdShortTerm]="b.ytdST" [ytdLongTerm]="b.ytdLT"
          [estShortTermGains]="b.st" [estLongTermGains]="b.lt" [estGainLoss]="b.gain" [estTax]="b.tax" penalty="N/A"
          [impact1]="b.stocks.text" [impact1Status]="b.stocks.status" [impact2]="b.bonds.text" [impact2Status]="b.bonds.status"
          [showBreakdown]="store.view() !== null"
          (change)="store.dialog.set({ kind: 'tax' })" (targetAllocation)="store.dialog.set({ kind: 'target' })">
          @if (store.view(); as view) {
            <app-breakdown ngProjectAs="[breakdown]" [breakdown]="view.breakdown" />
          }
          <app-why why />
        </cu-summary-banner>
        <div class="beacons">
          @for (column of beacons(); track $index) {
            <span>
              @if (column) {
                <span class="ghost cu-text-eyebrow" aria-hidden="true">{{ column.label }}</span><app-tip [tip]="column.tip" />
              }
            </span>
          }
        </div>
      </div>

      @if (shortage(); as words) {
        <cu-notice tone="neutral" [showTitle]="false" [body]="words" />
      }

      <app-accounts />

      <div class="actions">
        @if (store.canReset()) {
          <cu-link label="Reset to system recommendation" (press)="store.dialog.set({ kind: 'reset' })" />
        }
        @if (!store.hasError()) {
          <div class="ways">
            @if (store.withoutLots().length) {
              <p class="plain cu-text-body muted">Enter lot quantities for all Spec ID funds before reviewing your order.</p>
            }
            <cu-button kind="primary" label="Review order" [disabled]="!store.canGoOn()" (press)="store.reviewSale()" />
            <cu-button kind="secondary" label="Go to Scenario Analysis" [disabled]="!store.canGoOn()" (press)="store.goToScenarios()" />
            @if (draft().mode === 'automated') { <app-tip tip="scenarios" /> }
          </div>
        }
      </div>
    }
    <p class="sr-only" role="status">{{ said() }}</p>
  `,
})
export class Sell {
  readonly store = inject(Store);
  readonly draft = this.store.draft;
  readonly parse = parseAmount;
  readonly entry = computed(() => this.store.screen() === 'entry');

  private readonly amountRow = viewChild<ElementRef<HTMLElement>>('amountRow');

  /** While the dialog asks, the control shows the mode pressed; if the answer is no it goes back. */
  readonly mode = computed(() => (this.draft().mode === 'automated' || this.store.dialog()?.kind === 'switch' ? 'first' : 'second'));

  /** Marked until a different amount is typed. */
  readonly amountError = computed(() => {
    const d = this.draft();
    if (d.mode !== 'automated' || !this.store.overBalance() || d.typed !== d.amount) return null;
    const a = this.store.account();
    return `The ${accountInSentence(a.account_type)} holds ${money(a.account_balance)}. Enter that or less.`;
  });

  /** Manual, opened on an account that holds less than the sale's total: no fund can be filled in for it. */
  readonly shortage = computed(() => {
    const d = this.draft();
    if (d.mode !== 'manual' || !this.store.overBalance() || d.funds.length) return null;
    const a = this.store.account();
    return `The ${accountInSentence(a.account_type)} holds ${money(a.account_balance)}, less than the ${money(d.amount ?? 0)} of this sale, so no funds are filled in.`;
  });

  readonly band = computed(() => {
    const p = this.store.portfolio();
    const rates = this.store.rates();
    const view = this.store.view();
    const f = view?.figures;
    const type = this.store.account().account_type;
    const none = (label: string) => ({ text: `${DASH} ${label}`, status: 'neutral' as const });
    return {
      type: type === 'taxable_brokerage' ? 'taxable' as const : type === 'traditional_IRA' ? 'traditional IRA' as const : 'Roth IRA' as const,
      total: f ? money(f.total_sale_amount) : DASH,
      share: f ? `${percent1(f.share_of_portfolio)} of ${money(p.total_investable_balance)}` : '0.0% of portfolio',
      bracket: ratesText(rates),
      incomeRate: wholeRate(rates.st_rate),
      ytdST: `ST ${money(p.ytd_gains_record?.st_gains_realized_ytd ?? 0)}`,
      ytdLT: `LT ${money(p.ytd_gains_record?.lt_gains_realized_ytd ?? 0)}`,
      st: view ? signedMoney(view.net.netSTGain) : DASH,
      lt: view ? signedMoney(view.net.netLTGain) : DASH,
      gain: f ? signedMoney(f.net_taxable_gain) : DASH,
      tax: f ? money(f.est_net_tax) : DASH,
      stocks: view ? impactLine(view, 'stocks', 'Stocks') : none('Stocks'),
      bonds: view ? impactLine(view, 'bonds', 'Bonds') : none('Bonds'),
    };
  });

  /** The band's columns that have a tip, each with the label its beacon follows. */
  readonly beacons = computed<({ tip: TipId; label: string } | null)[]>(() => {
    const type = this.band().type;
    const automated = this.draft().mode === 'automated';
    if (type === 'taxable') {
      return automated
        ? [null, { tip: 'bracket', label: 'Tax bracket' }, { tip: 'ytd', label: 'YTD realized' }, null, null, null, null]
        : [null, null, null, null, null, { tip: 'tax', label: 'Est. net tax' }, null];
    }
    const ira = type === 'traditional IRA';
    return automated
      ? [null, ira ? { tip: 'bracket', label: 'Ordinary income rate' } : null, null, null, null, null]
      : [null, null, null, { tip: 'tax', label: ira ? 'Est. ordinary income tax' : 'Est. net tax' }, null, null];
  });

  /** The sale in a few words, for a screen reader: said once the typing has stopped, and not when a screen opens. */
  private readonly summary = computed(() => {
    const f = this.store.view()?.figures;
    return f ? `Sale total ${money(f.total_sale_amount)}. Estimated net tax ${money(f.est_net_tax)}. Estimated gain or loss ${signedMoney(f.net_taxable_gain)}.` : 'No sale total.';
  });
  readonly said = signal('');

  constructor() {
    let last = untracked(this.summary);
    effect((onCleanup) => {
      const now = this.summary();
      if (now === last) return;
      const timer = setTimeout(() => {
        last = now;
        this.said.set(now);
      }, 700);
      onCleanup(() => clearTimeout(timer));
    });
  }

  onMode(mode: 'first' | 'second'): void {
    this.store.chooseMode(mode === 'first' ? 'automated' : 'manual');
  }

  /** Enter in the field does what its button does. On the button, the button does it. */
  onEnter(event: Event): void {
    if (event.target instanceof HTMLInputElement) this.store.applyAmount();
  }

  /** The button can't be pressed again for the same amount, so the focus goes back to the amount. */
  apply(): void {
    this.store.applyAmount();
    setTimeout(() => this.amountRow()?.nativeElement.querySelector('input')?.focus());
  }
}
