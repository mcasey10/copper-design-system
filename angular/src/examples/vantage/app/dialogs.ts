import { Component, ElementRef, computed, effect, inject, signal, untracked, viewChild } from '@angular/core';
import { AllocationStackedBar, AmountInput, Button, Dialog, Radio, SegmentedControl } from 'copper-angular';
import { canChooseLots } from '../engine/manual';
import {
  FILING_STATUS_LABELS, TAX_BRACKETS_2026, formatIncomeRange, type FilingStatus,
} from '../engine/tax-brackets-2026';
import type { CostBasisMethod } from '../engine/types';
import { findAccount, findHolding } from './sale';
import { AS_OF, Store, type DialogState } from './store';
import { Tip } from './tip';
import { DEMO_DATE, METHODS, accountInSentence, parseAmount, ratesText, usDate, wholeRate } from './words';

type Kind = DialogState['kind'];

/** Every dialog but Demo settings. Each stays on the page, closed, so the focus goes back where it was. */
@Component({
  selector: 'app-dialogs',
  imports: [AllocationStackedBar, AmountInput, Button, Dialog, Radio],
  styles: `
    h3 { margin: 0; }
    .group { display: flex; flex-direction: column; gap: var(--cu-space-8); }
    .across { display: flex; gap: var(--cu-space-24); }
    .list { border: var(--cu-stroke-1) solid var(--cu-color-border-subtle); border-radius: var(--cu-radius-sm); }
    .option { display: flex; align-items: center; justify-content: space-between; gap: var(--cu-space-16);
      min-height: var(--cu-size-32); padding: 0 var(--cu-space-12); }
    .option + .option { border-top: var(--cu-stroke-1) solid var(--cu-color-border-subtle); }
    .option.chosen { background: var(--cu-color-surface-selected); }
    .summary { padding: var(--cu-space-12); background: var(--cu-color-surface-muted); border-radius: var(--cu-radius-sm); }
    .share { display: flex; align-items: center; justify-content: space-between; }
    .share span { display: flex; align-items: center; gap: var(--cu-space-8); }
    .dot { width: var(--cu-size-8); height: var(--cu-size-8); border-radius: var(--cu-radius-pill); }
    .stocks { background: var(--cu-color-chart-equity); }
    .bonds { background: var(--cu-color-chart-bonds); }
    .reserves { background: var(--cu-color-chart-reserves); }
    .wrong { color: var(--cu-color-status-critical); }
    .method { display: grid; grid-template-columns: 1fr 1fr; align-items: center; gap: var(--cu-space-16);
      padding: var(--cu-space-12); }
    .method + .method { border-top: var(--cu-stroke-1) solid var(--cu-color-border-subtle); }
    .method.chosen { background: var(--cu-color-surface-selected); }
    .chosen .muted { color: var(--cu-color-text-muted-on-tint); }
  `,
  template: `
    <cu-dialog title="Change tax bracket" size="sm" primaryLabel="Apply" [primaryDisabled]="row() === null"
      [open]="kind() === 'tax'" (openChange)="close()" (primary)="applyTax()">
      <div class="group">
        <h3 class="cu-text-body-strong" id="filing-status">Filing status</h3>
        <div class="across" role="radiogroup" aria-labelledby="filing-status">
          @for (s of statuses; track s.id) {
            <cu-radio name="filing-status" [label]="s.label" [checked]="status() === s.id ? 'true' : 'false'" (checkedChange)="chooseStatus(s.id, $event)" />
          }
        </div>
        <p class="plain cu-text-label muted">Married Filing Separately isn't available here yet — real 2026 long-term capital
          gains brackets for that status weren't available to source, so it's excluded rather than estimated.</p>
      </div>
      @if (status()) {
        <div class="group">
          <h3 class="cu-text-body-strong" id="income-range">Income range</h3>
          <div class="list" role="radiogroup" aria-labelledby="income-range">
            @for (r of ranges(); track r.range; let i = $index) {
              <div class="option" [class.chosen]="row() === i">
                <cu-radio name="income-range" [label]="r.range" [checked]="row() === i ? 'true' : 'false'" (checkedChange)="chooseRow(i, $event)" />
                <span class="cu-text-label muted">{{ r.rates }}</span>
              </div>
            }
          </div>
        </div>
      }
      <div role="status">
        @if (newRates(); as rates) {
          <p class="plain summary cu-text-body">This will set your tax bracket to <strong class="cu-text-body-strong">{{ rates }}</strong>,
            replacing the current {{ currentRates() }}.</p>
        }
      </div>
    </cu-dialog>

    <cu-dialog title="Set target allocation" size="sm" primaryLabel="Save allocation" [primaryDisabled]="!totalsRight()"
      [open]="kind() === 'target'" (openChange)="close()" (primary)="applyTarget()">
      @if (kind() === 'target') {
        <p class="plain cu-text-body">Set your target asset mix. This will be used to evaluate portfolio balance when calculating
          sell recommendations.</p>
        <cu-allocation-stacked-bar kind="target" [showLabel]="false" [stocks]="shares().stocks" [bonds]="shares().bonds" [reserves]="shares().reserves" />
        <div class="group" (keydown.enter)="applyTarget()">
          @for (c of classes; track c.key) {
            <div class="share">
              <span class="cu-text-body"><i class="dot" [class]="'dot ' + c.key" aria-hidden="true"></i>{{ c.label }}</span>
              <cu-amount-input unit="percent" size="sm" [label]="c.label + ', percent'" [showLabel]="false" [showHelper]="false"
                [invalid]="!totalsRight()" [value]="targetText()[c.key]" (valueInput)="typeShare(c.key, $event)" (valueChange)="leaveShare(c.key, $event)" />
            </div>
          }
        </div>
        <p class="plain" role="status" [class]="totalsRight() ? 'cu-text-label muted' : 'cu-text-label-strong wrong'">Allocations must total 100%{{
          totalsRight() ? '' : ' (current: ' + total() + '%)' }}</p>
      }
    </cu-dialog>

    <cu-dialog title="Choose a cost basis method" size="lg" primaryLabel="Continue" [open]="kind() === 'method'"
      (openChange)="close()" (primary)="applyMethod()">
      <p class="plain cu-text-body">Cost basis is generally the price you paid for your shares of a security. The cost basis method
        you choose will help determine your gain or loss on the sale along with its tax implications.</p>
      <div role="radiogroup" aria-label="Cost basis method">
        @for (m of methods(); track m.id) {
          <div class="method" [class.chosen]="method() === m.id">
            <cu-radio name="cost-basis-method" [label]="m.name" [disabled]="m.unavailable" [checked]="method() === m.id ? 'true' : 'false'" (checkedChange)="chooseMethod(m.id, $event)" />
            <p class="plain cu-text-small muted">{{ m.text }}@if (m.unavailable) { <strong class="cu-text-small-strong"> Not available in a traditional IRA.</strong> }</p>
          </div>
        }
      </div>
    </cu-dialog>

    <cu-dialog title="Reset to system recommendation?" primaryLabel="Confirm reset" [open]="kind() === 'reset'"
      (openChange)="close()" (primary)="store.resetToRecommendation()">
      <p class="plain cu-text-body">Your manually entered amounts will be cleared and the system recommendation will be restored.</p>
    </cu-dialog>

    <!-- The dialog's own second button can't be told from its close button or Escape, which keep everything as it was -->
    <cu-dialog title="Switch to Automated mode?" primaryLabel="Save as scenario" [showSecondaryButton]="false"
      [primaryDisabled]="!store.canGoOn()" [open]="kind() === 'switch'" (openChange)="close()" (primary)="store.saveAndSwitch()">
      <p class="plain cu-text-body">You have entered sell amounts manually. Switching to Automated mode will replace your current
        entries with the system recommendation.</p>
      <div><cu-button kind="secondary" size="sm" label="Discard and switch" (press)="store.switchToAutomated()" /></div>
    </cu-dialog>

    <cu-dialog [title]="'Switch to the ' + askedAccount() + '?'" primaryLabel="Switch account" [open]="kind() === 'account'"
      (openChange)="close()" (primary)="switchAccount()">
      <p class="plain cu-text-body">The funds and amounts you entered will be lost. The sale starts again from this account's
        recommendation for the same total.</p>
    </cu-dialog>

    <cu-dialog tone="warning" [title]="'Delete ' + askedScenario() + '?'" primaryLabel="Delete" [open]="kind() === 'delete'"
      (openChange)="close()" (primary)="deleteScenario()">
      <p class="plain cu-text-body">This scenario will be permanently removed from your comparison.</p>
    </cu-dialog>
  `,
})
export class Dialogs {
  readonly store = inject(Store);
  readonly kind = computed<Kind | null>(() => this.store.dialog()?.kind ?? null);

