// Checks Copper's sample figures (definitions/sample.ts) and lists every sample date and day count in the sources.
//   1. Recomputes every figure from the lots, independently of sample.ts's own arithmetic: each lot's value, cost, gain,
//      term and days until long-term (long-term the day after the acquisition's anniversary, as of SAMPLE_AS_OF); each
//      fund's shares and balance; each sale's gains and tax (the taxable rates, netted within the sale, and each fund
//      row's its own gains netted; a traditional IRA's ordinary income; a Roth IRA's none); each sale's totals and its
//      share of the portfolio; the hold-period saving. Compares them with what sample.ts gives the components (fundRow,
//      lotRow, lotTotals, waitAndSave, bannerValues) and with each other: a sale's total is the sum of its rows.
//   1b. The later screens: each account's balance, mix line, mix in words, masked number and RMD; each scenario's shares (within
//      each lot), its MinTax rows (on the lots MinTax chooses), its rows, tax summary and mix, the same total in each,
//      its card's inputs (and its account's name and masked number; the card's Account name and Account number
//      defaults the recommendation's); each priority's tax and change in the mix, for the same amount,
//      and the system recommendation being the automated sale; the order (on the pinned date, its order number ORD- and
//      six digits, "Processing" on the order screens, its figures its scenario's, its net proceeds, the portfolio and the
//      year's realized gains after it, the FIFO comparison netted the same way); the history (one entry per order,
//      "Executed", its fund rows and totals the order's, the tax it totals theirs).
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

// A taxable sale's tax nets its gains within the sale: a loss in one term offsets a gain in the other, what's left is
// taxed at the rate of the term that's left, a net loss is taxed nothing. Each fund row's tax nets its own gains.
const netted = (st, lt) => {
  if (st >= 0 && lt >= 0) return r2(st * rate.shortTerm + lt * rate.longTerm);
  const n = st + lt;
  return n <= 0 ? 0 : r2(n * (st > 0 ? rate.shortTerm : rate.longTerm));
};
const parseMoney = (s) => (s.startsWith("−") ? -1 : 1) * Number(s.replace(/[−+$,]/g, ""));
/** Recomputes a set of picks fund by fund (in the order the funds first appear): amounts, shares, cost, gains by term
 * (rounded to cents as shown), each row's tax (its own gains netted) and the sale's (its gains netted within the sale). */
