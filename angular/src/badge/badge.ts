// Data/Badge: Copper's badge, from definitions/components.ts. A short uppercase label on the tone's solid fill, with the
// tone's glyph (definitions/glyphs.ts) before it unless showIcon is false. The label always says what the badge means,
// so it never relies on color alone; the glyph is decoration to assistive technology (aria-hidden). Not interactive:
// it has no states. The same in both densities (badge.css).
import { ChangeDetectionStrategy, Component, computed, input, ViewEncapsulation } from "@angular/core";
import type { VariantValue } from "../../../definitions/components";
import { GLYPHS, type GlyphName } from "../../../definitions/glyphs";

/** Each tone's glyph. */
const TONE_GLYPHS: Record<VariantValue<"Data/Badge", "Tone">, GlyphName> = { warning: "warning" };

@Component({
  selector: "cu-badge",
  templateUrl: "./badge.html",
  styleUrl: "./badge.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
})
export class Badge {
  /** Tone: warning. */
  readonly tone = input<VariantValue<"Data/Badge", "Tone">>("warning");
  /** Label (text property): what the badge means, in a few words. */
  readonly label = input<string>("Badge");
  /** Show icon (boolean property): the tone's glyph before the label. */
  readonly showIcon = input<boolean>(true);

  /** The tone's class. */
  protected readonly toneClass = computed(() => `cu-badge--${this.tone()}`);
  /** The tone's glyph path, on the 16 × 16 grid the Figma component uses too. */
  protected readonly glyph = computed(() => GLYPHS[TONE_GLYPHS[this.tone()]]);
}
