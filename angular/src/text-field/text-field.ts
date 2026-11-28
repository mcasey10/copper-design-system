// Input/Text field: Copper's text field, from definitions/components.ts and definitions/contract.ts.
// Size from the definition; the State part "error" is the input `invalid` (the contract's stateInputs), focus is CSS
// (:focus-within), disabled the native disabled of the input inside. Content has no input: the placeholder shows
// whenever the value is empty. `value` with `valueChange` is one model(), bound as [(value)]. Height and side padding
// follow the Density mode; the width doesn't (text-field.css).
import { booleanAttribute, ChangeDetectionStrategy, Component, input, model, ViewEncapsulation } from "@angular/core";
import type { VariantValue } from "../../../definitions/components";

let nextId = 0;

@Component({
  selector: "cu-text-field",
  templateUrl: "./text-field.html",
  styleUrl: "./text-field.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
})
export class TextField {
  /** Size: md | sm. */
  readonly size = input<VariantValue<"Input/Text field", "Size">>("md");
  /** Label (text property). Without Show label, it is still the field's accessible name. */
  readonly label = input<string>("Label");
  /**
   * Value (text property); reports each change as valueChange. Empty by default in code, as Amount input's: a new field
   * has no value, so it shows its placeholder.
   */
  readonly value = model<string>("");
  /** Placeholder (text property): shown while the value is empty. */
  readonly placeholder = input<string>("Enter a value");
  /** Helper (text property): the helper text, or the error message while invalid. */
  readonly helper = input<string>("Helper text");
  /** Show label (boolean property). */
  readonly showLabel = input<boolean>(true);
  /** Show helper (boolean property). */
  readonly showHelper = input<boolean>(true);
  /** The State part "error": the field is invalid, and Helper is its error message. */
  readonly invalid = input<boolean>(false);
  /** The disabled state. */
  readonly disabled = input(false, { transform: booleanAttribute });

  /** Ids that tie the label and the helper to the input. */
  protected readonly id = `cu-text-field-${nextId++}`;
  protected readonly helperId = `${this.id}-helper`;

  protected onInput(event: Event): void {
    this.value.set((event.target as HTMLInputElement).value);
  }
}
