// Navigation/Section tabs: the second row of navigation, from definitions/components.ts and definitions/contract.ts. A
// <nav> named by label, holding a list of cu-section-tab, one per entry of tabs, the selected one the current page.
// Figma's Show tab 3 to Show tab 8 have no counterpart: code takes a list. The bar is surface/raised with a 1px
// border/default line under its 48px row; narrower than its tabs, the row scrolls sideways, and the selected tab is
// brought into view when the bar is drawn (section-tabs.css). The same in both densities.
import { afterNextRender, ChangeDetectionStrategy, Component, ElementRef, inject, input, ViewEncapsulation } from "@angular/core";
import { NAV_LABELS, SECTION_TABS } from "../../../definitions/words";
import { SectionTab } from "../section-tab/section-tab";

/** One tab: its words and the address of its section. */
export interface SectionTabEntry {
  label: string;
  href: string;
}

@Component({
  selector: "cu-section-tabs",
  imports: [SectionTab],
  templateUrl: "./section-tabs.html",
  styleUrl: "./section-tabs.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
})
export class SectionTabs {
  /** The tabs, in order: each its words and address. Default: the library's two placeholders. */
  readonly tabs = input<readonly SectionTabEntry[]>(SECTION_TABS.slice(0, 2).map((label) => ({ label, href: "#" })));
  /** The selected tab's position in tabs, from 0. */
  readonly selected = input<number>(0);
  /** The tabs' navigation name for screen readers. */
  readonly label = input<string>(NAV_LABELS.sections);

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  constructor() {
    // Narrow, the row scrolls sideways: bring the selected tab into view, without moving the page.
    afterNextRender(() => {
      const row = this.host.nativeElement.querySelector<HTMLElement>(".cu-section-tabs__row");
      const tab = row?.querySelector<HTMLElement>("[aria-current='page']");
      if (row && tab && (tab.offsetLeft < row.scrollLeft || tab.offsetLeft + tab.offsetWidth > row.scrollLeft + row.clientWidth)) {
        row.scrollLeft = tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2;
      }
    });
  }
}
