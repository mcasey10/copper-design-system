// Two narrow screens joined, for the Screen header's story "From Portfolio to an account": the whole portfolio with its
// accounts, and one account with its funds. It shows what an application does around the components:
//   - the header stays at the top and the navigation at the bottom while the page scrolls between them (position: sticky,
//     stories.css), and a control reached by the keyboard is scrolled clear of both;
//   - a new screen starts at its top, with focus on its <main>, so a screen reader says where it is;
//   - Back returns to the list where it was, with focus on the card that was opened. The ring follows the one rule for
//     focus moved by a script (focus/move-focus.ts): shown after a key, not after a tap.
// The card with the portfolio's total and mix, and the one with an account's balance, are drawn here: no component holds
// them. Messages, Sell, a fund and the other places do nothing in this story.
import { ChangeDetectionStrategy, Component, ElementRef, Injector, ViewEncapsulation, afterNextRender, computed, inject, signal, viewChild } from "@angular/core";
import { accountMix, mixTarget, mixes, percent1, portfolioBalance, dollars } from "../../../definitions/sample";
import { ACCOUNT_BADGE, HEADER_IDENTITY, NAV_PLACES, accountCards, accountFunds } from "../../../definitions/words";
import { AccountCard } from "../account-card/account-card";
import { AllocationStackedBar } from "../allocation-stacked-bar/allocation-stacked-bar";
import { Badge } from "../badge/badge";
import { BottomNavigation } from "../bottom-navigation/bottom-navigation";
import { Button } from "../button/button";
import { moveFocus } from "../focus/move-focus";
import { ScreenHeader } from "../screen-header/screen-header";
import { ValueRow } from "../value-row/value-row";

type Account = ReturnType<typeof accountCards>[number];
const CLASSES = ["Stocks", "Bonds", "Reserves"] as const;

@Component({
  selector: "cu-story-portfolio-screens",
  imports: [AccountCard, AllocationStackedBar, Badge, BottomNavigation, Button, ScreenHeader, ValueRow],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `
    <div class="cu-story-app">
      <div class="cu-story-app__screen" [hidden]="isOpen()">
        <cu-screen-header class="cu-story-app__top" title="Portfolio" [productName]="productName" messageCount="1" />
        <main #list class="cu-story-app__main" tabindex="-1" aria-label="Portfolio">
          <section class="cu-story-card cu-story-card--padded">
            <div>
              <h2 class="cu-story-total__label cu-text-body">All accounts</h2>
              <p class="cu-story-flush cu-text-display">{{ total }}</p>
            </div>
            <cu-allocation-stacked-bar size="sm" [showLabel]="false" [stocks]="current.Stocks" [bonds]="current.Bonds" [reserves]="current.Reserves" />
            <dl class="cu-story-mix">
              @for (c of classes; track c) {
                <div class="cu-story-mix__class">
                  <dt class="cu-text-small"><span [class]="'cu-story-mix__swatch cu-story-mix__swatch--' + c.toLowerCase()"></span>{{ c }}</dt>
                  <dd class="cu-text-heading">{{ percent1(current[c]) }}</dd>
                  <dd class="cu-story-mix__target cu-text-small">Target {{ target[c] }}%</dd>
                </div>
              }
            </dl>
          </section>
          <h2 class="cu-story-app__heading cu-text-heading">Accounts</h2>
          <ul class="cu-story-list">
            @for (a of accounts; track a.key) {
              <li [attr.data-account]="a.key">
                <cu-account-card [accountName]="a.accountName" [accountNumber]="a.accountNumber" [balance]="a.balance" [allocation]="a.allocation" (press)="open(a)">
                  @if (a.badge) {
                    <cu-badge badge [tone]="badge.tone" [icon]="badge.icon" [label]="a.badge" />
                  }
                </cu-account-card>
              </li>
            }
          </ul>
        </main>
      </div>
      <div class="cu-story-app__screen" [hidden]="!isOpen()">
        <cu-screen-header class="cu-story-app__top" kind="detail" [title]="account().accountName" [subtitle]="account().accountNumber" backLabel="Back to Portfolio" (back)="back()" />
        <main #detail class="cu-story-app__main" tabindex="-1" [attr.aria-label]="account().accountName">
          <section class="cu-story-card cu-story-card--padded">
            <div>
              <h2 class="cu-story-total__label cu-text-body">Balance</h2>
              <p class="cu-story-flush cu-text-display">{{ account().balance }}</p>
            </div>
            <cu-allocation-stacked-bar size="sm" [showLabel]="false" [stocks]="mix().Stocks" [bonds]="mix().Bonds" [reserves]="mix().Reserves" />
            <dl class="cu-story-mix">
              @for (c of classes; track c) {
                @if (mix()[c] > 0) {
                  <div class="cu-story-mix__class cu-story-mix__class--line">
                    <dt class="cu-text-small"><span [class]="'cu-story-mix__swatch cu-story-mix__swatch--' + c.toLowerCase()"></span>{{ c }}</dt>
                    <dd class="cu-text-small-strong">{{ whole(mix()[c]) }}</dd>
                  </div>
                }
              }
            </dl>
            <cu-button size="lg" label="Sell &amp; Rebalance" />
          </section>
          <section class="cu-story-card">
            <h2 class="cu-story-card__title cu-text-heading">Funds</h2>
            <div role="list" aria-label="Funds">
              @for (f of funds(); track f.label) {
                <cu-value-row role="listitem" kind="open" [label]="f.label" [strongLabel]="true" [subLabel]="f.subLabel ?? ''" [showSubLabel]="true" [value]="f.value" [subValue]="f.subValue ?? ''" [showSubValue]="true" />
              }
            </div>
          </section>
        </main>
      </div>
      <cu-bottom-navigation class="cu-story-app__bottom" [items]="places" [current]="0" label="Main" (click)="go($event)" />
    </div>
  `,
})
export class PortfolioScreens {
  private readonly injector = inject(Injector);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly list = viewChild.required<ElementRef<HTMLElement>>("list");
  private readonly detail = viewChild.required<ElementRef<HTMLElement>>("detail");

