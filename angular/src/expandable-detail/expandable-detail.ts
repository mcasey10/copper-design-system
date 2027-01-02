// Data/Expandable detail: a label with a chevron that opens a short detail below it, such as a figure's Breakdown or
// Why?, from definitions/components.ts and definitions/contract.ts. A disclosure: the trigger is a native button with
// aria-expanded and aria-controls (the label and the chevron, on a 16-tall line, so it adds no height to the line it sits
// in); what it opens is the content the application places, in a cu-popover made a native pop-up (popover="manual", in
// the top layer, so no container clips it) and placed with CSS anchor positioning below the trigger, left edges aligned,
// moving above when there's no room below and to the trigger's left (right edges aligned) when there's no room on the
// right, as for a trigger at a card's right edge. It comes right after the trigger in the page, so Tab goes from the trigger
// into anything focusable in it. Expanded is the variant property ("false" | "true"); with expandedChange it is one
// model(), bound as [(expanded)]. A click, Enter or Space on the trigger opens and closes it; Escape closes it and focus
// returns to the trigger; a click outside closes it; opening it closes any other open pop-up (popover/one-at-a-time.ts).
// Hover and focus are CSS. The same in both densities (expandable-detail.css).
import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, computed, effect, inject, input, model, viewChild, ViewEncapsulation } from "@angular/core";
import type { VariantValue } from "../../../definitions/components";
import { GLYPHS } from "../../../definitions/glyphs";
import { moveFocus } from "../focus/move-focus";
import { Popover } from "../popover/popover";
import { openingPopUp, registerPopUp, type PopUpOwner } from "../popover/one-at-a-time";

/** Each expandable detail's panel gets its own id (aria-controls) and anchor name (its place). */
let nextId = 0;

@Component({
  selector: "cu-expandable-detail",
  imports: [Popover],
  templateUrl: "./expandable-detail.html",
  styleUrl: "./expandable-detail.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
  host: { "(document:keydown.escape)": "onEscape()", "(document:pointerdown)": "onPointerDown($event)" },
})
export class ExpandableDetail implements PopUpOwner {
  /** Expanded: false | true. Reports each change as expandedChange: bind it as [(expanded)]. */
  readonly expanded = model<VariantValue<"Data/Expandable detail", "Expanded">>("false");
  /** Label (text property): the trigger's words, such as Breakdown or Why?. */
  readonly label = input<string>("Details");

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly trigger = viewChild.required<ElementRef<HTMLButtonElement>>("trigger");
  private readonly panelElement = viewChild.required(Popover, { read: ElementRef });

  private readonly id = nextId++;
  /** The panel's id, for the trigger's aria-controls. */
  protected readonly panelId = `cu-expandable-detail-${this.id}`;
  /** The trigger's anchor name, which the panel is placed against. */
  protected readonly anchor = `--cu-expandable-detail-${this.id}`;
  protected readonly open = computed(() => this.expanded() === "true");
  /** The chevron, on the 16 × 16 grid. */
  protected readonly chevron = GLYPHS.chevron;

  constructor() {
    inject(DestroyRef).onDestroy(registerPopUp(this));
    // The panel follows Expanded, whoever sets it.
    effect(() => {
      const panel = this.panelElement().nativeElement as HTMLElement;
      const shown = panel.matches(":popover-open");
      if (this.open() && !shown && panel.isConnected) panel.showPopover();
      else if (!this.open() && shown) panel.hidePopover();
    });
  }

  /** The trigger, by a click, Enter or Space: opening this detail closes any other open pop-up. */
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

  /** A press outside the expandable detail (trigger and panel) closes it; focus stays where the press put it. */
  protected onPointerDown(event: Event): void {
    if (this.open() && !this.host.nativeElement.contains(event.target as Node)) this.close(false);
  }

  isOpen(): boolean {
    return this.open();
  }

  closeForAnother(): void {
    this.close(false);
  }

  private close(refocus: boolean): void {
    this.expanded.set("false");
    if (refocus) moveFocus(this.trigger().nativeElement);
  }
}
