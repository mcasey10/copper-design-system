// Controls/Button: Copper's button, from definitions/components.ts and definitions/contract.ts.
// Kind × Size from the definition; hover, pressed and focus are CSS (:hover, :active, :focus-visible); disabled is the
// native disabled of the button inside. Height and side padding follow the Density mode, except at lg, the touch size
// (button.css).
import { booleanAttribute, ChangeDetectionStrategy, Component, computed, input, output, ViewEncapsulation } from "@angular/core";
import type { VariantValue } from "../../../definitions/components";

@Component({
  selector: "cu-button",
  templateUrl: "./button.html",
  styleUrl: "./button.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
  host: { "[class.cu-fills]": "size() === 'lg'" },
})
export class Button {
  /** Kind: primary | secondary | link. */
  readonly kind = input<VariantValue<"Controls/Button", "Kind">>("primary");
  /** Size: md | sm | lg. The link kind looks the same at md and sm. lg is the touch size: 48px in both densities, filling its container. */
  readonly size = input<VariantValue<"Controls/Button", "Size">>("md");
  /** Label (text property). */
  readonly label = input<string>("Button");
  /** The disabled state. */
  readonly disabled = input(false, { transform: booleanAttribute });
  /** The button was activated: a click, Enter or Space. Never while disabled. */
  readonly press = output<void>();
  /** button (the default) or submit, for the native button inside. */
  readonly type = input<"button" | "submit">("button");

  /** The kind's and size's classes, and the kind's text style: Body-link for the link, Body-strong for the others. */
  protected readonly classes = computed(
    () => `cu-button--${this.kind()} cu-button--${this.size()} ${this.kind() === "link" ? "cu-text-body-link" : "cu-text-body-strong"}`
  );

  protected onClick(): void {
    if (!this.disabled()) this.press.emit();
  }
}