  protected readonly productName = HEADER_IDENTITY.productName;
  protected readonly badge = ACCOUNT_BADGE;
  protected readonly classes = CLASSES;
  protected readonly accounts = accountCards();
  protected readonly total = dollars(portfolioBalance());
  protected readonly current = mixes([]).current;
  protected readonly target = mixTarget();
  protected readonly percent1 = percent1;
  protected readonly whole = (share: number) => `${Math.round(share)}%`;
  protected readonly places = NAV_PLACES.slice(0, 4).map((place) => ({ ...place, href: `#${place.label.toLowerCase()}` }));

  /** The account on the second screen, and whether that screen shows. */
  protected readonly account = signal<Account>(this.accounts[0]);
  protected readonly isOpen = signal(false);
  protected readonly mix = computed(() => accountMix(this.account().key));
  protected readonly funds = computed(() => accountFunds(this.account().key));
  /** How far down the list was when an account was opened. */
  private place = 0;

  protected open(account: Account): void {
    this.place = window.scrollY;
    this.account.set(account);
    this.show(true, () => this.detail().nativeElement, 0);
  }

  protected back(): void {
    this.show(false, () => this.host.nativeElement.querySelector<HTMLElement>(`[data-account="${this.account().key}"] button`), this.place);
  }

  /** The navigation's links lead nowhere in a story; Portfolio, from an account, goes to the list's top. */
  protected go(event: Event): void {
    const link = (event.target as Element).closest("a");
    if (!link) return;
    event.preventDefault();
    if (link.getAttribute("href") === this.places[0].href && this.isOpen()) this.show(false, () => this.list().nativeElement, 0);
  }

  private show(isOpen: boolean, focus: () => HTMLElement | null, top: number): void {
    this.isOpen.set(isOpen);
    afterNextRender(
      () => {
        moveFocus(focus());
        window.scrollTo({ top, behavior: "instant" });
      },
      { injector: this.injector }
    );
  }
}
