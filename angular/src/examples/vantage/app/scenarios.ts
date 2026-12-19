import { Component, computed, effect, inject, input, output, signal, untracked } from '@angular/core';
import { Badge, Button, Figure, KebabMenu, Link, Notice, PageTitle, ScenarioCard, directionOf } from 'copper-angular';
import { accountTypeLabel, formatTaxFigure } from '../engine/format';
import { methodLabel } from '../engine/manual';
import { Breakdown, Mix, TaxLines } from './parts';
import type { Scenario } from './sale';
import { MAX_SCENARIOS, Store } from './store';
import { accountName, money, percent2, ratesText, signedMoney, wholeRate } from './words';

const priorityWords = (s: Scenario) => (s.recipe.priority === 'tax-first' ? 'Tax-first' as const : 'Balance-first' as const);

const fundRows = (s: Scenario) => s.view.figures.lines.map((l) => ({
  symbol: l.fund_id,
  fundName: l.fund_name,
  method: methodLabel(l.accounting_method),
  amount: money(l.sell_amount),
  shortTerm: signedMoney(l.est_st_gain_loss),
  longTerm: signedMoney(l.est_lt_gain_loss),
  estTax: formatTaxFigure(l.est_tax_gross),
}));

/**
 * An IRA's scenario. Copper's Scenario card has the taxable account's tax lines only, so this one is ours: the same
 * parts in the same order, with an IRA's lines and Why?.
 */
@Component({
  selector: 'app-ira-scenario-card',
  imports: [Badge, Button, Figure, KebabMenu, Link, Mix, Notice, TaxLines],
  styles: `
    :host { display: block; min-width: var(--cu-size-448); }
    article { overflow: hidden; border: var(--cu-stroke-1) solid var(--cu-color-border-default);
      border-radius: var(--cu-radius-md); background: var(--cu-color-surface-raised); }
    header { display: flex; align-items: center; gap: var(--cu-space-8); min-height: var(--cu-row-nested-height);
      padding: 0 var(--cu-space-16); border-bottom: var(--cu-stroke-1) solid var(--cu-color-border-subtle);
      background: var(--cu-color-surface-subtle); }
    .titles { flex: 1 1 0; min-width: var(--cu-size-64); }
    h3, h4, header p { margin: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    section { padding: var(--cu-space-12) var(--cu-space-16); border-top: var(--cu-stroke-1) solid var(--cu-color-border-subtle); }
    section.funds { padding-block: 0; border-top: 0; }
    section.words { border-top: 0; }
    h4 { display: flex; align-items: center; height: var(--cu-row-details-height); }
    table { width: 100%; border-collapse: collapse; }
    th, td { padding: 0 0 0 var(--cu-space-8); text-align: start; white-space: nowrap; }
    th:first-child { padding: 0; }
    thead tr { height: var(--cu-row-details-height); }
    tbody tr { height: var(--cu-row-nested-height); border-top: var(--cu-stroke-1) solid var(--cu-color-border-subtle); }
    tbody th { width: 100%; max-width: 0; }
    tbody th span { display: block; overflow: hidden; text-overflow: ellipsis; }
    .figure { text-align: end; }
    footer { display: flex; justify-content: flex-end; gap: var(--cu-space-8); padding: var(--cu-space-16);
      border-top: var(--cu-stroke-1) solid var(--cu-color-border-subtle); }
  `,
  template: `
    @let s = scenario();
    <article [attr.aria-label]="name()">
      <header>
        <div class="titles">
          <h3 class="cu-text-body-strong">{{ name() }}</h3>
          <p class="cu-text-label muted-on-tint">{{ account() }}</p>
        </div>
        <cu-badge [tone]="s.recipe.mode === 'automated' ? 'info' : 'neutral'" icon="info" [showIcon]="false" [label]="badge()" />
        <cu-kebab-menu [items]="menu" [label]="'More options for ' + name()" (select)="$event === 0 ? duplicate.emit() : remove.emit()" />
      </header>
      <section class="funds">
        <table>
          <caption class="sr-only">Funds to sell</caption>
          <thead>
            <tr class="muted">
              <th scope="col" class="cu-text-eyebrow">Fund</th>
              <th scope="col" class="cu-text-eyebrow figure">Amount</th>
              <th scope="col" class="cu-text-eyebrow">Method</th>
              <th scope="col" class="cu-text-eyebrow figure">ST G/L</th>
              <th scope="col" class="cu-text-eyebrow figure">LT G/L</th>
              <th scope="col" class="cu-text-eyebrow figure">Est. tax</th>
            </tr>
          </thead>
          <tbody>
            @for (f of funds(); track f.symbol) {
              <tr>
                <th scope="row">
                  <cu-link size="md" [label]="f.symbol" (press)="fundPress.emit()" />
                  <span class="cu-text-caption muted">{{ f.fundName }}</span>
                </th>
                <td class="figure cu-text-label-strong-numeric">{{ f.amount }}</td>
                <td class="cu-text-label muted">{{ f.method }}</td>
                <td class="figure"><cu-figure size="small" [direction]="directionOf(f.shortTerm)" [value]="f.shortTerm" /></td>
                <td class="figure"><cu-figure size="small" [direction]="directionOf(f.longTerm)" [value]="f.longTerm" /></td>
                <td class="figure cu-text-label-strong-numeric">{{ f.estTax }}</td>
              </tr>
            }
          </tbody>
        </table>
      </section>
      <section>
        <h4 class="cu-text-body-strong">Tax summary</h4>
        <app-tax-lines [view]="s.view" />
      </section>
      <section>
        <h4 class="cu-text-body-strong">Asset mix impact</h4>
        <app-mix [impact]="s.view.impact" [showGap]="true" />
      </section>
      <section class="words"><cu-notice tone="neutral" [showTitle]="false" [body]="s.saved.tradeoff_summary" /></section>
      <footer>
        <cu-button kind="secondary" label="Edit scenario" (press)="edit.emit()" />
        <cu-button kind="primary" label="Review order" (press)="reviewOrder.emit()" />
      </footer>
    </article>
  `,
})
export class IraScenarioCard {
  readonly scenario = input.required<Scenario>();
  readonly name = input.required<string>();
  readonly duplicate = output<void>();
  readonly remove = output<void>();
  readonly edit = output<void>();
  readonly reviewOrder = output<void>();
  readonly fundPress = output<void>();