  // Change tax bracket
  readonly statuses = (Object.keys(FILING_STATUS_LABELS) as FilingStatus[]).map((id) => ({ id, label: FILING_STATUS_LABELS[id] }));
  readonly status = signal<FilingStatus | null>(null);
  readonly row = signal<number | null>(null);
  readonly ranges = computed(() => {
    const status = this.status();
    return status ? TAX_BRACKETS_2026[status].map((r) => ({
      range: formatIncomeRange(r),
      rates: `${wholeRate(r.ordinaryRate)} ordinary / ${wholeRate(r.ltRate)} long-term`,
    })) : [];
  });
  readonly newRates = computed(() => {
    const status = this.status();
    const i = this.row();
    if (!status || i === null) return null;
    const r = TAX_BRACKETS_2026[status][i];
    return ratesText({ st_rate: r.ordinaryRate, lt_rate: r.ltRate });
  });
  readonly currentRates = computed(() => ratesText(this.store.rates()));

  // Set target allocation
  readonly classes = [
    { key: 'stocks', label: 'Stocks' }, { key: 'bonds', label: 'Bonds' }, { key: 'reserves', label: 'Reserves' },
  ] as const;
  readonly shares = signal({ stocks: 0, bonds: 0, reserves: 0 });
  readonly targetText = signal({ stocks: '', bonds: '', reserves: '' });
  readonly total = computed(() => this.shares().stocks + this.shares().bonds + this.shares().reserves);
  readonly totalsRight = computed(() => this.total() === 100);

