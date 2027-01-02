// Data/Disclosure: a titled part of a page that opens and closes in place, from definitions/components.ts and
// definitions/contract.ts. The title is a heading (h2 by default; headingLevel 3 or 4 where the part sits deeper in the
// page's outline) that holds one native button as large as the row, with aria-expanded and aria-controls: a screen reader
// reads the title, the summary and whether it is open, and finds the part among the page's headings. A click, Enter or
// Space opens or closes it, and focus stays on the button. What it opens is the default slot. It stays in the page, hidden
// while closed, so a field or a choice in it keeps its value. Expanded is the variant property ("false" | "true"); with
// expandedChange it is one model(), bound as [(expanded)]. Hover and focus are CSS. The same in both densities
// (disclosure.css).
import { NgTemplateOutlet } from "@angular/common";
import { ChangeDetectionStrategy, Component, computed, input, model, ViewEncapsulation } from "@angular/core";
import type { VariantValue } from "../../../definitions/components";
import { GLYPHS } from "../../../definitions/glyphs";

/** Each part's content gets its own id, for the button's aria-controls. */
let nextId = 0;

@Component({
  selector: "cu-disclosure",
  imports: [NgTemplateOutlet],
  templateUrl: "./disclosure.html",
  styleUrl: "./disclosure.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
})
export class Disclosure {
  /** Expanded: false | true. Reports each change as expandedChange: bind it as [(expanded)]. */
  readonly expanded = model<VariantValue<"Data/Disclosure", "Expanded">>("false");
  /** Title (text property): the part's heading. */
  readonly title = input<string>("Title");
  /** Summary (text property): one line that says what is inside. */
  readonly summary = input<string>("What is inside");
  /** Show summary (boolean property). */
  readonly showSummary = input<boolean>(true);
  /** The Title's heading level: 2, 3 or 4. */
  readonly headingLevel = input<2 | 3 | 4>(2);

  /** The content's id. */
  protected readonly contentId = `cu-disclosure-${nextId++}`;
  protected readonly chevron = GLYPHS.chevron;
  protected readonly open = computed(() => this.expanded() === "true");

  protected toggle(): void {
    this.expanded.set(this.open() ? "false" : "true");
  }
}
