// Navigation/Section tab: one tab of the Section tabs, from definitions/components.ts and definitions/contract.ts. A
// native link to its section. Selected is the variant property: the selected tab is the current page
// (aria-current="page"), its words bold and a 2px accent line under them, so never color alone. Under the pointer a 2px
// ink line shows; focus rings the tab inside its edge (CSS). The same in both densities.
import { ChangeDetectionStrategy, Component, computed, input, ViewEncapsulation } from "@angular/core";
import type { VariantValue } from "../../../definitions/components";

@Component({
  selector: "cu-section-tab",
  templateUrl: "./section-tab.html",
  styleUrl: "./section-tab.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
})
export class SectionTab {
  /** Selected: false | true. The selected tab is the current page. */
  readonly selected = input<VariantValue<"Navigation/Section tab", "Selected">>("false");
  /** Label (text property): the section's words. */
  readonly label = input<string>("Tab");
  /** The address of its section. */
  readonly href = input<string | undefined>(undefined);

  protected readonly isSelected = computed(() => this.selected() === "true");
}