function recompute(picks, where) {
  const byFund = {};
  let amount = 0, st = 0, lt = 0;
  for (const p of picks) {
    const f = S.FUNDS[p.fund], l = f.lots.find((x) => x.acquired === p.lot);
    if (!l) { fail(where, `no lot ${p.lot} in ${p.fund}`); continue; }
    const shares = p.amount / f.price;
    if (shares > l.shares + 1e-9) fail(`${where} ${p.fund} ${p.lot}`, `sells ${sh3(shares)} of ${sh3(l.shares)} shares`);
    const gain = p.amount - shares * l.costPerShare;
    const long = asOf >= ltFrom(p.lot);
    const x = (byFund[p.fund] ??= { amount: 0, st: 0, lt: 0, shares: 0, cost: 0 });
    x.amount += p.amount; x.shares += shares; x.cost += shares * l.costPerShare; x[long ? "lt" : "st"] += gain;
    amount += p.amount; if (long) lt += gain; else st += gain;
  }
  const account = S.FUNDS[picks[0].fund].account;
  for (const x of Object.values(byFund)) {
    x.st = r2(x.st); x.lt = r2(x.lt);
    x.tax = account === "taxable" ? netted(x.st, x.lt) : null;
  }
  const tax = account === "taxable" ? netted(r2(st), r2(lt)) : account === "traditional IRA" ? r2(amount * rate.shortTerm) : 0;
  return { byFund, account, amount, st: r2(st), lt: r2(lt), tax };
}
for (const [sale, picks] of Object.entries(S.SALES)) {
  const { byFund, account, amount, st, lt, tax } = recompute(picks, sale);
  let rowsAmount = 0, rowsSt = 0, rowsLt = 0, rowsTax = 0;
  for (const [fund, x] of Object.entries(byFund)) {
    const row = S.fundRow(fund, sale);
    const want = { sellAmount: money(x.amount), estShortTermGains: money(x.st, true), estLongTermGains: money(x.lt, true), estTax: account === "taxable" ? money(x.tax) : "N/A" };
    for (const [k, v] of Object.entries(want)) if (row[k] !== v) fail(`${sale} ${fund}`, `fundRow ${k} "${row[k]}", recomputed "${v}"`);
    const t = S.lotTotals(S.picksOf(sale, fund));
    const totals = { sharesToSell: sh3(x.shares), totalCost: money(x.cost), estGainLoss: money(x.st + x.lt, true), estProceeds: money(x.amount), priceAsOf: `Price as of ${S.SAMPLE_AS_OF}`, pricePerShare: `${money(S.FUNDS[fund].price)} per share` };
    for (const [k, v] of Object.entries(totals)) if (t[k] !== v) fail(`${sale} ${fund}`, `lotTotals ${k} "${t[k]}", recomputed "${v}"`);
    // The shares are shown rounded (3 decimals); their value at the price may differ from the proceeds by at most half
    // a thousandth of a share.
    if (Math.abs(Number(t.sharesToSell.replace(/,/g, "")) * S.FUNDS[fund].price - x.amount) > 0.0005 * S.FUNDS[fund].price + 1e-9) fail(`${sale} ${fund}`, "rounded shares × price is off the proceeds by more than the rounding");
    rowsAmount += x.amount; rowsSt += x.st; rowsLt += x.lt; rowsTax += account === "taxable" ? x.tax : 0;
    say(`  ${sale} ${S.FUNDS[fund].symbol}: ${money(x.amount)}, ST ${money(x.st, true)}, LT ${money(x.lt, true)}, tax ${want.estTax}; ${sh3(x.shares)} shares, cost ${money(x.cost)}`);
  }
  if (r2(rowsAmount) !== r2(amount) || r2(rowsSt) !== st || r2(rowsLt) !== lt) fail(sale, "the sale's totals aren't the sums of its rows");
  const banner = S.bannerValues(sale);
  if (banner.estTax !== money(tax)) fail(sale, `the banner's tax "${banner.estTax}", recomputed ${money(tax)} (netted within the sale)`);
  say(`  ${sale} (${account}): total ${money(amount)} (${(Math.round((amount / portfolio) * 1000) / 10).toFixed(1)}% of ${money(portfolio)}), ST ${money(st, true)}, LT ${money(lt, true)}, tax ${money(tax)}` +
    (account === "taxable" && r2(rowsTax) !== tax ? ` (the rows' taxes sum to ${money(rowsTax)}; the sale's is netted across funds)` : ""));
}
const ytd = S.YTD_REALIZED;
if (!(ytd.shortTerm >= 0 && ytd.longTerm >= 0)) fail("YTD_REALIZED", "negative");

