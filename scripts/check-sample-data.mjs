// Checks Copper's sample figures (definitions/sample.ts) and lists every sample date and day count in the sources.
//   1. Recomputes every figure from the lots, independently of sample.ts's own arithmetic: each lot's value, cost, gain,
//      term and days until long-term (long-term the day after the acquisition's anniversary, as of SAMPLE_AS_OF); each
//      fund's shares and balance; each sale's gains and tax (the taxable rates, netted; a traditional IRA's ordinary
//      income; a Roth IRA's none); each sale's totals and its share of the portfolio; the hold-period saving. Compares
//      them with what sample.ts gives the components (fundRow, lotRow, lotTotals, waitAndSave) and with each other: a
//      sale's total is the sum of its rows.
//   2. Scans angular/src, plugin/src, definitions and content for dates (MM/DD/YYYY), day counts ("N days"), the price
//      note and the hold-period figures. Outside definitions/sample.ts only the definitions' placeholders are allowed
//      (01/01/2000, 0 days, $0.00): every other sample date and figure comes from sample.ts, so nothing can disagree.
// Prints every finding and exits 1 if any fails. Needs Node 22.18+ (it imports sample.ts with type stripping).
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(fileURLToPath(import.meta.url), "..", "..");
const S = await import(new URL("../definitions/sample.ts", import.meta.url).href);
const failures = [];
const fail = (where, what) => failures.push(`${where}: ${what}`);
const lines = [];
const say = (s) => lines.push(s);

// ---- 1. the figures, recomputed ----
const r2 = (x) => Math.round(x * 100 + Math.sign(x) * 1e-7) / 100;
const ymd = (mdy) => { const [m, d, y] = mdy.split("/").map(Number); return { y, m, d }; };
const utc = ({ y, m, d }) => Date.UTC(y, m - 1, d);
const asOf = utc(ymd(S.SAMPLE_AS_OF));
const ltFrom = (mdy) => { const a = ymd(mdy); return utc({ ...a, y: a.y + 1 }) + 864e5; };
const money = (x, signed = false) => {
  const v = r2(x);
  const body = "$" + Math.abs(v).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  if (v === 0) return body;
  return (v < 0 ? "−" : signed ? "+" : "") + body;
};
const sh3 = (x) => x.toLocaleString("en-US", { minimumFractionDigits: 3, maximumFractionDigits: 3 });
const rate = S.TAX_RATES;

say(`pinned date: ${S.SAMPLE_AS_OF}; price note "${S.PRICE_AS_OF}"`);
if (!/^\d{2}\/\d{2}\/\d{4}$/.test(S.SAMPLE_AS_OF)) fail("definitions/sample.ts", `SAMPLE_AS_OF "${S.SAMPLE_AS_OF}" isn't MM/DD/YYYY`);
if (S.PRICE_AS_OF !== `Price as of ${S.SAMPLE_AS_OF}`) fail("definitions/sample.ts", "PRICE_AS_OF doesn't name the pinned date");

