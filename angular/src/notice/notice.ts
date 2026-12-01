// Feedback/Notice: a message about the page or the task, from definitions/components.ts and definitions/contract.ts. Tone
// sets the surface, the bar or border and the icon: warning (the warning sign, such as the degraded-mode notice: no
// target allocation), neutral (the information sign, such as an advisory note) or success (a check in a ring, such as
// an order placed). The icon is an image named by its tone ("Warning", "Information", "Success"), so a screen reader
// hears the tone before the title, even without one; it is never the only
// sign: the title or the text says what the notice is about. The title (showTitle) and the body are paragraphs; the
// application places a link Button in the action slot, or doesn't. Its icon and its action sit on the first line (the
// title's, or the body's first without a title). It fills the width it's given and its body wraps.
// The same in both densities (notice.css). A notice that appears while the user works belongs in a polite live region,
// which the application provides.
import { ChangeDetectionStrategy, Component, computed, input, ViewEncapsulation } from "@angular/core";
import type { VariantValue } from "../../../definitions/components";
import { GLYPHS, type GlyphName } from "../../../definitions/glyphs";

/** Each tone's glyph and the icon's accessible name. The same glyphs as plugin/src/components/notice.ts. */
const TONES: Record<VariantValue<"Feedback/Notice", "Tone">, { glyph: GlyphName; name: string }> = {
  warning: { glyph: "warning", name: "Warning" },
  neutral: { glyph: "info", name: "Information" },
  success: { glyph: "success", name: "Success" },
};

@Component({
  selector: "cu-notice",
  templateUrl: "./notice.html",
  styleUrl: "./notice.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
  // The title input would otherwise leave a title attribute on the element, which browsers show as a tooltip.
  host: { "[attr.title]": "null" },
})
export class Notice {
  /** Tone: warning | neutral | success. The surface, the bar or border, and the icon. */
  readonly tone = input<VariantValue<"Feedback/Notice", "Tone">>("warning");
  /** Title (text property): what the notice is about, in a few words. */
  readonly title = input<string>("Notice title");
  /** Body (text property): the message, a sentence or two; it wraps. */
  readonly body = input<string>("Notice text");
  /** Show title (boolean property): the title over the body. */
  readonly showTitle = input<boolean>(true);

  /** The tone's class. */
  protected readonly toneClass = computed(() => `cu-notice cu-notice--${this.tone()}`);
  /** The icon's glyph path, on the 16 × 16 grid the Figma component uses too. */
  protected readonly glyph = computed(() => GLYPHS[TONES[this.tone()].glyph]);
  /** The icon's accessible name. */
  protected readonly iconName = computed(() => TONES[this.tone()].name);
}
