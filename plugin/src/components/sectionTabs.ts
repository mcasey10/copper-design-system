// Navigation/Section tabs: a single component, from definitions/components.ts. Properties: Show tab 3 to Show tab 8
// (booleans, off by default).
// The second row of navigation, 1375 wide (a number: it fills the width it's given, so an instance is resized), vertical,
// no gap, surface/raised: "Tabs" (horizontal, filling the width, size/48 tall, space/20 at its sides, so the first tab's
// words start 32 from the edge: each tab has space/12 at its sides; no gap): "Tab 1" to "Tab 8", Navigation/Section tabs
// (at rest; Tab 1 selected), exposed, so a designer sets each tab's words and which is selected; Tab 3 to Tab 8 shown by
// Show tab 3 to Show tab 8 and hidden in the main; then "Rule" (stroke/1 tall, border/default), the bar's line under the
// tabs. Nothing follows the Density mode. Every fill, stroke, padding, gap and radius is bound to a variable.

import { Kit, color, size, space, configureFrame } from "@mcasey10/foundry/plugin/core/helpers";
import { ensureComponent, ensureFrame, ensureInstance, prune, defineProp, variantOf, setProps } from "@mcasey10/foundry/plugin/core/ensure";
import { componentDef } from "../../../definitions/components";
import { SECTION_TABS } from "../../../definitions/words";
import { describe } from "../docs";
import { referenceAt } from "../layers";

const NAME = "Navigation/Section tabs";

/** The bar's width in Figma: a picture's width, not a token (it fills the width it's given). */
export const SECTION_TABS_WIDTH = 1375;

/** The sets the bar nests. */
export interface SectionTabsDeps {
  sectionTab: ComponentSetNode;
}

/** Builds the bar in place at `index` in `parent` and returns it. */
export async function ensureSectionTabs(kit: Kit, page: PageNode, parent: FrameNode, index: number, deps: SectionTabsDeps): Promise<ComponentNode> {
  const comp = ensureComponent(page, parent, index, NAME, describe(NAME));
  const zero = space(kit, "space/0");
  const none = space(kit, "radius/none");
  configureFrame(comp, { gap: zero, padding: zero, radius: none, fill: color(kit, "surface/raised"), width: SECTION_TABS_WIDTH });

  const keys = new Map<string, string>();
  for (const { name } of componentDef(NAME).properties) keys.set(name, defineProp(comp, name));

  const tabs = ensureFrame(
    comp,
    "Tabs",
    { direction: "HORIZONTAL", align: "MIN", gap: zero, padding: { x: space(kit, "space/20"), y: zero }, radius: none, height: size(kit, "size/48"), fillWidth: true },
    0
  );
  const placed: InstanceNode[] = [];
  for (const [i, words] of SECTION_TABS.entries()) {
    const inst = await ensureInstance(tabs, `Tab ${i + 1}`, variantOf(deps.sectionTab, { Selected: i === 0 ? "true" : "false", State: "default" }), i);
    if (!inst.isExposedInstance) inst.isExposedInstance = true;
    setProps(inst, { Label: words });
    placed.push(inst);
  }
  prune(tabs, placed);
  const rule = ensureFrame(comp, "Rule", { gap: zero, padding: zero, radius: none, fill: color(kit, "border/default"), height: size(kit, "stroke/1"), fillWidth: true }, 1);
  prune(comp, [tabs, rule]);

  // Tab 3 to Tab 8: each shown by its boolean, hidden in the main (their defaults are off).
  for (let n = 3; n <= 8; n++) {
    referenceAt(comp, ["Tabs", `Tab ${n}`], "visible", keys.get(`Show tab ${n}`)!);
    const tab = placed[n - 1];
    if (tab && tab.visible) tab.visible = false;
  }
  return comp;
}
