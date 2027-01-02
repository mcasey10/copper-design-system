// Controls/Checkbox: Copper's checkbox, from definitions/components.ts and definitions/contract.ts.
// A native checkbox, so a click on the box or its label and Space toggle it, drawn as a 16px box with the shared check
// glyph (definitions/glyphs.ts); at lg, the touch size, a 24px box in a target 48 tall. Checked is the variant property
// ("false" | "true"); with its checkedChange event it is one model(), bound as [(checked)]. Hover and focus are CSS;
// disabled is the native disabled of the input inside. The same in both densities (checkbox.css).
import { booleanAttribute, ChangeDetectionStrategy, Component, computed, input, model, ViewEncapsulation } from "@angular/core";
import type { VariantValue } from "../../../definitions/components";
import { GLYPHS } from "../../../definitions/glyphs";

@Component({
  selector: "cu-checkbox",
  templateUrl: "./checkbox.html",
  styleUrl: "./checkbox.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
})
export class Checkbox {
  /** Size: md | lg. lg is the touch size: a 24px box in a target 48 tall. */
  readonly size = input<VariantValue<"Controls/Checkbox", "Size">>("md");
  /** Checked: false | true. Reports each change as checkedChange. */
  readonly checked = model<VariantValue<"Controls/Checkbox", "Checked">>("false");
  /** Label (text property). Without Show label, it is still the box's accessible name. */
  readonly label = input<string>("Label");
  /** Show label (boolean property). */
  readonly showLabel = input<boolean>(true);
  /** The disabled state. */
  readonly disabled = input(false, { transform: booleanAttribute });

  /** The check mark's path, on the 16 × 16 grid the Figma component uses too. */
  protected readonly checkPath = GLYPHS.check;
  protected readonly labelClass = computed(() => `cu-checkbox__label ${this.size() === "lg" ? "cu-text-body" : "cu-text-label"}`);

  protected onChange(event: Event): void {
    this.checked.set((event.target as HTMLInputElement).checked ? "true" : "false");
  }
}
