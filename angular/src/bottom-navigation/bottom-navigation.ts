// Navigation/Bottom navigation: the product's main places at the bottom of a narrow screen, from definitions/components.ts
// and definitions/contract.ts. A <nav> named by label, holding a list of native links in equal columns, each an icon
// (hidden from screen readers) over its words. The current one is the current page for a screen reader; for the eye its
// words are bold and a bar runs along its top edge, so it is never told by color alone. Figma's Current, Show item 4 and
// Show item 5 have no counterpart: code takes a list, and the current place's position in it. Words show in full, on as
// many lines as they need, and the navigation grows (bottom-navigation.css). It is a block as wide as its container: where
// it stays while the screen scrolls is the application's. The same in both densities.
import { ChangeDetectionStrategy, Component, input, ViewEncapsulation } from "@angular/core";
import { HEADER_ICONS, type HeaderIconName } from "../../../definitions/glyphs";
import { NAV_LABELS, NAV_PLACES } from "../../../definitions/words";

/** One place: its icon, its words (one short word) and its address. */
export interface NavigationPlace {
  icon: HeaderIconName;
  label: string;
  href: string;
}

@Component({
  selector: "cu-bottom-navigation",
  templateUrl: "./bottom-navigation.html",
  styleUrl: "./bottom-navigation.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
})
export class BottomNavigation {
  /** The places, in order: each its icon, words and address. Default: the library's four. */
  readonly items = input<readonly NavigationPlace[]>(NAV_PLACES.slice(0, 4).map((place) => ({ ...place, href: "#" })));
  /** The current place's position in items, from 0. */
  readonly current = input<number>(0);
  /** The navigation's name for screen readers. */
  readonly label = input<string>(NAV_LABELS.main);

  protected readonly icons = HEADER_ICONS;
}
