// Controls/Link: Copper's text link, from definitions/components.ts and definitions/contract.ts.
// A native link (<a href>) when it has an address, which the browser follows; a native button that reports press when
// it acts, such as opening a dialog. Size sets the text style: Label-link (sm, 12) or Body-link (md, 14), underlined, so
// never told by color alone. It hugs its line (no padding, no border). Hover and focus are CSS; no disabled state. The
// same in both densities (link.css).
import { ChangeDetectionStrategy, Component, computed, input, output, ViewEncapsulation } from "@angular/core";
import type { VariantValue } from "../../../definitions/components";

@Component({
  selector: "cu-link",
  templateUrl: "./link.html",
  styleUrl: "./link.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
})
export class Link {
  /** Size: md | sm. */
  readonly size = input<VariantValue<"Controls/Link", "Size">>("md");
  /** Label (text property). */
  readonly label = input<string>("Link");
  /** The address it goes to. With one, the Link is a native link the browser follows; without, a button. */
  readonly href = input<string | undefined>(undefined);
  /** The Link was activated without an address: a click, Enter or Space. */
  readonly press = output<void>();

  /** The size's class and text style. */
  protected readonly classes = computed(() => `cu-link cu-link--${this.size()} ${this.size() === "sm" ? "cu-text-label-link" : "cu-text-body-link"}`);
}
