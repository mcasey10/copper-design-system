import { Component, DestroyRef, ElementRef, computed, inject, input } from '@angular/core';
import { CoachMark } from 'copper-angular';
import { AS_OF, Store } from './store';
import { TIPS, TIP_LABELS, usDate, type TipId } from './words';

/**
 * One tip's beacon, until Got it is pressed. The coach mark reports only that it closed, not how: Got it, Escape and a
 * press outside all look the same. Got it is the one that closes it during a click inside the open pop-up, and the
 * browser says which element that is (:popover-open).
 */
@Component({
  selector: 'app-tip',
  imports: [CoachMark],
  host: { '[style.display]': 'shown() ? null : "none"' },
  styles: ':host { display: inline-flex; flex: none; }',
  template: `
    @if (shown()) {
      <cu-coach-mark [tip]="text()" [label]="label()" (expandedChange)="onExpanded($event)" />
    }
  `,
})
export class Tip {
  private readonly store = inject(Store);
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  readonly tip = input.required<TipId>();
  /** What {days} stands for in the waiting lot's tip. */
  readonly days = input<number>();

  readonly shown = computed(() => !this.store.closedTips().includes(this.tip()));
  readonly text = computed(() => TIPS[this.tip()].replace('{days}', String(this.days() ?? '')).replace('{date}', usDate(AS_OF)));
  readonly label = computed(() => TIP_LABELS[this.tip()]);

  private clickInside = false;

  constructor() {
    const before = (event: Event) => {
      this.clickInside = event.composedPath().some((n) => n instanceof HTMLElement && n.matches(':popover-open'));
    };
    const after = () => (this.clickInside = false);
    this.host.addEventListener('click', before, true);
    this.host.addEventListener('click', after);
    inject(DestroyRef).onDestroy(() => {
      this.host.removeEventListener('click', before, true);
      this.host.removeEventListener('click', after);
    });
  }

  onExpanded(expanded: 'true' | 'false'): void {
    if (expanded === 'true' || !this.clickInside) return;
    const next = this.nextControl();
    this.store.closeTip(this.tip());
    // The beacon goes away, so the focus moves to the control after it, or the last one before
    setTimeout(() => next?.focus({ preventScroll: true }));
  }

  private nextControl(): HTMLElement | undefined {
    const within = this.host.closest('dialog') ?? document;
    const controls = [...within.querySelectorAll<HTMLElement>(
      'a[href], button:not(:disabled), input:not(:disabled), [tabindex="0"]')]
      .filter((c) => !this.host.contains(c) && c.checkVisibility());
    const after = controls.find((c) => (this.host.compareDocumentPosition(c) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0);
    return after ?? controls.at(-1);
  }
}
