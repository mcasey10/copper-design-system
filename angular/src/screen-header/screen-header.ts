// Navigation/Screen header: the bar at the top of a narrow screen, from definitions/components.ts and
// definitions/contract.ts. A <header> (the page's banner) in the theme's accent, everything on it text/on-solid. Kind main
// is one of the product's places: the mark (Letter in a square, a picture named by productName), the title, and Messages, a
// button with how many are new in a pill. Kind detail is a screen opened from another: Back, a button, and the title with a
// line under it. The title is the screen's one <h1>; with its line it is one heading group. A property of the other kind
// does nothing. Back and Messages only report: the application goes back, or opens the messages.
// The header is a block as wide as its container: where it stays while the screen scrolls is the application's. Its focus
// ring is white and inside the button, since focus/ring doesn't show on the accent (screen-header.css). The same in both
// densities.
import { ChangeDetectionStrategy, Component, computed, input, output, ViewEncapsulation } from "@angular/core";
import type { VariantValue } from "../../../definitions/components";
import { GLYPHS, HEADER_ICONS } from "../../../definitions/glyphs";
import { HEADER_IDENTITY } from "../../../definitions/words";

@Component({
  selector: "cu-screen-header",
  templateUrl: "./screen-header.html",
  styleUrl: "./screen-header.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
})
export class ScreenHeader {
  /** Kind: main | detail. One of the product's places, or a screen opened from another. */
  readonly kind = input<VariantValue<"Navigation/Screen header", "Kind">>("main");
  /** Title (text property): the screen's name, its one heading. */
  readonly title = input<string>("Screen name");
  /** Subtitle (text property): a line under a detail screen's title, such as the account's number. */
  readonly subtitle = input<string>("...4782");
  /** Letter (text property): the mark's letter, on a main screen. */
  readonly letter = input<string>(HEADER_IDENTITY.letter);
  /** Message count (text property): how many messages are new. */
  readonly messageCount = input<string>("1");
  /** Show subtitle (boolean property): detail only. */
  readonly showSubtitle = input<boolean>(true);
  /** Show messages (boolean property): main only. */
  readonly showMessages = input<boolean>(true);
  /** Show message count (boolean property). */
  readonly showMessageCount = input<boolean>(true);
  /** The product's name, for screen readers: the mark's words. */
  readonly productName = input<string>(HEADER_IDENTITY.productName);
  /** Where Back goes, for screen readers, such as Back to Taxable brokerage. */
  readonly backLabel = input<string>("Back");
  /** Back was activated. */
  readonly back = output<void>();
  /** Messages was activated. */
  readonly messages = output<void>();

  protected readonly chevron = GLYPHS.chevron;
  protected readonly envelope = HEADER_ICONS.messages;
  /** Messages' name: with its count when it shows, such as "Messages, 1 new". */
  protected readonly messagesLabel = computed(() => (this.showMessageCount() ? `Messages, ${this.messageCount()} new` : "Messages"));
}
