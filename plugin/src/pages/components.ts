// The Components page: Foundry's scaffold (@mcasey10/foundry/plugin/library/pages/components.ts) draws the page frame,
// its header, each section's title and description (content/figma.ts) and each component's usage note from
// definitions/docs.ts; Copper builds its components into the sections. Nothing here is deleted and redrawn: the
// sections, the component sets and the preview rows are matched by name and updated in place, so instances stay linked.
// Under each component set, three preview rows of instances show it in the other three combinations of theme and
// density (the set itself is in Patina at the Default density, the page's modes): each row is a frame with its Color
// and Density modes set. A section holds one or more components, each as its set, its "Previews/<name>" frame and its
// usage note; a frame still named "Previews" (from before a section held two) is renamed in place, so its instances
// stay linked. A preview instance whose set's text default doesn't fit its variant gets its own value
// (PREVIEW_PROPERTIES): Amount input's shares previews show 12.500, not the set's $1,250.00. The row components (Details
// row, Fund row) stack their preview instances, as rows of a table; the others line them up side by side. A composite is
// built after the sets it nests: the Data section builds Badge, then Details row, then Fund row.

import { Kit, pinModes } from "@mcasey10/foundry/plugin/core/helpers";
import { buildComponentsPage as buildScaffold, type ComponentsScaffold } from "@mcasey10/foundry/plugin/library/pages/components";
import {
  ensureComponentSet, ensureFrame, ensureInstance, ensureText, prune, setProps, variantOf, type ComponentSetSpec,
  type Props,
} from "@mcasey10/foundry/plugin/core/ensure";
import { roleVar, roleStyle } from "@mcasey10/foundry/plugin/core/roles";
import { buttonSpec } from "../components/button";
import { checkboxSpec } from "../components/checkbox";
import { textFieldSpec } from "../components/textField";
import { amountInputSpec } from "../components/amountInput";
import { badgeSpec } from "../components/badge";
import { detailsRowSpec, ensureLotDetails } from "../components/detailsRow";
import { fundRowSpec } from "../components/fundRow";
import content from "../../../content/figma";

/** The component sets, for the pages built after this one (Foundations' density sample, the check rows). */
export interface Library {
  button: ComponentSetNode;
  checkbox: ComponentSetNode;
  textField: ComponentSetNode;
  amountInput: ComponentSetNode;
  badge: ComponentSetNode;
  detailsRow: ComponentSetNode;
  fundRow: ComponentSetNode;
}

/** The preview rows under each set: a label, and the modes of its frame by token group. */
export const PREVIEW_ROWS: { label: string; modes: Record<string, string> }[] = [
  { label: "Patina · Compact", modes: { color: "Patina", density: "Compact" } },
  { label: "Reference · Default", modes: { color: "Reference", density: "Default" } },
  { label: "Reference · Compact", modes: { color: "Reference", density: "Compact" } },
];

/**
 * The instances in each preview row: Button's kinds at both sizes; Checkbox unchecked and checked, at rest and disabled;
 * Text field's default, error and disabled at both sizes; Amount input in dollars at md (default, error, disabled), and at
 * sm in dollars and shares (default) and in shares with an error; Badge with each icon; Details row collapsed, expanded
 * and disabled; Fund row in each mode.
 */
export const PREVIEW_VARIANTS: Record<string, Props[]> = {
  "Controls/Button": [
    { Kind: "primary", Size: "md", State: "default" },
    { Kind: "primary", Size: "sm", State: "default" },
    { Kind: "secondary", Size: "md", State: "default" },
    { Kind: "secondary", Size: "sm", State: "default" },
    { Kind: "link", Size: "md", State: "default" },
    { Kind: "link", Size: "sm", State: "default" },
  ],
  "Controls/Checkbox": [
    { Checked: "false", State: "default" },
    { Checked: "true", State: "default" },
    { Checked: "false", State: "disabled" },
    { Checked: "true", State: "disabled" },
  ],
  "Input/Text field": [
    { Size: "md", State: "default", Content: "value" },
    { Size: "md", State: "error", Content: "value" },
    { Size: "md", State: "disabled", Content: "value" },
    { Size: "sm", State: "default", Content: "value" },
    { Size: "sm", State: "error", Content: "value" },
    { Size: "sm", State: "disabled", Content: "value" },
  ],
  "Input/Amount input": [
    { Unit: "dollars", Size: "md", State: "default" },
    { Unit: "dollars", Size: "md", State: "error" },
    { Unit: "dollars", Size: "md", State: "disabled" },
    { Unit: "dollars", Size: "sm", State: "default" },
    { Unit: "shares", Size: "sm", State: "default" },
    { Unit: "shares", Size: "sm", State: "error" },
  ],
  "Data/Badge": [
    { Tone: "warning", Icon: "warning" },
    { Tone: "warning", Icon: "clock" },
  ],
  "Data/Details row": [
    { Expanded: "false", State: "default" },
    { Expanded: "true", State: "default" },
    { Expanded: "false", State: "disabled" },
  ],
  "Data/Fund row": [
    { Mode: "automated", "Impact status": "neutral" },
    { Mode: "active", "Impact status": "toward" },
    { Mode: "inactive", "Impact status": "neutral" },
  ],
};

