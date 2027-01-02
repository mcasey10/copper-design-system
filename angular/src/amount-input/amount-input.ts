// Input/Amount input: Copper's amount field, from definitions/components.ts and definitions/contract.ts.
// One field for dollars, shares and percent (Unit): they look the same and differ in format only. What is typed is read
// as written, a decimal point marking the fraction (25000 becomes $25,000.00, 150.5 becomes $150.50, 25 becomes 25%):
// dollars are shown with 2 decimals, shares with 3 (12.5 becomes 12.500), percent as a whole number with "%" after it
// (33.5 becomes 34%). The value is formatted when the field loses focus or the user presses Enter, and only then
// reported as valueChange: `value` with `valueChange` is one model(), bound as [(value)], holding the formatted text.
// While the user types, the field shows what they typed, and each change is reported as valueInput, as the field would
// hold it if it were left then, so a total can follow the typing. Text that isn't an amount, a negative number
// included, is left as typed, for the application to mark invalid. The State part "error" is the input `invalid` (the
// contract's stateInputs); focus is CSS (:focus-within); disabled the native disabled of the input inside. At md and sm,
// height and side padding follow the Density mode; the width doesn't (amount-input.css). lg, the touch size, is the same in
// both densities and fills its container: the host takes the class cu-fills.
import { booleanAttribute, ChangeDetectionStrategy, Component, input, model, output, ViewEncapsulation } from "@angular/core";
import type { VariantValue } from "../../../definitions/components";

type Unit = VariantValue<"Input/Amount input", "Unit">;

/** Decimal places by unit. */
const PLACES: Record<Unit, number> = { dollars: 2, shares: 3, percent: 0 };

/**
 * An amount as the field shows it: "$1,250.00" for dollars, "12.500" for shares, "55%" for percent, "" for nothing.
 * What is typed is read as written (digits are whole dollars, shares or percents, a decimal point marks the fraction)
 * and rounded half up; a "$", a "," or spaces are ignored, and in percent a "%". Text that isn't an amount, such as a
 * negative number, comes back unchanged.
 */
export function formatAmount(text: string, unit: Unit): string {
  let raw = text.replace(/[\s$,]/g, "");
  if (unit === "percent") raw = raw.replace(/%/g, "");
  if (raw === "") return "";
  const match = /^(\d*)(?:\.(\d*))?$/.exec(raw);
  if (!match || (match[1] === "" && !match[2])) return text;
  const places = PLACES[unit];
  const whole = match[1];
  const fraction = match[2] ?? "";
  let n = BigInt((whole || "0") + fraction.padEnd(places, "0").slice(0, places));
  if ((fraction[places] ?? "0") >= "5") n += 1n;
  const digits = n.toString().padStart(places + 1, "0");
  const grouped = digits.slice(0, digits.length - places).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const decimals = places > 0 ? `.${digits.slice(-places)}` : "";
  return `${unit === "dollars" ? "$" : ""}${grouped}${decimals}${unit === "percent" ? "%" : ""}`;
}

let nextId = 0;

@Component({
  selector: "cu-amount-input",
  templateUrl: "./amount-input.html",
  styleUrl: "./amount-input.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
  host: { "[class.cu-fills]": "size() === 'lg'" },
})
export class AmountInput {
  /** Unit: dollars | shares | percent. */
  readonly unit = input<VariantValue<"Input/Amount input", "Unit">>("dollars");
  /** Size: md | sm | lg (the touch size). */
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
  /**
   * Value (text property): the amount as the field shows it, formatted, empty when there is none; reported as
   * valueChange when the field loses focus or on Enter. Empty by default in code, where a new field has no amount.
   */
  readonly value = model<string>("");
  /**
   * Each change the user makes to the text (a key typed, a deletion, a paste), reported as the field would hold it if
   * it were left then: in percent, typing 35 reports "35%". The field keeps showing what was typed; value is unchanged.
   */
  readonly valueInput = output<string>();

  /** Ids that tie the label and the helper to the input. */
  protected readonly id = `cu-amount-input-${nextId++}`;
  protected readonly helperId = `${this.id}-helper`;

  /** Reports what is typed so far, formatted, without changing the field or value. */
  protected report(event: Event): void {
    this.valueInput.emit(formatAmount((event.target as HTMLInputElement).value, this.unit()));
  }

  /** Formats what was typed and reports it, if it changed. */
  protected commit(event: Event): void {
    const field = event.target as HTMLInputElement;
    const formatted = formatAmount(field.value, this.unit());
    if (field.value !== formatted) field.value = formatted;
    if (formatted !== this.value()) this.value.set(formatted);
  }
}