  // Choose a cost basis method
  readonly method = signal<CostBasisMethod>('MinTax');
  readonly methods = computed(() => {
    const d = this.store.dialog();
    const holding = d?.kind === 'method' ? findHolding(this.store.account(), d.fundId) : undefined;
    return METHODS.map((m) => ({ ...m, unavailable: m.id === 'SpecID' && holding !== undefined && !canChooseLots(holding) }));
  });

  // The names the two questions ask about stay while their dialog closes
  readonly askedAccount = signal('');
  readonly askedScenario = signal('');

  constructor() {
    // Each dialog opens with the choices in use
    effect(() => {
      const d = this.store.dialog();
      untracked(() => {
        if (d?.kind === 'tax') {
          this.status.set(this.store.bracket()?.status ?? null);
          this.row.set(this.store.bracket()?.row ?? null);
        } else if (d?.kind === 'target') {
          const t = this.store.portfolio().target_allocation;
          const shares = {
            stocks: Math.round((t?.domestic_equity_pct ?? 0) + (t?.international_equity_pct ?? 0)),
            bonds: t?.domestic_bonds_pct ?? 0,
            reserves: t?.short_term_reserves_pct ?? 0,
          };
          this.shares.set(shares);
          this.targetText.set({ stocks: `${shares.stocks}%`, bonds: `${shares.bonds}%`, reserves: `${shares.reserves}%` });
        } else if (d?.kind === 'method') {
          this.method.set(this.store.draft().funds.find((f) => f.fund_id === d.fundId)?.method ?? 'MinTax');
        } else if (d?.kind === 'account') {
          this.askedAccount.set(accountInSentence(findAccount(this.store.portfolio(), d.accountId).account_type));
        } else if (d?.kind === 'delete') {
          this.askedScenario.set(`Scenario ${this.store.scenarios().findIndex((s) => s.recipe.id === d.scenarioId) + 1}`);
        }
      });
    });
  }

  close(): void {
    this.store.dialog.set(null);
  }

  chooseStatus(status: FilingStatus, checked: 'true' | 'false'): void {
    if (checked !== 'true' || this.status() === status) return;
    this.status.set(status);
    this.row.set(null);
  }

  chooseRow(i: number, checked: 'true' | 'false'): void {
    if (checked === 'true') this.row.set(i);
  }

  applyTax(): void {
    const status = this.status();
    const row = this.row();
    if (status && row !== null) this.store.setBracket({ status, row });
  }

  typeShare(key: 'stocks' | 'bonds' | 'reserves', text: string): void {
    this.shares.update((s) => ({ ...s, [key]: parseAmount(text) ?? 0 }));
  }

  leaveShare(key: 'stocks' | 'bonds' | 'reserves', text: string): void {
    this.typeShare(key, text);
    this.targetText.update((t) => ({ ...t, [key]: text }));
  }

  applyTarget(): void {
    const s = this.shares();
    if (this.totalsRight()) this.store.setTarget(s.stocks, s.bonds, s.reserves);
  }

  chooseMethod(method: CostBasisMethod, checked: 'true' | 'false'): void {
    if (checked === 'true') this.method.set(method);
  }

  applyMethod(): void {
    const d = this.store.dialog();
    if (d?.kind === 'method') this.store.setMethod(d.fundId, this.method());
  }

