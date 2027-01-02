// Keeps the page behind a dialog at the bottom of a narrow screen still: a finger or a wheel that moves over the scrim, or
// over a part of the panel that can't scroll, moves nothing. The style sheet says the same (overscroll-behavior, dialog.css),
// but not every browser follows it for a box with nothing to scroll, and Safari on a phone still scrolls a page whose
// overflow is hidden when its own bars are out of the way. So the gesture itself is stopped, and the page's own styles are
// never touched: its place and its scrollbar stay.

/** Whether something from `target` up to `dialog`, the dialog included, has more to show, either way. */
function scrolls(target: Element, dialog: HTMLElement): boolean {
  for (let box: Element | null = target; box && dialog.contains(box); box = box.parentElement) {
    const { overflowX, overflowY } = getComputedStyle(box);
    if (box.scrollHeight > box.clientHeight && /auto|scroll/.test(overflowY)) return true;
    if (box.scrollWidth > box.clientWidth && /auto|scroll/.test(overflowX)) return true;
  }
  return false;
}

/** Whether a point is outside an element's box: over the scrim, for an open dialog. */
export function outside(element: HTMLElement, at: { clientX: number; clientY: number }): boolean {
  const box = element.getBoundingClientRect();
  return at.clientX < box.left || at.clientX > box.right || at.clientY < box.top || at.clientY > box.bottom;
}

/** A touch or a wheel event while a dialog is open: stopped unless what is under it has somewhere to scroll. */
export function holdPage(event: TouchEvent | WheelEvent, dialog: HTMLElement): void {
  // Two fingers, or a wheel with Ctrl, zoom; and on a page that is zoomed in, one finger moves around it.
  const zooming = "touches" in event ? event.touches.length > 1 : event.ctrlKey;
  if (zooming || (window.visualViewport?.scale ?? 1) > 1 || !event.cancelable) return;
  const target = event.target;
  const at = "touches" in event ? event.touches[0] : event;
  // Something opened over this dialog, such as another one, sees to itself.
  if (!(target instanceof Element) || !at || !dialog.contains(target)) return;
  // A slider is dragged by the same gesture.
  if (target.matches('input[type="range"]')) return;
  // Over the scrim the target is the dialog itself, which scrolls on a short screen.
  if (!(target === dialog && outside(dialog, at)) && scrolls(target, dialog)) return;
  event.preventDefault();
}
