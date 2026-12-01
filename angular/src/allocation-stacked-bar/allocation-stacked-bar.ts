// Data/Allocation stacked bar: a portfolio's mix as one bar, from definitions/components.ts, definitions/contract.ts and
// definitions/allocation.ts. Kind sets the row label's words (Current, Target, After sale) and the colors (the target
// lighter); Size its height (md 24 with each segment's whole percent, on a segment of 8% or more; sm 12 with none). The
// widths are the data's: each segment grows by its share (stocks, bonds, reserves, in percent), so the bar fills the
// width it's given, the segments 2px apart, the surface showing between them (neighbouring segments can be below 3:1 by
// design: the figures carry the meaning). One image (role img) named by its row label and percentages; the visible
// words are hidden from assistive technology, which reads the name. The same in both densities.
import { ChangeDetectionStrategy, Component, computed, input, ViewEncapsulation } from "@angular/core";
import type { VariantValue } from "../../../definitions/components";
import { ALLOCATION_ROW_LABELS, ALLOCATION_SEGMENTS, LABEL_MIN_SHARE } from "../../../definitions/allocation";

@Component({
  selector: "cu-allocation-stacked-bar",
  templateUrl: "./allocation-stacked-bar.html",
  styleUrl: "./allocation-stacked-bar.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
})
export class AllocationStackedBar {
  /** Kind: current | target | after. The row label's words and the colors. */
  readonly kind = input<VariantValue<"Data/Allocation stacked bar", "Kind">>("current");
  /** Size: md | sm. */
  readonly size = input<VariantValue<"Data/Allocation stacked bar", "Size">>("md");
  /** Show label (boolean property): the row label. */
  readonly showLabel = input<boolean>(true);
  /** Show legend (boolean property): the legend above the bar. */
  readonly showLegend = input<boolean>(false);
  /** Show stocks (boolean property). */
  readonly showStocks = input<boolean>(true);
  /** Show bonds (boolean property). */
  readonly showBonds = input<boolean>(true);
  /** Show reserves (boolean property). */
  readonly showReserves = input<boolean>(true);
  /** The mix's share in Stocks, in percent, unrounded: the segment's width. */
  readonly stocks = input<number>(0);
  /** The mix's share in Bonds, as stocks. */
  readonly bonds = input<number>(0);
  /** The mix's share in Reserves, as stocks. */
  readonly reserves = input<number>(0);

  /** The row label's words. */
  protected readonly rowLabel = computed(() => ALLOCATION_ROW_LABELS[this.kind()]);

  /** The legend's entries: every segment's class and its dot's class. */
  protected readonly legend = computed(() =>
    ALLOCATION_SEGMENTS.map((s) => ({ key: s.key, dotClass: `cu-allocation-bar__dot cu-allocation-bar__dot--${s.key.toLowerCase()}` }))
  );

  /** The segments shown (their boolean on and a share above zero), each with its share, label and classes. */
  protected readonly segments = computed(() => {
    const share = { Stocks: this.stocks(), Bonds: this.bonds(), Reserves: this.reserves() };
    const shown = { Stocks: this.showStocks(), Bonds: this.showBonds(), Reserves: this.showReserves() };
    return ALLOCATION_SEGMENTS.filter((s) => shown[s.key] && share[s.key] > 0).map((s) => ({
      key: s.key,
      share: share[s.key],
      label: `${Math.round(share[s.key])}%`,
      labelled: this.size() === "md" && share[s.key] >= LABEL_MIN_SHARE,
      segmentClass: `cu-allocation-bar__segment cu-allocation-bar__segment--${s.key.toLowerCase()}`,
    }));
  });

  /** The image's name: the row label and each shown segment's whole percent. */
  protected readonly name = computed(() => `${this.rowLabel()}: ${this.segments().map((s) => `${s.key} ${s.label}`).join(", ")}`);

  /** The kind's and size's classes. */
  protected readonly classes = computed(() => `cu-allocation-bar cu-allocation-bar--${this.kind()} cu-allocation-bar--${this.size()}`);
}
