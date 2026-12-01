// Controls/Radio: Copper's radio button, from definitions/components.ts and definitions/contract.ts.
// A native radio, so a click on the circle or its label selects it and the arrow keys move within its group (the radios
// sharing its name), drawn as a 16px circle with a 2px ring; a selected radio has an accent ring and an accent dot.
// Checked is the variant property ("false" | "true"); with its checkedChange event it is one model(), bound as
// [(checked)]: the user can only select, and the parent unchecks the others of the group. Hover and focus are CSS;
// disabled is the native disabled of the input inside. One size in both densities (radio.css).
import { booleanAttribute, ChangeDetectionStrategy, Component, input, model, ViewEncapsulation } from "@angular/core";
import type { VariantValue } from "../../../definitions/components";

@Component({
  selector: "cu-radio",
  templateUrl: "./radio.html",
  styleUrl: "./radio.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
})
export class Radio {
  /** Checked: false | true. Reports a selection as checkedChange ("true"). */
  readonly checked = model<VariantValue<"Controls/Radio", "Checked">>("false");
  /** Label (text property). Without Show label, it is still the radio's accessible name. */
  readonly label = input<string>("Label");
  /** Show label (boolean property). */
  readonly showLabel = input<boolean>(true);
  /** The disabled state. */
  readonly disabled = input(false, { transform: booleanAttribute });
  /** The group's name: every radio of one group shares it, so the arrow keys move between them. */
  readonly name = input<string | undefined>(undefined);

  protected onChange(event: Event): void {
    if ((event.target as HTMLInputElement).checked) this.checked.set("true");
  }
}