  readonly menu = ['Duplicate', 'Delete'];
  readonly directionOf = directionOf;
  readonly account = computed(() => accountName(this.scenario().view.figures.account));
  readonly funds = computed(() => fundRows(this.scenario()));
  readonly badge = computed(() => (this.scenario().recipe.mode === 'automated'
    ? `System recommendation · ${priorityWords(this.scenario())}` : 'Custom'));
}

/** Scenario Analysis: up to three saved sales side by side. */
@Component({
  selector: 'app-scenarios',
  imports: [Breakdown, Button, IraScenarioCard, Link, PageTitle, ScenarioCard],
  styles: `
    :host { display: flex; flex-direction: column; gap: var(--cu-space-24); }
    .strip { display: flex; align-items: center; gap: var(--cu-space-24); min-height: var(--cu-size-48);
      margin: 0 calc(-1 * var(--cu-space-24)); padding: 0 var(--cu-space-24); background: var(--cu-color-surface-muted);
      border-block: var(--cu-stroke-1) solid var(--cu-color-border-default); }
    .strip dl { display: flex; align-items: center; gap: var(--cu-space-24); margin: 0; }
    .strip dl div { display: flex; align-items: center; gap: var(--cu-space-8); }
    .strip dt, .strip dd { margin: 0; }
    .strip p { margin: 0 0 0 auto; }
    .cards { display: grid; align-items: start; gap: var(--cu-space-16); grid-auto-flow: column;
      grid-auto-columns: minmax(var(--cu-size-448), 1fr); }
    /* One or two cards, then the place for another */
    .cards.one { grid-template-columns: minmax(var(--cu-size-448), 1fr) var(--cu-size-200); }
    .cards.two { grid-template-columns: repeat(2, minmax(var(--cu-size-448), 1fr)) var(--cu-size-200); }
    .add { display: flex; align-items: center; justify-content: center; align-self: stretch; min-height: var(--cu-size-320);
      border: var(--cu-stroke-1) dashed var(--cu-color-border-strong); border-radius: var(--cu-radius-md); }
    .none { display: flex; flex-direction: column; align-items: center; gap: var(--cu-space-16); padding: var(--cu-space-40) 0; }
  `,
  template: `
    <cu-page-title title="Scenario Analysis" [showModeToggle]="false" />
    <div class="strip">
      <dl>
        @for (item of strip(); track item.label) {
          <div>
            <dt class="cu-text-eyebrow muted-on-tint">{{ item.label }}</dt>
            <dd class="cu-text-body">{{ item.value }}</dd>
            @if (item.change) {
              <dd><cu-link size="sm" label="Change" (press)="store.dialog.set({ kind: 'tax' })" /></dd>
            }
          </div>
        }
      </dl>
      <p class="cu-text-label muted-on-tint">Federal rates only · consult a tax professional</p>
    </div>

    <p class="plain cu-text-body muted" role="status" [class.sr-only]="!store.duplicateRefused()">{{
      store.duplicateRefused() ? 'Three scenarios are saved, the most that can be compared. Duplicate is available with fewer.' : '' }}</p>

    @if (scenarios().length) {
      <!-- Each card's name is an h3, Copper's Scenario card's own level: this is the heading between it and the page's -->
      <h2 class="sr-only">Saved scenarios</h2>
      <div class="cards"[class.one]="scenarios().length === 1" [class.two]="scenarios().length === 2">
        @for (s of scenarios(); track s.id) {
          @if (s.ira) {
            <app-ira-scenario-card [scenario]="s.scenario" [name]="s.name"
              (duplicate)="store.duplicateScenario(s.id)" (remove)="store.dialog.set({ kind: 'delete', scenarioId: s.id })"
              (edit)="store.editScenario(s.id)" (reviewOrder)="store.reviewScenario(s.id)" (fundPress)="store.openElsewhere()" />
          } @else {
            <cu-scenario-card [mode]="s.scenario.recipe.mode" [name]="s.name" [accountName]="s.account" [accountNumber]="s.number"
              [priority]="s.priority" [funds]="s.funds" [summary]="s.summary" [mix]="s.mix" [narrative]="s.scenario.saved.tradeoff_summary"
              (duplicate)="store.duplicateScenario(s.id)" (remove)="store.dialog.set({ kind: 'delete', scenarioId: s.id })"
              (edit)="store.editScenario(s.id)" (reviewOrder)="store.reviewScenario(s.id)" (fundPress)="store.openElsewhere()">
              <app-breakdown ngProjectAs="[breakdown]" [breakdown]="s.scenario.view.breakdown" />
            </cu-scenario-card>
          }
        }
        @if (canAdd()) {
          <div class="add"><cu-button kind="secondary" size="sm" label="Add scenario" (press)="store.addScenario()" /></div>
        }
      </div>
    } @else {
      <div class="none">
        <h2 class="plain cu-text-heading">No scenarios to compare</h2>
        <p class="plain cu-text-body muted">Return to Fund Selection to save a scenario.</p>
        <cu-button kind="secondary" label="Return to Fund Selection" (press)="store.backToFunds()" />
      </div>
    }
    <p class="sr-only" role="status">{{ said() }}</p>
  `,
})
export class Scenarios {
  readonly store = inject(Store);

