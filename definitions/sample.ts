// Copper's sample portfolio: the fictional figures every story, Figma preview and registry example shows, kept in one
// place and computed from the lots, so every figure agrees with the lots behind it. Three accounts and seven funds
// (fictional names and symbols), each fund's lots with their acquisition date, shares and cost per share, one price per
// fund, the tax rates and the target allocation, all as of one pinned date (SAMPLE_AS_OF): a lot is long-term when
// held more than one year, so it turns long-term the day after its acquisition's anniversary.
// The figures the components show are computed here: a lot's value, cost, gain and the days until it turns long-term;
// a sale's gains, tax and impact on the portfolio's mix; the totals of the shares chosen; the accounts, the three
// scenarios, the order and its outcome, and the history. Amounts are kept unrounded until they're shown, then rounded
// to cents. scripts/check-sample-data.mjs checks every figure again, independently, and fails if a date, a day count, a
// tax or a total disagrees. Plain data and arithmetic: this file imports nothing.

/** The date every sample figure is computed as of: prices, holding periods and day counts. */
export const SAMPLE_AS_OF = "04/11/2026";
/** The price note under the lot totals. */
export const PRICE_AS_OF = `Price as of ${SAMPLE_AS_OF}`;
/** Federal rates on short- and long-term gains, as the sample's tax bracket ("24% ST / 15% LT"). */
export const TAX_RATES = { shortTerm: 0.24, longTerm: 0.15 } as const;

export type Account = "taxable" | "traditional IRA" | "Roth IRA";
export type AssetClass = "US equity" | "International equity" | "Bonds" | "Reserves";
/** The target allocation, in percent of the portfolio. */
export const TARGET: Record<AssetClass, number> = { "US equity": 40, "International equity": 15, Bonds: 35, Reserves: 10 };

export interface SampleLot {
  /** Acquisition date, MM/DD/YYYY. */
  acquired: string;
  shares: number;
  costPerShare: number;
  /** A short-term lot flagged as worth waiting for: it shows the hold-period notice. */
  waitAndSave?: boolean;
}
export interface SampleFund {
  name: string;
  symbol: string;
  account: Account;
  assetClass: AssetClass;
  /** The price per share as of SAMPLE_AS_OF. */
  price: number;
  lots: readonly SampleLot[];
}

const lot = (acquired: string, shares: number, costPerShare: number, waitAndSave = false): SampleLot => ({ acquired, shares, costPerShare, ...(waitAndSave ? { waitAndSave } : {}) });

/** Every holding, by key. The stories and previews show the first three; the others complete the portfolio. */
export const FUNDS = {
  growth: {
    name: "Sample Growth Fund", symbol: "SGF01", account: "taxable", assetClass: "US equity", price: 145.2,
    lots: [lot("03/15/2004", 200, 35.2), lot("11/20/2008", 300, 25.4), lot("06/10/2012", 250, 45.8), lot("09/15/2016", 200, 62.3), lot("04/01/2020", 150, 72.5), lot("07/15/2023", 100, 110.2), lot("11/10/2024", 75, 117.37), lot("08/15/2025", 150, 132.4), lot("11/20/2025", 172, 130.53, true)],
  },
  bond: {
    name: "Sample Bond Fund", symbol: "SBF02", account: "taxable", assetClass: "Bonds", price: 10.36,
    lots: [lot("07/15/2019", 1500, 11.2), lot("10/20/2021", 2000, 11.45), lot("05/10/2023", 1500, 9.65), lot("09/20/2025", 600, 9.22)],
  },
  international: {
    name: "Sample International Fund With A Long Name", symbol: "SIF03", account: "taxable", assetClass: "International equity", price: 38.75,
    lots: [lot("05/20/2006", 500, 18.4), lot("08/15/2010", 700, 22.6), lot("03/10/2015", 400, 28.9), lot("11/20/2019", 500, 32.4), lot("06/10/2022", 600, 34.2), lot("09/05/2024", 500, 27.2), lot("04/25/2025", 400, 37.2, true)],
  },
  reserves: {
    name: "Sample Reserves Fund", symbol: "SRF04", account: "taxable", assetClass: "Reserves", price: 10.42,
    lots: [lot("04/10/2018", 2000, 10.35), lot("08/20/2021", 2500, 10.65), lot("02/15/2023", 1500, 10.78), lot("06/10/2024", 2100, 10.38)],
  },
  iraBond: {
    name: "Sample Bond Fund", symbol: "SBF02", account: "traditional IRA", assetClass: "Bonds", price: 10.36,
    lots: [lot("03/20/2008", 3000, 9.85), lot("07/15/2012", 2000, 10.1), lot("11/10/2016", 1800, 10.55), lot("05/15/2020", 2000, 11.2), lot("08/10/2023", 1500, 9.3), lot("08/20/2024", 1700, 9.12)],
  },
  treasury: {
    name: "Sample Treasury Fund", symbol: "STF05", account: "traditional IRA", assetClass: "Bonds", price: 10.85,
    lots: [lot("06/15/2009", 2000, 10.4), lot("03/20/2014", 2500, 10.6), lot("09/10/2018", 2000, 10.9), lot("04/15/2022", 1500, 11.2), lot("10/05/2024", 1000, 10.75), lot("06/15/2025", 300, 10.9)],
  },
  index: {
    name: "Sample Index Fund", symbol: "SXF06", account: "Roth IRA", assetClass: "US equity", price: 548.3,
    lots: [lot("04/15/2010", 50, 105.2), lot("08/20/2014", 40, 185.4), lot("01/15/2018", 35, 260.8), lot("09/10/2020", 30, 348.6), lot("12/20/2022", 25, 420.3), lot("07/15/2024", 20, 512.4), lot("11/10/2025", 40, 535.2)],
  },
} as const satisfies Record<string, SampleFund>;
export type FundKey = keyof typeof FUNDS;

