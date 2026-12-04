// Navigation/App header: the application's header, from definitions/components.ts and definitions/contract.ts. A
// <header> (the page's banner): row 1, the mark (Letter in a tile, accent/default with text/on-solid; a picture, its
// letter not read) and the product's name after a divider, one link to homeHref when given (named by the product's name);
// the global features at the
// right, a list of cu-header-link (Show features); a light line, then row 2, the top items, a <nav> named by label
// holding a list of cu-top-item (Show top items). Figma's Show item 5 and Show item 6 have no counterpart: code takes a
// list. The header's shadow is under both rows. The host is a size container named cu-app-header: narrower than 900,
// the features' labels hide (header-link.css); narrower than 560, the divider hides and the product's name is hidden on
// screen (it still names the link), the mark stays; row 2 scrolls sideways when its items don't fit (app-header.css). The
// same in both densities.
import { ChangeDetectionStrategy, Component, input, ViewEncapsulation } from "@angular/core";
import { NgTemplateOutlet } from "@angular/common";
import type { VariantValue } from "../../../definitions/components";
import { HEADER_FEATURES, HEADER_IDENTITY, MENU_LINKS, NAV_LABELS, TOP_ITEMS } from "../../../definitions/words";
import { HeaderLink } from "../header-link/header-link";
import { TopItem, type NavLink } from "../top-item/top-item";

/** One global feature: its icon, words and address. */
export interface HeaderFeature {
  icon: VariantValue<"Navigation/Header link", "Icon">;
  label: string;
  href: string;
}

/** One top item: its words, and either an address or links (a menu); whether its section holds the page. */
export interface HeaderItem {
  label: string;
  href?: string;
  links?: readonly NavLink[];
  current?: boolean;
}

/** The library's placeholders: the six features (named by their icons) and Menu 1 to Menu 5, each with Link 1 to Link 4. */
const PLACEHOLDER_FEATURES: readonly HeaderFeature[] = HEADER_FEATURES.map((f) => ({ ...f, href: "#" }));
const PLACEHOLDER_ITEMS: readonly HeaderItem[] = TOP_ITEMS.slice(0, 5).map((label, i) => ({
  label,
  current: i === 0,
  links: MENU_LINKS.map((words) => ({ label: words, href: "#" })),
}));

@Component({
  selector: "cu-app-header",
  imports: [HeaderLink, TopItem, NgTemplateOutlet],
  templateUrl: "./app-header.html",
  styleUrl: "./app-header.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
})
export class AppHeader {
  /** Letter (text property): the mark's letter. */
  readonly letter = input<string>(HEADER_IDENTITY.letter);
  /** Product name (text property): the product's name, after the divider. */
  readonly productName = input<string>(HEADER_IDENTITY.productName);
  /** Show features (boolean property): the global features at the right of row 1. */
  readonly showFeatures = input<boolean>(true);
  /** Show top items (boolean property): the light line and row 2. */
  readonly showTopItems = input<boolean>(true);
  /** The application's first screen. With one, the mark and the name link to it. */
  readonly homeHref = input<string | undefined>(undefined);
  /** The global features, in order. */
  readonly features = input<readonly HeaderFeature[]>(PLACEHOLDER_FEATURES);
  /** The top items, in order. */
  readonly items = input<readonly HeaderItem[]>(PLACEHOLDER_ITEMS);
  /** The top items' navigation name for screen readers. */
  readonly label = input<string>(NAV_LABELS.main);
}
