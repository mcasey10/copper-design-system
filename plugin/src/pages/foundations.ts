// Foundations page: Foundry's builder (@mcasey10/foundry/plugin/library/pages/foundations.ts) draws the colors in both
// themes, the primitives, the text styles, the scales and the Density modes from the tokens, with Copper's words
// (content/figma.ts). Copper's own part is the sample in each Density mode's panel: instances of Button and Text field
// at both sizes. The panel's Density mode is set, so each instance shows its height and side padding in that mode.

import { buildFoundations as buildFoundationsPage } from "@mcasey10/foundry/plugin/library/pages/foundations";
import { Kit, frame, append } from "@mcasey10/foundry/plugin/core/helpers";
import { variantOf } from "@mcasey10/foundry/plugin/core/ensure";
import { roleVar } from "@mcasey10/foundry/plugin/core/roles";
import type { Library } from "./components";
import content from "../../../content/figma";

/** A row of instances of `set`'s variants, in a Density mode's panel. */
function sampleRow(kit: Kit, name: string, set: ComponentSetNode, variants: Record<string, string>[]): FrameNode {
  const row = frame(name, { direction: "HORIZONTAL", align: "CENTER", gap: roleVar(kit, "space2xl") });
  for (const props of variants) append(row, variantOf(set, props).createInstance());
  return row;
}

/** The sample in a Density mode's panel: a primary button and a text field, each at md and sm. */
async function densitySample(kit: Kit, panel: FrameNode, lib: Library): Promise<void> {
  const sample = frame("Sample", { gap: roleVar(kit, "spaceXl") });
  append(
    sample,
    sampleRow(kit, "Sample/Button", lib.button, [
      { Kind: "primary", Size: "md", State: "default" },
      { Kind: "primary", Size: "sm", State: "default" },
    ]),
    sampleRow(kit, "Sample/Text field", lib.textField, [
      { Size: "md", State: "default", Content: "value" },
      { Size: "sm", State: "default", Content: "value" },
    ])
  );
  panel.appendChild(sample);
}

/** Draws the Foundations page. `lib` is the Components page's sets: that page is built first. */
export function buildFoundations(kit: Kit, page: PageNode, lib: Library): Promise<FrameNode> {
  return buildFoundationsPage(kit, page, content.foundations, { modeSample: { density: (k, panel) => densitySample(k, panel, lib) } });
}