/** The lots the stories and previews show by name, so no other file writes a lot's date. */
export const NAMED_LOTS = {
  /** The growth fund's oldest lot: a long-term gain. */
  gain: { fund: "growth", acquired: "03/15/2004" },
  /** Its second oldest. */
  secondGain: { fund: "growth", acquired: "11/20/2008" },
  /** The bond fund's lot with the largest loss. */
  loss: { fund: "bond", acquired: "10/20/2021" },
  /** The growth fund's short-term lot with the lowest gain (the sample sale's). */
  shortTermGain: { fund: "growth", acquired: "08/15/2025" },
  /** The growth fund's lot that becomes long-term soon. */
  holdPeriod: { fund: "growth", acquired: "11/20/2025" },
} as const satisfies Record<string, { fund: FundKey; acquired: string }>;
export type LotName = keyof typeof NAMED_LOTS;

/** Shares sold from one lot, as a dollar amount of it (the shares are amount ÷ price, unrounded). */
export interface Pick {
  fund: FundKey;
  /** The lot's acquisition date. */
  lot: string;
  amount: number;
}
/**
 * The sample sales. automated: $25,000.00 from the taxable account, as the method chose it (the growth fund's
 * short-term lot with the lowest gain, the bond fund's long-term lot with the largest loss). traditionalIra and rothIra:
 * $25,000.00 from each IRA.
 */
export const SALES = {
  automated: [
    { fund: "growth", lot: "08/15/2025", amount: 15000 },
    { fund: "bond", lot: "10/20/2021", amount: 10000 },
  ],
  traditionalIra: [
    { fund: "treasury", lot: "04/15/2022", amount: 16275 },
    { fund: "treasury", lot: "09/10/2018", amount: 8725 },
  ],
  rothIra: [{ fund: "index", lot: "04/15/2010", amount: 25000 }],
} as const satisfies Record<string, readonly Pick[]>;
export type SaleKey = keyof typeof SALES;

/** Gains already realized this year in the taxable account. */
export const YTD_REALIZED = { shortTerm: 1245, longTerm: 8750 } as const;

// ---- arithmetic ----

const cents = (x: number) => Math.round((x + Math.sign(x) * 1e-9) * 100) / 100;
const parseDate = (mdy: string) => {
  const [m, d, y] = mdy.split("/").map(Number);
  return Date.UTC(y, m - 1, d);
};
const DAY = 86_400_000;

/** The date a lot acquired on `acquired` turns long-term: the day after the anniversary (UTC milliseconds). */
export function longTermFrom(acquired: string): number {
  const [m, d, y] = acquired.split("/").map(Number);
  return Date.UTC(y + 1, m - 1, d) + DAY;
}
/** Whether a lot is long-term as of SAMPLE_AS_OF. */
export const isLongTerm = (acquired: string) => parseDate(SAMPLE_AS_OF) >= longTermFrom(acquired);
/** Days from SAMPLE_AS_OF until a short-term lot turns long-term (0 once it is). */
export const daysToLongTerm = (acquired: string) => Math.max(0, Math.round((longTermFrom(acquired) - parseDate(SAMPLE_AS_OF)) / DAY));

export function findLot(fund: FundKey, acquired: string): SampleLot {
  const found = FUNDS[fund].lots.find((l) => l.acquired === acquired);
  if (!found) throw new Error(`No sample lot ${acquired} in ${fund}`);
  return found;
}
/** A fund's balance: its lots' shares at its price. */
export const fundBalance = (fund: FundKey) => FUNDS[fund].lots.reduce((s, l) => s + l.shares * FUNDS[fund].price, 0);
export const fundShares = (fund: FundKey) => FUNDS[fund].lots.reduce((s, l) => s + l.shares, 0);
/** The whole portfolio's value. */
export const portfolioBalance = () => (Object.keys(FUNDS) as FundKey[]).reduce((s, f) => s + fundBalance(f), 0);

/** One pick's shares, proceeds, cost and gain, unrounded, and its term. */
export function pickFigures(p: Pick) {
  const l = findLot(p.fund, p.lot);
  const shares = p.amount / FUNDS[p.fund].price;
  const cost = shares * l.costPerShare;
  return { shares, proceeds: p.amount, cost, gain: p.amount - cost, longTerm: isLongTerm(p.lot) };
}
/** A set of picks' short- and long-term gains (rounded to cents) and totals. */
export function saleFigures(picks: readonly Pick[]) {
  const f = picks.map(pickFigures);
  const sum = (xs: number[]) => xs.reduce((s, x) => s + x, 0);
  return {
    amount: sum(f.map((x) => x.proceeds)),
    shares: sum(f.map((x) => x.shares)),
    cost: sum(f.map((x) => x.cost)),
    gain: cents(sum(f.map((x) => x.gain))),
    shortTerm: cents(sum(f.filter((x) => !x.longTerm).map((x) => x.gain))),
    longTerm: cents(sum(f.filter((x) => x.longTerm).map((x) => x.gain))),
  };
}
/**
 * Federal tax on a sale's short- and long-term gains, netted as the tax rules net them: a loss in one term offsets a
 * gain in the other, and what's left is taxed at the rate of the term that's left; a net loss is taxed nothing.
 */
export function netTax(shortTerm: number, longTerm: number): number {
  if (shortTerm >= 0 && longTerm >= 0) return cents(shortTerm * TAX_RATES.shortTerm + longTerm * TAX_RATES.longTerm);
  const net = shortTerm + longTerm;
  if (net <= 0) return 0;
  return cents(net * (shortTerm > 0 ? TAX_RATES.shortTerm : TAX_RATES.longTerm));
}
/**
 * A sale's federal tax by account: in a taxable account, its gains netted (netTax); in a traditional IRA the whole
 * amount is ordinary income, taxed at the ordinary income rate (the short-term rate); in a Roth IRA none.
 */
