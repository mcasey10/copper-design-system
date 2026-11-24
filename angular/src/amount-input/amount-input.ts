// Input/Amount input: Copper's amount field, from definitions/components.ts and definitions/contract.ts.
// One field for dollars and shares (Unit): they look the same and differ in format only. Dollars are typed in cents
// (15000 becomes $150.00) and shown with 2 decimals; shares with 3 (12.5 becomes 12.500). The value is formatted when
// the field loses focus or the user presses Enter, and only then reported: `value` with `valueChange` is one model(),
// bound as [(value)], holding the formatted text. While the user types, the field shows what they typed. Text that
// isn't an amount is left as typed, for the application to mark invalid. The State part "error" is the input `invalid`
// (the contract's stateInputs); focus is CSS (:focus-within); disabled the native disabled of the input inside. Height
// and side padding follow the Density mode; the width doesn't (amount-input.css).
import { booleanAttribute, ChangeDetectionStrategy, Component, input, model, ViewEncapsulation } from "@angular/core";
import type { VariantValue } from "../../../definitions/components";

type Unit = VariantValue<"Input/Amount input", "Unit">;

/** Decimal places by unit. */
const PLACES: Record<Unit, number> = { dollars: 2, shares: 3 };

/**
 * An amount as the field shows it: "$1,250.00" for dollars, "12.500" for shares, "" for nothing. Dollars typed as
 * digits alone are cents; anything with a decimal point is read as written and rounded half up. Text that isn't an
 * amount comes back unchanged.
 */
export function formatAmount(text: string, unit: Unit): string {
  const raw = text.replace(/[\s$,]/g, "");
  if (raw === "") return "";
  const places = PLACES[unit];
  let whole: string;
  let fraction: string;
  if (unit === "dollars" && /^\d+$/.test(raw)) {
    const cents = raw.padStart(3, "0");
    whole = cents.slice(0, -2);
    fraction = cents.slice(-2);
  } else {
    const match = /^(\d*)(?:\.(\d*))?$/.exec(raw);
    if (!match || (match[1] === "" && !match[2])) return text;
    whole = match[1];
    fraction = match[2] ?? "";
  }
  let n = BigInt((whole || "0") + fraction.padEnd(places, "0").slice(0, places));
  if ((fraction[places] ?? "0") >= "5") n += 1n;
  const digits = n.toString().padStart(places + 1, "0");
  const grouped = digits.slice(0, -places).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `${unit === "dollars" ? "$" : ""}${grouped}.${digits.slice(-places)}`;
}

let nextId = 0;

@Component({
  selector: "cu-amount-input",
  templateUrl: "./amount-input.html",
  styleUrl: "./amount-input.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
})
export class AmountInput {
  /** Unit: dollars | shares. */
  readonly unit = input<VariantValue<"Input/Amount input", "Unit">>("dollars");
  /** Size: md | sm. */
  readonly size = input<VariantValue<"Input/Amount input", "Size">>("md");
  /** Label (text property). Without Show label, it is still the field's accessible name. */
  readonly label = input<string>("Amount");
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
  /** The amount as the field shows it, formatted; reported as valueChange when the field loses focus or on Enter. */
  readonly value = model<string>("");

  /** Ids that tie the label and the helper to the input. */
  protected readonly id = `cu-amount-input-${nextId++}`;
  protected readonly helperId = `${this.id}-helper`;

  /** Formats what was typed and reports it, if it changed. */
  protected commit(event: Event): void {
    const field = event.target as HTMLInputElement;
    const formatted = formatAmount(field.value, this.unit());
    if (field.value !== formatted) field.value = formatted;
    if (formatted !== this.value()) this.value.set(formatted);
  }
}
