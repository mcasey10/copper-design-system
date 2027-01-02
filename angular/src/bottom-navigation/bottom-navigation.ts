// Navigation/Bottom navigation: the product's main places at the bottom of a narrow screen, from definitions/components.ts
// and definitions/contract.ts. A <nav> named by label, holding a list of native links in equal columns, each an icon
// (hidden from screen readers) over its words. The list and its items are elements with those roles, not a <ul>, because
// the places stand in pairs, which move to a second row together and which a <ul> can't hold. The current one is the current page for a screen reader; for the eye its
// words are bold and a bar runs along its top edge, so it is never told by color alone. Figma's Current, Show item 4 and
// Show item 5 have no counterpart: code takes a list, and the current place's position in it. Words show in full and
// break only between words; where the longest ones don't fit side by side, the places take a second row, and the
// navigation grows (bottom-navigation.css). It is a block as wide as its container: where
// it stays while the screen scrolls is the application's. The same in both densities.
import { ChangeDetectionStrategy, Component, computed, input, ViewEncapsulation } from "@angular/core";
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
  /** The places in pairs, an odd one in the middle, so that two rows hold two and two, or three and two. */
  protected readonly groups = computed(() => {
    const places = this.items().map((place, index) => ({ ...place, index }));
    const odd = places.length % 2 ? 2 * Math.floor((places.length + 1) / 4) : -1;
    const groups: (typeof places)[] = [];
    for (let i = 0; i < places.length; i += groups[groups.length - 1].length) groups.push(places.slice(i, i === odd ? i + 1 : i + 2));
    return groups;
  });
}