export function saleTax(account: Account, amount: number, shortTerm: number, longTerm: number): number {
  if (account === "taxable") return netTax(shortTerm, longTerm);
  return account === "traditional IRA" ? cents(amount * TAX_RATES.shortTerm) : 0;
}
/** The waiting saving on a short-term gain: the difference between the two rates. */
export const waitSaving = (gain: number) => cents(gain * (TAX_RATES.shortTerm - TAX_RATES.longTerm));

type Classes = Record<string, readonly AssetClass[]>;
/** The change in each class's share of the portfolio (percentage points, unrounded) when `picks` are sold. */
export function impact(picks: readonly Pick[], classes: Classes) {
  const total = portfolioBalance();
  const sold = picks.reduce((s, p) => s + p.amount, 0);
  return Object.entries(classes).map(([label, members]) => {
    const value = (Object.keys(FUNDS) as FundKey[]).filter((f) => members.includes(FUNDS[f].assetClass)).reduce((s, f) => s + fundBalance(f), 0);
    const out = picks.filter((p) => members.includes(FUNDS[p.fund].assetClass)).reduce((s, p) => s + p.amount, 0);
    const before = (value / total) * 100;
    const after = ((value - out) / (total - sold)) * 100;
    const target = members.reduce((s, c) => s + TARGET[c], 0);
    const status = Math.abs(after - target) < Math.abs(before - target) ? "toward" : Math.abs(after - target) > Math.abs(before - target) ? "away" : "neutral";
    return { label, change: after - before, status: status as "neutral" | "toward" | "away" };
  });
}

// ---- formats (as the components show them) ----

const MINUS = "−";
/**
 * A number with `decimals` decimals and commas between thousands ("1,322.31"), formatted by hand: Figma's plugin sandbox
 * has no Intl, and its toLocaleString ignores the locale and the options ("1322.31", "0"), so nothing the plugin runs
 * may use them. It rounds as Intl does: the shortest decimal form of the number (what String(x) prints, so 12345.675
 * stays 12345.675, not the binary 12345.67499…) rounded half away from zero; check:sample-data compares it with
 * toLocaleString("en-US", …) in Node over a wide range of values. For |x| below 1e21.
 */
export function grouped(x: number, decimals: number): string {
  const negative = x < 0 || Object.is(x, -0);
  let s = String(Math.abs(x));
  if (s.includes("e")) s = Math.abs(x) < 1 ? "0" : s; // below 1e-6 rounds to zero at these decimals; 1e21 and up aren't amounts
  const [intIn, fracIn = ""] = s.split(".");
  const frac = fracIn.padEnd(decimals + 1, "0");
  let digits = intIn + frac.slice(0, decimals);
  if (frac.charCodeAt(decimals) >= 53) {
    // Add one to the last kept digit, carrying (a tie, "5" and nothing after, also goes up: away from zero).
    const d = digits.split("");
    let i = d.length - 1;
    while (i >= 0 && d[i] === "9") d[i--] = "0";
    if (i >= 0) d[i] = String(Number(d[i]) + 1);
    else d.unshift("1");
    digits = d.join("");
  }
  const int = decimals ? digits.slice(0, digits.length - decimals) : digits;
  const fracOut = decimals ? digits.slice(digits.length - decimals) : "";
  const withCommas = int.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return (negative ? "-" : "") + (decimals ? `${withCommas}.${fracOut}` : withCommas);
}
/** Dollars with cents: "$1,322.31"; signed: "+$1,322.31", "−$1,052.12", and zero always "$0.00". */
export function dollars(x: number, signed = false): string {
  const v = cents(x);
  const sign = v === 0 || !signed ? (v < 0 ? MINUS : "") : v > 0 ? "+" : MINUS;
  return `${sign}$${grouped(Math.abs(v), 2)}`;
}
/** Whole dollars, as a scenario card's fund list shows its gains and tax: "$317"; signed: "+$1,322", "−$1,052"; zero "$0". */
export function wholeDollars(x: number, signed = false): string {
  const v = cents(x);
  const body = grouped(Math.abs(v), 0);
  const sign = body === "0" ? "" : v < 0 ? MINUS : signed ? "+" : "";
  return `${sign}$${body}`;
}
/** Shares in three decimals: "103.306". */
export const shares3 = (x: number) => grouped(x, 3);
/** A signed percentage-point change in one decimal: "−1.0%". */
export const points = (x: number) => {
  const v = Math.round(x * 10) / 10;
  return `${v > 0 ? "+" : v < 0 ? MINUS : ""}${Math.abs(v).toFixed(1)}%`;
};
/** A share of the portfolio in one decimal: "2.9% of $870,619.40". */
export const shareOfPortfolio = (amount: number) => `${(Math.round((amount / portfolioBalance()) * 1000) / 10).toFixed(1)}% of ${dollars(portfolioBalance())}`;

// ---- the values the components take ----