let portfolio = 0;
for (const [key, f] of Object.entries(S.FUNDS)) {
  let shares = 0, balance = 0;
  for (const l of f.lots) {
    const value = r2(l.shares * f.price), cost = r2(l.shares * l.costPerShare), gain = r2(value - cost);
    const long = asOf >= ltFrom(l.acquired);
    const days = long ? 0 : Math.round((ltFrom(l.acquired) - asOf) / 864e5);
    shares += l.shares; balance += l.shares * f.price;
    if (utc(ymd(l.acquired)) > asOf) fail(`${key} ${l.acquired}`, "acquired after the pinned date");
    if (l.waitAndSave && long) fail(`${key} ${l.acquired}`, "flagged wait & save but long-term on the pinned date");
    const row = S.lotRow(key, l.acquired);
    const want = { sharesOwned: sh3(l.shares), totalCost: money(cost), estGainLoss: money(gain, true), perShare: money(f.price - l.costPerShare, true), estProceeds: money(value), dateAcquired: l.acquired, direction: gain < 0 ? "loss" : "gain" };
    for (const [k, v] of Object.entries(want)) if (row[k] !== v) fail(`${key} ${l.acquired}`, `lotRow ${k} "${row[k]}", recomputed "${v}"`);
    if (l.waitAndSave) {
      const saving = r2(gain * (rate.shortTerm - rate.longTerm));
      const text = `Your estimated tax goes down by ${money(saving)} if you wait until this lot becomes long-term, in ${days} days.`;
      if (row.notice !== "hold-period" || row.noticeText !== text) fail(`${key} ${l.acquired}`, `hold-period notice "${row.noticeText}", recomputed "${text}"`);
      if (S.waitAndSave(key, l.acquired) !== `Wait & save ${money(saving)}`) fail(`${key} ${l.acquired}`, `badge "${S.waitAndSave(key, l.acquired)}"`);
      say(`  hold-period lot ${f.symbol} ${l.acquired}: short-term, long-term from ${new Date(ltFrom(l.acquired)).toISOString().slice(0, 10)}, ${days} days; saving 9% of ${money(gain)} = ${money(saving)}`);
    } else if (row.notice !== "none") fail(`${key} ${l.acquired}`, "shows the hold-period notice without the flag");
  }
  const fr = S.fundRow(key);
  if (fr.shares !== `${sh3(shares)} SHARES`) fail(key, `position shares "${fr.shares}", lots ${sh3(shares)}`);
  if (fr.balance !== money(balance)) fail(key, `balance "${fr.balance}", lots ${money(balance)}`);
  portfolio += balance;
}
say(`funds: ${Object.keys(S.FUNDS).length}, lots: ${Object.values(S.FUNDS).reduce((n, f) => n + f.lots.length, 0)}; portfolio ${money(portfolio)} = the sum of every lot at its fund's price`);

