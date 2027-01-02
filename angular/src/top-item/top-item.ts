// Navigation/Top item: one item of the App header's top row, from definitions/components.ts and definitions/contract.ts.
// Without links, a native link (href). With links, a disclosure: a native button (aria-expanded, aria-controls) with the
// label and a chevron, and a cu-popover 200 wide made a native pop-up (popover="manual", in the top layer, so a row that
// scrolls sideways can't clip it) and placed with CSS anchor positioning below the item, left edges aligned (moving above
// when there's no room below, and to the item's left when there's no room on the right): a list of links, not an
// application menu, so Tab moves through them. Current is a variant property: the item's section holds the page (bold
// words and a 2px ink line; aria-current="page" on a link, "true" on a menu's button); the link in the menu to the page
// itself carries aria-current="page". Expanded is the variant property ("false" | "true"); with expandedChange it is one
// model(), bound as [(expanded)]. A click, Enter or Space toggles the menu; Escape closes it and returns focus to the
// item; a click outside, or Tab past its last link, closes it; opening it closes any other open pop-up
// (popover/one-at-a-time.ts). Under the pointer and while open, the 2px ink line shows; a link under the pointer is
// underlined (CSS). Figma's Show chevron has no counterpart: the chevron shows exactly when there are links. The same in
// both densities (top-item.css).
import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, computed, effect, inject, input, model, viewChild, ViewEncapsulation } from "@angular/core";
import type { VariantValue } from "../../../definitions/components";
import { GLYPHS } from "../../../definitions/glyphs";
import { moveFocus } from "../focus/move-focus";
import { Popover } from "../popover/popover";
import { openingPopUp, registerPopUp, type PopUpOwner } from "../popover/one-at-a-time";

/** One link of a menu: its words, its address, and whether it is the page itself. */
export interface NavLink {
  label: string;
  href: string;
  current?: boolean;
}

/** Each top item's menu gets its own id (aria-controls) and anchor name (its place). */
let nextId = 0;

@Component({
  selector: "cu-top-item",
  imports: [Popover],
  templateUrl: "./top-item.html",
  styleUrl: "./top-item.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
  host: { "(document:keydown.escape)": "onEscape()", "(document:pointerdown)": "onPointerDown($event)", "(focusout)": "onFocusOut($event)" },
})
export class TopItem implements PopUpOwner {
  /** Current: false | true. The item's section holds the page. */
  readonly current = input<VariantValue<"Navigation/Top item", "Current">>("false");
  /** Expanded: false | true. Reports each change as expandedChange: bind it as [(expanded)]. */
  readonly expanded = model<VariantValue<"Navigation/Top item", "Expanded">>("false");
  /** Label (text property): the item's words. */
  readonly label = input<string>("Menu");
  /** Where the item goes when it has no links. */
  readonly href = input<string | undefined>(undefined);
  /** The menu's links, in order. With links, the item opens a menu; without, it is a link. */
  readonly links = input<readonly NavLink[]>([]);

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly trigger = viewChild<ElementRef<HTMLButtonElement>>("trigger");
  private readonly menuElement = viewChild(Popover, { read: ElementRef });

  private readonly id = nextId++;
  /** The menu's id, for the button's aria-controls. */
  protected readonly menuId = `cu-top-item-menu-${this.id}`;
  /** The button's anchor name, which the menu is placed against. */
  protected readonly anchor = `--cu-top-item-${this.id}`;
  protected readonly hasMenu = computed(() => this.links().length > 0);
  protected readonly open = computed(() => this.hasMenu() && this.expanded() === "true");
  protected readonly isCurrent = computed(() => this.current() === "true");
  /** The chevron, on the 16 × 16 grid. */
  protected readonly chevron = GLYPHS.chevron;

  constructor() {
    inject(DestroyRef).onDestroy(registerPopUp(this));
    // The menu follows Expanded, whoever sets it.
    effect(() => {
      const menu = this.menuElement()?.nativeElement as HTMLElement | undefined;
      if (!menu) return;
      const shown = menu.matches(":popover-open");
      if (this.open() && !shown && menu.isConnected) menu.showPopover();
      else if (!this.open() && shown) menu.hidePopover();
    });
  }

  /** The button, by a click, Enter or Space: opening this menu closes any other open pop-up. */
  protected toggle(): void {
    if (this.open()) {
      this.expanded.set("false");
      return;
    }
    openingPopUp(this);
    this.expanded.set("true");
  }

  protected onEscape(): void {
    if (this.open()) this.close(true);
  }

  /** A press outside the item (its button and its menu) closes the menu; focus stays where the press put it. */
  protected onPointerDown(event: Event): void {
    if (this.open() && !this.host.nativeElement.contains(event.target as Node)) this.close(false);
  }

  /** Focus leaving the item and its menu (Tab past the last link, Shift+Tab before the button) closes the menu. */
  protected onFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;
    if (this.open() && next && !this.host.nativeElement.contains(next)) this.close(false);
  }

  isOpen(): boolean {
    return this.open();
  }

  closeForAnother(): void {
    this.close(false);
  }

  private close(refocus: boolean): void {
    this.expanded.set("false");
    if (refocus) moveFocus(this.trigger()?.nativeElement);
  }
}