/** A Lot detail row's text values for one lot (Direction and Notice included). */
export function lotRow(fund: FundKey, acquired: string) {
  const l = findLot(fund, acquired);
  const price = FUNDS[fund].price;
  const value = cents(l.shares * price);
  const cost = cents(l.shares * l.costPerShare);
  const gain = cents(value - cost);
  const days = daysToLongTerm(acquired);
  const hold = Boolean(l.waitAndSave) && days > 0;
  return {
    direction: (gain < 0 ? "loss" : "gain") as "gain" | "loss",
    notice: (hold ? "hold-period" : "none") as "none" | "hold-period",
    sharesOwned: shares3(l.shares),
    totalCost: dollars(cost),
    estGainLoss: dollars(gain, true),
    perShare: dollars(price - l.costPerShare, true),
    estProceeds: dollars(value),
    dateAcquired: acquired,
    ...(hold ? { noticeText: `Your estimated tax goes down by ${dollars(waitSaving(gain))} if you wait until this lot becomes long-term, in ${days} days.` } : {}),
  };
}
/** A named lot's Lot detail row values. */
export const namedLot = (name: LotName) => lotRow(NAMED_LOTS[name].fund, NAMED_LOTS[name].acquired);
/** The hold-period badge's words for a lot: "Wait & save $227.09". */
export const waitAndSave = (fund: FundKey, acquired: string) => {
  const l = findLot(fund, acquired);
  return `Wait & save ${dollars(waitSaving(cents(l.shares * FUNDS[fund].price) - cents(l.shares * l.costPerShare)))}`;
};
/** The hold-period badge's words for a named lot. */
export const waitAndSaveOf = (name: LotName) => waitAndSave(NAMED_LOTS[name].fund, NAMED_LOTS[name].acquired);
/** A fund's lots by term, in acquisition order. */
export const lotsByTerm = (fund: FundKey, longTerm: boolean) => FUNDS[fund].lots.filter((l) => isLongTerm(l.acquired) === longTerm).map((l) => l.acquired);

/** A Fund row's text values for a fund, and its part of a sale if it has one. */
export function fundRow(fund: FundKey, sale?: SaleKey) {
  const f = FUNDS[fund];
  const base = { fundName: f.name, symbol: f.symbol, shares: `${shares3(fundShares(fund))} SHARES`, balance: dollars(fundBalance(fund)) };
  const picks = sale ? (SALES[sale] as readonly Pick[]).filter((p) => p.fund === fund) : [];
  if (!picks.length) return { ...base, sellAmount: "", estShortTermGains: "—", estLongTermGains: "—", estTax: "—", impact: "—", impactStatus: "neutral" as const };
  const s = saleFigures(picks);
  const [i] = impact(picks, { [f.assetClass]: [f.assetClass] });
  return {
    ...base,
    sellAmount: dollars(s.amount),
    estShortTermGains: dollars(s.shortTerm, true),
    estLongTermGains: dollars(s.longTerm, true),
    estTax: f.account === "taxable" ? dollars(saleTax(f.account, s.amount, s.shortTerm, s.longTerm)) : "N/A",
    impact: `${points(i.change)} ${f.assetClass}`,
    impactStatus: i.status,
  };
}
/** Lot detail totals' values for the picks from one fund (Direction included). */
export function lotTotals(picks: readonly Pick[]) {
  const s = saleFigures(picks);
  return {
    direction: (s.gain > 0 ? "gain" : s.gain < 0 ? "loss" : "none") as "none" | "gain" | "loss",
    sharesToSell: shares3(s.shares),
    totalCost: dollars(s.cost),
    estGainLoss: dollars(s.gain, true),
    estProceeds: dollars(s.amount),
    priceAsOf: PRICE_AS_OF,
    pricePerShare: `${dollars(FUNDS[picks[0].fund].price)} per share`,
  };
}
/** The banner's impact lines: all stocks (US and international) and bonds. */
export const BANNER_CLASSES: Record<string, readonly AssetClass[]> = { Stocks: ["US equity", "International equity"], Bonds: ["Bonds"] };

/** A Summary banner's input values; the ones its account type doesn't show are left out. */
export interface BannerValues {
  accountType: Account;
  saleTotal: string;
  saleShare: string;
  estTax: string;
  impact1: string;
  impact1Status: "neutral" | "toward" | "away";
  impact2: string;
  impact2Status: "neutral" | "toward" | "away";
  showBreakdown: boolean;
  taxBracket?: string;
  ytdShortTerm?: string;
  ytdLongTerm?: string;
  estShortTermGains?: string;
  estLongTermGains?: string;
  incomeTaxRate?: string;
  estGainLoss?: string;
  penalty?: string;
}

/**
 * A Summary banner's values for a sale (Account type included): the sale total and its share of the portfolio, the
 * rate, the year's realized gains (taxable), the gains or the one gain or loss, the tax by account, the penalty (IRAs,
 * none at the sample investor's age: N/A), and the impact lines. beforeAnAmount: the taxable banner before any amount,
 * dashes and no Breakdown.
 */
export function bannerValues(sale: SaleKey, options: { beforeAnAmount?: boolean } = {}): BannerValues {
  const picks = SALES[sale] as readonly Pick[];
  const account = FUNDS[picks[0].fund].account;
  const s = saleFigures(picks);
  const pct = (r: number) => `${Math.round(r * 100)}%`;
  const [stocks, bonds] = impact(picks, BANNER_CLASSES);
  const before = Boolean(options.beforeAnAmount);
  const dash = "\u2014";
  const base: BannerValues = {
    accountType: account,
    saleTotal: before ? dash : dollars(s.amount),
    saleShare: before ? "0.0% of portfolio" : shareOfPortfolio(s.amount),
    estTax: before ? dash : dollars(saleTax(account, s.amount, s.shortTerm, s.longTerm)),
    impact1: before ? dash : `${points(stocks.change)} ${stocks.label}`,
    impact1Status: before ? "neutral" : stocks.status,
    impact2: before ? dash : `${points(bonds.change)} ${bonds.label}`,
    impact2Status: before ? "neutral" : bonds.status,
    showBreakdown: !before,
  };
  if (account === "taxable") {
    return {
      ...base,
      taxBracket: `${pct(TAX_RATES.shortTerm)} ST / ${pct(TAX_RATES.longTerm)} LT`,
      ytdShortTerm: `ST ${dollars(YTD_REALIZED.shortTerm)}`,
      ytdLongTerm: `LT ${dollars(YTD_REALIZED.longTerm)}`,
      estShortTermGains: before ? dash : dollars(s.shortTerm, true),
      estLongTermGains: before ? dash : dollars(s.longTerm, true),
    };
  }
  return {
    ...base,
    ...(account === "traditional IRA" ? { incomeTaxRate: pct(TAX_RATES.shortTerm) } : {}),
    estGainLoss: before ? dash : dollars(s.gain, true),
    penalty: "N/A",
  };
}

