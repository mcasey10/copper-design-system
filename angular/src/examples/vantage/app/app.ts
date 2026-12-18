import { Component, ElementRef, HostListener, computed, effect, inject, untracked, viewChild } from '@angular/core';
import { AppHeader, Link, SectionTabs } from 'copper-angular';
import { DemoSettings, Dialogs } from './dialogs';
import { Elsewhere, History, Review, SubmittedScreen } from './order-screens';
import { Scenarios } from './scenarios';
import { Sell } from './sell';
import { Store, type Screen } from './store';
import { Tip } from './tip';

// The screens have no addresses of their own: Copper's navigation takes one for each link, and the app reads these
// three instead of going to them
const SELL = '#sell';
const HISTORY = '#history';
const ELSEWHERE = '#elsewhere';

const elsewhere = (label: string) => ({ label, href: ELSEWHERE });

const TITLES: Record<Screen, string> = {
  entry: 'Sell & Rebalance',
  select: 'Sell & Rebalance',
  scenarios: 'Scenario Analysis',
  review: 'Review order',
  submitted: 'Order submitted',
  history: 'Transaction history',
  elsewhere: 'Not in this example',
};

@Component({
  selector: 'app-root',
  imports: [AppHeader, DemoSettings, Dialogs, Elsewhere, History, Link, Review, Scenarios, SectionTabs, Sell, SubmittedScreen, Tip],
  styles: `
    /* Copper's header and tabs start 32 from the edge; the page starts 24 from it, so they are set 8 to the left */
    .shell { overflow-x: clip; background: var(--cu-color-surface-raised); }
    .shell cu-app-header { margin-inline: calc(-1 * var(--cu-space-8)); }
    .tabs { margin-inline-start: calc(-1 * var(--cu-space-8)); }
    .tabs { position: relative; display: flex; }
    .tabs cu-section-tabs { flex: none; }
    .rest { flex: 1; background: var(--cu-color-surface-raised); display: flex; align-items: center; justify-content: space-between; padding-inline-end: var(--cu-space-24);
      border-bottom: var(--cu-stroke-1) solid var(--cu-color-border-default); }
    .demo { display: flex; align-items: center; gap: var(--cu-space-4); margin-inline-start: auto; }
    .nav-tip { margin-inline-start: calc(-1 * var(--cu-space-16)); display: flex; }
    main { display: block; padding: var(--cu-space-24) var(--cu-space-24) var(--cu-space-40); }
    main:focus-visible { outline: none; }
  `,
  template: `
    <div class="shell" (click)="follow($event)">
      <cu-app-header letter="V" productName="Personal investments" [features]="features" [items]="items" />
      <div class="tabs">
        <cu-section-tabs [tabs]="tabs" [selected]="6" label="Sections" />
        <div class="rest">
          <span class="nav-tip"><app-tip tip="nav" /></span>
          <span class="demo">
            <app-tip tip="demo" />
            <cu-link size="sm" label="Demo settings" (press)="store.dialog.set({ kind: 'demo' })" />
          </span>
        </div>
      </div>
    </div>
    <main #main tabindex="-1" [attr.aria-label]="title()">
      @switch (group()) {
        @case ('sell') { <app-sell /> }
        @case ('scenarios') { <app-scenarios /> }
        @case ('review') { <app-review /> }
        @case ('submitted') { <app-submitted /> }
        @case ('history') { <app-history /> }
        @case ('elsewhere') { <app-elsewhere /> }
      }
    </main>
    <app-dialogs />
    <app-demo-settings />
  `,
})
export class App {
  readonly store = inject(Store);

  readonly features = [
    { icon: 'search' as const, label: 'Search', href: ELSEWHERE },
    { icon: 'help' as const, label: 'Support', href: ELSEWHERE },
    { icon: 'messages' as const, label: 'Messages (1)', href: ELSEWHERE },
    { icon: 'documents' as const, label: 'Documents', href: ELSEWHERE },
    { icon: 'profile' as const, label: 'Profile', href: ELSEWHERE },
    { icon: 'sign-out' as const, label: 'Log off', href: ELSEWHERE },
  ];
  readonly items = [
    elsewhere('Dashboard'),
    { label: 'Portfolio', links: ['Balances', 'Holdings', 'Activity', 'Performance', 'Allocation'].map(elsewhere) },
    {
      label: 'Transact', current: true, links: [
        { label: 'Sell & Rebalance', href: SELL },
        ...['Buy funds', 'Exchange funds', 'Transfer cash'].map(elsewhere),
        { label: 'Transaction history', href: HISTORY },
      ],
    },
    { label: 'Products', links: ['Mutual funds', 'ETFs', 'Bonds', 'Money market funds'].map(elsewhere) },
    { label: 'Resources & education', links: ['Learning center', 'Tax center', 'Retirement planning', 'Calculators'].map(elsewhere) },
  ];
  readonly tabs = [
    ...['Dashboard', 'Balances', 'Holdings', 'Activity', 'Performance', 'Allocation'].map(elsewhere),
    { label: 'Sell & Rebalance', href: SELL },
  ];

  readonly title = computed(() => TITLES[this.store.screen()]);
  /** Entry and the screens after it are one part of the page, so the mode control keeps the focus between them. */
  readonly group = computed(() => {
    const screen = this.store.screen();
    return screen === 'entry' || screen === 'select' ? 'sell' : screen;
  });

  private readonly main = viewChild.required<ElementRef<HTMLElement>>('main');
  private readonly places = new Map<string, number>();

  constructor() {
    effect(() => {
      document.title = `${this.title()} - Vantage`;
    });

    // A screen opens at its top with the focus on it; one returned to opens where it was left
    let opened: string | null = null;
    effect(() => {
      const group = this.group();
      const first = opened === null;
      if (opened === group) return;
      opened = group;
      if (first) return;
      const y = untracked(() => (this.store.returning ? (this.places.get(group) ?? 0) : 0));
      setTimeout(() => {
        this.main().nativeElement.focus({ preventScroll: true });
        window.scrollTo(0, y);
      });
    });

    // A dialog gives the focus back to what opened it; when that has gone, it goes to the screen
    let asked = false;
    effect(() => {
      const open = this.store.dialog() !== null;
      if (asked && !open) {
        setTimeout(() => {
          if (!document.activeElement || document.activeElement === document.body) {
            this.main().nativeElement.focus({ preventScroll: true });
          }
        }, 50);
      }
      asked = open;
    });
  }

  @HostListener('window:scroll')
  onScroll(): void {
    this.places.set(this.group(), window.scrollY);
  }

  /** Copper's header and tabs are links to addresses: a plain press opens the screen instead. */
  follow(event: MouseEvent): void {
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    const link = event.composedPath().find((n): n is HTMLAnchorElement => n instanceof HTMLAnchorElement);
    const to = link?.getAttribute('href');
    if (!to) return;
    event.preventDefault();
    if (to === SELL) this.store.goToSell();
    else if (to === HISTORY) this.store.openHistory();
    else this.store.openElsewhere();
    // Also when the screen is already this one: the menu closes as the focus leaves it
    this.main().nativeElement.focus({ preventScroll: true });
  }
}
