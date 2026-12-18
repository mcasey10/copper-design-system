// The portfolio the engine's tests run on: Vantage's sample data (data/vantage-2026-04.json), with one difference. The
// tests were written with a lot turning long-term on the anniversary of its purchase; Copper's data counts it from the
// day after, as the tax rule does. So here each short-term lot's date and day count are one day earlier, and the tests'
// own numbers stay as they were written. The engine reads the day count only to decide whether to show a notice.
import { readFileSync } from "node:fs";
import { buildPortfolio, type PortfolioFile } from "../../src/examples/vantage/engine/portfolio";
import type { Portfolio, User } from "../../src/examples/vantage/engine/types";

const file = new URL("../../../data/vantage-2026-04.json", import.meta.url);
const dayBefore = (date: string) => new Date(Date.parse(date) - 86_400_000).toISOString().slice(0, 10);

export const raw: PortfolioFile & { user: User } = JSON.parse(readFileSync(file, "utf8"));
for (const lot of raw.accounts.flatMap((a) => a.holdings).flatMap((h) => h.lots)) {
  if (typeof lot.days_to_lt_conversion !== "number" || !lot.lt_conversion_date) continue;
  lot.days_to_lt_conversion -= 1;
  lot.lt_conversion_date = dayBefore(lot.lt_conversion_date);
}

/** A new copy each time, so no test can change another's. */
export const testPortfolio = (): Portfolio => buildPortfolio(structuredClone(raw));