const netted = (st, lt) => {
  if (st >= 0 && lt >= 0) return r2(st * rate.shortTerm + lt * rate.longTerm);
  const n = st + lt;
  return n <= 0 ? 0 : r2(n * (st > 0 ? rate.shortTerm : rate.longTerm));
};
for (const [sale, picks] of Object.entries(S.SALES)) {
  let amount = 0, st = 0, lt = 0;
  const byFund = {};
  for (const p of picks) {
    const f = S.FUNDS[p.fund], l = f.lots.find((x) => x.acquired === p.lot);
    if (!l) { fail(`${sale}`, `no lot ${p.lot} in ${p.fund}`); continue; }
    const shares = p.amount / f.price;
    if (shares > l.shares + 1e-9) fail(`${sale} ${p.fund} ${p.lot}`, `sells ${sh3(shares)} of ${sh3(l.shares)} shares`);
    const gain = p.amount - shares * l.costPerShare;
    const long = asOf >= ltFrom(p.lot);
    (byFund[p.fund] ??= { amount: 0, st: 0, lt: 0, shares: 0, cost: 0 });
    byFund[p.fund].amount += p.amount; byFund[p.fund].shares += shares; byFund[p.fund].cost += shares * l.costPerShare;
    byFund[p.fund][long ? "lt" : "st"] += gain;
    amount += p.amount; if (long) lt += gain; else st += gain;
  }
  const account = S.FUNDS[picks[0].fund].account;
  const tax = account === "taxable" ? netted(r2(st), r2(lt)) : account === "traditional IRA" ? r2(amount * rate.shortTerm) : 0;
  let rowsAmount = 0, rowsSt = 0, rowsLt = 0, rowsTax = 0;
  for (const [fund, x] of Object.entries(byFund)) {
    const row = S.fundRow(fund, sale);
    const want = { sellAmount: money(x.amount), estShortTermGains: money(x.st, true), estLongTermGains: money(x.lt, true), estTax: account === "taxable" ? money(netted(r2(x.st), r2(x.lt))) : "N/A" };
    for (const [k, v] of Object.entries(want)) if (row[k] !== v) fail(`${sale} ${fund}`, `fundRow ${k} "${row[k]}", recomputed "${v}"`);
    const t = S.lotTotals(S.picksOf(sale, fund));
    const totals = { sharesToSell: sh3(x.shares), totalCost: money(x.cost), estGainLoss: money(x.st + x.lt, true), estProceeds: money(x.amount), priceAsOf: `Price as of ${S.SAMPLE_AS_OF}`, pricePerShare: `${money(S.FUNDS[fund].price)} per share` };
    for (const [k, v] of Object.entries(totals)) if (t[k] !== v) fail(`${sale} ${fund}`, `lotTotals ${k} "${t[k]}", recomputed "${v}"`);
    // The shares are shown rounded (3 decimals); their value at the price may differ from the proceeds by at most half
    // a thousandth of a share.
    if (Math.abs(Number(t.sharesToSell.replace(/,/g, "")) * S.FUNDS[fund].price - x.amount) > 0.0005 * S.FUNDS[fund].price + 1e-9) fail(`${sale} ${fund}`, "rounded shares × price is off the proceeds by more than the rounding");
    rowsAmount += x.amount; rowsSt += r2(x.st); rowsLt += r2(x.lt); rowsTax += account === "taxable" ? netted(r2(x.st), r2(x.lt)) : 0;
    say(`  ${sale} ${S.FUNDS[fund].symbol}: ${money(x.amount)}, ST ${money(x.st, true)}, LT ${money(x.lt, true)}, tax ${want.estTax}; ${sh3(x.shares)} shares, cost ${money(x.cost)}`);
  }
  if (r2(rowsAmount) !== r2(amount) || r2(rowsSt) !== r2(st) || r2(rowsLt) !== r2(lt)) fail(sale, "the sale's totals aren't the sums of its rows");
  say(`  ${sale} (${account}): total ${money(amount)} (${(Math.round((amount / portfolio) * 1000) / 10).toFixed(1)}% of ${money(portfolio)}), ST ${money(st, true)}, LT ${money(lt, true)}, tax ${money(tax)}` +
    (account === "taxable" && r2(rowsTax) !== tax ? ` (the rows' taxes sum to ${money(rowsTax)}; the sale's is netted across funds)` : ""));
}
const ytd = S.YTD_REALIZED;
if (!(ytd.shortTerm >= 0 && ytd.longTerm >= 0)) fail("YTD_REALIZED", "negative");

