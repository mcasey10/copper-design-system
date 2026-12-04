// Navigation/Header link: one of the App header's global features, from definitions/components.ts and
// definitions/contract.ts. A native link: the feature's 24px thin-line icon (definitions/glyphs.ts's HEADER_ICONS, a
// picture hidden from screen readers) over its label, which names it. Icon is the variant property; under the pointer
// the label is underlined and focus rings the link (CSS). Inside an App header narrower than 900, the label is hidden on
// screen and stays the link's name (header-link.css). The same in both densities.
import { ChangeDetectionStrategy, Component, computed, input, ViewEncapsulation } from "@angular/core";
import type { VariantValue } from "../../../definitions/components";
import { HEADER_ICONS } from "../../../definitions/glyphs";

@Component({
  selector: "cu-header-link",
  templateUrl: "./header-link.html",
  styleUrl: "./header-link.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
})
export class HeaderLink {
  /** Icon: search | help | messages | documents | profile | sign-out. */
  readonly icon = input<VariantValue<"Navigation/Header link", "Icon">>("search");
  /** Label (text property): the feature's words, which name the link. */
  readonly label = input<string>("Label");
  /** The address it goes to. */
  readonly href = input<string | undefined>(undefined);

  /** The icon's path, on its 24 × 24 grid. */
  protected readonly path = computed(() => HEADER_ICONS[this.icon()]);
}
