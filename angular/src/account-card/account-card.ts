// Data/Account card: one account in a list on a narrow screen, from definitions/components.ts and definitions/contract.ts.
// The whole card is one native link, or a button when it has no address, that opens the account. It is named by its words
// in reading order, which isn't the order they are drawn in: the name, "ending in" the number's digits, the balance, the
// mix, then the badge. All but the badge's are in an element only a screen reader gets; the drawn ones are hidden from it.
// The name shows in full, on as many lines as it needs, the balance level with the first; where both don't fit, the
// balance goes under the name, by the same rules as a Value row's value (account-card.css). In Figma the badge is an
// exposed Badge shown by Show badge; here the application places a cu-badge in the badge slot. A list of cards, and its
// heading, are the application's. Hover and focus are CSS. The same in both densities.
import { NgTemplateOutlet } from "@angular/common";
import { ChangeDetectionStrategy, Component, computed, input, output, ViewEncapsulation } from "@angular/core";
import { GLYPHS } from "../../../definitions/glyphs";
import { ACCOUNT_WORDS } from "../../../definitions/words";

@Component({
  selector: "cu-account-card",
  imports: [NgTemplateOutlet],
  templateUrl: "./account-card.html",
  styleUrl: "./account-card.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
})
export class AccountCard {
  /** Account name (text property): the card's first line, in full. */
  readonly accountName = input<string>("Taxable brokerage");
  /** Account number (text property): masked, its last digits showing. Never shortened. */
  readonly accountNumber = input<string>("...4782");
  /** Balance (text property): formatted. Never shortened. */
  readonly balance = input<string>("$513,802.40");
  /** Allocation (text property): the account's mix, in words. */
  readonly allocation = input<string>("72% stocks, 11% bonds, 16% reserves");
  /** The account's address. With one, the card is a native link the browser follows; without, a button. */
  readonly href = input<string | undefined>(undefined);
  /** The card, without an address, was activated: a click, Enter or Space. */
  readonly press = output<void>();

  protected readonly chevron = GLYPHS.chevron;
  /** The card's words, in reading order. */
  protected readonly words = computed(
    () => `${this.accountName()}, ${ACCOUNT_WORDS.endingIn} ${this.accountNumber().replace(/^[.…\s]+/, "")}, ${this.balance()}, ${this.allocation()}`
  );
}
