// The Patterns page: Foundry's scaffold (@mcasey10/foundry/plugin/library/pages/patterns.ts) draws the page frame, its
// header, and each pattern's frame with its words from definitions/guidelines.ts (summary, use and don't use, numbered
// notes); Copper builds each composition from its library's own components, a numbered marker above each region, so
// marker n matches note n. Documentation only: the page is redrawn on every build at the same place (foundry.config.json's
// redrawnPages), so its instances are made in the same run that checks them. The values are the sample's, as the
// examples rows' (definitions/sample.ts, definitions/words.ts).
//   • Fund list: the Fund table header, then an automated, an active and an inactive Fund row.
//   • Order review table: Review order's table: the header row, the two funds sold (Est. tax shown), the total.
//   • App shell: the App header, the Section tabs, the Page title.

import { Kit, frame, space } from "@mcasey10/foundry/plugin/core/helpers";
import { buildPatterns as buildPatternsPage, type Pattern, type PatternsScaffold } from "@mcasey10/foundry/plugin/library/pages/patterns";
import { setProps, variantOf } from "@mcasey10/foundry/plugin/core/ensure";
import { PATTERNS } from "../../../definitions/guidelines";
import { orderEntries } from "../../../definitions/words";
import content from "../../../content/figma";
import { fillFundRow, fundRowValues, orderRowValues, signDirection, type Library } from "./components";

/** A region of a composition: a frame holding step n's marker, then what `add` puts in it. */
async function region(kit: Kit, p: Pattern, scaffold: PatternsScaffold, n: number, add: (into: FrameNode) => Promise<void>) {
  const r = frame(`Step ${n}`, { gap: space(kit, "space/4") });
  p.canvas.appendChild(r);
  await scaffold.marker(p, r, n);
  await add(r);
}

/** An instance of `main` appended to `into`. */
function place(into: FrameNode, main: ComponentNode): InstanceNode {
  const instance = main.createInstance();
  into.appendChild(instance);
  return instance;
}

/** Fund list: the header, then a Fund row in each mode, with the sample sale's values. */
const fundList = (kit: Kit, lib: Library) => async (p: Pattern, scaffold: PatternsScaffold) => {
  await region(kit, p, scaffold, 1, async (r) => void place(r, lib.fundTableHeader));
  for (const [i, mode] of ["automated", "active", "inactive"].entries()) {
    await region(kit, p, scaffold, i + 2, async (r) => {
      const row = place(r, variantOf(lib.fundRow, { Mode: mode }));
      setProps(row, fundRowValues({ Mode: mode }));
      await fillFundRow(row, { Mode: mode });
    });
  }
};

/** Order review table: Review order's header, its two funds sold (each Figure by its sign), and the total, Est. tax shown. */
const orderTable = (kit: Kit, lib: Library) => async (p: Pattern, scaffold: PatternsScaffold) => {
  const row = (into: FrameNode, kind: string, fund?: number) => {
    const inst = place(into, variantOf(lib.orderFundRow, { Kind: kind }));
    setProps(inst, orderRowValues(kind, fund, true));
    if (kind === "row" && fund !== undefined) {
      const value = orderEntries()[0].rows[fund].gainLoss;
      const figure = inst.findOne((n) => n.type === "INSTANCE" && n.name === "Value" && n.parent?.name === "Gain loss") as InstanceNode | null;
      if (figure) setProps(figure, { Value: value, Direction: signDirection(value) });
    }
  };
  await region(kit, p, scaffold, 1, async (r) => row(r, "header"));
  await region(kit, p, scaffold, 2, async (r) => {
    const rows = frame("Rows", { gap: space(kit, "space/0") });
    r.appendChild(rows);
    row(rows, "row", 0);
    row(rows, "row", 1);
  });
  await region(kit, p, scaffold, 3, async (r) => row(r, "total"));
};

/** App shell: the App header, the Section tabs, the Page title, as the library's defaults show them. */
const appShell = (kit: Kit, lib: Library) => async (p: Pattern, scaffold: PatternsScaffold) => {
  await region(kit, p, scaffold, 1, async (r) => void place(r, lib.appHeader));
  await region(kit, p, scaffold, 2, async (r) => void place(r, lib.sectionTabs));
  await region(kit, p, scaffold, 3, async (r) => void place(r, lib.pageTitle));
};

/** Draws the Patterns page with Copper's three patterns, in definitions/guidelines.ts's order. */
export async function buildPatterns(kit: Kit, page: PageNode, lib: Library): Promise<FrameNode> {
  const draw: Record<string, (kit: Kit, lib: Library) => (p: Pattern, scaffold: PatternsScaffold) => Promise<void>> = {
    "Fund list": fundList,
    "Order review table": orderTable,
    "App shell": appShell,
  };
  return buildPatternsPage(
    kit,
    page,
    content.patterns,
    PATTERNS.map((doc) => {
      const make = draw[doc.name];
      if (!make) throw new Error(`The pattern "${doc.name}" has no composition in plugin/src/pages/patterns.ts`);
      return { doc, draw: make(kit, lib) };
    })
  );
}
