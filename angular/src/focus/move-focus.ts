// Moving focus from a script: every component that puts focus somewhere itself (a dialog that opens or closes, a menu's
// items, a pop-up's trigger once it closes) does it here, so the focus ring follows one rule. Focus always moves, so a
// screen reader follows it; the ring shows only for someone who is using a keyboard.
//   • After a tap: no ring. A phone's browser can draw one on whatever a script gives focus to, and nobody is there to
//     follow it with a keyboard. A field is left to the browser: it is being typed in, so it keeps its highlight.
//   • After a key: the ring, as the browser draws it for a move by keyboard.
//   • After a mouse, or before anything was pressed: the browser decides.
// focus()'s focusVisible option says which (Chrome 145, Firefox 104, Safari 18.4); an older browser ignores it and decides
// for itself. What was used last is known from the page's own events, heard before any component's.

let last: "key" | "touch" | "mouse" | null = null;
let tapped: HTMLElement | null = null;

if (typeof document !== "undefined") {
  document.addEventListener(
    "keydown",
    (event) => {
      // A shortcut, or a modifier on its own, isn't moving around by keyboard.
      if (!event.ctrlKey && !event.metaKey && !event.altKey && event.key !== "Shift") last = "key";
    },
    { capture: true, passive: true }
  );
  document.addEventListener(
    "pointerdown",
    (event) => {
      last = event.pointerType === "touch" || event.pointerType === "pen" ? "touch" : "mouse";
      tapped = last === "touch" && event.target instanceof Element ? event.target.closest<HTMLElement>("button, a[href], input, select, textarea, [tabindex]") : null;
    },
    { capture: true, passive: true }
  );
}

/** The elements a person types in: their highlight shows where the typing goes, however focus came. */
const TYPED_IN = 'textarea, select, [contenteditable], input:not([type="button"]):not([type="submit"]):not([type="reset"]):not([type="checkbox"]):not([type="radio"])';

/** Gives focus to `target`, its ring shown only to someone using a keyboard. */
export function moveFocus(target: HTMLElement | null | undefined): void {
  if (!target) return;
  if (last === null || last === "mouse" || target.matches(TYPED_IN)) {
    target.focus();
    return;
  }
  const ring = last === "key";
  // The browser may have put focus there itself (a closing dialog does), with a ring or without, and giving focus to what
  // has it changes nothing: let go of it first.
  if (document.activeElement === target && target.matches(":focus-visible") !== ring) target.blur();
  target.focus({ focusVisible: ring } as FocusOptions);
}

/**
 * What to give focus back to later: what has it now, or, when nothing has, the control just tapped. Safari gives no focus
 * to a button or a link that is pressed, so without this a screen reader would lose its place.
 */
export function focusToReturnTo(): HTMLElement | null {
  const active = document.activeElement;
  if (active instanceof HTMLElement && active !== document.body) return active;
  return last === "touch" && tapped?.isConnected ? tapped : null;
}
