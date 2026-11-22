// Copper's rows of the library checks ("Build library"; @mcasey10/foundry/plugin/library/checks.ts runs them after
// every page is drawn). Each failure is a line in the run report, and the notification says "library checks: N FAILED".
//   1. Button's link kind uses Body-link and is underlined in every state; the other kinds use Body-strong. (Foundry's
//      link-text rows check one layer in every variant, so they can't hold a rule that depends on the kind.)
//   2. In both component sets, every fill, stroke, stroke width, padding, gap and corner radius is bound to a variable.
//      With nothing raw, both themes and both densities resolve everywhere.
//   3. Heights, side paddings and the field's gaps are bound to Density variables, not straight to Size or Spacing, so
//      both densities resolve: Button's primary and secondary kinds (the link kind hugs its label), and every Text field.

import type { ComponentCheck, LibraryChecks } from "@mcasey10/foundry/plugin/core/setup";
import { Kit, density } from "@mcasey10/foundry/plugin/core/helpers";

/** The build's variables and text styles, set when the Components page is built (the checks run after it). */
let kit: Kit | undefined;
export function useKit(k: Kit) {
  kit = k;
}
const theKit = (): Kit => {
  if (!kit) throw new Error("Copper's check rows ran before the Components page was built");
  return kit;
};

type Bound = SceneNode & { boundVariables?: Record<string, unknown> };
const boundId = (node: SceneNode, field: string): string | undefined =>
  ((node as Bound).boundVariables?.[field] as VariableAlias | undefined)?.id;

const variantsOf = (node: ComponentNode | ComponentSetNode): ComponentNode[] =>
  node.type === "COMPONENT_SET" ? (node.children as ComponentNode[]) : [node];

/** A variant's property values, from its name ("Kind=primary, Size=md, State=default"). */
function propsOf(variant: ComponentNode): Record<string, string> {
  const props: Record<string, string> = {};
  for (const part of variant.name.split(", ")) {
    const [key, value] = part.split("=");
    props[key] = value;
  }
  return props;
}

/** Where a node sits, for messages: "Controls/Button / Kind=link, … / Label". */
function where(set: ComponentNode | ComponentSetNode, variant: ComponentNode, node: SceneNode): string {
  const path: string[] = [];
  for (let n: BaseNode | null = node; n && n !== variant; n = n.parent) path.unshift(n.name);
  return [set.name, variant.name, ...path].join(" / ");
}

// ---------------------------------------------------------------- 1. The link kind's text style

function linkProblems(set: ComponentNode | ComponentSetNode): string[] {
  const styles = theKit().styles;
  const problems: string[] = [];
  for (const variant of variantsOf(set)) {
    const kind = propsOf(variant).Kind;
    const label = variant.findOne((n) => n.type === "TEXT" && n.name === "Label") as TextNode | null;
    if (!label) {
      problems.push(`${set.name} / ${variant.name}: no "Label" text`);
      continue;
    }
    // Written here, not read from the spec, so a mistake in the spec can't pass its own check.
    const expected = kind === "link" ? "Body-link" : "Body-strong";
    if (label.textStyleId !== styles.get(expected)?.id) problems.push(`${set.name} / ${variant.name}: "Label" doesn't use the ${expected} text style`);
    if (kind === "link" && label.textDecoration !== "UNDERLINE") {
      problems.push(`${set.name} / ${variant.name}: "Label" isn't underlined; the link kind is never marked by color alone`);
    }
  }
  return problems;
}

// ---------------------------------------------------------------- 2. Nothing unbound

const STROKE_WIDTHS = ["strokeTopWeight", "strokeRightWeight", "strokeBottomWeight", "strokeLeftWeight"];
const RADII = ["topLeftRadius", "topRightRadius", "bottomLeftRadius", "bottomRightRadius"];
const SPACING = ["paddingLeft", "paddingRight", "paddingTop", "paddingBottom", "itemSpacing"];
const HAS_RADIUS = ["FRAME", "COMPONENT", "RECTANGLE"];

function paintsUnbound(paints: ReadonlyArray<Paint> | PluginAPI["mixed"] | undefined): boolean {
  if (!Array.isArray(paints)) return false;
  return paints.some((p: Paint) => p.visible !== false && !(p.type === "SOLID" && p.boundVariables?.color));
}

function unboundProblems(set: ComponentNode | ComponentSetNode): string[] {
  const problems: string[] = [];
  for (const variant of variantsOf(set)) {
    for (const node of [variant as SceneNode, ...variant.findAll()]) {
      const missing: string[] = [];
      if ("fills" in node && paintsUnbound(node.fills as ReadonlyArray<Paint>)) missing.push("fill");
      if ("strokes" in node && node.strokes.length) {
        if (paintsUnbound(node.strokes)) missing.push("stroke");
        missing.push(...STROKE_WIDTHS.filter((f) => !boundId(node, f)));
      }
      if (HAS_RADIUS.indexOf(node.type) >= 0) missing.push(...RADII.filter((f) => !boundId(node, f)));
      if ("layoutMode" in node && node.layoutMode !== "NONE") missing.push(...SPACING.filter((f) => !boundId(node, f)));
      if (missing.length) problems.push(`${where(set, variant, node)}: not bound to a variable: ${missing.join(", ")}`);
    }
  }
  return problems;
}

// ---------------------------------------------------------------- 3. The Density bindings

/** The Density variable each field must be bound to, by node: [node, field, density token]. */
function densityBindings(setName: string, variant: ComponentNode): [SceneNode | null, string, string][] {
  const p = propsOf(variant);
  const md = p.Size === "md";
  if (setName === "Controls/Button") {
    if (p.Kind === "link") return [];
    const padding = md ? "control/padding-x" : "control/padding-x-sm";
    return [
      [variant, "height", md ? "control/height" : "control/height-sm"],
      [variant, "paddingLeft", padding],
      [variant, "paddingRight", padding],
    ];
  }
  const field = variant.findChild((n) => n.type === "FRAME" && n.name === "Field");
  return [
    [field, "height", md ? "control/height" : "field/height-sm"],
    [field, "paddingLeft", "field/padding-x"],
    [field, "paddingRight", "field/padding-x"],
    [variant, "itemSpacing", "field/gap"],
  ];
}

function densityProblems(set: ComponentNode | ComponentSetNode): string[] {
  const k = theKit();
  const problems: string[] = [];
  for (const variant of variantsOf(set)) {
    for (const [node, field, token] of densityBindings(set.name, variant)) {
      if (!node) {
        problems.push(`${set.name} / ${variant.name}: no "Field" frame`);
        continue;
      }
      if (boundId(node, field) !== density(k, token).id) {
        problems.push(`${where(set, variant, node)}: ${field} isn't bound to the Density variable ${token}`);
      }
    }
  }
  return problems;
}

// ---------------------------------------------------------------- The rows

const rows = (component: string): ComponentCheck[] => [
  { component, problems: unboundProblems },
  { component, problems: densityProblems },
];

export const LIBRARY_CHECKS: LibraryChecks = {
  linkText: [],
  components: [{ component: "Controls/Button", problems: linkProblems }, ...rows("Controls/Button"), ...rows("Input/Text field")],
  linkPages: [],
};
