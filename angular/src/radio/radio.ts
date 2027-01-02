// Controls/Radio: Copper's radio button, from definitions/components.ts and definitions/contract.ts.
// A native radio, so a click on the circle or its label selects it and the arrow keys move within its group (the radios
// sharing its name), drawn as a 16px circle with a 2px ring; a selected radio has an accent ring and an accent dot.
// Checked is the variant property ("false" | "true"); with its checkedChange event it is one model(), bound as
// [(checked)]: the user can only select, and the parent unchecks the others of the group. Hover and focus are CSS;
// disabled is the native disabled of the input inside. At lg, the touch size, the label is a card that fills its
// container, with a description and content (the default slot), which describe the radio: its name is its label alone.
// Both sizes are the same in both densities (radio.css).
import { booleanAttribute, ChangeDetectionStrategy, Component, computed, input, model, ViewEncapsulation } from "@angular/core";
import type { VariantValue } from "../../../definitions/components";

let nextId = 0;

@Component({
  selector: "cu-radio",
  templateUrl: "./radio.html",
  styleUrl: "./radio.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
  host: { "[class.cu-fills]": "size() === 'lg'" },
})
export class Radio {
  /** Size: md | lg. lg is the touch size: a card with a description and content, all of it the target. */
  readonly size = input<VariantValue<"Controls/Radio", "Size">>("md");
  /** Checked: false | true. Reports a selection as checkedChange ("true"). */
  readonly checked = model<VariantValue<"Controls/Radio", "Checked">>("false");
  /** Label (text property). Without Show label, it is still the radio's accessible name. */
  readonly label = input<string>("Label");
  /** Show label (boolean property). */
  readonly showLabel = input<boolean>(true);
  /** Description (text property): what the option does, under its label, at lg only. */
  readonly description = input<string>("What this option does.");
  /** Show description (boolean property). */
  readonly showDescription = input<boolean>(false);
  /** The disabled state. */
  readonly disabled = input(false, { transform: booleanAttribute });
  /** The group's name: every radio of one group shares it, so the arrow keys move between them. */
  readonly name = input<string | undefined>(undefined);

  protected readonly id = `cu-radio-${nextId++}`;
  /** At lg the whole card is the native label, so the radio is named by the label's words alone. */
  protected readonly labelledBy = computed(() => (this.size() === "lg" && this.showLabel() ? `${this.id}-label` : null));
  /** At lg, what a screen reader reads after the name: the description, then the content. */
  protected readonly describedBy = computed(() =>
    this.size() === "lg" ? `${this.showDescription() ? `${this.id}-description ` : ""}${this.id}-content` : null
  );

  protected onChange(event: Event): void {
    if ((event.target as HTMLInputElement).checked) this.checked.set("true");
  }
}
