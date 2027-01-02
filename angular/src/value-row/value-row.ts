// Data/Value row: one label with its value, from definitions/components.ts and definitions/contract.ts.
// Kind line (a line inside a card) and plain (a row on its own) are text: the label, then its value. Kind change and open
// hold one native button as large as the row, so the whole row is the target; an open row with an address is a native link
// instead. The button is named by the row's own words, as its text has them: "Change Amount $25,000.00" (the action comes
// first in the text and is drawn last), or "Sample Growth Fund SGF01 · US equity $231,884.40".
// Why not a description list: dt and dd are valid only in a dl, a dl takes no other row, and a list such as a sale's
// summary mixes rows that are read with rows that are pressed. The order of the text says what belongs together, and an
// application that wants a list gives its container role="list" and each row role="listitem".
// The value is a nested Figure, so its color follows its direction. Hover and focus are CSS. The same in both densities
// (value-row.css).
import { NgTemplateOutlet } from "@angular/common";
import { ChangeDetectionStrategy, Component, computed, input, output, ViewEncapsulation } from "@angular/core";
import type { VariantValue } from "../../../definitions/components";
import { GLYPHS } from "../../../definitions/glyphs";
import { Figure } from "../figure/figure";

@Component({
  selector: "cu-value-row",
  imports: [NgTemplateOutlet, Figure],
  templateUrl: "./value-row.html",
  styleUrl: "./value-row.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
  host: { "[class.cu-value-row-line]": "kind() === 'line'" },
})
export class ValueRow {
  /** Kind: line | plain | change | open. Line and plain are read; change and open are pressed. */
  readonly kind = input<VariantValue<"Data/Value row", "Kind">>("line");
  /** Label (text property). */
  readonly label = input<string>("Label");
  /** Sub label (text property): a second, quieter line under the label, such as a fund's symbol. */
  readonly subLabel = input<string>("Second line");
  /** Sub value (text property): a second, quieter line under the value, such as its share of the portfolio. */
  readonly subValue = input<string>("Second line");
  /** Action (text property): a change row's word. */
  readonly action = input<string>("Change");
  /** Show sub label (boolean property). */
  readonly showSubLabel = input<boolean>(false);
  /** Show sub value (boolean property). */
  readonly showSubValue = input<boolean>(false);
  /** Show value (boolean property). Without it, the sub value is hidden too. */
  readonly showValue = input<boolean>(true);
  /** Strong label (boolean property): the label is the row's name, in Heading, on two lines at most. */
  readonly strongLabel = input<boolean>(false);
  /** The value: words or a figure, with its sign. */
  readonly value = input<string>("—");
  /** The value's direction: none | gain | loss | toward | away. Its color. */
  readonly direction = input<VariantValue<"Data/Figure", "Direction">>("none");
  /** The address an open row goes to. With one, the row is a native link the browser follows; without, a button. */
  readonly href = input<string | undefined>(undefined);
  /** A change row, or an open row without an address, was activated: a click, Enter or Space. */
  readonly press = output<void>();

  protected readonly chevron = GLYPHS.chevron;
  protected readonly pressed = computed(() => this.kind() === "change" || this.kind() === "open");
  protected readonly classes = computed(
    () => `cu-value-row cu-value-row--${this.kind()}${this.pressed() ? " cu-value-row--press" : ""}${this.strongLabel() ? " cu-value-row--strong" : ""}`
  );
}