  switchAccount(): void {
    const d = this.store.dialog();
    if (d?.kind === 'account') this.store.moveTo(d.accountId);
  }

  deleteScenario(): void {
    const d = this.store.dialog();
    if (d?.kind === 'delete') this.store.deleteScenario(d.scenarioId);
  }
}

/** Demo settings: the look, the tips, and the way back to the start. */
@Component({
  selector: 'app-demo-settings',
  imports: [Button, Dialog, SegmentedControl, Tip],
  styles: `
    h3 { margin: 0; }
    section { display: flex; flex-direction: column; gap: var(--cu-space-8); padding-top: var(--cu-space-12);
      border-top: var(--cu-stroke-1) solid var(--cu-color-border-subtle); }
    .heading { display: flex; align-items: center; gap: var(--cu-space-4); min-height: var(--cu-size-24); }
    .choice { display: flex; align-items: center; justify-content: space-between; }
    .row { display: flex; align-items: center; gap: var(--cu-space-12); }
  `,
  template: `
    <cu-dialog title="Demo settings" size="sm" primaryLabel="Done" [showSecondaryButton]="false" [open]="open()"
      (openChange)="store.dialog.set(null)" (primary)="store.dialog.set(null)">
      <p class="plain cu-text-label muted">The accounts, funds and figures are fictional, and no order is placed. {{ demoDate }}</p>
      <section>
        <div class="heading"><h3 class="cu-text-body-strong">Appearance</h3><app-tip tip="appearance" /></div>
        <div class="choice">
          <span class="cu-text-body" aria-hidden="true">Theme</span>
          <cu-segmented-control size="sm" label="Theme" label1="Patina" label2="Reference"
            [selected]="store.theme() === 'patina' ? 'first' : 'second'" (selectedChange)="store.theme.set($event === 'first' ? 'patina' : 'reference')" />
        </div>
        <div class="choice">
          <span class="cu-text-body" aria-hidden="true">Density</span>
          <cu-segmented-control size="sm" label="Density" label1="Default" label2="Compact"
            [selected]="store.density() === 'default' ? 'first' : 'second'" (selectedChange)="store.density.set($event === 'first' ? 'default' : 'compact')" />
        </div>
      </section>
      <section>
        <h3 class="cu-text-body-strong">Coach marks</h3>
        <p class="plain cu-text-small muted">Closes every coach mark, as if Got it had been pressed on each.</p>
        <div class="row">
          <cu-button kind="secondary" size="sm" label="Clear all coach marks" (press)="clearTips()" />
          <span class="cu-text-label-strong" role="status">{{ cleared() ? 'All coach marks cleared' : '' }}</span>
        </div>
      </section>
      <section>
        <h3 class="cu-text-body-strong">Reset demo</h3>
        <p class="plain cu-text-small muted">Puts the portfolio, the target, the tax bracket, the coach marks, the theme and the
          density back to how they started, and clears the transactions and the scenarios.</p>
        @if (asking()) {
          <div #question class="row" role="group" tabindex="-1" aria-label="Reset all demo data? This can't be undone.">
            <p class="plain cu-text-body-strong">Reset all demo data? This can't be undone.</p>
          </div>
          <div class="row">
            <cu-button kind="primary" size="sm" label="Reset demo" (press)="store.resetDemo()" />
            <cu-button kind="secondary" size="sm" label="Cancel" (press)="ask(false)" />
          </div>
        } @else {
          <div #offer tabindex="-1" class="row"><cu-button kind="secondary" size="sm" label="Reset demo" (press)="ask(true)" /></div>
        }
      </section>
    </cu-dialog>
  `,
})
export class DemoSettings {
  readonly store = inject(Store);
  readonly demoDate = DEMO_DATE.replace('{date}', usDate(AS_OF));
  readonly open = computed(() => this.store.dialog()?.kind === 'demo');
  readonly asking = signal(false);
  readonly cleared = signal(false);
  private readonly question = viewChild<ElementRef<HTMLElement>>('question');
  private readonly offer = viewChild<ElementRef<HTMLElement>>('offer');

  constructor() {
    effect(() => {
      if (this.open()) {
        this.asking.set(false);
        this.cleared.set(false);
      }
    });
  }

  clearTips(): void {
    this.store.closeAllTips();
    this.cleared.set(true);
  }

  /** The button pressed goes, so the focus goes to what took its place. */
  ask(asking: boolean): void {
    this.asking.set(asking);
    setTimeout(() => (asking ? this.question() : this.offer())?.nativeElement.focus());
  }
}
