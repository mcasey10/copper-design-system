// Data/Summary card: a card with a header band over its content, from definitions/components.ts and
// definitions/contract.ts. Tone sets the band: neutral, or success (the success notice's surface and edge) for good
// news. The Title is a heading (h2 by default; headingLevel 3 or 4 where the card sits deeper in the page's outline)
// that names the card, an article (as the Scenario card; not a landmark). The Detail (showDetail) sits at the band's right, such as an account; given too
// little room it moves under the title. The Message (showMessage) is a line under the title, with the success sign in
// the success tone, an image named "Success", so the green is never the only sign. The application places the body in
// the default slot. It fills the width it's given. Only the band's height follows the Density mode (summary-card.css).
import { ChangeDetectionStrategy, Component, computed, input, ViewEncapsulation } from "@angular/core";
import type { VariantValue } from "../../../definitions/components";
import { GLYPHS } from "../../../definitions/glyphs";

let nextId = 0;

@Component({
  selector: "cu-summary-card",
  templateUrl: "./summary-card.html",
  styleUrl: "./summary-card.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
  // The title input would otherwise leave a title attribute on the element, which browsers show as a tooltip.
  host: { "[attr.title]": "null" },
})
export class SummaryCard {
  /** Tone: neutral | success. The band's surface and rule. */
  readonly tone = input<VariantValue<"Data/Summary card", "Tone">>("neutral");
  /** Title (text property): the card's heading, which names it. Truncates in one line. */
  readonly title = input<string>("Card title");
  /** Detail (text property): at the band's right, such as an account. */
  readonly detail = input<string>("Card detail");
  /** Show detail (boolean property). */
  readonly showDetail = input<boolean>(false);
  /** Message (text property): a line under the title; it wraps. */
  readonly message = input<string>("Card message");
  /** Show message (boolean property). */
  readonly showMessage = input<boolean>(false);
  /** The Title's heading level: 2, 3 or 4. */
  readonly headingLevel = input<2 | 3 | 4>(2);

  /** The tone's class. */
  protected readonly toneClass = computed(() => `cu-summary-card cu-summary-card--${this.tone()}`);
  /** Whether the message carries the success sign. */
  protected readonly success = computed(() => this.tone() === "success");
  /** The success sign (a check in a ring), on the 16 × 16 grid the Figma component uses too. */
  protected readonly sign = GLYPHS.success;
  /** The heading's id, which names the article. */
  protected readonly headingId = `cu-summary-card-${nextId++}`;
}
