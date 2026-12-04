// Navigation/Page title: a single component, from definitions/components.ts. Properties: Title (text), Show mode toggle
// and Show coach mark (booleans).
// A screen's title row, 1375 wide (a number, as the Fund row's: it fills the width it's given, so an instance is
// resized), horizontal, its two parts at either end (SPACE_BETWEEN), centered on its height, no fill, no padding: the
// space above and below is the page's. "Title" (Display, text/primary; referenced by Title), never shortened; then "Mode"
// (horizontal, centered, space/8 between; shown by Show mode toggle): "Toggle", a Controls/Segmented control (md, first
// selected, its labels CHOICES.modes's Automated and Manual), exposed, so a designer sets which mode is selected on the
// title; then "Beacon", a Feedback/Coach mark (closed, at rest), not exposed, shown by Show coach mark. The toggle and its
// beacon are one group, so Show mode toggle off hides both. Nothing follows the Density mode. Every fill, stroke, padding,
// gap and radius is bound to a variable.

import { Kit, space, configureFrame, untruncate } from "@mcasey10/foundry/plugin/core/helpers";
import { ensureComponent, ensureFrame, ensureInstance, ensureText, prune, defineProp, variantOf, setProps } from "@mcasey10/foundry/plugin/core/ensure";
import { componentDef, defaultText } from "../../../definitions/components";
import { CHOICES } from "../../../definitions/words";
import { describe } from "../docs";
import { referenceAt } from "../layers";

const NAME = "Navigation/Page title";

/** The title row's width in Figma: a picture's width, not a token (it fills the width it's given). */
export const PAGE_TITLE_WIDTH = 1375;

/** Where each property is referenced, as layer paths (layers.ts). */
export const PAGE_TITLE_PATHS = {
  Title: ["Title"],
  "Show mode toggle": ["Mode"],
  "Show coach mark": ["Mode", "Beacon"],
} as const;

/** The sets the title nests. */
export interface PageTitleDeps {
  segmentedControl: ComponentSetNode;
  coachMark: ComponentSetNode;
}

/** Builds the title row in place at `index` in `parent` and returns it. */
export async function ensurePageTitle(kit: Kit, page: PageNode, parent: FrameNode, index: number, deps: PageTitleDeps): Promise<ComponentNode> {
  const comp = ensureComponent(page, parent, index, NAME, describe(NAME));
  const zero = space(kit, "space/0");
  const none = space(kit, "radius/none");
  configureFrame(comp, { direction: "HORIZONTAL", align: "CENTER", justify: "SPACE_BETWEEN", gap: zero, padding: zero, radius: none, width: PAGE_TITLE_WIDTH });

  const keys = new Map<string, string>();
  for (const { name } of componentDef(NAME).properties) keys.set(name, defineProp(comp, name));

  const title = await ensureText(kit, comp, "Title", defaultText(NAME, "Title"), "Display", "text/primary", 0);
  untruncate(title);
  const mode = ensureFrame(comp, "Mode", { direction: "HORIZONTAL", align: "CENTER", gap: space(kit, "space/8"), padding: zero, radius: none }, 1);
  const toggle = await ensureInstance(mode, "Toggle", variantOf(deps.segmentedControl, { Size: "md", Selected: "first", State: "default" }), 0);
  if (!toggle.isExposedInstance) toggle.isExposedInstance = true;
  setProps(toggle, { "Label 1": CHOICES.modes.options[0], "Label 2": CHOICES.modes.options[1] });
  const beacon = await ensureInstance(mode, "Beacon", variantOf(deps.coachMark, { Expanded: "false", State: "default" }), 1);
  if (beacon.isExposedInstance) beacon.isExposedInstance = false;
  prune(mode, [toggle, beacon]);
  prune(comp, [title, mode]);

  for (const [name, path] of Object.entries(PAGE_TITLE_PATHS)) referenceAt(comp, path, name.startsWith("Show ") ? "visible" : "characters", keys.get(name)!);
  return comp;
}
