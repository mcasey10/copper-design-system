// Data/Account group: one account in a list of accounts, from definitions/components.ts and definitions/contract.ts. The
// band, then the account's funds.
//   • The band: a native radio drawn as Copper's Radio (a 16px circle, a 2px ring, an accent dot when selected), named
//     by the account's name and "ending in" its number's digits (a screen reader reads "...4782" as dots, so the number
//     on screen is hidden from it), described by the badge, the mix and the balance; the name, which shortens first;
//     the masked number, never shortened; the badge (the application places a cu-badge in the badge slot); then at the
//     right the mix, the balance and, with showChevron, the chevron: a native button with aria-expanded and
//     aria-controls, named "Funds in" and the account's name, which opens and closes the funds and never selects. A
//     click anywhere else on the band selects the account, as a click on the radio does.
//   • The funds: the default slot (a Fund table header in a <thead>, the Fund rows, each a <tbody>) inside the group's
//     own table, hidden while closed; in a narrow container they scroll sideways, in a group the keyboard reaches.
// The parent gives every account of one list the same name and wraps them in a radiogroup, so Tab stops on the
// selected account and the arrow keys move and select. Selected and Expanded are variant properties ("false" |
// "true"); with selectedChange and expandedChange they are two model()s, [(selected)] and [(expanded)]. Selecting
// reports selected, then opens the account (expanded); when the parent then unselects the account selected before, that
// one closes: one active account at a time. Read only (readOnly "true", the lot page): no radio input; the circle is a
// picture with role radio, checked or not, which no key or click changes, and the parent's radiogroup carries
// aria-readonly="true", so the list is announced as read-only; the chevron still works. Hover and focus are CSS. The
// band's height and sides follow the Density mode (account-group.css).
import {
  ChangeDetectionStrategy, Component, computed, effect, ElementRef, input, model, untracked, viewChild, ViewEncapsulation,
} from "@angular/core";
import type { VariantValue } from "../../../definitions/components";
import { GLYPHS } from "../../../definitions/glyphs";
import { ACCOUNT_WORDS } from "../../../definitions/words";

/** Each group's ids, for its radio's description and its chevron's aria-controls. */
let nextId = 0;

@Component({
  selector: "cu-account-group",
  templateUrl: "./account-group.html",
  styleUrl: "./account-group.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
})
export class AccountGroup {
  /** Selected: false | true, the radio's value. Reports a selection as selectedChange ("true"): bind it as [(selected)]. */
  readonly selected = model<VariantValue<"Data/Account group", "Selected">>("false");
  /** Expanded: false | true, whether the funds show. Reports each change as expandedChange: bind it as [(expanded)]. */
  readonly expanded = model<VariantValue<"Data/Account group", "Expanded">>("false");
  /** Read only: false | true. True on the lot page: the radio is a picture, and the parent marks its radiogroup read-only. */
  readonly readOnly = input<VariantValue<"Data/Account group", "Read only">>("false");
  /** Account name (text property). */
  readonly accountName = input<string>("Taxable brokerage");
  /** Account number (text property): the masked number, such as ...4782. */
  readonly accountNumber = input<string>("...4782");
  /** Allocation (text property): the account's mix, such as 72% Stocks / 11% Bonds / 16% Reserves. */
  readonly allocation = input<string>("72% Stocks / 11% Bonds / 16% Reserves");
  /** Balance (text property). */
  readonly balance = input<string>("$513,802.40");
  /** Show chevron (boolean property): off on the sale pages, where only the selected account's funds show. */
  readonly showChevron = input<boolean>(true);
  /** The group's name: every account of one list shares it, so the arrow keys move between them. */
  readonly name = input<string | undefined>(undefined);

  private readonly radio = viewChild<ElementRef<HTMLInputElement>>("radio");

  /** The ids: the badge, the mix and the balance describe the radio; the funds are the chevron's. */
  private readonly id = nextId++;
  protected readonly badgeId = `cu-account-group-${this.id}-badge`;
  protected readonly allocationId = `cu-account-group-${this.id}-allocation`;
  protected readonly balanceId = `cu-account-group-${this.id}-balance`;
  protected readonly fundsId = `cu-account-group-${this.id}-funds`;
  protected readonly description = `${this.badgeId} ${this.allocationId} ${this.balanceId}`;
  /** The chevron, on the 16 × 16 grid the Figma component uses too. */
  protected readonly chevron = GLYPHS.chevron;

  protected readonly isSelected = computed(() => this.selected() === "true");
  protected readonly open = computed(() => this.expanded() === "true");
  protected readonly isReadOnly = computed(() => this.readOnly() === "true");
  /** The radio's name: the account's name, then "ending in" and its number's digits. */
  protected readonly radioLabel = computed(() => `${this.accountName()}, ${ACCOUNT_WORDS.endingIn} ${this.accountNumber().replace(/^[.…\s]+/, "")}`);
  /** The chevron's and the funds' name. */
  protected readonly fundsLabel = computed(() => `${ACCOUNT_WORDS.fundsIn} ${this.accountName()}`);

  constructor() {
    // One active account at a time: when the parent unselects this account (another one was selected), it closes.
    let was: string | undefined;
    effect(() => {
      const now = this.selected();
      if (was === "true" && now === "false") untracked(() => this.expanded.set("false"));
      was = now;
    });
  }

  /** The radio was selected: report it, and open the account. */
  protected onChange(event: Event): void {
    if (!(event.target as HTMLInputElement).checked) return;
    this.selected.set("true");
    if (!this.open()) this.expanded.set("true");
  }

  /** A click on the band, anywhere but the chevron or the radio itself, selects the account as the radio does. */
  protected onBandClick(event: MouseEvent): void {
    if (this.isReadOnly()) return;
    const target = event.target as Element;
    if (target.closest(".cu-account-group__chevron, .cu-account-group__input")) return;
    this.radio()?.nativeElement.click();
  }

  /** The chevron opens or closes the funds. */
  protected toggle(): void {
    this.expanded.set(this.open() ? "false" : "true");
  }
}
