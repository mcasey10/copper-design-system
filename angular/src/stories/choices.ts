// What a choice's card holds in the stories: the figures a priority changes (definitions/words.ts, priorityChoices), for the
// content of a Radio at the touch size.

/** Each of `c.figures`: its words and its value, its direction in words and in color. */
export const FIGURES = `@for (f of c.figures; track f.label) {
  <span class="cu-story-figure">
    <span class="cu-story-figure__label cu-text-body">{{ f.label }}</span>
    <span class="cu-story-figure__value cu-story-figure__value--{{ f.direction }} cu-text-body-strong-numeric">{{ f.value }}</span>
  </span>
}`;