  readonly canAdd = computed(() => this.store.scenarios().length < MAX_SCENARIOS);

  /** As the band: the active account's own rate, and the year's gains only where they count. */
  readonly strip = computed(() => {
    const account = this.store.account();
    const rates = this.store.rates();
    const ytd = this.store.portfolio().ytd_gains_record;
    const items: { label: string; value: string; change?: boolean }[] = [];
    if (account.account_type === 'taxable_brokerage') {
      items.push({ label: 'Tax bracket', value: ratesText(rates), change: true });
      items.push({ label: 'YTD realized', value: `ST ${money(ytd?.st_gains_realized_ytd ?? 0)} / LT ${money(ytd?.lt_gains_realized_ytd ?? 0)}` });
    } else if (account.account_type === 'traditional_IRA') {
      items.push({ label: 'Ordinary income rate', value: wholeRate(rates.st_rate), change: true });
    } else {
      items.push({ label: 'Tax status', value: 'Tax-free (qualified)' });
    }
    items.push({ label: 'Account for new scenarios', value: accountName(account) });
    return items;
  });

  readonly scenarios = computed(() => this.store.scenarios().map((scenario, i) => {
    const { figures: f, impact } = scenario.view;
    const tax = money(f.est_net_tax);
    const shares = (key: 'before' | 'after' | 'target') => ({
      Stocks: impact.stocks[key] ?? 0, Bonds: impact.bonds[key] ?? 0, Reserves: impact.reserves[key] ?? 0,
    });
    return {
      id: scenario.recipe.id,
      scenario,
      name: `Scenario ${i + 1}`,
      ira: f.account.account_type !== 'taxable_brokerage',
      account: accountTypeLabel(f.account.account_type),
      number: f.account.masked_number,
      priority: priorityWords(scenario),
      funds: fundRows(scenario),
      summary: {
        shortTermGains: signedMoney(f.st_capital_gains),
        longTermGains: signedMoney(f.lt_capital_gains),
        lossesHarvested: signedMoney(f.losses_harvested),
        netTaxableGain: signedMoney(f.net_taxable_gain),
        federalTax: tax,
        stateTax: 'Not included',
        totalTax: tax,
        effectiveRate: percent2(f.effective_rate),
      },
      mix: { current: shares('before'), target: shares('target'), after: shares('after') },
    };
  }));

  /** The cards in a few words, for a screen reader: said when they change, and not when the screen opens. */
  private readonly words = computed(() => this.scenarios()
    .map((s) => `${s.name}, ${s.account}: estimated net tax ${money(s.scenario.view.figures.est_net_tax)}.`)
    .join(' ') || 'No scenarios to compare.');
  readonly said = signal('');

  constructor() {
    const opened = untracked(this.words);
    let changed = false;
    effect(() => {
      const now = this.words();
      changed ||= now !== opened;
      if (changed) this.said.set(now);
    });
  }
}