/** The picks of one fund in a sale. */
export const picksOf = (sale: SaleKey, fund: FundKey) => (SALES[sale] as readonly Pick[]).filter((p) => p.fund === fund);

// ---- the later screens: the accounts, the scenarios, the order and its outcome, the history ----

/** The asset classes as the mix shows them (all stocks together). */
export const MIX_CLASSES: Record<"Stocks" | "Bonds" | "Reserves", readonly AssetClass[]> = {
  Stocks: ["US equity", "International equity"],
  Bonds: ["Bonds"],
  Reserves: ["Reserves"],
};
export type MixClass = keyof typeof MIX_CLASSES;
const MIX_ORDER = Object.keys(MIX_CLASSES) as MixClass[];
/** A value for each mix class (the plugin's library is ES2017: no Object.fromEntries). */
function byMix<V>(f: (c: MixClass) => V): Record<MixClass, V> {
  const out = {} as Record<MixClass, V>;
  for (const c of MIX_ORDER) out[c] = f(c);
  return out;
}
/** The target mix, from TARGET. */
export const mixTarget = (): Record<MixClass, number> =>
  byMix((c) => MIX_CLASSES[c].reduce((s, a) => s + TARGET[a], 0));

/**
 * The accounts: their names and the last four digits of their numbers, and the traditional IRA's required minimum
 * distribution record for the year (the prior year-end balance, the life expectancy factor for the sample investor's
 * age, 73, and what has been taken so far). Their balances and mixes are computed from the lots.
 */
export const ACCOUNTS = {
  taxable: { name: "Taxable brokerage", lastFour: "4782" },
  "traditional IRA": { name: "Traditional IRA", lastFour: "2973", rmd: { priorYearEnd: 208500, factor: 26.5, taken: 4200 } },
  "Roth IRA": { name: "Roth IRA", lastFour: "8148" },
} as const satisfies Record<Account, { name: string; lastFour: string; rmd?: { priorYearEnd: number; factor: number; taken: number } }>;
/** An account's masked number: "...4782". */
export const maskedNumber = (account: Account) => `...${ACCOUNTS[account].lastFour}`;
const fundsIn = (account: Account) => (Object.keys(FUNDS) as FundKey[]).filter((f) => FUNDS[f].account === account);
export const accountBalance = (account: Account) => fundsIn(account).reduce((s, f) => s + fundBalance(f), 0);
/** The tax year: the pinned date's year. */
export const TAX_YEAR = SAMPLE_AS_OF.slice(6);
/** The traditional IRA's required minimum distribution for the year, and what remains of it. */
export function rmd() {
  const r = ACCOUNTS["traditional IRA"].rmd;
  const required = cents(r.priorYearEnd / r.factor);
  return { required, taken: r.taken, remaining: cents(required - r.taken) };
}
/** Each mix class's share (percent, unrounded) of a set of funds, after `sold` dollars are taken out of each. */
function mix(funds: readonly FundKey[], sold: Partial<Record<FundKey, number>> = {}): Record<MixClass, number> {
  const value = (f: FundKey) => fundBalance(f) - (sold[f] ?? 0);
  const total = funds.reduce((s, f) => s + value(f), 0);
  const share = (c: MixClass) => (funds.filter((f) => MIX_CLASSES[c].includes(FUNDS[f].assetClass)).reduce((s, f) => s + value(f), 0) / total) * 100;
  return byMix(share);
}
/** A mix in whole percents, each rounded on its own (so they may sum to 99 or 101): "72% Stocks / 11% Bonds / 16% Reserves". */
export const mixLine = (m: Record<MixClass, number>) => MIX_ORDER.map((c) => `${Math.round(m[c])}% ${c}`).join(" / ");
/** The same as words, without the classes it has none of: "72% stocks, 11% bonds, 16% reserves", or "100% bonds". */
export const mixWords = (m: Record<MixClass, number>) =>
  MIX_ORDER.filter((c) => Math.round(m[c]) > 0).map((c) => `${Math.round(m[c])}% ${c.toLowerCase()}`).join(", ");
/** An account's mix, in percents, unrounded. */
export const accountMix = (account: Account) => mix(fundsIn(account));
/** A share in one decimal: "57.8%". */
export const percent1 = (x: number) => `${(Math.round(x * 10) / 10).toFixed(1)}%`;

/** An Account group's text values for an account. */
export function accountValues(account: Account) {
  return {
    accountName: ACCOUNTS[account].name,
    accountNumber: maskedNumber(account),
    allocation: mixLine(mix(fundsIn(account))),
    balance: dollars(accountBalance(account)),
    ...(account === "traditional IRA" ? { badge: `Remaining ${TAX_YEAR} RMD: ${dollars(rmd().remaining)}` } : {}),
  };
}

