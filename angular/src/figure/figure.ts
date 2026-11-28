// Data/Figure: one figure whose color follows its direction, from definitions/components.ts, nested in the Summary banner
// and the Fund row. Direction none (text/primary: a dash, zero, or a figure with no direction), gain and loss (by its
// sign: finance/gain, finance/loss), toward and away (an impact, by direction against the target allocation:
// finance/toward, finance/away). The value always carries its sign (and an impact its asset class), so the color is
// never the only sign. Size sets the text style: large (Heading, the banner's figures), medium (Body-strong-numeric,
// the Fund row's), small (Label-strong, impact lines). Never truncated. The same in both densities (figure.css).
import { ChangeDetectionStrategy, Component, computed, input, ViewEncapsulation } from "@angular/core";
import type { VariantValue } from "../../../definitions/components";

/** Each Size's text style class. The same styles as plugin/src/components/figure.ts. */
const STYLES: Record<VariantValue<"Data/Figure", "Size">, string> = {
  large: "cu-text-heading",
  medium: "cu-text-body-strong-numeric",
  small: "cu-text-label-strong",
};

/** A signed figure's direction by its sign: "+" gain, "−" (or "-") loss, anything else none. */
export function directionOf(value: string): VariantValue<"Data/Figure", "Direction"> {
  return value.startsWith("+") ? "gain" : /^[−-]/.test(value) ? "loss" : "none";
}

@Component({
  selector: "cu-figure",
  templateUrl: "./figure.html",
  styleUrl: "./figure.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
})
export class Figure {
  /** Direction: none | gain | loss | toward | away. The figure's color. */
  readonly direction = input<VariantValue<"Data/Figure", "Direction">>("none");
  /** Size: large | medium | small. The text style. */
  readonly size = input<VariantValue<"Data/Figure", "Size">>("large");
  /** Value (text property): the figure, with its sign, such as "+$1,322.31" or "−1.0% US equity". */
  readonly value = input<string>("—");

  /** The direction's and the size's classes. */
  protected readonly classes = computed(() => `cu-figure cu-figure--${this.direction()} ${STYLES[this.size()]}`);
}