/** Sets whose preview instances stack, as rows of a table, rather than sit side by side. */
const STACKED_PREVIEWS = ["Data/Details row", "Data/Fund row"];

/**
 * Text property values set on preview instances, by set, where the set's one default doesn't fit the variant: Amount
 * input's Value default is in dollars, so its shares previews show a share count, formatted as code formats it.
 */
export const PREVIEW_PROPERTIES: Record<string, (props: Props) => Record<string, string> | undefined> = {
  "Input/Amount input": (p) => (p.Unit === "shares" ? { Value: "12.500" } : undefined),
};

/** The "Previews/<name>" frame at `index` in a section: one row per PREVIEW_ROWS entry, each with its modes set. */
async function previews(kit: Kit, section: FrameNode, index: number, set: ComponentSetNode) {
  const name = `Previews/${set.name}`;
  const legacy = section.children.find((c) => c.type === "FRAME" && c.name === "Previews");
  if (legacy && !section.children.some((c) => c.name === name)) legacy.name = name;
  const frame = ensureFrame(section, name, { gap: roleVar(kit, "spaceLg") }, index);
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
    const stacked = STACKED_PREVIEWS.indexOf(set.name) >= 0;
    const items = ensureFrame(row, "Instances", stacked ? { gap: roleVar(kit, "spaceMd") } : { direction: "HORIZONTAL", align: "CENTER", gap: roleVar(kit, "space2xl") }, 1);
    const instances: SceneNode[] = [];
    for (const [j, props] of PREVIEW_VARIANTS[set.name].entries()) {
      const variant = variantOf(set, props);
      const instance = await ensureInstance(items, variant.name, variant, j);
      const values = PREVIEW_PROPERTIES[set.name]?.(props);
      if (values) setProps(instance, values);
      instances.push(instance);
    }
    prune(items, instances);
    prune(row, [caption, items]);
    rows.push(row);
  }
  prune(frame, rows);
}

/**
 * One component in a section, from `index`: its set, its preview rows, then its usage note. `after` finishes the set
 * before its previews are made (the Details row's slots).
 */
async function component(
  kit: Kit,
  page: PageNode,
  scaffold: ComponentsScaffold,
  section: FrameNode,
  index: number,
  spec: ComponentSetSpec,
  after?: (set: ComponentSetNode) => Promise<void>
) {
  const set = await ensureComponentSet(kit, page, section, index, spec);
  await after?.(set);
  await previews(kit, section, index + 1, set);
  await scaffold.usage(section, index + 2, set.name);
  return set;
}

/** Copper's sections and components, in order. */
async function sections(kit: Kit, page: PageNode, scaffold: ComponentsScaffold): Promise<Library> {
  const controls = await scaffold.section(1, "Controls");
  const button = await component(kit, page, scaffold, controls, 1, buttonSpec(kit));
  const checkbox = await component(kit, page, scaffold, controls, 4, checkboxSpec(kit));

  const input = await scaffold.section(2, "Input");
  const textField = await component(kit, page, scaffold, input, 1, textFieldSpec(kit));
  const amountInput = await component(kit, page, scaffold, input, 4, amountInputSpec(kit));

  const data = await scaffold.section(3, "Data");
  const badge = await component(kit, page, scaffold, data, 1, badgeSpec(kit));
  const detailsRow = await component(kit, page, scaffold, data, 4, detailsRowSpec(kit, { badge }), (set) => ensureLotDetails(kit, set));
  const fundRow = await component(kit, page, scaffold, data, 7, fundRowSpec(kit, { checkbox, amountInput, button, detailsRow }));

  return { button, checkbox, textField, amountInput, badge, detailsRow, fundRow };
}

/** Builds the Components page in place and returns the component sets. */
export async function buildComponents(kit: Kit, page: PageNode): Promise<Library> {
  const { built } = await buildScaffold(kit, page, content.components, { sections: (scaffold) => sections(kit, page, scaffold) });
  return built;
}