export type Method = "MinTax" | "Spec ID";
export interface Scenario {
  /** The card's name. */
  name: string;
  /** "System recommendation" for the method's own choice, "Custom" for one built by hand. */
  kind: "System recommendation" | "Custom";
  /** A system recommendation's optimization priority (the Segmented control's words). */
  priority?: "Tax-first" | "Balance-first";
  /**
   * The cost-basis method each fund is sold by. MinTax: the lots with the lowest tax per dollar of proceeds first
   * (losses first; long-term before short-term at an equal tax); check:sample-data confirms each MinTax fund's picks
   * are those lots. Spec ID: lots chosen by hand.
   */
  methods: Partial<Record<FundKey, Method>>;
  picks: readonly Pick[];
}
/**
 * The three sample scenarios: three ways to raise the same $25,000.00 from the taxable account. recommended: the
 * system's recommendation, the automated sale itself (its order is the sample order), tax-first. stocksOnly: the growth fund's two
 * newest long-term lots and the international fund's lowest-cost long-term lot, chosen by hand: no short-term gain, the
 * most tax, the mix closest to the target. withReserves: the growth fund and the reserves fund, both by MinTax, the
 * reserves fund's loss offsetting part of the gain: the tax in between, the reserves below their target.
 */
export const SCENARIOS = {
  recommended: { name: "Scenario 1", kind: "System recommendation", priority: "Tax-first", methods: { growth: "MinTax", bond: "MinTax" }, picks: SALES.automated },
  stocksOnly: {
    name: "Scenario 2", kind: "Custom", methods: { growth: "Spec ID", international: "Spec ID" },
    picks: [
      { fund: "growth", lot: "11/10/2024", amount: 10890 },
      { fund: "growth", lot: "07/15/2023", amount: 4110 },
      { fund: "international", lot: "09/05/2024", amount: 10000 },
    ],
  },
  withReserves: {
    name: "Scenario 3", kind: "Custom", methods: { growth: "MinTax", reserves: "MinTax" },
    picks: [
      { fund: "growth", lot: "08/15/2025", amount: 15000 },
      { fund: "reserves", lot: "02/15/2023", amount: 10000 },
    ],
  },
} as const satisfies Record<string, Scenario>;
export type ScenarioKey = keyof typeof SCENARIOS;

/** The funds a set of picks sells from, in the order they first appear. */
const fundsOf = (picks: readonly Pick[]) => [...new Set(picks.map((p) => p.fund))] as FundKey[];
/** A sale's gains split as an order shows them: gains by term (positive only), the losses, and the net, each by fund row. */
function gainsAndLosses(picks: readonly Pick[]) {
  const rows = fundsOf(picks).map((f) => saleFigures(picks.filter((p) => p.fund === f)));
  const sum = (x: (r: (typeof rows)[number]) => number) => rows.reduce((s, r) => s + x(r), 0);
  return {
    shortTerm: cents(sum((r) => r.shortTerm)), longTerm: cents(sum((r) => r.longTerm)),
    shortTermGains: cents(sum((r) => Math.max(0, r.shortTerm))), longTermGains: cents(sum((r) => Math.max(0, r.longTerm))),
    losses: cents(sum((r) => Math.min(0, r.shortTerm) + Math.min(0, r.longTerm))), net: cents(sum((r) => r.shortTerm + r.longTerm)),
  };
}
/** A sale's federal tax (saleTax): in a taxable account, its rows' gains netted within the sale. */
function picksTax(picks: readonly Pick[]) {
  const g = gainsAndLosses(picks);
  return saleTax(FUNDS[picks[0].fund].account, picks.reduce((s, p) => s + p.amount, 0), g.shortTerm, g.longTerm);
}
/** What a set of picks takes out of each fund. */
const soldByFund = (picks: readonly Pick[]) => {
  const m: Partial<Record<FundKey, number>> = {};
  for (const p of picks) m[p.fund] = (m[p.fund] ?? 0) + p.amount;
  return m;
};
/** The portfolio's mix now, the target, and after a sale (percent, unrounded), and the gap from after to the target. */
export function mixes(picks: readonly Pick[]) {
  const all = Object.keys(FUNDS) as FundKey[];
  const current = mix(all), after = mix(all, soldByFund(picks)), target = mixTarget();
  const gap = byMix((c) => target[c] - after[c]);
  return { current, target, after, gap };
}
/**
 * The same $25,000.00 from the taxable account by each optimization priority: Tax-first is the automated sale itself;
 * Balance-first sells more of the growth fund, whose class is above its target, and less of the bond fund, so the mix ends
 * nearer the target and the tax is higher. Both by MinTax: each fund's picks are the lots MinTax chooses.
 */
