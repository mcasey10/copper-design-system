// The focus ring after a script moves focus (focus/move-focus.ts), for the stories' tests: a tap, a key, and whether the
// ring shows. The taps are simulated, so the page hears a finger; check:narrow taps the same kind of control for real.
import { expect, waitFor } from "storybook/test";

interface User {
  pointer(input: { keys: string; target: Element }): Promise<unknown>;
  keyboard(text: string): Promise<unknown>;
}

/** Taps an element with a finger. */
export const tap = (user: User, element: Element) => user.pointer({ keys: "[TouchA]", target: element });

/** Waits for focus on `element` (words for a failure: `step`), then reads its ring: shown after a key, not after a tap. */
export async function expectFocus(element: Element | null | undefined, ring: boolean, step: string): Promise<void> {
  await waitFor(() => expect(document.activeElement, `focus: ${step}`).toBe(element));
  await waitFor(() => expect(element?.matches(":focus-visible"), `the ring shows: ${step}`).toBe(ring));
}
