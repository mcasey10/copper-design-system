// Data/Badge: Copper's badge, from definitions/components.ts. A short uppercase label on the tone's solid fill, with the
// icon (definitions/glyphs.ts) before it unless showIcon is false: the warning sign, or a clock for a holding period.
// The label always says what the badge means, so it never relies on color alone; the glyph is decoration to assistive
// technology (aria-hidden). Not interactive: it has no states. The same in both densities (badge.css).
import { ChangeDetectionStrategy, Component, computed, input, ViewEncapsulation } from "@angular/core";
import type { VariantValue } from "../../../definitions/components";
import { GLYPHS, type GlyphName } from "../../../definitions/glyphs";

/** Each Icon value's glyph. The same table as plugin/src/components/badge.ts. */
const ICONS: Record<VariantValue<"Data/Badge", "Icon">, GlyphName> = { warning: "warning", clock: "clock" };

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
  /** Icon: warning | clock. What kind of flag it is; the tone sets the color. */
  readonly icon = input<VariantValue<"Data/Badge", "Icon">>("warning");
  /** Label (text property): what the badge means, in a few words. */
  readonly label = input<string>("Badge");
  /** Show icon (boolean property): the icon before the label. */
  readonly showIcon = input<boolean>(true);

  /** The tone's class. */
  protected readonly toneClass = computed(() => `cu-badge--${this.tone()}`);
  /** The icon's glyph path, on the 16 × 16 grid the Figma component uses too. */
  protected readonly glyph = computed(() => GLYPHS[ICONS[this.icon()]]);
}
