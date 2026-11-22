// The Components page: Foundry's scaffold (@mcasey10/foundry/plugin/library/pages/components.ts) draws the page frame,
// its header, each section's title and description (content/figma.ts) and each component's usage note from
// definitions/docs.ts; Copper builds its components into the sections. Nothing here is deleted and redrawn: the
// sections, the component sets and the preview rows are matched by name and updated in place, so instances stay linked.
// Under each component set, three preview rows of instances show it in the other three combinations of theme and
// density (the set itself is in Patina at the Default density, the page's modes): each row is a frame with its Color
// and Density modes set.

import { Kit, pinModes } from "@mcasey10/foundry/plugin/core/helpers";
import { buildComponentsPage as buildScaffold, type ComponentsScaffold } from "@mcasey10/foundry/plugin/library/pages/components";
import { ensureComponentSet, ensureFrame, ensureInstance, ensureText, prune, variantOf, type Props } from "@mcasey10/foundry/plugin/core/ensure";
import { roleVar, roleStyle } from "@mcasey10/foundry/plugin/core/roles";
import { buttonSpec } from "../components/button";
import { textFieldSpec } from "../components/textField";
import content from "../../../content/figma";

/** The component sets, for the pages built after this one (Foundations' density sample, the check rows). */
export interface Library {
  button: ComponentSetNode;
  textField: ComponentSetNode;
}

/** The preview rows under each set: a label, and the modes of its frame by token group. */
export const PREVIEW_ROWS: { label: string; modes: Record<string, string> }[] = [
  { label: "Patina · Compact", modes: { color: "Patina", density: "Compact" } },
  { label: "Reference · Default", modes: { color: "Reference", density: "Default" } },
  { label: "Reference · Compact", modes: { color: "Reference", density: "Compact" } },
];

/** The instances in each preview row: Button's kinds at both sizes; Text field's default, error and disabled at both sizes. */
export const PREVIEW_VARIANTS: Record<string, Props[]> = {
  "Controls/Button": [
    { Kind: "primary", Size: "md", State: "default" },
    { Kind: "primary", Size: "sm", State: "default" },
    { Kind: "secondary", Size: "md", State: "default" },
    { Kind: "secondary", Size: "sm", State: "default" },
    { Kind: "link", Size: "md", State: "default" },
    { Kind: "link", Size: "sm", State: "default" },
  ],
  "Input/Text field": [
    { Size: "md", State: "default", Content: "value" },
    { Size: "md", State: "error", Content: "value" },
    { Size: "md", State: "disabled", Content: "value" },
    { Size: "sm", State: "default", Content: "value" },
    { Size: "sm", State: "error", Content: "value" },
    { Size: "sm", State: "disabled", Content: "value" },
  ],
};

/** The "Previews" frame at `index` in a section: one row per PREVIEW_ROWS entry, each with its modes set. */
async function previews(kit: Kit, section: FrameNode, index: number, set: ComponentSetNode) {
  const frame = ensureFrame(section, "Previews", { gap: roleVar(kit, "spaceLg") }, index);
  const rows: SceneNode[] = [];
  for (const [i, { label, modes }] of PREVIEW_ROWS.entries()) {
    const row = ensureFrame(
      frame,
      `Preview/${label}`,
      {
        gap: roleVar(kit, "spaceMd"),
        padding: roleVar(kit, "space2xl"),
        fill: roleVar(kit, "surface"),
        stroke: roleVar(kit, "border"),
        radius: roleVar(kit, "radiusMd"),
      },
      i
    );
    pinModes(kit, row, modes);
    const caption = await ensureText(kit, row, "Caption", label, roleStyle("textLabel"), roleVar(kit, "textMuted"), 0);
    const items = ensureFrame(row, "Instances", { direction: "HORIZONTAL", align: "CENTER", gap: roleVar(kit, "space2xl") }, 1);
    const instances: SceneNode[] = [];
    for (const [j, props] of PREVIEW_VARIANTS[set.name].entries()) {
      const variant = variantOf(set, props);
      instances.push(await ensureInstance(items, variant.name, variant, j));
    }
    prune(items, instances);
    prune(row, [caption, items]);
    rows.push(row);
  }
  prune(frame, rows);
}

/** Copper's sections and components, in order: each set, its preview rows, then its usage note. */
async function sections(kit: Kit, page: PageNode, scaffold: ComponentsScaffold): Promise<Library> {
  const controls = await scaffold.section(1, "Controls");
  const button = await ensureComponentSet(kit, page, controls, 1, buttonSpec(kit));
  await previews(kit, controls, 2, button);
  await scaffold.usage(controls, 3, button.name);

  const input = await scaffold.section(2, "Input");
  const textField = await ensureComponentSet(kit, page, input, 1, textFieldSpec(kit));
  await previews(kit, input, 2, textField);
  await scaffold.usage(input, 3, textField.name);

  return { button, textField };
}

/** Builds the Components page in place and returns the component sets. */
export async function buildComponents(kit: Kit, page: PageNode): Promise<Library> {
  const { built } = await buildScaffold(kit, page, content.components, { sections: (scaffold) => sections(kit, page, scaffold) });
  return built;
}