// ---- 2. the sources: dates, day counts, the price note, the hold-period figures ----
const DIRS = ["angular/src", "plugin/src", "definitions", "content"];
const walk = (dir) => readdirSync(join(root, dir), { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? walk(join(dir, e.name)) : /\.(ts|html|mjs)$/.test(e.name) ? [join(dir, e.name)] : []);
const PLACEHOLDERS = new Set(["01/01/2000", "0 days", "$0.00"]);
const found = { data: 0, placeholder: 0, failed: 0 };
for (const file of DIRS.flatMap(walk)) {
  const rel = relative(root, join(root, file)).replace(/\\/g, "/");
  const isData = rel === "definitions/sample.ts";
  readFileSync(join(root, file), "utf8").split("\n").forEach((text, i) => {
    const hits = [
      ...[...text.matchAll(/\b\d{2}\/\d{2}\/\d{4}\b/g)].map((m) => ["date", m[0]]),
      ...[...text.matchAll(/\b\d+ days?\b/g)].map((m) => ["day count", m[0]]),
      ...[...text.matchAll(/goes down by (\$[\d,.]+)/g)].map((m) => ["hold-period saving", m[1]]),
      ...[...text.matchAll(/Wait &(?:amp;)? save (\$[\d,.]+)/g)].map((m) => ["badge amount", m[1]]),
    ];
    for (const [kind, value] of hits) {
      const where = `${rel}:${i + 1}`;
      if (isData) { found.data++; continue; }
      if (PLACEHOLDERS.has(value)) { found.placeholder++; say(`  ${where} ${kind} ${value}: a definition placeholder`); continue; }
      found.failed++;
      const priceNote = new RegExp(`Price as of ${value.replace(/\//g, "\\/")}`).test(text);
      fail(where, `${kind} ${value} written in the source${priceNote && value !== S.SAMPLE_AS_OF ? ` (a price note not on the pinned date ${S.SAMPLE_AS_OF})` : ""}: take it from definitions/sample.ts`);
    }
  });
}
say(`sources: ${found.data} dates and day counts in definitions/sample.ts (the data), ${found.placeholder} placeholders, ${found.failed} elsewhere`);

// ---- 3. formatting that the plugin can run: no Intl, and the hand formatter agrees with Intl ----
// Figma's plugin sandbox has no Intl, and its toLocaleString ignores the locale and the options. So nothing the plugin
// bundles (plugin/src, definitions, content) may call toLocaleString, toLocaleDateString, toLocaleTimeString,
// localeCompare or Intl; and sample.ts's grouped() must give what Intl gives in Node, over a wide range of values.
let localeCalls = 0;
for (const file of ["plugin/src", "definitions", "content"].flatMap(walk)) {
  const rel = relative(root, join(root, file)).replace(/\\/g, "/");
  readFileSync(join(root, file), "utf8").split("\n").forEach((text, i) => {
    const code = text.replace(/\/\/.*$/, "").replace(/^\s*\*.*$/, "");
    for (const m of code.matchAll(/\b(toLocaleString|toLocaleDateString|toLocaleTimeString|localeCompare|Intl)\b/g)) {
      localeCalls++;
      fail(`${rel}:${i + 1}`, `${m[1]} in code the plugin bundles: Figma's plugin sandbox has no Intl (format by hand, as sample.ts's grouped())`);
    }
  });
}
const intl = (x, d) => x.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
const values = [0, -0, 0.004, 0.005, 0.0049, -0.004, -0.005, 0.015, 0.025, 1.005, 1.255, 2.675, 10.235, 999.995, 999.9995, 1000, -1000,
  1234.5, 12345.675, 123456.785, 999999.995, 1e6, -1e6, 1234567.891, 9876543.21, 12345678.9, 123456789.012, 1e9 + 0.5, 5e11 + 0.125, 0.1 + 0.2];
let seed = 20261128;
const rand = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
for (let i = 0; i < 4000; i++) {
  const magnitude = 10 ** Math.floor(rand() * 13 - 3);
  const v = Math.round(rand() * magnitude * 1e4) / 1e4;
  values.push(rand() < 0.3 ? -v : v);
  values.push(Math.round(rand() * 1e6) / 100 + 0.005 * (rand() < 0.5 ? 1 : -1)); // near ties at 2 decimals
}
let compared = 0, disagree = 0;
for (const x of values) for (const d of [0, 1, 2, 3]) {
  compared++;
  const a = S.grouped(x, d), b = intl(x, d);
  if (a !== b && disagree++ < 10) fail("definitions/sample.ts grouped()", `${x} with ${d} decimals: "${a}", Intl "${b}"`);
}
if (disagree > 10) fail("definitions/sample.ts grouped()", `${disagree - 10} more disagreements`);
say(`formatting: ${localeCalls} locale calls in code the plugin bundles; grouped() against Intl: ${compared} values, ${disagree} disagreements`);

console.log(lines.join("\n"));
if (failures.length) {
  console.log(`\ncheck:sample-data: ${failures.length} FAILED`);
  for (const f of failures) console.log(`  ${f}`);
  process.exit(1);
}
console.log("\ncheck:sample-data: pass");
