// Data/Badge: Copper's badge, from definitions/components.ts. A short uppercase label on the tone's solid fill, with the
// icon (definitions/glyphs.ts) before it unless showIcon is false: the warning sign, the clock (a holding period, an
// order processing), the information sign, or the check (done). The tone is how much it matters: warning (to act on),
// neutral, info, success. The label always says what the badge means, so it never relies on color alone; the glyph is
// decoration to assistive technology (aria-hidden). Not interactive: it has no states. The same in both densities
// (badge.css).
import { ChangeDetectionStrategy, Component, computed, input, ViewEncapsulation } from "@angular/core";
import type { VariantValue } from "../../../definitions/components";
import { GLYPHS, type GlyphName } from "../../../definitions/glyphs";

/** Each Icon value's glyph. The same table as plugin/src/components/badge.ts. */
const ICONS: Record<VariantValue<"Data/Badge", "Icon">, GlyphName> = { warning: "warning", clock: "clock", info: "info", check: "check" };

@Component({
  selector: "cu-badge",
  templateUrl: "./badge.html",
  styleUrl: "./badge.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
})
export class Badge {
  /** Tone: warning | neutral | info | success. How much the flag matters: the fill and the ink. */
  readonly tone = input<VariantValue<"Data/Badge", "Tone">>("warning");
  /** Icon: warning | clock | info | check. What kind of flag it is; the tone sets the color. */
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