export const PRIORITY_SALES = {
  "Tax-first": SALES.automated,
  "Balance-first": [
    { fund: "growth", lot: "08/15/2025", amount: 17500 },
    { fund: "bond", lot: "10/20/2021", amount: 7500 },
  ],
} as const satisfies Record<string, readonly Pick[]>;
export type Priority = keyof typeof PRIORITY_SALES;
/** What a change does to the mix, in words, so its color is never the only sign. */
const DIRECTION_WORDS = { toward: ", toward target", away: ", away from target", neutral: "" } as const;
/** What a priority changes, as its choice shows it: the net tax, then all stocks' and bonds' change in the portfolio's mix. */
export function priorityValues(priority: Priority) {
  const picks = PRIORITY_SALES[priority];
  return {
    estNetTax: dollars(picksTax(picks)),
    changes: impact(picks, BANNER_CLASSES).map(({ label, change, status }) => ({ label, value: points(change) + DIRECTION_WORDS[status], status })),
  };
}
/** How much more tax Balance-first costs than Tax-first, for the same amount, in whole dollars: "$116". */
export const balanceFirstCosts = () => wholeDollars(picksTax(PRIORITY_SALES["Balance-first"]) - picksTax(PRIORITY_SALES["Tax-first"]));
/** A gain or loss with its term: "+$1,322.31 ST", "−$1,052.12 LT". */
function withTerm(st: number, lt: number) {
  if (st !== 0 && lt !== 0) return `${dollars(st, true)} ST, ${dollars(lt, true)} LT`;
  return lt !== 0 ? `${dollars(lt, true)} LT` : st !== 0 ? `${dollars(st, true)} ST` : dollars(0);
}
/** A sale's rows: each fund's symbol, name, method, amount, gains by term, and tax (its own gains netted, as a Fund row's). */
function saleRows(picks: readonly Pick[], methods: Partial<Record<FundKey, Method>>) {
  return fundsOf(picks).map((f) => {
    const s = saleFigures(picks.filter((p) => p.fund === f));
    return {
      symbol: FUNDS[f].symbol, fundName: FUNDS[f].name, method: methods[f] ?? "MinTax", amount: dollars(s.amount),
      shortTerm: dollars(s.shortTerm, true), longTerm: dollars(s.longTerm, true), gainLoss: withTerm(s.shortTerm, s.longTerm),
      estTax: dollars(saleTax(FUNDS[f].account, s.amount, s.shortTerm, s.longTerm)),
    };
  });
}
/** A sale's tax summary: the gains, the losses, the net taxable gain, the federal tax on it (state tax isn't included). */
function taxSummary(picks: readonly Pick[]) {
  const g = gainsAndLosses(picks), tax = picksTax(picks);
  const amount = picks.reduce((s, p) => s + p.amount, 0);
  return {
    shortTermGains: dollars(g.shortTermGains, true), longTermGains: dollars(g.longTermGains, true), lossesHarvested: dollars(g.losses, true),
    netTaxableGain: dollars(g.net), federalTax: dollars(tax), stateTax: "not included", totalTax: dollars(tax),
    effectiveRate: `${(Math.round((tax / amount) * 10000) / 100).toFixed(2)}%`,
  };
}
const byClass = (m: Record<MixClass, number>, f: (x: number) => string) => byMix((c) => f(m[c]));
const whole = (x: number) => `${Math.round(x)}%`;
const RATES_LINE = `${Math.round(TAX_RATES.shortTerm * 100)}% ST / ${Math.round(TAX_RATES.longTerm * 100)}% LT`;

/** A Scenario card's values: name, kind, account, rows, tax summary, and the mix now, the target, after the sale and the gap. */
export function scenarioValues(key: ScenarioKey) {
  const sc: Scenario = SCENARIOS[key];
  const account = FUNDS[sc.picks[0].fund].account;
  const m = mixes(sc.picks);
  return {
    name: sc.name, kind: sc.kind, account: `${ACCOUNTS[account].name} ${maskedNumber(account)}`,
    taxBracket: RATES_LINE, ytdRealized: `ST ${dollars(YTD_REALIZED.shortTerm)} / LT ${dollars(YTD_REALIZED.longTerm)}`,
    total: dollars(sc.picks.reduce((s, p) => s + p.amount, 0)),
    rows: saleRows(sc.picks, sc.methods),
    ...taxSummary(sc.picks),
    current: byClass(m.current, percent1), target: byClass(m.target, percent1), after: byClass(m.after, percent1),
    currentLabels: byClass(m.current, whole), targetLabels: byClass(m.target, whole), afterLabels: byClass(m.after, whole),
    gap: byClass(m.gap, points),
  };
}

/**
 * A scenario's narrative, the sentences its card's notice shows (in the application, its business logic writes them):
 * the net tax; the losses harvested against the gains, or none; and the class that ends furthest from its target (the
 * first of a tie), how far above or below, and whether that is closer to the target than now or further from it.
 */
function scenarioNarrative(picks: readonly Pick[]): string {
  const g = gainsAndLosses(picks);
  const m = mixes(picks);
  const losses = g.losses < 0 ? `${dollars(-g.losses)} of harvested losses offset part of the gains.` : "No losses offset the gains.";
  const c = MIX_ORDER.reduce((a, b) => (Math.abs(m.gap[b]) > Math.abs(m.gap[a]) ? b : a));
  const gap = Math.round(m.gap[c] * 10) / 10;
  const now = Math.abs(m.current[c] - m.target[c]), later = Math.abs(m.after[c] - m.target[c]);
  const trend = later < now ? ", closer to it than now" : later > now ? ", further from it than now" : "";
  const mix = gap === 0 ? "Every class ends on its target." : `${c} end ${Math.abs(gap).toFixed(1)}% ${gap < 0 ? "above" : "below"} the ${Math.round(m.target[c])}% target${trend}.`;
  return `Net tax ${dollars(picksTax(picks))}. ${losses} ${mix}`;
}

/**
 * A Scenario card's inputs for a sample scenario: its mode (automated for the system recommendation), name, account (its
 * name and its masked number, apart: "Taxable brokerage" and "...4782"; every screen writes them in that order, a space
 * between) and priority; one row per fund,
 * the amount in dollars and cents and the gains and tax in whole dollars, as a card's fund list rounds them; the tax
 * summary in dollars and cents; the three mixes, unrounded; and its narrative.
 */
export function scenarioCard(key: ScenarioKey) {
  const sc: Scenario = SCENARIOS[key];
  const v = scenarioValues(key);
  const m = mixes(sc.picks);
  const account = FUNDS[sc.picks[0].fund].account;
  const funds = fundsOf(sc.picks).map((f) => {
    const s = saleFigures(sc.picks.filter((p) => p.fund === f));
    return {
      symbol: FUNDS[f].symbol, fundName: FUNDS[f].name, method: sc.methods[f] ?? "MinTax", amount: dollars(s.amount),
      shortTerm: wholeDollars(s.shortTerm, true), longTerm: wholeDollars(s.longTerm, true),
      estTax: wholeDollars(saleTax(FUNDS[f].account, s.amount, s.shortTerm, s.longTerm)),
    };
  });
  return {
    mode: (sc.kind === "System recommendation" ? "automated" : "manual") as "automated" | "manual",
    name: sc.name,
    accountName: ACCOUNTS[account].name,
    accountNumber: maskedNumber(account),
    ...(sc.priority ? { priority: sc.priority } : {}),
    funds,
    summary: {
      shortTermGains: v.shortTermGains, longTermGains: v.longTermGains, lossesHarvested: v.lossesHarvested, netTaxableGain: v.netTaxableGain,
      federalTax: v.federalTax, stateTax: v.stateTax, totalTax: v.totalTax, effectiveRate: v.effectiveRate,
    },
    mix: { current: m.current, target: m.target, after: m.after },
    narrative: scenarioNarrative(sc.picks),
  };
}

