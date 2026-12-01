// Overlay/Popover: the surface that pops up from a control, from definitions/components.ts and definitions/contract.ts.
// The surface alone: its content projected (the Figma slot Content is the default slot), 320 wide and as tall as its
// content, with an edge and the popover shadow (popover.css). Show accent draws the beacon-colored bar across its top, as
// a coach mark's tip does. It has no other inputs: the component that opens it puts the popover attribute on it, which
// makes it a native pop-up (in the top layer, hidden until shown), and places it below its control. On its own, without
// the attribute, it shows as a plain surface (its stories, the "All variants" grid). The same in both densities.
import { ChangeDetectionStrategy, Component, input, ViewEncapsulation } from "@angular/core";

@Component({
  selector: "cu-popover",
  templateUrl: "./popover.html",
  styleUrl: "./popover.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
  host: { "[class.cu-popover--accent]": "showAccent()" },
})
export class Popover {
  /** Show accent (boolean property): the bar in the beacon color across the top, as a coach mark's tip. */
  readonly showAccent = input<boolean>(false);
}