// ---- 1b. the later screens: the accounts, the scenarios, the order and its outcome, the history ----
const CLASSES = { Stocks: ["US equity", "International equity"], Bonds: ["Bonds"], Reserves: ["Reserves"] };
const pct1 = (x) => `${(Math.round(x * 10) / 10).toFixed(1)}%`;
const pts = (x) => { const v = Math.round(x * 10) / 10; return `${v > 0 ? "+" : v < 0 ? "−" : ""}${Math.abs(v).toFixed(1)}%`; };
const bal = (key) => S.FUNDS[key].lots.reduce((s, l) => s + l.shares * S.FUNDS[key].price, 0);
const keys = Object.keys(S.FUNDS);
function mixOf(funds, sold = {}) {
  const value = (k) => bal(k) - (sold[k] ?? 0);
  const total = funds.reduce((s, k) => s + value(k), 0);
  return Object.fromEntries(Object.entries(CLASSES).map(([c, m]) => [c, (funds.filter((k) => m.includes(S.FUNDS[k].assetClass)).reduce((s, k) => s + value(k), 0) / total) * 100]));
}
const same = (where, what, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) fail(where, `${what} ${JSON.stringify(got)}, recomputed ${JSON.stringify(want)}`); };
// The accounts: balances and mixes from the lots, the masked numbers, the traditional IRA's RMD.
const year = S.SAMPLE_AS_OF.slice(6);
const lastFours = new Set();
for (const [account, a] of Object.entries(S.ACCOUNTS)) {
  const funds = keys.filter((k) => S.FUNDS[k].account === account);
  const m = mixOf(funds);
  const want = {
    accountName: a.name, accountNumber: `...${a.lastFour}`,
    allocation: Object.keys(CLASSES).map((c) => `${Math.round(m[c])}% ${c}`).join(" / "),
    balance: money(funds.reduce((s, k) => s + bal(k), 0)),
  };
  if (a.rmd) want.badge = `Remaining ${year} RMD: ${money(r2(r2(a.rmd.priorYearEnd / a.rmd.factor) - a.rmd.taken))}`;
  same(`account ${account}`, "values", S.accountValues(account), want);
  const inWords = Object.keys(CLASSES).filter((c) => Math.round(m[c]) > 0).map((c) => `${Math.round(m[c])}% ${c.toLowerCase()}`).join(", ");
  same(`account ${account}`, "mix in words", S.mixWords(S.accountMix(account)), inWords);
  if (!/^\d{4}$/.test(a.lastFour) || lastFours.has(a.lastFour)) fail(`account ${account}`, `last four digits "${a.lastFour}" not four digits, or not unique`);
  lastFours.add(a.lastFour);
  say(`  account ${a.name} ${want.accountNumber}: ${want.balance}, ${want.allocation}${want.badge ? `; ${want.badge}` : ""}`);
}
// MinTax as a scenario's rows label it: the lots with the lowest tax per dollar of proceeds first (losses first,
// long-term before short-term at an equal tax), each lot taken whole until the amount is met.
function minTax(fund, amount) {
  const f = S.FUNDS[fund];
  const taxPerDollar = (l) => ((f.price - l.costPerShare) / f.price) * (asOf >= ltFrom(l.acquired) ? rate.longTerm : rate.shortTerm);
  const lots = [...f.lots].sort((a, b) => taxPerDollar(a) - taxPerDollar(b) || (asOf >= ltFrom(b.acquired)) - (asOf >= ltFrom(a.acquired)));
  const out = []; let left = amount;
  for (const l of lots) { if (left <= 0.005) break; const take = Math.min(left, l.shares * f.price); out.push({ lot: l.acquired, amount: r2(take) }); left -= take; }
  return out;
}
/** A sale's values as the late screens show them, recomputed. */
function screenValues(picks, methods, where) {
  const { byFund, amount, st, lt, tax } = recompute(picks, where);
  const rows = Object.entries(byFund).map(([fund, x]) => ({
    symbol: S.FUNDS[fund].symbol, method: methods[fund], amount: money(x.amount), shortTerm: money(x.st, true), longTerm: money(x.lt, true), estTax: money(x.tax),
  }));
  const xs = Object.values(byFund);
  const sold = {}; for (const p of picks) sold[p.fund] = (sold[p.fund] ?? 0) + p.amount;
  const current = mixOf(keys), after = mixOf(keys, sold);
  const target = Object.fromEntries(Object.entries(CLASSES).map(([c, m]) => [c, m.reduce((s, a) => s + S.TARGET[a], 0)]));
  const by = (o, f) => Object.fromEntries(Object.keys(CLASSES).map((c) => [c, f(o[c], c)]));
  return {
    amount, st, lt, tax, rows,
    summary: {
      shortTermGains: money(r2(xs.reduce((s, x) => s + Math.max(0, x.st), 0)), true), longTermGains: money(r2(xs.reduce((s, x) => s + Math.max(0, x.lt), 0)), true),
      lossesHarvested: money(r2(xs.reduce((s, x) => s + Math.min(0, x.st) + Math.min(0, x.lt), 0)), true), netTaxableGain: money(r2(st + lt)),
      federalTax: money(tax), totalTax: money(tax), effectiveRate: `${(Math.round((tax / amount) * 10000) / 100).toFixed(2)}%`,
    },
    current: by(current, pct1), target: by(target, pct1), after: by(after, pct1), afterLabels: by(after, (x) => `${Math.round(x)}%`),
    gap: by(after, (x, c) => pts(target[c] - x)),
  };
}
const pickRows = (rows) => rows.map(({ symbol, method, amount, shortTerm, longTerm, estTax }) => ({ symbol, method, amount, shortTerm, longTerm, estTax }));
const summaryOf = (v) => ({ shortTermGains: v.shortTermGains, longTermGains: v.longTermGains, lossesHarvested: v.lossesHarvested, netTaxableGain: v.netTaxableGain, federalTax: v.federalTax, totalTax: v.totalTax, effectiveRate: v.effectiveRate });
// The scenarios: shares within each lot, MinTax rows on MinTax's lots, the same total in each, the figures recomputed.
const totals = new Set();
const scenarioFigures = {};
for (const [key, sc] of Object.entries(S.SCENARIOS)) {
  const where = `scenario ${key}`;
  const r = screenValues(sc.picks, sc.methods, where);
  scenarioFigures[key] = r;
  totals.add(r2(r.amount));
  for (const fund of new Set(sc.picks.map((p) => p.fund))) {
    const method = sc.methods[fund];
    if (method !== "MinTax" && method !== "Spec ID") fail(where, `${fund} has no method (MinTax or Spec ID)`);
    if (method === "MinTax") {
      const picks = sc.picks.filter((p) => p.fund === fund).map((p) => ({ lot: p.lot, amount: r2(p.amount) }));
      const want = minTax(fund, picks.reduce((s, p) => s + p.amount, 0));
      if (JSON.stringify(picks) !== JSON.stringify(want)) fail(where, `${fund} is labeled MinTax but sells ${JSON.stringify(picks)}; MinTax sells ${JSON.stringify(want)}`);
    }
  }
  const v = S.scenarioValues(key);
  same(where, "rows", pickRows(v.rows), r.rows);
  same(where, "tax summary", summaryOf(v), r.summary);
  same(where, "mix", { current: v.current, target: v.target, after: v.after, afterLabels: v.afterLabels, gap: v.gap }, { current: r.current, target: r.target, after: r.after, afterLabels: r.afterLabels, gap: r.gap });
  if (v.total !== money(r.amount)) fail(where, `total "${v.total}", recomputed ${money(r.amount)}`);
  say(`  ${where} (${sc.name}, ${sc.kind}): ${r.rows.map((x) => `${x.symbol} ${x.method} ${x.amount} ST ${x.shortTerm} LT ${x.longTerm} tax ${x.estTax}`).join("; ")}; tax ${money(r.tax)}; after ${Object.values(r.after).join(" / ")}`);
}
// The priorities: the scenarios' amount by each, on the lots MinTax chooses; the tax and each class's change recomputed,
// with its direction against the target in words. Tax-first is the cheaper and Balance-first ends nearer the target.
const byPriority = {};
for (const [priority, picks] of Object.entries(S.PRIORITY_SALES)) {
  const where = `priority ${priority}`;
  const { byFund, amount, tax } = recompute(picks, where);
  totals.add(r2(amount));
  for (const fund of Object.keys(byFund)) same(where, `${fund}'s lots`, picks.filter((p) => p.fund === fund).map((p) => ({ lot: p.lot, amount: r2(p.amount) })), minTax(fund, byFund[fund].amount));
  const before = mixOf(keys), after = mixOf(keys, Object.fromEntries(Object.entries(byFund).map(([fund, x]) => [fund, x.amount])));
  let off = 0;
  const changes = ["Stocks", "Bonds"].map((c) => {
    const target = CLASSES[c].reduce((s, a) => s + S.TARGET[a], 0);
    const was = Math.abs(before[c] - target), is = Math.abs(after[c] - target);
    off += is;
    const status = is < was ? "toward" : is > was ? "away" : "neutral";
    return { label: c, value: pts(after[c] - before[c]) + { toward: ", toward target", away: ", away from target", neutral: "" }[status], status };
  });
  same(where, "values", S.priorityValues(priority), { estNetTax: money(tax), changes });
  byPriority[priority] = { tax, off };
  say(`  ${where}: tax ${money(tax)}; ${changes.map((x) => `${x.label} ${x.value}`).join("; ")}`);
}
if (!(byPriority["Tax-first"].tax < byPriority["Balance-first"].tax)) fail("priorities", "Tax-first isn't the cheaper");
if (!(byPriority["Balance-first"].off < byPriority["Tax-first"].off)) fail("priorities", "Balance-first doesn't end nearer the target");
same("priorities", "what Balance-first costs", S.balanceFirstCosts(), `$${Math.round(byPriority["Balance-first"].tax - byPriority["Tax-first"].tax)}`);
if (totals.size !== 1) fail("scenarios", `they don't raise the same amount: ${[...totals].map((x) => money(x)).join(", ")}`);
// The Scenario card's inputs: each row's gains and tax in whole dollars (Intl, rounded from the cents), the amount in
// cents; the tax summary the scenario's; the mixes unrounded (the card's table writes them as scenarioValues does, which a
// story's test checks); the mode and priority; the narrative recomputed.
const whole = (x, signed = false) => {
  const v = Math.round(r2(x));
  const body = "$" + Math.abs(v).toLocaleString("en-US", { maximumFractionDigits: 0 });
  return v === 0 ? body : (v < 0 ? "−" : signed ? "+" : "") + body;
};
for (const [key, sc] of Object.entries(S.SCENARIOS)) {
  const where = `scenario card ${key}`;
  const { byFund, tax, amount } = recompute(sc.picks, where);
  const card = S.scenarioCard(key);
  same(where, "rows", card.funds, Object.entries(byFund).map(([fund, x]) => ({
    symbol: S.FUNDS[fund].symbol, fundName: S.FUNDS[fund].name, method: sc.methods[fund], amount: money(x.amount),
    shortTerm: whole(x.st, true), longTerm: whole(x.lt, true), estTax: whole(x.tax),
  })));
  same(where, "tax summary", summaryOf(card.summary), scenarioFigures[key].summary);
  if (card.summary.stateTax !== S.scenarioValues(key).stateTax) fail(where, `state tax "${card.summary.stateTax}"`);
  same(where, "mode and priority", [card.mode, card.priority], [sc.kind === "System recommendation" ? "automated" : "manual", sc.priority]);
  // The account as every screen writes one, in two parts: its name, and its masked number (the last four digits after
  // three dots).
  const acct = S.ACCOUNTS[S.FUNDS[sc.picks[0].fund].account];
  same(where, "account name and number", [card.accountName, card.accountNumber], [acct.name, `...${acct.lastFour}`]);
  const sold = {}; for (const p of sc.picks) sold[p.fund] = (sold[p.fund] ?? 0) + p.amount;
  const current = mixOf(keys), after = mixOf(keys, sold);
  const target = Object.fromEntries(Object.entries(CLASSES).map(([c, m]) => [c, m.reduce((s, a) => s + S.TARGET[a], 0)]));
  for (const c of Object.keys(CLASSES)) {
    if (Math.abs(card.mix.current[c] - current[c]) > 1e-9 || Math.abs(card.mix.after[c] - after[c]) > 1e-9 || card.mix.target[c] !== target[c]) fail(where, `${c}'s mix isn't the lots'`);
  }
  // The narrative: the net tax; the losses (the rows' negative gains) or none; the class furthest from its target.
  const losses = r2(Object.values(byFund).reduce((s, x) => s + Math.min(0, x.st) + Math.min(0, x.lt), 0));
  const gaps = Object.keys(CLASSES).map((c) => [c, target[c] - after[c]]);
  const [c, g] = gaps.reduce((a, b) => (Math.abs(b[1]) > Math.abs(a[1]) ? b : a));
  const g1 = Math.round(g * 10) / 10;
  const trend = Math.abs(after[c] - target[c]) < Math.abs(current[c] - target[c]) ? ", closer to it than now" : Math.abs(after[c] - target[c]) > Math.abs(current[c] - target[c]) ? ", further from it than now" : "";
  const narrative = `Net tax ${money(tax)}. ` + (losses < 0 ? `${money(-losses)} of harvested losses offset part of the gains.` : "No losses offset the gains.") + " " +
    (g1 === 0 ? "Every class ends on its target." : `${c} end ${Math.abs(g1).toFixed(1)}% ${g1 < 0 ? "above" : "below"} the ${Math.round(target[c])}% target${trend}.`);
  if (card.narrative !== narrative) fail(where, `narrative "${card.narrative}", recomputed "${narrative}"`);
  say(`  ${where}: ${card.mode}${card.priority ? ` (${card.priority})` : ""}; ${card.funds.map((x) => `${x.symbol} ${x.amount} ST ${x.shortTerm} LT ${x.longTerm} tax ${x.estTax}`).join("; ")}; total ${money(amount)}; "${card.narrative}"`);
}
// The card's Account name and Account number properties' defaults (definitions/components.ts) are the system
// recommendation's account, which every Figma variant shows with the recommendation's figures: they must be the ones
// sample.ts gives.
{
  const C = await import(new URL("../definitions/components.ts", import.meta.url).href);
  const recCard = S.scenarioCard("recommended");
  for (const [name, want] of [["Account name", recCard.accountName], ["Account number", recCard.accountNumber]]) {
    const prop = C.COMPONENTS["Data/Scenario card"].properties.find((p) => p.name === name);
    if (prop?.default !== want) fail("definitions/components.ts Data/Scenario card", `${name}'s default "${prop?.default}", the system recommendation's "${want}"`);
    else say(`  scenario card ${name} default: "${prop.default}" (the system recommendation's)`);
  }
}
const rec = Object.entries(S.SCENARIOS).filter(([, sc]) => sc.kind === "System recommendation");
if (rec.length !== 1) fail("scenarios", `${rec.length} system recommendations, want 1`);
else if (JSON.stringify(rec[0][1].picks) !== JSON.stringify(S.SALES.automated)) fail(`scenario ${rec[0][0]}`, "the system recommendation isn't the automated sale (the Fund Selection recommendation)");
// The order: on the pinned date, its order number, "Processing" on the order screens, its figures its scenario's, its
// outcome.
const O = S.ORDER, ov = S.orderValues();
if (O.placed !== S.SAMPLE_AS_OF) fail("order", `placed ${O.placed}, not on the pinned date ${S.SAMPLE_AS_OF}`);
if (!/^ORD-\d{6}$/.test(O.reference)) fail("order", `order number "${O.reference}" isn't ORD- and six digits`);
if (!(Number.isInteger(O.progress) && O.progress >= 1 && O.progress <= S.ORDER_STEPS.length)) fail("order", `progress ${O.progress} isn't 1 to ${S.ORDER_STEPS.length}`);
if (ov.status !== "Processing") fail("order", `status "${ov.status}" on the order screens; want "Processing"`);
const sc = S.SCENARIOS[O.scenario], r = scenarioFigures[O.scenario];
if (!sc) fail("order", `no scenario ${O.scenario}`);
else {
  same("order", "rows", pickRows(ov.rows), r.rows);
  same("order", "tax summary", summaryOf(ov), r.summary);
  same("order", "mix", { before: ov.mixBefore, after: ov.mixAfter, target: ov.mixTarget }, { before: r.current, after: r.after, target: r.target });
  const fifo = [];
  const sold = {}; for (const p of sc.picks) sold[p.fund] = (sold[p.fund] ?? 0) + p.amount;
  for (const [fund, amount] of Object.entries(sold)) {
    let left = amount;
    for (const l of [...S.FUNDS[fund].lots].sort((a, b) => utc(ymd(a.acquired)) - utc(ymd(b.acquired)))) {
      if (left <= 0.005) break; const take = Math.min(left, l.shares * S.FUNDS[fund].price); fifo.push({ fund, lot: l.acquired, amount: take }); left -= take;
    }
  }
  const fifoTax = recompute(fifo, "order FIFO").tax;
  const want = {
    reference: O.reference, placed: S.SAMPLE_AS_OF, taxYear: year, total: money(r.amount), grossProceeds: money(r.amount), netProceeds: money(r.amount - r.tax),
    progress: O.progress, portfolioAfter: money(portfolio - r.amount),
    ytdShortTermAfter: money(ytd.shortTerm + r.st), ytdLongTermAfter: money(ytd.longTerm + r.lt),
    fifoTax: money(fifoTax), savedVsFifo: money(fifoTax - r.tax),
  };
  same("order", "outcome", Object.fromEntries(Object.keys(want).map((k) => [k, ov[k]])), want);
  say(`  order ${O.reference} ${O.placed} (${O.scenario}): ${money(r.amount)}, tax ${money(r.tax)}, net proceeds ${want.netProceeds}, ${ov.status} (${O.progress} of ${S.ORDER_STEPS.length}); after ${want.portfolioAfter}; YTD ST ${want.ytdShortTermAfter}, LT ${want.ytdLongTermAfter}; FIFO ${want.fifoTax} netted the same way, saved ${want.savedVsFifo}`);
  // The history: one entry per order placed, "Executed", each with the order's fund rows and totals; the tax it totals
  // is theirs.
  const hv = S.historyValues();
  if (S.HISTORY.length !== hv.entries.length) fail("history", `${hv.entries.length} entries for ${S.HISTORY.length} orders`);
  const wantEntry = {
    date: O.placed, reference: O.reference, status: "Executed", account: ov.account, rows: pickRows(ov.rows),
    totalSold: money(r.amount), netTaxableGain: r.summary.netTaxableGain, estNetTax: money(r.tax), effectiveRate: r.summary.effectiveRate,
  };
  hv.entries.forEach((e, i) => same(`history entry ${i + 1}`, "values", { ...e, rows: pickRows(e.rows) }, wantEntry));
  same(`history entry 1`, "rows", pickRows(hv.entries[0]?.rows ?? []), r.rows);
  same("history", "summary", { ytdShortTerm: hv.ytdShortTerm, ytdLongTerm: hv.ytdLongTerm, estTotalTaxYtd: hv.estTotalTaxYtd },
    { ytdShortTerm: want.ytdShortTermAfter, ytdLongTerm: want.ytdLongTermAfter, estTotalTaxYtd: money(r2(hv.entries.reduce((s, x) => s + parseMoney(x.estNetTax), 0))) });
  say(`  history: ${hv.entries.length} entr${hv.entries.length === 1 ? "y" : "ies"}, ${hv.entries.map((e) => `${e.reference} ${e.status}`).join(", ")}; "Est. total tax YTD" ${hv.estTotalTaxYtd} (the sales listed); the year's realized gains ST ${hv.ytdShortTerm}, LT ${hv.ytdLongTerm}`);
}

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
    for (const m of code.matchAll(/\b(toLocaleString|toLocaleDateString|toLocaleTimeString|localeCompare|Intl)\b(?!\. )/g)) { // "Intl. equity" is a word, not a call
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
