// Captions for the cases of a test story (a story with a play function that draws several cases at once), so a reader
// sees what each case shows: two cases can look alike, the same variant with other inputs (a tax year, a heading
// level). caption() writes a case's caption, to go right before the case's element; captionOf() reads it back, so the
// story's test fails if a case loses its caption.

/** A case's caption: Caption text, muted (stories.css, .cu-story-caption), right before the case. */
export const caption = (text: string) => `<p class="cu-text-caption cu-story-caption">${text}</p>`;

/** The caption written right before `element`, or null if there is none. */
export function captionOf(element: Element): string | null {
  const before = element.previousElementSibling;
  return before && before.classList.contains("cu-story-caption") ? (before.textContent ?? "").trim() : null;
}
