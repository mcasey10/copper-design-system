// Controls/Kebab menu: a three-dot button that opens a short menu of actions, from definitions/components.ts and
// definitions/contract.ts. The menu button pattern: the button (a 24px target with the kebab glyph) is a native button
// named by label, with aria-haspopup "menu", aria-expanded and aria-controls; the menu is a cu-popover 160 wide holding a
// role menu of role menuitem buttons, made a native pop-up (popover="manual", in the top layer) and placed with CSS
// anchor positioning below the button, right edges aligned, moving above when there's no room below. Expanded is the
// variant property ("false" | "true"); with expandedChange it is one model(), bound as [(expanded)].
// Keyboard: Enter, Space or Down on the button opens the menu with the first item focused, Up with the last; Down, Up,
// Home and End move between the items (wrapping); Enter, Space or a click chooses one, which reports select (its index),
// closes the menu and returns focus to the button; Escape closes it and returns focus; Tab closes it and moves on; a
// click outside closes it. Opening it closes any other open pop-up (popover/one-at-a-time.ts). Hover and focus are CSS.
// The same in both densities (kebab-menu.css).
import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, computed, effect, inject, input, model, output, viewChild, viewChildren, ViewEncapsulation } from "@angular/core";
import type { VariantValue } from "../../../definitions/components";
import { GLYPHS } from "../../../definitions/glyphs";
import { moveFocus } from "../focus/move-focus";
import { Popover } from "../popover/popover";
import { openingPopUp, registerPopUp, type PopUpOwner } from "../popover/one-at-a-time";

/** Each kebab menu's menu gets its own id (aria-controls) and anchor name (its place). */
let nextId = 0;

@Component({
  selector: "cu-kebab-menu",
  imports: [Popover],
  templateUrl: "./kebab-menu.html",
  styleUrl: "./kebab-menu.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
  host: { "(document:keydown.escape)": "onEscape()", "(document:pointerdown)": "onPointerDown($event)" },
})
export class KebabMenu implements PopUpOwner {
  /** Expanded: false | true. Reports each change as expandedChange: bind it as [(expanded)]. */
  readonly expanded = model<VariantValue<"Controls/Kebab menu", "Expanded">>("false");
  /** The items' words, in order, such as Duplicate and Delete. */
  readonly items = input<readonly string[]>(["Item 1", "Item 2"]);
  /** The button's accessible name, such as "More options for Scenario 1". */
  readonly label = input<string>("More options");
  /** The user chose an item: its index in items. */
  readonly select = output<number>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly button = viewChild.required<ElementRef<HTMLButtonElement>>("button");
  private readonly menuElement = viewChild.required(Popover, { read: ElementRef });
  private readonly itemButtons = viewChildren<ElementRef<HTMLButtonElement>>("item");

  private readonly id = nextId++;
  /** The menu's id, for the button's aria-controls. */
  protected readonly menuId = `cu-kebab-menu-${this.id}`;
  /** The button's anchor name, which the menu is placed against. */
  protected readonly anchor = `--cu-kebab-menu-${this.id}`;
  protected readonly open = computed(() => this.expanded() === "true");
  /** The kebab glyph, on the 16 × 16 grid. */
  protected readonly glyph = GLYPHS.kebab;

  constructor() {
    inject(DestroyRef).onDestroy(registerPopUp(this));
    // The menu follows Expanded, whoever sets it.
    effect(() => {
      const menu = this.menuElement().nativeElement as HTMLElement;
      const shown = menu.matches(":popover-open");
      if (this.open() && !shown && menu.isConnected) menu.showPopover();
      else if (!this.open() && shown) menu.hidePopover();
    });
  }

  /** The button, by a click, Enter or Space: opens the menu with its first item focused, or closes it. */
  protected toggle(): void {
    if (this.open()) this.close(false);
    else this.openAt(0);
  }

  /** Down and Up on the button open the menu at the first or the last item. */
  protected onButtonKey(event: KeyboardEvent): void {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    this.openAt(event.key === "ArrowDown" ? 0 : this.items().length - 1);
  }

  /** The arrow keys, Home and End move between the items; Tab closes the menu and moves on. */
  protected onItemKey(event: KeyboardEvent, index: number): void {
    const last = this.items().length - 1;
    const to: Record<string, number> = { ArrowDown: index === last ? 0 : index + 1, ArrowUp: index === 0 ? last : index - 1, Home: 0, End: last };
    if (event.key in to) {
      event.preventDefault();
      this.focusItem(to[event.key]);
    } else if (event.key === "Tab") {
      this.expanded.set("false");
    }
  }

  /** An item chosen: reported, then the menu closes and focus returns to the button. */
  protected choose(index: number): void {
    this.select.emit(index);
    this.close(true);
  }

  protected onEscape(): void {
    if (this.open()) this.close(true);
  }

  /** A press outside the kebab menu (button and menu) closes it; focus stays where the press put it. */
  protected onPointerDown(event: Event): void {
    if (this.open() && !this.host.nativeElement.contains(event.target as Node)) this.close(false);
  }

  isOpen(): boolean {
    return this.open();
  }

  closeForAnother(): void {
    this.close(false);
  }

  private openAt(index: number): void {
    openingPopUp(this);
    this.expanded.set("true");
    // The menu is shown by the effect; focus its item once it is, unless the menu has closed since: an item chosen before
    // the frame has already put focus back on the button.
    queueMicrotask(() => requestAnimationFrame(() => { if (this.open()) this.focusItem(index); }));
  }

  private focusItem(index: number): void {
    moveFocus(this.itemButtons()[index]?.nativeElement);
  }

  private close(refocus: boolean): void {
    this.expanded.set("false");
    if (refocus) moveFocus(this.button().nativeElement);
  }
}
