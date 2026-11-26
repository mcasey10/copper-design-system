// Layers found by their path, for the composites (Fund row, Details row): a path is the layer names from the variant
// down, each a direct child of the one before ("Main row", "Tax", "Value"). Foundry's reference() finds a layer by name
// anywhere in the component, nested instances included; the Fund row has a "Value" in several cells and the Amount input
// has one inside it, and Figma refuses a property reference on a layer inside a nested instance. A path never enters an
// instance unless its last name is the instance itself, so these helpers reference only the component's own layers or a
// nested instance whole.

/** The layer at `path` under `node`, each name a direct child of the one before; null if any is missing. */
export function layerAt(node: BaseNode & ChildrenMixin, path: readonly string[]): SceneNode | null {
  let current: SceneNode | null = null;
  let parent: BaseNode & ChildrenMixin = node;
  for (const name of path) {
    current = parent.children.find((c) => c.name === name) ?? null;
    if (!current) return null;
    if (current.type === "INSTANCE" || !("children" in current)) break;
    parent = current as BaseNode & ChildrenMixin;
  }
  return current && current.name === path[path.length - 1] ? current : null;
}

/** References a component property from the layer at `path` (a layer of the component, or a nested instance whole). */
export function referenceAt(owner: ComponentNode, path: readonly string[], field: "characters" | "visible", key: string): void {
  const node = layerAt(owner, path);
  if (!node) return;
  const refs = node.componentPropertyReferences ?? {};
  if (refs[field] !== key) node.componentPropertyReferences = { ...refs, [field]: key };
}

/** Drops the layer at `path`'s reference to a component property for `field`, if it has one. */
export function unreferenceAt(owner: ComponentNode, path: readonly string[], field: "characters" | "visible"): void {
  const node = layerAt(owner, path);
  const refs = node?.componentPropertyReferences;
  if (!node || !refs || refs[field] === undefined) return;
  const rest = { ...refs };
  delete rest[field];
  node.componentPropertyReferences = rest;
}
