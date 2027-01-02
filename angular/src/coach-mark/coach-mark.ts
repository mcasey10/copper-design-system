// Feedback/Coach mark: a beacon beside a control that opens a tip about it, from definitions/components.ts and
// definitions/contract.ts. The beacon is a native button (a 12px dot in a 24px target) with aria-expanded and
// aria-controls, named by label; a click, Enter or Space opens and closes the tip. Expanded is the variant property
// ("false" | "true"); with expandedChange it is one model(), bound as [(expanded)]. Hover and focus are CSS.
// The tip is a cu-popover with its accent, made a native pop-up (popover="manual", in the top layer, so no container
// clips it) and placed with CSS anchor positioning below the beacon, right edges aligned, moving above when there's no
// room below: the tip's words, then Got it (a primary sm Button across its width). It comes right after the beacon in
// the page, so Tab goes from the beacon into the open tip. Got it, Escape or a click outside the coach mark closes it;
// after Got it or Escape focus returns to the beacon. Opening a tip from its beacon, by mouse or keyboard, closes any
// other open pop-up (another tip, a kebab menu, an expandable detail: popover/one-at-a-time.ts), so the user meets one
// at a time. ("manual", with its own Escape, outside click and one-at-a-time rule, rather than "auto": an auto pop-up
// closes every other auto pop-up whoever opens it, so a page or a story that sets Expanded couldn't show two open tips,
// as the "All variants" grid does.)
// The same in both densities, except the Got it Button's own height (coach-mark.css).
import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, computed, effect, inject, input, model, viewChild, ViewEncapsulation } from "@angular/core";
import type { VariantValue } from "../../../definitions/components";
import { Button } from "../button/button";
import { moveFocus } from "../focus/move-focus";
import { Popover } from "../popover/popover";
import { openingPopUp, registerPopUp, type PopUpOwner } from "../popover/one-at-a-time";

/** Each coach mark's tip gets its own id (aria-controls) and anchor name (its place). */
let nextId = 0;

@Component({
  selector: "cu-coach-mark",
  imports: [Button, Popover],
  templateUrl: "./coach-mark.html",
  styleUrl: "./coach-mark.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
  host: { "(document:keydown.escape)": "onEscape()", "(document:pointerdown)": "onPointerDown($event)" },
})
export class CoachMark implements PopUpOwner {
  /** Expanded: false | true. Reports each change as expandedChange: bind it as [(expanded)]. */
  readonly expanded = model<VariantValue<"Feedback/Coach mark", "Expanded">>("false");
  /** The tip's words, shown in the open tip: one or two sentences about the control beside the beacon. */
  readonly tip = input<string>("Tip text");
  /**
   * The beacon's name for screen readers, such as "Tip: automated and manual modes" (its aria-label). It isn't shown on
   * screen: the beacon is a dot with no words of its own. Each beacon on a page gets its own.
   */
  readonly label = input<string>("Show tip");

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly beacon = viewChild.required<ElementRef<HTMLButtonElement>>("beacon");
  private readonly tipElement = viewChild.required(Popover, { read: ElementRef });

  private readonly id = nextId++;
  /** The tip's id, for the beacon's aria-controls. */
  protected readonly tipId = `cu-coach-mark-tip-${this.id}`;
  /** The beacon's anchor name, which the tip is placed against. */
  protected readonly anchor = `--cu-coach-mark-${this.id}`;
  protected readonly open = computed(() => this.expanded() === "true");

  constructor() {
    inject(DestroyRef).onDestroy(registerPopUp(this));
    // The tip follows Expanded, whoever sets it: a click, Got it, Escape, a click outside, or the application.
    effect(() => {
      const tip = this.tipElement().nativeElement as HTMLElement;
      const shown = tip.matches(":popover-open");
      if (this.open() && !shown && tip.isConnected) tip.showPopover();
      else if (!this.open() && shown) tip.hidePopover();
    });
  }

  /** The beacon, by a click, Enter or Space: opening this tip closes any other open pop-up (focus stays on this beacon). */
  protected toggle(): void {
    if (this.open()) {
      this.expanded.set("false");
      return;
    }
    openingPopUp(this);
    this.expanded.set("true");
  }

  isOpen(): boolean {
    return this.open();
  }

  closeForAnother(): void {
    this.close(false);
  }

  /** Got it: closes the tip and puts focus back on the beacon. */
  protected gotIt(): void {
    this.close(true);
  }

  protected onEscape(): void {
    if (this.open()) this.close(true);
  }

  /** A press outside the coach mark (beacon and tip) closes the tip; focus stays where the press put it. */
  protected onPointerDown(event: Event): void {
    if (this.open() && !this.host.nativeElement.contains(event.target as Node)) this.close(false);
  }

  private close(refocus: boolean): void {
    this.expanded.set("false");
    if (refocus) moveFocus(this.beacon().nativeElement);
  }
}