/**
 * The Allocation stacked bar's three pictures in Figma, one per kind: the system recommendation's mixes (the current mix,
 * the target, the mix after the sale), each class's share in percent, unrounded (its width), and its whole-percent label,
 * each rounded on its own (so the current mix's labels sum to 101). Code draws whatever mix it is given.
 */
export function allocationPictures() {
  const m = mixes(SCENARIOS.recommended.picks);
  const picture = (x: Record<MixClass, number>) => byMix((c) => ({ share: x[c], label: whole(x[c]) }));
  return { current: picture(m.current), target: picture(m.target), after: picture(m.after) };
}

/** An order's steps, in order (the Processing timeline). */
export const ORDER_STEPS = ["submitted", "executed", "settled", "lots updated"] as const;
/** The order's status on the order screens, whatever its progress: "Processing", the one word they use. */
export const ORDER_STATUS = "Processing";
/**
 * Each order's status in the transaction history: "Executed". The application treats a submitted order as executed at
 * once, while settlement is still 1–2 business days away, so "Completed" would overstate it.
 */
export const HISTORY_STATUS = "Executed";
/**
 * The sample order: the recommended scenario, placed on the pinned date. That date is a Saturday, so the order executes
 * at the next price, on Monday, and settles 1–2 business days later; no screen shows an execution or settlement date.
 * One step is done (submitted). Its reference is its order number, assigned at submission: ORD- and six digits.
 */
export const ORDER = { reference: "ORD-000123", placed: SAMPLE_AS_OF, scenario: "recommended", progress: 1 } as const satisfies { reference: string; placed: string; scenario: ScenarioKey; progress: number };
/** How long settlement takes, as every screen says it. */
export const SETTLEMENT = "1–2 business days";

/** The picks FIFO would take for the same amounts from the same funds (oldest lots first): the sale "without optimization". */
export function fifoPicks(picks: readonly Pick[]): Pick[] {
  const out: Pick[] = [];
  for (const [fund, amount] of Object.entries(soldByFund(picks)) as [FundKey, number][]) {
    let left = amount;
    for (const l of [...FUNDS[fund].lots].sort((a, b) => parseDate(a.acquired) - parseDate(b.acquired))) {
      if (left <= 0.005) break;
      const take = Math.min(left, l.shares * FUNDS[fund].price);
      out.push({ fund, lot: l.acquired, amount: take });
      left -= take;
    }
  }
  return out;
}

/** The order's values and its outcome (Review order, Order submitted, the Success notice, the Processing timeline). */
export function orderValues() {
  const sc: Scenario = SCENARIOS[ORDER.scenario];
  const picks = sc.picks;
  const account = FUNDS[picks[0].fund].account;
  const amount = picks.reduce((s, p) => s + p.amount, 0);
  const tax = picksTax(picks), fifoTax = picksTax(fifoPicks(picks));
  const g = gainsAndLosses(picks);
  const m = mixes(picks);
  return {
    reference: ORDER.reference, placed: ORDER.placed, taxYear: TAX_YEAR,
    account: `${ACCOUNTS[account].name} ${maskedNumber(account)}`,
    total: dollars(amount),
    rows: saleRows(picks, sc.methods),
    ...taxSummary(picks),
    grossProceeds: dollars(amount), netProceeds: dollars(amount - tax),
    settlement: SETTLEMENT, progress: ORDER.progress, status: ORDER_STATUS,
    portfolioAfter: dollars(portfolioBalance() - amount),
    mixBefore: byClass(m.current, percent1), mixAfter: byClass(m.after, percent1), mixTarget: byClass(m.target, percent1),
    ytdShortTermAfter: dollars(YTD_REALIZED.shortTerm + g.shortTerm), ytdLongTermAfter: dollars(YTD_REALIZED.longTerm + g.longTerm),
    /** The same funds and amounts sold FIFO, their gains netted as this sale's, and what the method saves against it. */
    fifoTax: dollars(fifoTax), savedVsFifo: dollars(fifoTax - tax),
  };
}

/** The history: the orders placed, newest first. The sample has one, the order. */
export const HISTORY = [ORDER] as const;
/**
 * The transaction history's values: one entry per order (the Order entry: its date, order number and status, its funds
 * as Order fund rows, its totals and the account its proceeds settle to), and the history's summary: the year's
 * realized gains and the tax on the sales listed.
 */
export function historyValues() {
  const o = orderValues();
  return {
    entries: HISTORY.map(() => ({
      date: o.placed, reference: o.reference, status: HISTORY_STATUS, account: o.account,
      rows: o.rows, totalSold: o.total, netTaxableGain: o.netTaxableGain, estNetTax: o.totalTax, effectiveRate: o.effectiveRate,
    })),
    taxYear: TAX_YEAR, taxBracket: RATES_LINE,
    ytdShortTerm: o.ytdShortTermAfter, ytdLongTerm: o.ytdLongTermAfter,
    /** "Est. total tax YTD": the tax on the sales listed. */
    estTotalTaxYtd: o.totalTax,
  };
}
